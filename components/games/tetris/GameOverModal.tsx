"use client";

import React, { useEffect, useState } from "react";
import type { GameState, RewardBreakdown } from "@/types";
import { RefreshCw, Home, Star } from "lucide-react";
import { useRouter } from "next/navigation";

interface Props {
    gameState: GameState;
    reward: RewardBreakdown | null;
    sessionId: string | null;
    gameDuration: number;
    onRestart: () => void;
    onHome: () => void;
}

export const GameOverModal: React.FC<Props> = ({
    gameState,
    reward,
    sessionId,
    gameDuration,
    onRestart,
    onHome
}) => {
    const [animatedTotal, setAnimatedTotal] = useState(0);
    const [isAwarding, setIsAwarding] = useState(true);
    const [awardError, setAwardError] = useState<string | null>(null);
    const router = useRouter();

    useEffect(() => {
        if (reward && sessionId) {
            // Award Stardust via API
            const awardStardust = async () => {
                try {
                    setIsAwarding(true);
                    const response = await fetch("/api/tetris/end-game", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            sessionId,
                            score: gameState.score,
                            linesCleared: gameState.lines,
                            maxCombo: gameState.maxCombo,
                            gameDuration,
                            completed: gameState.gameWon,
                            gameState: {
                                board: [],
                                finalLevel: gameState.level
                            }
                        })
                    });

                    const data = await response.json();

                    if (!data.success) {
                        setAwardError(data.error || "Failed to award Stardust");
                    } else {
                        // Trigger refresh of Stardust balance display
                        window.dispatchEvent(new CustomEvent("stardust-updated"));
                    }
                } catch (error) {
                    console.error("Error awarding Stardust:", error);
                    setAwardError("Failed to connect to server");
                } finally {
                    setIsAwarding(false);
                }
            };

            awardStardust();
        }
    }, [reward, sessionId, gameState, gameDuration]);

    useEffect(() => {
        if (reward && !isAwarding) {
            let start = 0;
            const end = reward.total;
            const duration = 2000;
            const incrementTime = 20;
            const steps = duration / incrementTime;
            const stepValue = end / steps;

            const timer = setInterval(() => {
                start += stepValue;
                if (start >= end) {
                    setAnimatedTotal(end);
                    clearInterval(timer);
                } else {
                    setAnimatedTotal(Math.floor(start));
                }
            }, incrementTime);

            return () => clearInterval(timer);
        }
    }, [reward, isAwarding]);

    if (!reward) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md" />

            <div className="relative bg-slate-800 border border-slate-600 rounded-2xl p-8 max-w-md w-full shadow-2xl shadow-cyan-500/20 animate-[bounce-short_0.5s_ease-out]">
                <div className="text-center mb-8">
                    <h2
                        className={`text-4xl font-black mb-2 ${
                            gameState.gameWon ? "text-green-400" : "text-slate-200"
                        }`}
                    >
                        {gameState.gameWon ? "LEVEL CLEARED!" : "GAME OVER"}
                    </h2>
                    <p className="text-slate-400">Good effort! Here are your rewards.</p>
                </div>

                <div className="bg-slate-900/50 rounded-xl p-6 mb-8 border border-slate-700/50">
                    <div className="flex flex-col items-center justify-center mb-6">
                        <div className="relative">
                            <Star
                                size={64}
                                className="text-yellow-400 fill-yellow-400 animate-pulse-fast"
                            />
                            <div className="absolute inset-0 animate-ping opacity-30">
                                <Star size={64} className="text-yellow-200 fill-yellow-200" />
                            </div>
                        </div>
                        {isAwarding ? (
                            <div className="text-5xl font-mono font-bold text-slate-400 mt-2">
                                Awarding...
                            </div>
                        ) : (
                            <>
                                <div className="text-5xl font-mono font-bold text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-yellow-600 mt-2">
                                    {animatedTotal}
                                </div>
                                <div className="text-sm text-yellow-500 font-bold tracking-widest uppercase mt-1">
                                    Stardust Earned
                                </div>
                            </>
                        )}
                        {awardError && (
                            <div className="text-sm text-red-400 mt-2">{awardError}</div>
                        )}
                    </div>

                    {!isAwarding && (
                        <div className="space-y-2 text-sm text-slate-300">
                            <div className="flex justify-between">
                                <span>Base Reward</span>
                                <span className="font-mono text-slate-400">+{reward.baseReward}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Score Bonus</span>
                                <span className="font-mono text-slate-400">+{reward.scoreBonus}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Combo Bonus</span>
                                <span className="font-mono text-slate-400">+{reward.comboBonus}</span>
                            </div>
                            {gameState.gameWon && (
                                <div className="flex justify-between text-green-400">
                                    <span>Completion Bonus</span>
                                    <span className="font-mono">+{reward.completionBonus}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-purple-400">
                                <span>Random Bonus</span>
                                <span className="font-mono">+{reward.randomBonus}</span>
                            </div>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <button
                        onClick={() => {
                            onHome();
                            router.push("/");
                        }}
                        className="flex items-center justify-center gap-2 py-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-semibold transition-colors"
                    >
                        <Home size={18} />
                        Home
                    </button>
                    <button
                        onClick={onRestart}
                        className="flex items-center justify-center gap-2 py-3 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold shadow-lg shadow-cyan-900/20 transition-all transform hover:-translate-y-1"
                    >
                        <RefreshCw size={18} />
                        Play Again
                    </button>
                </div>
            </div>
        </div>
    );
};

