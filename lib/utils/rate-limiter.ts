import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Generation points system configuration
 * These values can be overridden via environment variables
 */
const DEFAULT_POINTS_PER_GENERATION = 1820; // Points cost per generation
const DEFAULT_TOTAL_POINTS_PER_WINDOW = 10920; // Total points available per window (6 generations * 1820 points)
const DEFAULT_WINDOW_MINUTES = 60; // 1 hour default duration
const DEFAULT_WINDOW_MS = DEFAULT_WINDOW_MINUTES * 60 * 1000; // Convert to milliseconds

// Get points per generation from environment or use default
const POINTS_PER_GENERATION = parseInt(
    process.env.AI_GENERATION_POINTS_PER_REQUEST || String(DEFAULT_POINTS_PER_GENERATION),
    10
);

// Get total points per window from environment or use default
// This determines how many points users get when their points reset
const TOTAL_POINTS_PER_WINDOW = parseInt(
    process.env.AI_GENERATION_TOTAL_POINTS || String(DEFAULT_TOTAL_POINTS_PER_WINDOW),
    10
);

// Get window duration: prioritize minutes (more user-friendly), then milliseconds, then default
let WINDOW_MS: number;
if (process.env.AI_RATE_LIMIT_WINDOW_MINUTES) {
    // User-friendly: set duration in minutes
    const windowMinutes = parseFloat(process.env.AI_RATE_LIMIT_WINDOW_MINUTES);
    WINDOW_MS = Math.round(windowMinutes * 60 * 1000);
} else if (process.env.AI_RATE_LIMIT_WINDOW_MS) {
    // Precise control: set duration in milliseconds
    WINDOW_MS = parseInt(process.env.AI_RATE_LIMIT_WINDOW_MS, 10);
} else {
    // Default: 8 hours
    WINDOW_MS = DEFAULT_WINDOW_MS;
}

/**
 * Generation points database entry
 */
interface GenerationPointsEntry {
    id: string;
    ip_address: string;
    remaining_points: number;
    reset_at: number; // Stored as BigInt (milliseconds)
    created_at: string;
    updated_at: string;
}

/**
 * Get client IP address from request headers
 * Handles various proxy scenarios (Vercel, Cloudflare, etc.)
 */
function getClientIP(request: Request): string {
    // Try common headers in order of preference
    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) {
        // x-forwarded-for can contain multiple IPs, take the first one (original client)
        const firstIP = forwarded.split(",")[0]?.trim();
        if (firstIP && isValidIP(firstIP)) {
            return firstIP;
        }
    }

    const realIP = request.headers.get("x-real-ip");
    if (realIP && isValidIP(realIP)) {
        return realIP;
    }

    const cfConnectingIP = request.headers.get("cf-connecting-ip"); // Cloudflare
    if (cfConnectingIP && isValidIP(cfConnectingIP)) {
        return cfConnectingIP;
    }

    const forwardedIP = request.headers.get("x-forwarded-ip");
    if (forwardedIP && isValidIP(forwardedIP)) {
        return forwardedIP;
    }

    // Fallback: try to extract from connection if available
    // This is a last resort and may not work in all environments
    throw new Error("Unable to determine client IP address from request headers");
}

/**
 * Validate IP address format (IPv4 or IPv6)
 */
function isValidIP(ip: string): boolean {
    // Basic IPv4 validation
    const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}$/;
    if (ipv4Regex.test(ip)) {
        const parts = ip.split(".");
        return parts.every((part) => {
            const num = parseInt(part, 10);
            return num >= 0 && num <= 255;
        });
    }

    // Basic IPv6 validation (simplified)
    const ipv6Regex = /^([0-9a-fA-F]{0,4}:){2,7}[0-9a-fA-F]{0,4}$/;
    return ipv6Regex.test(ip);
}

