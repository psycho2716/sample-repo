import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";

import { createAdminClient } from "@/lib/supabase/admin";
import { retryWithBackoff } from "@/lib/utils/gemini-retry";
import { checkAndDeductGenerationPoints } from "@/lib/utils/rate-limiter";
import type { Activity, GenerateRequestFile } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const SOURCE_FILES_BUCKET = process.env.SUPABASE_SOURCE_BUCKET;

const activitySchema = {
    type: Type.OBJECT,
    properties: {
        activity: {
            type: Type.OBJECT,
            description: "The complete hands-on activity object.",
            properties: {
                title: {
                    type: Type.STRING,
                    description: "A creative and engaging title for the activity."
                },
                description: {
                    type: Type.STRING,
                    description:
                        "A brief, compelling paragraph explaining what the activity is about and its learning objectives."
                },
                materials: {
                    type: Type.ARRAY,
                    description:
                        "A list of necessary materials. These should be common and accessible items where possible.",
                    items: { type: Type.STRING }
                },
                instructions: {
                    type: Type.ARRAY,
                    description:
                        "A list of clear, step-by-step instructions to complete the activity.",
                    items: { type: Type.STRING }
                }
            },
            required: ["title", "description", "materials", "instructions"]
        }
    },
    required: ["activity"]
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
        const { files = [] } = body as { files: GenerateRequestFile[] };

        if (!files.length) {
            return NextResponse.json(
                { error: "A presentation file is required to generate an activity." },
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
                { error: "Failed to download activity source file from storage." },
                { status: 500 }
            );
        }

        const arrayBuffer = await downloadData.arrayBuffer();
        const pdfBase64 = Buffer.from(arrayBuffer).toString("base64");
        const pdfMimeType = primaryFile.mimeType || "application/pdf";

        const userPrompt = `
        You are a creative and experienced instructional designer, specializing in creating hands-on, educational activities.
        Your task is to design an engaging, practical activity based on the core concepts presented in the provided PDF document.

        **CRITICAL INSTRUCTIONS:**
        1.  **Analyze the Core Topic**: First, deeply analyze the presentation content to identify the main topic and key learning objectives.
        2.  **Determine Activity Type**:
            -   **If the topic is technology-related** (e.g., Computer Science, Programming, Databases, Networking, Software Engineering): You MUST design an activity that utilizes technology such as writing code, using a software tool, or creating a digital artifact.
            -   **If the topic is NOT technology-related**: Design a more traditional hands-on activity using simple, accessible materials.
        3.  **Point of View (POV)**: All text, including the description and instructions, MUST be written in the second person. Address the user directly using "you".
        4.  **Write Clear Instructions**: Break down the instructions into simple, sequential steps that are easy to follow. Start each step with a verb (e.g., "Open," "Create," "Write," "Run").
        5.  **Title and Description**: Give the activity a creative title and write a concise description that explains the purpose of the activity and what you will achieve.
        6.  **Materials**: For tech activities, list required software, libraries, or tools. For non-tech activities, list physical materials.
        7.  **Output Format**: You must return the output as a single JSON object that strictly adheres to the provided JSON schema. The root object must contain a single key, "activity".
    `;

        const pdfPart = {
            inlineData: { data: pdfBase64, mimeType: pdfMimeType }
        };

        const textPart = { text: userPrompt };

        const response = await retryWithBackoff(
            () =>
                ai.models.generateContent({
                    model: "gemini-2.5-flash",
                    contents: { parts: [textPart, pdfPart] },
                    config: {
                        systemInstruction:
                            "You are an instructional design expert focused on active learning. Your sole purpose is to create a single, engaging, hands-on activity from a given document, following strict formatting and quality guidelines, and outputting it as a valid JSON object according to the provided schema.",
                        responseMimeType: "application/json",
                        responseSchema: activitySchema
                    }
                }),
            {
                maxRetries: 3,
                initialDelay: 2000,
                maxDelay: 10000
            }
        );

        const jsonText = response.text?.trim() ?? "";
        const parsedJson = JSON.parse(jsonText) as { activity?: Activity };

        if (!parsedJson.activity) {
            return NextResponse.json(
                { error: "Generated JSON does not match the expected activity structure." },
                { status: 500 }
            );
        }

        return NextResponse.json({ activity: parsedJson.activity });
    } catch (error) {
        console.error("Activity API Error:", error);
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
                    : "Failed to generate activity",
                details: errorMessage
            },
            { status: isOverloadError ? 503 : 500 }
        );
    }
}


