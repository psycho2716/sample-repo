"use client";

import React, { useState } from "react";
import { HelpDialog } from "./HelpDialog";

export interface FeatureInstructions {
    title: string;
    steps: string[];
    videoUrl?: string;
    videoTitle?: string;
}

interface FeatureHelpButtonProps {
    instructions: FeatureInstructions;
}

export function FeatureHelpButton({ instructions }: FeatureHelpButtonProps) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 z-40 h-14 w-14 rounded-full bg-gradient-to-r from-cyan-500 to-green-500 text-white shadow-lg hover:shadow-[0_0_20px_rgba(34,211,238,0.5)] transition-all duration-200 hover:scale-110 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-background group"
                aria-label="Show help instructions"
            >
                {instructions.videoUrl ? (
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-7 w-7 group-hover:scale-110 transition-transform"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                        />
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                ) : (
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-7 w-7 group-hover:scale-110 transition-transform"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                )}
            </button>
            <HelpDialog
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                instructions={instructions}
            />
        </>
    );
}