/**
 * Get or create generation points entry for an IP address
 * If entry exists but is expired, reset it to full points
 * 
 * This function ensures that the timer starts when the user first accesses ANY AI feature:
 * - If no entry exists, creates one with reset_at = currentTime + WINDOW_MS (timer starts now)
 * - If entry exists and is not expired, returns it unchanged (preserves original timer)
 * - If entry exists but is expired, resets it with new reset_at (new timer starts)
 * 
 * This guarantees that the first API call (from any feature) initializes the timer,
 * and subsequent calls (even from different features) preserve the original timer.
 */
async function getOrCreatePointsEntry(
    ipAddress: string,
    currentTime: number
): Promise<GenerationPointsEntry> {
    const supabase = createAdminClient();

    // First, try to get existing entry
    const { data: existingEntry, error: fetchError } = await supabase
        .from("generation_points")
        .select("*")
        .eq("ip_address", ipAddress)
        .single();

    // If entry exists and is not expired, return it unchanged
    // This preserves the original timer start time across navigations
    if (existingEntry && !fetchError) {
        const resetAt = Number(existingEntry.reset_at);
        if (resetAt > currentTime) {
            // Entry exists and timer is still active - return as-is to preserve original timer
            return existingEntry as GenerationPointsEntry;
        }

        // Entry expired, reset it to full points
        const newResetAt = currentTime + WINDOW_MS;
        const { data: updatedEntry, error: updateError } = await supabase
            .from("generation_points")
            .update({
                remaining_points: TOTAL_POINTS_PER_WINDOW,
                reset_at: newResetAt.toString()
            })
            .eq("ip_address", ipAddress)
            .select()
            .single();

        if (updateError || !updatedEntry) {
            console.error("Error resetting expired generation points:", updateError);
            // Fallback: return full points even if update fails
            return {
                id: existingEntry.id,
                ip_address: ipAddress,
                remaining_points: TOTAL_POINTS_PER_WINDOW,
                reset_at: newResetAt,
                created_at: existingEntry.created_at,
                updated_at: new Date().toISOString()
            };
        }

        return updatedEntry as GenerationPointsEntry;
    }

    // Entry doesn't exist, create new one with full points
    // This is the FIRST VISIT - timer starts now (reset_at = currentTime + WINDOW_MS)
    const resetAt = currentTime + WINDOW_MS;
    const { data: newEntry, error: insertError } = await supabase
        .from("generation_points")
        .insert({
            ip_address: ipAddress,
            remaining_points: TOTAL_POINTS_PER_WINDOW,
            reset_at: resetAt.toString()
        })
        .select()
        .single();

    if (insertError || !newEntry) {
        // If insert fails (e.g., race condition), try to fetch again
        const { data: raceEntry } = await supabase
            .from("generation_points")
            .select("*")
            .eq("ip_address", ipAddress)
            .single();

        if (raceEntry) {
            const resetAtValue = Number(raceEntry.reset_at);
            if (resetAtValue > currentTime) {
                return raceEntry as GenerationPointsEntry;
            }
            // Race entry is also expired, reset it
            const newResetAt = currentTime + WINDOW_MS;
            const { data: updatedRaceEntry } = await supabase
                .from("generation_points")
                .update({
                    remaining_points: TOTAL_POINTS_PER_WINDOW,
                    reset_at: newResetAt.toString()
                })
                .eq("ip_address", ipAddress)
                .select()
                .single();

            if (updatedRaceEntry) {
                return updatedRaceEntry as GenerationPointsEntry;
            }
        }

        console.error("Error creating generation points entry:", insertError);
        throw new Error("Failed to initialize generation points for IP address");
    }

    return newEntry as GenerationPointsEntry;
}

/**
 * Atomically deduct points from an IP address
 * Uses database-level atomic operation to prevent race conditions
 */
