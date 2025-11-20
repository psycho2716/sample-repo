import React from "react";
import Link from "next/link";

export const GameBreakSection: React.FC = () => {
    return (
        <div className="relative z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="text-center">
                    <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                        Need a Break? <span className="text-gradient-cyan">Play a Game!</span>
                    </h2>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-12">
                        Take a well-deserved break with our collection of retro games. Perfect for
                        when you need a mental reset during your work session. Play Tetris to earn Stardust points!
                    </p>

                    {/* Game CTA Button */}
                    <div className="flex justify-center">
                        <Link
                            href="/games"
                            className="inline-flex items-center px-8 py-4 text-lg font-semibold bg-gradient-to-r from-neon-cyan/20 to-neon-green/20 text-foreground rounded-xl border border-neon-cyan hover:from-neon-cyan/30 hover:to-neon-green/30 transition-all duration-300 hover:-translate-y-1 backdrop-blur-sm"
                            style={{
                                boxShadow:
                                    "0 0 20px hsl(180 100% 60% / 0.2), 0 0 40px hsl(158 100% 50% / 0.1)"
                            }}
                        >
                            <svg
                                className="w-6 h-6 mr-3 text-neon-green"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                            Feeling Bored? Browse Games
                            <svg
                                className="w-5 h-5 ml-3 text-neon-cyan"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                                />
                            </svg>
                        </Link>
                    </div>

                    {/* Additional Info */}
                    <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
                        <div className="flex items-center">
                            <svg
                                className="w-4 h-4 mr-2 text-neon-green"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            <span>Free to Play</span>
                        </div>
                        <div className="flex items-center">
                            <svg
                                className="w-4 h-4 mr-2 text-neon-green"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            <span>No Registration Required</span>
                        </div>
                        <div className="flex items-center">
                            <svg
                                className="w-4 h-4 mr-2 text-neon-green"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            <span>Retro Gaming Experience</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
