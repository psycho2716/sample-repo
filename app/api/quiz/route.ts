import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { retryWithBackoff } from "@/lib/utils/gemini-retry";
import { checkAndDeductGenerationPoints } from "@/lib/utils/rate-limiter";
import type { GenerateRequestFile, Quiz } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const SOURCE_FILES_BUCKET = process.env.SUPABASE_SOURCE_BUCKET;

const quizSchema = {
    type: Type.OBJECT,
    properties: {
        quiz: {
            type: Type.OBJECT,
            description: "The complete quiz object.",
            properties: {
                title: {
                    type: Type.STRING,
                    description: "A suitable title for the quiz, derived from the presentation content."
                },
                questions: {
                    type: Type.ARRAY,
                    description: "An array of quiz question objects.",
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            question: {
                                type: Type.STRING,
                                description: "The text of the multiple-choice question."
                            },
                            choices: {
                                type: Type.ARRAY,
                                description:
                                    "An array of exactly 4 choice objects for the question.",
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        text: {
                                            type: Type.STRING,
                                            description: "The text for a single choice."
                                        },
                                        isCorrect: {
                                            type: Type.BOOLEAN,
                                            description:
                                                "Indicates if this choice is the correct answer. Exactly one choice must be true."
                                        }
                                    },
                                    required: ["text", "isCorrect"]
                                }
                            }
                        },
                        required: ["question", "choices"]
                    }
                },
                openEndedQuestion: {
                    type: Type.OBJECT,
                    description:
                        "An optional open-ended question with its recommended answer. This field should only be included if requested.",
                    properties: {
                        question: {
                            type: Type.STRING,
                            description: "The text of the open-ended question."
                        },
                        recommendedAnswer: {
                            type: Type.STRING,
                            description:
                                "A detailed, ideal answer for the open-ended question."
                        }
                    },
                    required: ["question", "recommendedAnswer"]
                }
            },
            required: ["title", "questions"]
        }
    },
    required: ["quiz"]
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
        const { files = [], numQuestions, difficulty, includeOpenEnded } = body as {
            files: GenerateRequestFile[];
            numQuestions: number;
            difficulty: string;
            includeOpenEnded: boolean;
        };

        if (!files.length || !numQuestions || numQuestions < 1) {
            return NextResponse.json(
                {
                    error:
                        "At least one presentation file and a valid number of questions are required."
                },
                { status: 400 }
            );
        }

        const pdfs = await Promise.all(
            files.map(async (file) => {
                if (!file.path) {
                    throw new Error("Uploaded file is missing storage path.");
                }

                const { data: downloadData, error: downloadError } = await supabase.storage
                    .from(SOURCE_FILES_BUCKET)
                    .download(file.path);

                if (downloadError || !downloadData) {
                    throw new Error("Failed to download quiz source file from storage.");
                }

                const arrayBuffer = await downloadData.arrayBuffer();
                const base64 = Buffer.from(arrayBuffer).toString("base64");

                return {
                    base64,
                    mimeType: file.mimeType || "application/pdf"
                };
            })
        );

        const openEndedInstruction = includeOpenEnded
            ? `
        12. **Generate Open-Ended Question**: You MUST also generate one insightful, open-ended question that encourages critical thinking and goes beyond simple recall. Place this in the 'openEndedQuestion' field of the response.
        13. **Provide Recommended Answer**: For the open-ended question, you MUST provide a comprehensive 'recommendedAnswer' that serves as a model or ideal response.
    `
            : "12. **No Open-Ended Question**: Do not include the `openEndedQuestion` field in the JSON output.";

        const finalInstructionNumber = includeOpenEnded ? 14 : 13;

        const userPrompt = `
        You are an expert educator and assessment creator. Your task is to generate a high-quality quiz based on the provided presentation PDF files.
        
        The quiz must have exactly ${numQuestions} multiple-choice questions.
        The difficulty level for the questions should be: **${difficulty}**.

        **CRITICAL INSTRUCTIONS:**
        1.  **Analyze Content Structure**: First, analyze the structure of all provided presentations. Synthesize the information from all documents. Differentiate between core instructional content (like definitions, explanations, concepts) and any pre-existing example questions intended for in-class discussion.
        2.  **Focus on Core Material**: Your generated quiz questions MUST be based exclusively on the core instructional content from all provided documents. Do not base questions on metadata, introductions, or summaries unless they contain key concepts.
        3.  **Adhere to Difficulty**:
            -   **Easy**: Questions should focus on direct recall of definitions and key facts presented.
            -   **Medium**: Questions should require some interpretation or application of concepts.
            -   **Hard**: Questions should require synthesis of multiple concepts, critical analysis, or evaluation. The distractors should be very plausible and target common misconceptions.
        4.  **Generate UNIQUE Assessment Questions**: Create ${numQuestions} distinct multiple-choice questions that test understanding of the material. It is **imperative** that these questions are *new* and *different* from any example questions already present in the presentation slides. The goal is to create an assessment, not to replicate discussion prompts.
        5.  **Content Neutrality**: The questions and choices must be self-contained. Do NOT reference the presentations' structure (e.g., "In the summary slide...", "According to the first section..."). The questions should be answerable based on knowledge of the topic itself.
        6.  **Create Choices**: For each multiple-choice question, provide exactly four choices.
        7.  **Plausible Distractors**: Three of the choices must be plausible but incorrect distractors, tailored to the selected difficulty level.
        8.  **Vary Answer Length**: Critically, ensure that the length of the answer choices is not a giveaway. The correct answer should not consistently be the longest or most detailed option. Mix it up.
        9.  **Single Correct Answer**: Exactly one choice must be the correct answer.
        10. **RANDOMIZATION IS KEY**: The position of the correct answer MUST be randomized for each question. Do not follow a predictable pattern.
        11. **AVOID**: Do not use "All of the above" or "None of the above" as choices.
        ${openEndedInstruction}
        ${finalInstructionNumber}. **Output Format**: You must return the output as a single JSON object that strictly adheres to the provided JSON schema. The root object should contain a single key, "quiz".
    `;

        const pdfParts = pdfs.map((pdf) => ({
            inlineData: { data: pdf.base64, mimeType: pdf.mimeType }
        }));

        const textPart = { text: userPrompt };

        const response = await retryWithBackoff(
            () =>
                ai.models.generateContent({
                    model: "gemini-2.5-flash",
                    contents: { parts: [textPart, ...pdfParts] },
                    config: {
                        systemInstruction:
                            "You are an assessment generation expert. Your sole purpose is to create a quiz from given documents, following strict formatting, difficulty, and quality guidelines, and outputting it as a valid JSON object according to the provided schema.",
                        responseMimeType: "application/json",
                        responseSchema: quizSchema
                    }
                }),
            {
                maxRetries: 3,
                initialDelay: 2000,
                maxDelay: 10000
            }
        );

        const jsonText = response.text?.trim() ?? "";
        const parsedJson = JSON.parse(jsonText) as { quiz?: Quiz };

        if (!parsedJson.quiz || !parsedJson.quiz.questions) {
            return NextResponse.json(
                { error: "Generated JSON does not match the expected quiz structure." },
                { status: 500 }
            );
        }

        return NextResponse.json({ quiz: parsedJson.quiz });
    } catch (error) {
        console.error("Quiz API Error:", error);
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
                    : "Failed to generate quiz",
                details: errorMessage
            },
            { status: isOverloadError ? 503 : 500 }
        );
    }
}


