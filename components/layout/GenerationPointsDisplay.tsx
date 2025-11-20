"use client";

import React, { useState, useEffect } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface GenerationPointsInfo {
    remainingPoints: number;
    totalPoints: number;
    pointsPerGeneration: number;
    availableGenerations: number;
    resetAt: number;
    windowMinutes: number;
}

interface GenerationPointsDisplayProps {
    className?: string;
}

export function GenerationPointsDisplay({ className = "" }: GenerationPointsDisplayProps) {
    const [pointsInfo, setPointsInfo] = useState<GenerationPointsInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [resetAtTimestamp, setResetAtTimestamp] = useState<number | null>(null);
    const [timeUntilReset, setTimeUntilReset] = useState<string | null>(null);

    const fetchPoints = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch("/api/generation-points", {
                method: "GET",
                credentials: "include",
                cache: "no-store"
            });

            if (!response.ok) {
                throw new Error("Failed to fetch generation points");
            }

            const data = await response.json();
            if (data.success) {
                setPointsInfo(data);
                // Store the initial resetAt timestamp - only set it once or if it changes (timer reset)
                if (resetAtTimestamp === null || resetAtTimestamp !== data.resetAt) {
                    setResetAtTimestamp(data.resetAt);
                }
            } else {
                throw new Error(data.error || "Failed to fetch generation points");
            }
        } catch (err) {
            console.error("Error fetching generation points:", err);
            setError(err instanceof Error ? err.message : "Unknown error");
            // Set default values on error
            setPointsInfo(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Fetch points on mount
        fetchPoints();

        // Refresh points every 30 seconds to update remaining points
        const refreshInterval = setInterval(() => {
            fetchPoints();
        }, 30000);

        // Listen for custom event to refresh points after generation
        const handleGenerationComplete = () => {
            fetchPoints();
        };
        window.addEventListener("generation-complete", handleGenerationComplete);

        return () => {
            clearInterval(refreshInterval);
            window.removeEventListener("generation-complete", handleGenerationComplete);
        };
    }, []);

    // Real-time countdown timer - updates every second
    useEffect(() => {
        if (!resetAtTimestamp) {
            setTimeUntilReset(null);
            return;
        }

        const updateTimer = () => {
            const now = Date.now();
            const resetAt = resetAtTimestamp;
            const secondsUntilReset = Math.max(0, Math.ceil((resetAt - now) / 1000));

            if (secondsUntilReset <= 0) {
                setTimeUntilReset("Resetting...");
                // Refresh points when timer expires
                fetchPoints().catch((err) => {
                    console.error("Error refreshing points after timer expiry:", err);
                });
                return;
            }

            const totalMinutes = Math.floor(secondsUntilReset / 60);
            const seconds = secondsUntilReset % 60;

            // If more than 60 minutes, show hours and minutes
            if (totalMinutes >= 60) {
                const hours = Math.floor(totalMinutes / 60);
                const minutes = totalMinutes % 60;
                setTimeUntilReset(`${hours}h ${minutes}m`);
            } else if (totalMinutes > 0) {
                // If less than 60 minutes, show minutes and seconds
                setTimeUntilReset(`${totalMinutes}m ${seconds}s`);
            } else {
                // If less than 1 minute, show only seconds
                setTimeUntilReset(`${seconds}s`);
            }
        };

        // Update immediately
        updateTimer();

        // Update every second
        const timerInterval = setInterval(updateTimer, 1000);

        return () => {
            clearInterval(timerInterval);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [resetAtTimestamp]);

    // Calculate reset time (fallback if timeUntilReset is not set yet)
    const getResetTime = () => {
        if (timeUntilReset) return timeUntilReset;

        if (!pointsInfo || !resetAtTimestamp) return null;

        const now = Date.now();
        const resetAt = resetAtTimestamp;
        const secondsUntilReset = Math.max(0, Math.ceil((resetAt - now) / 1000));

        if (secondsUntilReset <= 0) {
            return "Resetting...";
        }

        const totalMinutes = Math.floor(secondsUntilReset / 60);
        const seconds = secondsUntilReset % 60;

        // If more than 60 minutes, show hours and minutes
        if (totalMinutes >= 60) {
            const hours = Math.floor(totalMinutes / 60);
            const minutes = totalMinutes % 60;
            return `${hours}h ${minutes}m`;
        }

        // If less than 60 minutes, show minutes and seconds
        if (totalMinutes > 0) {
            return `${totalMinutes}m ${seconds}s`;
        }

        // If less than 1 minute, show only seconds
        return `${seconds}s`;
    };

    // Calculate percentage for progress bar
    const getPercentage = () => {
        if (!pointsInfo) return 0;
        return Math.round((pointsInfo.remainingPoints / pointsInfo.totalPoints) * 100);
    };

    // Determine color based on remaining points
    const getPointColor = () => {
        if (!pointsInfo) return "text-gray-500";
        const percentage = getPercentage();
        if (percentage >= 50) return "text-green-500";
        if (percentage >= 25) return "text-yellow-500";
        return "text-red-500";
    };

    if (loading && !pointsInfo) {
        return (
            <div
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background/60 border border-border backdrop-blur-sm ${className}`}
            >
                {/* Points display skeleton */}
                <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-cyan-500" />
                    <span className="text-xs font-medium text-muted-foreground hidden sm:inline">
                        Stardust:
                    </span>

                    {/* Points number skeleton - matches text-sm */}
                    <div className="w-10 h-4 bg-muted/50 rounded animate-pulse"></div>
                </div>

                {/* Progress bar skeleton - hidden on small screens, matches actual progress bar */}
                <div className="hidden md:block w-16 h-1.5 bg-border rounded-full overflow-hidden">
                    <div className="w-full h-full bg-muted/50 rounded-full animate-pulse"></div>
                </div>

                {/* Timer skeleton - hidden on smaller screens, matches actual timer layout */}
                <div className="hidden xl:flex items-center gap-1">
                    <div className="w-12 h-3 bg-muted/50 rounded animate-pulse"></div>
                    <div className="w-12 h-3 bg-muted/50 rounded animate-pulse"></div>
                </div>
            </div>
        );
    }

    if (error && !pointsInfo) {
        return null; // Don't show anything on error
    }

    if (!pointsInfo) {
        return null;
    }

    const resetTime = getResetTime();
    const percentage = getPercentage();
    const pointColor = getPointColor();

    return (
        <div
            className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background/60 border border-border backdrop-blur-sm",
                className
            )}
            title={`Generation Points: ${pointsInfo.remainingPoints} / ${pointsInfo.totalPoints}. Resets in ${resetTime || "soon"}.`}
        >
            <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-cyan-500" />
                <span className="text-xs font-medium text-muted-foreground hidden sm:inline">
                    Stardust:
                </span>
                <span className={`text-sm font-semibold ${pointColor}`}>
                    {pointsInfo.remainingPoints.toLocaleString()}
                </span>
            </div>

            {/* Progress bar */}
            <div className="hidden md:block w-16 h-1.5 bg-border rounded-full overflow-hidden">
                <div
                    className={`h-full transition-all duration-300 ${
                        percentage >= 50
                            ? "bg-gradient-to-r from-green-500 to-emerald-500"
                            : percentage >= 25
                              ? "bg-gradient-to-r from-yellow-500 to-orange-500"
                              : "bg-gradient-to-r from-red-500 to-rose-500"
                    }`}
                    style={{ width: `${percentage}%` }}
                />
            </div>

            {/* Reset timer */}
            {resetTime && (
                <div className="hidden xl:flex items-center gap-1">
                    <span className="text-xs text-muted-foreground">Resets in:</span>
                    <span className="text-xs font-medium text-muted-foreground">{resetTime}</span>
                </div>
            )}
        </div>
    );
}
