"use client";

import React, { useState, useEffect } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StardustBalanceInfo {
    balance: number;
    totalEarned: number;
    totalSpent: number;
}

interface StardustBalanceDisplayProps {
    className?: string;
}

export function StardustBalanceDisplay({ className = "" }: StardustBalanceDisplayProps) {
    const [balanceInfo, setBalanceInfo] = useState<StardustBalanceInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchBalance = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch("/api/stardust/balance", {
                method: "GET",
                credentials: "include",
                cache: "no-store"
            });

            if (!response.ok) {
                throw new Error("Failed to fetch Stardust balance");
            }

            const data = await response.json();
            if (data.success) {
                setBalanceInfo({
                    balance: data.balance || 0,
                    totalEarned: data.totalEarned || 0,
                    totalSpent: data.totalSpent || 0
                });
            } else {
                throw new Error(data.error || "Failed to fetch Stardust balance");
            }
        } catch (err) {
            console.error("Error fetching Stardust balance:", err);
            setError(err instanceof Error ? err.message : "Unknown error");
            // Set default values on error
            setBalanceInfo(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Fetch balance on mount
        fetchBalance();

        // Listen for custom event to refresh balance after earning Stardust
        const handleStardustUpdate = () => {
            fetchBalance();
        };
        window.addEventListener("stardust-updated", handleStardustUpdate);

        // Refresh balance every 30 seconds
        const refreshInterval = setInterval(() => {
            fetchBalance();
        }, 30000);

        return () => {
            clearInterval(refreshInterval);
            window.removeEventListener("stardust-updated", handleStardustUpdate);
        };
    }, []);

    if (loading && !balanceInfo) {
        return (
            <div
                className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background/60 border border-border backdrop-blur-sm",
                    className
                )}
            >
                <Star className="w-4 h-4 text-yellow-500" />
                <span className="text-xs font-medium text-muted-foreground hidden sm:inline">
                    Stardust:
                </span>
                <div className="w-10 h-4 bg-muted/50 rounded animate-pulse"></div>
            </div>
        );
    }

    if (error && !balanceInfo) {
        return null; // Don't show anything on error
    }

    if (!balanceInfo) {
        return null;
    }

    return (
        <div
            className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background/60 border border-border backdrop-blur-sm",
                className
            )}
            title={`Stardust Balance: ${balanceInfo.balance.toLocaleString()}. Total Earned: ${balanceInfo.totalEarned.toLocaleString()}.`}
        >
            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            <span className="text-xs font-medium text-muted-foreground hidden sm:inline">
                Stardust:
            </span>
            <span className="text-sm font-semibold text-yellow-500">
                {balanceInfo.balance.toLocaleString()}
            </span>
        </div>
    );
}

