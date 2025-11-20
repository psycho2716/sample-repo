import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { retryWithBackoff } from "@/lib/utils/gemini-retry";
import { checkAndDeductGenerationPoints } from "@/lib/utils/rate-limiter";
import type { GenerateRequestFile, Presentation } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const SOURCE_FILES_BUCKET = process.env.SUPABASE_SOURCE_BUCKET;

const presentationsSchema = {
    type: Type.OBJECT,
    properties: {
        presentations: {
            type: Type.ARRAY,
            description:
                "An array of presentation objects. If the topic spans multiple weeks, this array will contain a separate presentation for each week.",
            items: {
                type: Type.OBJECT,
                properties: {
                    title: {
                        type: Type.STRING,
                        description:
                            "A descriptive title for this specific presentation, e.g., 'Week 10: Searching and Sorting Algorithms'."
                    },
                    slides: {
                        type: Type.ARRAY,
                        description: "An array of slide objects that make up this presentation.",
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                title: {
                                    type: Type.STRING,
                                    description: "The title of the presentation slide."
                                },
                                content: {
                                    type: Type.ARRAY,
                                    description:
                                        "An array of strings for the slide's content bullet points. For video slides, this should contain the video's title.",
                                    items: { type: Type.STRING }
                                },
                                notes: {
                                    type: Type.STRING,
                                    description:
                                        "Detailed speaker notes elaborating on the slide's content."
                                },
                                videoUrl: {
                                    type: Type.STRING,
                                    description:
                                        "If a video slide is included, this is the full YouTube URL for the video."
                                }
                            },
                            required: ["title", "content", "notes"]
                        }
                    }
                },
                required: ["title", "slides"]
            }
        }
    },
    required: ["presentations"]
} as const;

