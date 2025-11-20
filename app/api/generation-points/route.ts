import { NextResponse } from "next/server";
import { getGenerationPoints } from "@/lib/utils/rate-limiter";

export const runtime = "nodejs";

/**
 * GET /api/generation-points
 * Returns the current generation points balance for the requesting user
 */
export async function GET(request: Request) {
    try {
        const pointsInfo = await getGenerationPoints(request);

        return NextResponse.json(
            {
                success: true,
                ...pointsInfo
            },
            {
                status: 200,
                headers: {
                    "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
                    "Pragma": "no-cache",
                    "Expires": "0"
                }
            }
        );
    } catch (error) {
        console.error("Error fetching generation points:", error);
        return NextResponse.json(
            {
                success: false,
                error: "Failed to fetch generation points",
                details: error instanceof Error ? error.message : "Unknown error"
            },
            { status: 500 }
        );
    }
}

