"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { SpaceInvaders } from "@/components/SpaceInvaders";

const SpaceInvadersPage: React.FC = () => {
    // Prevent space bar from scrolling the page
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Prevent space bar from scrolling the page
            if (e.code === "Space") {
                e.preventDefault();
            }
        };

        // Add event listener to the window
        window.addEventListener("keydown", handleKeyDown, { passive: false });

        // Cleanup function to remove the event listener
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, []);
    return (
        <div className="min-h-screen bg-background">
            {/* Header with back button */}
            <div className="relative z-10 border-b border-neon-green/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center">
                            <Link
                                href="/"
                                className="flex items-center text-muted-foreground hover:text-neon-green transition-colors duration-200"
                            >
                                <svg
                                    className="w-5 h-5 mr-2"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M10 19l-7-7m0 0l7-7m-7 7h18"
                                    />
                                </svg>
                                Back to Home
                            </Link>
                        </div>
                        <h1 className="text-2xl font-bold text-gradient">Neon Invaders</h1>
                    </div>
                </div>
            </div>

            {/* Game Section */}
            <div className="relative z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="text-center mb-8">
                        <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                            Take a Break with{" "}
                            <span className="text-gradient-cyan">Neon Invaders</span>
                        </h2>
                        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                            Play this classic Space Invaders game with a modern neon twist! Use
                            Arrow Keys or A/D to move, Space to shoot.
                        </p>
                    </div>

                    <SpaceInvaders />

                    {/* Game Instructions */}
                    <div className="mt-8 max-w-2xl mx-auto">
                        <div className="bg-gradient-card backdrop-blur-sm rounded-xl p-6 border-glow shadow-card">
                            <h3 className="text-xl font-bold text-foreground mb-4">How to Play</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
                                <div className="flex items-center">
                                    <span className="text-neon-green mr-2">↔</span>
                                    <span>Move: Arrow Keys or A/D</span>
                                </div>
                                <div className="flex items-center">
                                    <span className="text-neon-green mr-2">␣</span>
                                    <span>Shoot: Space Bar</span>
                                </div>
                                <div className="flex items-center">
                                    <span className="text-neon-cyan mr-2">🎯</span>
                                    <span>Goal: Eliminate all aliens</span>
                                </div>
                                <div className="flex items-center">
                                    <span className="text-destructive mr-2">⚠</span>
                                    <span>Avoid: Alien projectiles</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SpaceInvadersPage;
