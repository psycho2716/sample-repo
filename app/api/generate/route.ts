import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { retryWithBackoff } from "@/lib/utils/gemini-retry";
import { checkAndDeductGenerationPoints } from "@/lib/utils/rate-limiter";
import type { GenerateResponsePayload, GenerateRequestFile } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const SOURCE_FILES_BUCKET = process.env.SUPABASE_SOURCE_BUCKET;

const createTOSPrompt = (data: {
    subjectTitle: string;
    totalItems: number;
    topics: { name: string; percentage: number }[];
    cognitiveLevels: { name: string; percentage: number }[];
    filesProvided: boolean;
}): string => {
    const { subjectTitle, totalItems, topics, cognitiveLevels, filesProvided } = data;

    const topicBreakdown = topics.map((t) => `${t.name}: ${t.percentage}%`).join("\n");
    const cognitiveBreakdown = cognitiveLevels.map((c) => `${c.name}: ${c.percentage}%`).join("\n");

    const lltPercentage = cognitiveLevels
        .filter((c) => ["Remembering", "Understanding", "Applying"].includes(c.name))
        .reduce((sum, c) => sum + c.percentage, 0);
    const hltPercentage = 100 - lltPercentage;

    return `
Please act as the ACADEMIC BLUEPRINT GENERATOR (TOS CREATOR). Your task is to perform all calculations and generate a complete Table of Specifications (TOS) breakdown based only on the data provided below.
${
    filesProvided
        ? "\n1. SOURCE MATERIALS:\nUse the content from the attached file(s) to understand the subject matter and inform the topic breakdown."
        : ""
}

2. INPUT DATA:

Subject Title: ${subjectTitle}

Total Exam Items: ${totalItems}

Topic Breakdown:
${topicBreakdown}

Cognitive Level Targets (LLT: ${lltPercentage}% / HLT: ${hltPercentage}%):
${cognitiveBreakdown}

3. CALCULATION AND FORMATTING MANDATE:
You MUST perform all necessary calculations and distribution. Ensure the sum of the final item counts for all six cognitive levels and the sum of all topic item counts exactly match the Total Exam Items. Adjust rounding in the largest categories (Analyzing/Evaluating) if needed for a perfect balance. Assign sequential item numbers starting from 1.

4. OUTPUT FORMAT MANDATE:
The final output MUST use the following structure with clear headings, bullet points, and no extra conversational text or preamble. Use bold text where shown. It must start exactly with "Table of Specifications:". Do not add any text before it.

[Start your final answer here]

Table of Specifications: [Subject Title] (Total Items: [Total Items])

**[Topic 1 Name]**
Percentage: [Topic 1 %]
Total Items: [Calculated Total Items for Topic 1]

Lower-Level Thinking (LLT) - [LLT Total for Topic 1] Items
* Remembering ([Count]): Items ([Item Range])
* Understanding ([Count]): Items ([Item Range])
* Applying ([Count]): Items ([Item Range])

Higher-Level Thinking (HLT) - [HLT Total for Topic 1] Items
* Analyzing ([Count]): Items ([Item Range])
* Evaluating ([Count]): Items ([Item Range])
* Creating ([Count]): Items ([Item Range])

**[Topic 2 Name]**
Percentage: [Topic 2 %]
Total Items: [Calculated Total Items for Topic 2]
(Continue for all topics and sections)

Summary Totals
Total LLT Items: [Overall LLT Item Count]
Total HLT Items: [Overall HLT Item Count]
Total Exam Items: [Total Items]
`;
};