async function deductPointsAtomically(
    ipAddress: string,
    pointsToDeduct: number,
    currentTime: number
): Promise<{ success: boolean; remainingPoints: number; resetAt: number } | null> {
    const supabase = createAdminClient();

    // Use atomic update with condition to ensure we have enough points
    // This prevents race conditions where multiple requests try to deduct simultaneously
    const { data: entry } = await supabase
        .from("generation_points")
        .select("remaining_points, reset_at")
        .eq("ip_address", ipAddress)
        .single();

    if (!entry) {
        // Entry doesn't exist, should have been created by getOrCreatePointsEntry
        // But handle gracefully
        const resetAt = currentTime + WINDOW_MS;
        const { data: newEntry } = await supabase
            .from("generation_points")
            .insert({
                ip_address: ipAddress,
                remaining_points: TOTAL_POINTS_PER_WINDOW,
                reset_at: resetAt.toString()
            })
            .select()
            .single();

        if (!newEntry) {
            return null;
        }

        // Now deduct from new entry
        const newRemaining = TOTAL_POINTS_PER_WINDOW - pointsToDeduct;
        const { data: updatedEntry } = await supabase
            .from("generation_points")
            .update({
                remaining_points: newRemaining
            })
            .eq("ip_address", ipAddress)
            .gte("remaining_points", pointsToDeduct) // Ensure we have enough points
            .select("remaining_points, reset_at")
            .single();

        if (updatedEntry) {
            return {
                success: true,
                remainingPoints: updatedEntry.remaining_points,
                resetAt: Number(updatedEntry.reset_at)
            };
        }
        return null;
    }

    // Check if entry is expired and needs reset
    const resetAt = Number(entry.reset_at);
    if (resetAt <= currentTime) {
        // Reset points first
        const newResetAt = currentTime + WINDOW_MS;
        const { data: resetEntry } = await supabase
            .from("generation_points")
            .update({
                remaining_points: TOTAL_POINTS_PER_WINDOW,
                reset_at: newResetAt.toString()
            })
            .eq("ip_address", ipAddress)
            .select("remaining_points, reset_at")
            .single();

        if (!resetEntry) {
            return null;
        }

        // Now deduct from reset entry
        const newRemaining = TOTAL_POINTS_PER_WINDOW - pointsToDeduct;
        const { data: updatedEntry } = await supabase
            .from("generation_points")
            .update({
                remaining_points: newRemaining
            })
            .eq("ip_address", ipAddress)
            .gte("remaining_points", pointsToDeduct)
            .select("remaining_points, reset_at")
            .single();

        if (updatedEntry) {
            return {
                success: true,
                remainingPoints: updatedEntry.remaining_points,
                resetAt: Number(updatedEntry.reset_at)
            };
        }
        return null;
    }

    // Check if we have enough points
    if (entry.remaining_points < pointsToDeduct) {
        return {
            success: false,
            remainingPoints: entry.remaining_points,
            resetAt
        };
    }

    // Atomically deduct points using conditional update
    const newRemaining = entry.remaining_points - pointsToDeduct;
    const { data: updatedEntry, error: updateError } = await supabase
        .from("generation_points")
        .update({
            remaining_points: newRemaining
        })
        .eq("ip_address", ipAddress)
        .gte("remaining_points", pointsToDeduct) // Atomic check: only update if we had enough points
        .select("remaining_points, reset_at")
        .single();

    if (updateError || !updatedEntry) {
        // Update failed, likely due to concurrent deduction or insufficient points
        // Re-fetch to get current state
        const { data: currentEntry } = await supabase
            .from("generation_points")
            .select("remaining_points, reset_at")
            .eq("ip_address", ipAddress)
            .single();

        if (currentEntry) {
            return {
                success: currentEntry.remaining_points >= pointsToDeduct,
                remainingPoints: currentEntry.remaining_points,
                resetAt: Number(currentEntry.reset_at)
            };
        }
        return null;
    }

    return {
        success: true,
        remainingPoints: updatedEntry.remaining_points,
        resetAt: Number(updatedEntry.reset_at)
    };
}

