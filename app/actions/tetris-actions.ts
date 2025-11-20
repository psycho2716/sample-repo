import { createAdminClient } from "@/lib/supabase/admin";
import type { NextRequest } from "next/server";
import type {
    StartGameRequest,
    StartGameResponse,
    EndGameRequest,
    EndGameResponse,
    RewardBreakdown
} from "@/types";

/**
 * Get client IP from request
 */
function getClientIP(request: NextRequest): string {
    const forwarded = request.headers.get("x-forwarded-for");
    return forwarded
        ? forwarded.split(",")[0].trim()
        : request.headers.get("x-real-ip") || "unknown";
}

/**
 * Start a new Tetris game session
 */
export async function startTetrisGame(
    request: NextRequest,
    data: StartGameRequest
): Promise<StartGameResponse> {
    try {
        const supabase = createAdminClient();

        // Get client IP
        const ipAddress = getClientIP(request);

        // Validate level
        if (data.level < 1 || data.level > 5) {
            return {
                success: false,
                error: "Invalid level. Must be between 1 and 5."
            };
        }

        // Create game session
        const { data: session, error: sessionError } = await supabase
            .from("tetris_game_sessions")
            .insert({
                ip_address: ipAddress,
                level: data.level,
                score: 0,
                lines_cleared: 0,
                max_combo: 0,
                game_duration: 0,
                stardust_earned: 0,
                completed: false,
                game_state: null
            })
            .select()
            .single();

        if (sessionError || !session) {
            console.error("Error creating game session:", sessionError);
            return {
                success: false,
                error: "Failed to start game session"
            };
        }

        // Get level config for response
        const levelConfigs = [
            { id: 1, speed: 800, startingHeight: 0 },
            { id: 2, speed: 500, startingHeight: 3 },
            { id: 3, speed: 300, startingHeight: 5 },
            { id: 4, speed: 200, startingHeight: 7 },
            { id: 5, speed: 100, startingHeight: 9 }
        ];

        const levelConfig = levelConfigs.find((l) => l.id === data.level) || levelConfigs[0];

        return {
            success: true,
            sessionId: session.id,
            level: data.level,
            startingHeight: levelConfig.startingHeight,
            fallSpeed: levelConfig.speed
        };
    } catch (error) {
        console.error("Start game error:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Failed to start game"
        };
    }
}

/**
 * End a Tetris game session and award Stardust
 */
export async function endTetrisGame(
    request: NextRequest,
    data: EndGameRequest
): Promise<EndGameResponse> {
    try {
        const supabase = createAdminClient();

        // Get client IP
        const ipAddress = getClientIP(request);

        // Get game session
        const { data: session, error: sessionError } = await supabase
            .from("tetris_game_sessions")
            .select("*")
            .eq("id", data.sessionId)
            .eq("ip_address", ipAddress)
            .single();

        if (sessionError || !session) {
            console.error("Error fetching game session:", sessionError);
            return {
                success: false,
                error: "Game session not found"
            };
        }

        // Calculate reward (using the same logic as client, but server-side for security)
        const reward = calculateStardustReward(
            session.level,
            data.score,
            data.maxCombo,
            data.completed
        );

        // Update game session
        const { error: updateError } = await supabase
            .from("tetris_game_sessions")
            .update({
                score: data.score,
                lines_cleared: data.linesCleared,
                max_combo: data.maxCombo,
                game_duration: data.gameDuration,
                stardust_earned: reward.total,
                completed: data.completed,
                game_state: data.gameState || null,
                updated_at: new Date().toISOString()
            })
            .eq("id", data.sessionId);

        if (updateError) {
            console.error("Error updating game session:", updateError);
            return {
                success: false,
                error: "Failed to update game session"
            };
        }

        // Award Stardust
        const { data: balanceData, error: balanceError } = await supabase.rpc(
            "award_stardust",
            {
                p_ip_address: ipAddress,
                p_amount: reward.total,
                p_source: `tetris_level_${session.level}`,
                p_reference_id: data.sessionId
            }
        );

        if (balanceError) {
            console.error("Error awarding stardust:", balanceError);
            return {
                success: false,
                error: "Failed to award Stardust"
            };
        }

        return {
            success: true,
            stardustEarned: reward.total,
            newBalance: balanceData || 0,
            rewardBreakdown: reward
        };
    } catch (error) {
        console.error("End game error:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Failed to end game"
        };
    }
}

/**
 * Calculate Stardust reward (server-side for security)
 */
function calculateStardustReward(
    levelId: number,
    score: number,
    maxCombo: number,
    completed: boolean
): RewardBreakdown {
    const levelConfigs = [
        { id: 1, rewardRange: [50, 150] },
        { id: 2, rewardRange: [150, 300] },
        { id: 3, rewardRange: [300, 500] },
        { id: 4, rewardRange: [500, 1000] },
        { id: 5, rewardRange: [1000, 2000] }
    ];

    const levelConfig = levelConfigs.find((l) => l.id === levelId) || levelConfigs[0];
    const [min, max] = levelConfig.rewardRange;

    const baseReward = Math.floor(Math.random() * (max - min + 1)) + min;
    const scoreBonus = Math.min(Math.floor(score / 1000), 200);
    const comboBonus = Math.min(maxCombo * 10, 100);
    const randomBonus = Math.floor(Math.random() * 51);
    const completionBonus = completed ? 50 : 0;

    return {
        baseReward,
        scoreBonus,
        comboBonus,
        randomBonus,
        completionBonus,
        total: baseReward + scoreBonus + comboBonus + randomBonus + completionBonus
    };
}

/**
 * Get Stardust balance for current IP
 */
export async function getStardustBalance(request: NextRequest) {
    try {
        const supabase = createAdminClient();

        // Get client IP
        const ipAddress = getClientIP(request);

        const { data, error } = await supabase.rpc("get_stardust_balance", {
            p_ip_address: ipAddress
        });

        if (error) {
            console.error("Error fetching stardust balance:", error);
            return {
                success: false,
                error: "Failed to fetch balance"
            };
        }

        const balance = data?.[0] || { balance: 0, total_earned: 0, total_spent: 0 };

        // Get recent transactions
        const { data: transactions } = await supabase
            .from("stardust_transactions")
            .select("*")
            .eq("ip_address", ipAddress)
            .order("created_at", { ascending: false })
            .limit(10);

        return {
            success: true,
            balance: balance.balance,
            totalEarned: balance.total_earned,
            totalSpent: balance.total_spent,
            recentTransactions: transactions || []
        };
    } catch (error) {
        console.error("Get balance error:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Failed to get balance"
        };
    }
}