const createQuestionPrompt = (data: {
    subjectTitle: string;
    totalItems: number;
    tos: string;
    filesProvided: boolean;
}) => {
    const { subjectTitle, totalItems, tos, filesProvided } = data;

    return `Please act as the EXAM DESIGNER AND ASSESSMENT SPECIALIST. Your task is to generate a complete, ${totalItems}-item multiple-choice exam for the subject "${subjectTitle}", strictly following the item counts and cognitive level distribution detailed in the TOS provided below.

${
    filesProvided
        ? "1. SOURCE MATERIALS:\nBase the questions on the content from the attached file(s).\n"
        : ""
}

2. TOS BREAKDOWN:
${tos}

3. EXAMINATION MANDATE:
You MUST:
- Generate ${totalItems} unique multiple-choice questions (4 options: A, B, C, D) in total, numbered sequentially from 1 to ${totalItems}.
- Ensure each question aligns with the cognitive level (Remembering, Analyzing, Creating, etc.) and the topic content from the source materials.
- Include the correct answer immediately after each question's options.
- Randomize the correct answer choices so that the distribution of A/B/C/D feels natural and non-repetitive. Avoid obvious answer patterns such as long streaks or repeating cycles (e.g., 1-4 all B, 5-8 all A). Track the counts and deliberately vary them.

4. OUTPUT FORMAT MANDATE:
The final output must be structured with clear headings for the exam, each topic, and each cognitive level. You MUST use markdown bold (e.g., **Title**) for all headings.

(Start your final answered exam here, following this format for all ${totalItems} items):

**[Main Exam Title, e.g., ${subjectTitle} Examination]**

**[Topic Name] (Items [Start] - [End])**
**[Cognitive Level] (Items [Start] - [End])**
[Item #]. [Question Text]
A. [Option A]
B. [Option B]
C. [Option C]
D. [Option D]
Answer: [A, B, C, or D]

(Continue this pattern for all ${totalItems} items.)`;
};

export async function POST(request: Request) {
    // Check and deduct generation points before processing
    const pointsResponse = await checkAndDeductGenerationPoints(request);
    if (pointsResponse) {
        return pointsResponse;
    }

    if (!process.env.GOOGLE_API_KEY) {
        return NextResponse.json({ error: "API key not configured" }, { status: 500 });
    }

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });

        const body = await request.json();
        const { type, files = [], ...data } = body;

        let prompt: string;
        const filesProvided = files.length > 0;
        let fileParts: Array<{ inlineData: { data: string; mimeType: string } }> = [];

        if (type === "tos") {
            prompt = createTOSPrompt({ ...data, filesProvided });
        } else if (type === "questions") {
            prompt = createQuestionPrompt({ ...data, filesProvided });
        } else {
            return NextResponse.json({ error: "Invalid generation type" }, { status: 400 });
        }

        if (filesProvided) {
            if (!SOURCE_FILES_BUCKET) {
                return NextResponse.json(
                    { error: "File storage bucket is not configured" },
                    { status: 500 }
                );
            }

            const supabase = createAdminClient();

            const parts = await Promise.all(
                (files as GenerateRequestFile[]).map(async (file) => {
                    if (!file.path) {
                        return null;
                    }

                    const { data: downloadData, error } = await supabase.storage
                        .from(SOURCE_FILES_BUCKET)
                        .download(file.path);

                    if (error || !downloadData) {
                        console.error("Failed to download file from storage", {
                            path: file.path,
                            error: error?.message
                        });
                        return null;
                    }

                    const arrayBuffer = await downloadData.arrayBuffer();
                    const base64Data = Buffer.from(arrayBuffer).toString("base64");

                    return {
                        inlineData: {
                            data: base64Data,
                            mimeType: file.mimeType || "application/pdf"
                        }
                    };
                })
            );

            fileParts = parts.filter(
                (part): part is { inlineData: { data: string; mimeType: string } } =>
                    part !== null
            );
        }

        const contents = { parts: [...fileParts, { text: prompt }] };

        const response = await retryWithBackoff(
            () =>
                ai.models.generateContent({
                    model: "gemini-2.5-flash",
                    contents: contents
                }),
            {
                maxRetries: 3,
                initialDelay: 2000, // Start with 2 seconds for 503 errors
                maxDelay: 10000
            }
        );

        const textOutput = response.text;

        if (!textOutput || !textOutput.trim()) {
            console.error("Gemini returned an empty response for prompt", {
                type,
                hasFiles: filesProvided
            });
            const emptyPayload: GenerateResponsePayload = {
                error: "The generation service did not return any content."
            };
            return NextResponse.json(emptyPayload, { status: 502 });
        }

        const payload: GenerateResponsePayload = { text: textOutput };
        return NextResponse.json(payload);
    } catch (error) {
        console.error("API Error:", error);
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";

        // Check if it's a 503/overload error
        const isOverloadError =
            errorMessage.includes("overloaded") ||
            errorMessage.includes("unavailable") ||
            errorMessage.includes("try again later") ||
            (error && typeof error === "object" && "status" in error && (error as { status: number }).status === 503);

        return NextResponse.json(
            {
                error: isOverloadError
                    ? "The AI service is currently overloaded. Please try again in a few moments."
                    : "Internal Server Error",
                details: errorMessage
            },
            { status: isOverloadError ? 503 : 500 }
        );
    }
}