/**
 * Get feature generation cost from database based on route path
 * @param routePath - The route path (e.g., "/quiz-generator", "/tos-generator")
 * @returns The generation cost for the feature, or default if not found
 */
export async function getFeatureGenerationCost(routePath: string): Promise<number> {
    const supabase = createAdminClient();

    try {
        // Map API routes to feature href paths
        const routeToHrefMap: Record<string, string> = {
            "/api/quiz": "/quiz-generator",
            "/api/generate": "/tos-generator",
            "/api/presentation": "/presentation-generator",
            "/api/activity": "/activity-generator"
        };

        // Get the href from route path
        const href = routeToHrefMap[routePath] || routePath.replace("/api", "");

        const { data: feature, error } = await supabase
            .from("features")
            .select("generation_cost")
            .eq("href", href)
            .single();

        if (error || !feature || !feature.generation_cost) {
            // Fallback to default if feature not found or cost not set
            console.warn(
                `Feature not found for route ${routePath} or cost not set, using default: ${POINTS_PER_GENERATION}`
            );
            return POINTS_PER_GENERATION;
        }

        return feature.generation_cost;
    } catch (error) {
        console.error("Error fetching feature generation cost:", error);
        // Fallback to default on error
        return POINTS_PER_GENERATION;
    }
}

/**
 * Check if user has enough generation points and deduct them
 * @param request - The incoming request
 * @param pointsRequired - Optional: specific points required for this generation. If not provided, uses default POINTS_PER_GENERATION
 * @returns null if allowed, or a NextResponse with error if insufficient points
 */
export async function checkAndDeductGenerationPoints(
    request: Request,
    pointsRequired?: number
): Promise<NextResponse | null> {
    let clientIP: string;
    try {
        clientIP = getClientIP(request);
    } catch (error) {
        console.error("Failed to extract client IP:", error);
        return NextResponse.json(
            {
                error: "Unable to determine client IP address. Please ensure your request includes proper headers."
            },
            { status: 400 }
        );
    }

    const now = Date.now();

    try {
        // Get feature-specific cost if not provided
        let cost = pointsRequired;
        if (cost === undefined) {
            // Extract route path from request URL
            const url = new URL(request.url);
            const routePath = url.pathname;
            cost = await getFeatureGenerationCost(routePath);
        }

        // Ensure entry exists (get or create)
        await getOrCreatePointsEntry(clientIP, now);

        // Atomically deduct points with feature-specific cost
        const result = await deductPointsAtomically(clientIP, cost, now);

        if (!result) {
            console.error("Failed to process generation points deduction");
            return NextResponse.json(
                {
                    error: "Failed to process generation request. Please try again."
                },
                { status: 500 }
            );
        }

        if (!result.success) {
            // Insufficient points
            const retryAfter = Math.max(0, Math.ceil((result.resetAt - now) / 1000));
            const availableGenerations = Math.floor(result.remainingPoints / cost);

            return NextResponse.json(
                {
                    error: `Insufficient generation points. You need ${cost} points for this generation, but you only have ${result.remainingPoints} points remaining (${availableGenerations} generations). Your points will reset in ${Math.ceil(retryAfter / 60)} minutes.`,
                    remainingPoints: result.remainingPoints,
                    pointsRequired: cost,
                    retryAfter,
                    resetAt: result.resetAt
                },
                {
                    status: 429,
                    headers: {
                        "Retry-After": String(retryAfter),
                        "X-Generation-Points-Remaining": String(result.remainingPoints),
                        "X-Generation-Points-Required": String(cost),
                        "X-Generation-Points-Total": String(TOTAL_POINTS_PER_WINDOW),
                        "X-Generation-Points-Reset": String(result.resetAt)
                    }
                }
            );
        }

        // Successfully deducted points, allow the request
        return null;
    } catch (error) {
        console.error("Error in checkAndDeductGenerationPoints:", error);
        return NextResponse.json(
            {
                error: "An error occurred while processing generation points. Please try again."
            },
            { status: 500 }
        );
    }
}

