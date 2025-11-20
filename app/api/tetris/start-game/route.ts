import { NextRequest, NextResponse } from "next/server";
import { startTetrisGame } from "@/app/actions/tetris-actions";
import type { StartGameRequest } from "@/types";

export async function POST(request: NextRequest) {
    try {
        const body: StartGameRequest = await request.json();

        if (!body.level || body.level < 1 || body.level > 5) {
            return NextResponse.json(
                { success: false, error: "Invalid level. Must be between 1 and 5." },
                { status: 400 }
            );
        }

        const result = await startTetrisGame(request, body);

        if (!result.success) {
            return NextResponse.json(result, { status: 400 });
        }

        return NextResponse.json(result);
    } catch (error) {
        console.error("Start game API error:", error);
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : "Failed to start game"
            },
            { status: 500 }
        );
    }
}

