import { NextRequest, NextResponse } from "next/server";
import { endTetrisGame } from "@/app/actions/tetris-actions";
import type { EndGameRequest } from "@/types";

export async function POST(request: NextRequest) {
    try {
        const body: EndGameRequest = await request.json();

        if (!body.sessionId) {
            return NextResponse.json(
                { success: false, error: "Session ID is required" },
                { status: 400 }
            );
        }

        const result = await endTetrisGame(request, body);

        if (!result.success) {
            return NextResponse.json(result, { status: 400 });
        }

        return NextResponse.json(result);
    } catch (error) {
        console.error("End game API error:", error);
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : "Failed to end game"
            },
            { status: 500 }
        );
    }
}