/**
 * Get current generation points for a user
 * @param request - The incoming request
 * @returns Object with points information
 */
export async function getGenerationPoints(request: Request): Promise<{
    remainingPoints: number;
    totalPoints: number;
    pointsPerGeneration: number;
    availableGenerations: number;
    resetAt: number;
    windowMinutes: number;
}> {
    let clientIP: string;
    try {
        clientIP = getClientIP(request);
    } catch (error) {
        console.error("Failed to extract client IP:", error);
        // Return full points as fallback if IP can't be determined
        return {
            remainingPoints: TOTAL_POINTS_PER_WINDOW,
            totalPoints: TOTAL_POINTS_PER_WINDOW,
            pointsPerGeneration: POINTS_PER_GENERATION,
            availableGenerations: Math.floor(TOTAL_POINTS_PER_WINDOW / POINTS_PER_GENERATION),
            resetAt: Date.now() + WINDOW_MS,
            windowMinutes: Math.floor(WINDOW_MS / 60000)
        };
    }

    const now = Date.now();

    try {
        // Use getOrCreatePointsEntry to ensure entry exists and timer starts properly
        // This function handles the first visit correctly:
        // - If entry doesn't exist: Creates it with timer starting now
        // - If entry exists: Returns existing entry with original timer preserved
        // This ensures the timer starts when user first accesses ANY AI feature
        // (TOS generator, Quiz generator, Presentation generator, Activity generator)
        const entry = await getOrCreatePointsEntry(clientIP, now);

        const resetAt = Number(entry.reset_at);

        return {
            remainingPoints: entry.remaining_points,
            totalPoints: TOTAL_POINTS_PER_WINDOW,
            pointsPerGeneration: POINTS_PER_GENERATION,
            availableGenerations: Math.floor(entry.remaining_points / POINTS_PER_GENERATION),
            resetAt,
            windowMinutes: Math.floor(WINDOW_MS / 60000)
        };
    } catch (error) {
        console.error("Error getting generation points:", error);
        // Return full points as fallback on error
        return {
            remainingPoints: TOTAL_POINTS_PER_WINDOW,
            totalPoints: TOTAL_POINTS_PER_WINDOW,
            pointsPerGeneration: POINTS_PER_GENERATION,
            availableGenerations: Math.floor(TOTAL_POINTS_PER_WINDOW / POINTS_PER_GENERATION),
            resetAt: now + WINDOW_MS,
            windowMinutes: Math.floor(WINDOW_MS / 60000)
        };
    }
}

/**
 * Get current generation points configuration
 * Useful for debugging or displaying to users
 */
export function getGenerationPointsConfig() {
    // Calculate available generations dynamically from total points
    const availableGenerations = Math.floor(TOTAL_POINTS_PER_WINDOW / POINTS_PER_GENERATION);

    return {
        pointsPerGeneration: POINTS_PER_GENERATION,
        totalPointsPerWindow: TOTAL_POINTS_PER_WINDOW,
        availableGenerations,
        windowMs: WINDOW_MS,
        windowMinutes: Math.floor(WINDOW_MS / 60000)
    };
}

/**
 * Clean up expired entries from database
 * This can be called periodically or as a scheduled task
 */
export async function cleanupExpiredEntries(): Promise<{ deleted: number }> {
    const now = Date.now();
    const supabase = createAdminClient();

    const { count, error } = await supabase
        .from("generation_points")
        .delete()
        .lt("reset_at", now.toString());

    if (error) {
        console.error("Error cleaning up expired generation points:", error);
        return { deleted: 0 };
    }

    return { deleted: count || 0 };
}

// Legacy function name for backward compatibility
export const checkRateLimit = checkAndDeductGenerationPoints;
