import { NextRequest, NextResponse } from "next/server";
import { getStardustBalance } from "@/app/actions/tetris-actions";

export async function GET(request: NextRequest) {
    try {
        const result = await getStardustBalance(request);

        if (!result.success) {
            return NextResponse.json(result, { status: 400 });
        }

        return NextResponse.json(result);
    } catch (error) {
        console.error("Get balance API error:", error);
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : "Failed to get balance"
            },
            { status: 500 }
        );
    }
}