export async function POST(request: Request) {
    // Check and deduct generation points before processing
    const pointsResponse = await checkAndDeductGenerationPoints(request);
    if (pointsResponse) {
        return pointsResponse;
    }

    if (!process.env.GOOGLE_API_KEY) {
        return NextResponse.json({ error: "API key not configured" }, { status: 500 });
    }

    if (!SOURCE_FILES_BUCKET) {
        return NextResponse.json(
            { error: "File storage bucket is not configured" },
            { status: 500 }
        );
    }

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });
        const supabase = createAdminClient();

        const body = await request.json();
        const { files = [], week, includeVideo } = body as {
            files: GenerateRequestFile[];
            week: string;
            includeVideo: boolean;
        };

        if (!files.length || !week) {
            return NextResponse.json(
                { error: "A syllabus file and week number are required." },
                { status: 400 }
            );
        }

        const primaryFile = files[0];
        if (!primaryFile.path) {
            return NextResponse.json(
                { error: "Uploaded file is missing storage path." },
                { status: 400 }
            );
        }

        const { data: downloadData, error: downloadError } = await supabase.storage
            .from(SOURCE_FILES_BUCKET)
            .download(primaryFile.path);

        if (downloadError || !downloadData) {
            return NextResponse.json(
                { error: "Failed to download syllabus file from storage." },
                { status: 500 }
            );
        }

        const arrayBuffer = await downloadData.arrayBuffer();
        const pdfBase64 = Buffer.from(arrayBuffer).toString("base64");
        const pdfMimeType = primaryFile.mimeType || "application/pdf";

        const videoInstruction = includeVideo
            ? `
    10. **Include Supplemental Video**: You MUST find one highly relevant, high-quality YouTube video that supplements the core topic of the *first* presentation generated. It is crucial that the selected video is publicly available and allows embedding on other websites.
        - Create a dedicated slide for this video titled "Supplemental Video".
        - In the 'content' for this slide, provide only the full title of the video as a single-element array.
        - In the 'videoUrl' field for this slide, provide the direct YouTube watch URL (e.g., "https://www.youtube.com/watch?v=...").
        - In the 'notes', briefly explain why this video is a valuable resource for the topic.
        - This video slide should be placed logically within the presentation, typically after the main content and before the summary slide.
  `
            : "";

        const userPrompt = `
    You are an expert instructional designer creating a presentation series from a course syllabus.
    I have provided a syllabus as a PDF file and specified the starting week number: Week ${week}.

    Your instructions are:
    1.  Thoroughly analyze the syllabus to locate the "Course Outline" or equivalent section.
    2.  Find the entry corresponding to Week ${week}.
    3.  **CRITICAL**: Determine if this entry covers a single week or a multi-week range (e.g., "Weeks 10-13"). This is the most important step.
    4.  **If it is a multi-week range**: Your primary task is to act as a curriculum planner. Intelligently break down the entire topic block into a series of separate, logical presentations, one for each individual week in that range. 
        - Use your pedagogical expertise to decide how to best sequence and group the sub-topics to create a digestible, week-by-week lesson plan. 
        - Each presentation should feel complete for its week and build upon the previous one.
        - **Example**: If Weeks 10-13 cover "Searching & Sorting", a good breakdown would be: Presentation 1 (Week 10) on "Introduction to Searching", Presentation 2 (Week 11) on "Basic Sorting Algorithms", Presentation 3 (Week 12) on "Advanced Sorting Algorithms", and Presentation 4 (Week 13) on "Algorithm Complexity and Comparison".
    5.  **If it is a single week**: Generate one comprehensive presentation for that week's topics.
    6.  **For EACH presentation you create** (whether it's one or a series), you must structure it with the following slides in order:
        - A Title Slide.
        - A "Learning Objectives" slide.
        - A series of detailed content slides for the topics of that specific week.
        - A "Summary" or "Key Takeaways" slide.
    7.  **Title Slide Formatting**: The very first slide of each presentation is the title slide.
        - The 'title' field for this slide should ONLY be the core topic of the presentation (e.g., "Introduction to Searching Algorithms"). Do NOT add prefixes like "Welcome to Week 10:".
        - The 'content' field for the title slide should be an array of strings containing: the Course Name (extracted from the syllabus), the specific Topic for the presentation, a placeholder for the Instructor name, and a placeholder for the date.
    8.  For all other slides, you must provide a clear 'title', concise 'content' bullet points, and detailed speaker 'notes' that explain the concepts thoroughly.
    9.  The final output must be a JSON object containing an array of 'presentations'. Each object in the array represents one week's presentation and must have a descriptive 'title' and an array of 'slides'. Adhere strictly to the provided JSON schema.
    ${videoInstruction}
  `;

        const pdfPart = {
            inlineData: {
                data: pdfBase64,
                mimeType: pdfMimeType
            }
        };

        const textPart = { text: userPrompt };

        const response = await retryWithBackoff(
            () =>
                ai.models.generateContent({
                    model: "gemini-2.5-flash",
                    contents: { parts: [textPart, pdfPart] },
                    config: {
                        systemInstruction:
                            "You are an expert curriculum designer whose primary function is pedagogical content decomposition. Your task is to analyze a syllabus PDF for a specified week and produce structured presentations strictly following the JSON schema.",
                        responseMimeType: "application/json",
                        responseSchema: presentationsSchema
                    }
                }),
            {
                maxRetries: 3,
                initialDelay: 2000,
                maxDelay: 10000
            }
        );

        const jsonText = response.text?.trim() ?? "";
        const parsedJson = JSON.parse(jsonText) as { presentations?: Presentation[] };

        return NextResponse.json({ presentations: parsedJson.presentations ?? [] });
    } catch (error) {
        console.error("Presentation API Error:", error);
        const errorMessage = error instanceof Error ? error.message : "Unknown error";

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
                    : "Failed to generate presentation",
                details: errorMessage
            },
            { status: isOverloadError ? 503 : 500 }
        );
    }
}


