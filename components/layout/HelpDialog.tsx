"use client";

import React, { useState } from "react";
import type { FeatureInstructions } from "./FeatureHelpButton";

interface HelpDialogProps {
    isOpen: boolean;
    onClose: () => void;
    instructions: FeatureInstructions;
}

type TabType = "video" | "steps";

export function HelpDialog({ isOpen, onClose, instructions }: HelpDialogProps) {
    const [activeTab, setActiveTab] = useState<TabType>(instructions.videoUrl ? "video" : "steps");

    if (!isOpen) return null;

    const hasVideo = !!instructions.videoUrl;

    return (
        <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={onClose}
        >
            <div
                className={`bg-gradient-card border border-border rounded-xl shadow-2xl ${
                    hasVideo ? "max-w-5xl" : "max-w-2xl"
                } w-full max-h-[95vh] overflow-hidden flex flex-col transform transition-all duration-300 scale-100`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="p-6 border-b border-border flex-shrink-0">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="p-3 rounded-full border bg-gradient-to-r from-cyan-500/20 to-green-500/20 border-cyan-500/50">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6 text-cyan-400"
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
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-foreground">
                                    {instructions.title}
                                </h3>
                                {hasVideo && (
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Watch the tutorial or follow the step-by-step guide
                                    </p>
                                )}
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="text-muted-foreground hover:text-foreground transition-colors p-2 rounded-lg hover:bg-accent"
                            aria-label="Close dialog"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </button>
                    </div>

                    {/* Tabs */}
                    {hasVideo && (
                        <div className="mt-4 flex space-x-1 border-b border-border">
                            <button
                                onClick={() => setActiveTab("video")}
                                className={`px-4 py-2 text-sm font-medium transition-colors relative ${
                                    activeTab === "video"
                                        ? "text-cyan-400"
                                        : "text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                <span className="flex items-center space-x-2">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-4 w-4"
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
                                    <span>Video Tutorial</span>
                                </span>
                                {activeTab === "video" && (
                                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-500 to-green-500"></span>
                                )}
                            </button>
                            <button
                                onClick={() => setActiveTab("steps")}
                                className={`px-4 py-2 text-sm font-medium transition-colors relative ${
                                    activeTab === "steps"
                                        ? "text-cyan-400"
                                        : "text-muted-foreground hover:text-foreground"
                                }`}
                            >
                                <span className="flex items-center space-x-2">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-4 w-4"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth={2}
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                                        />
                                    </svg>
                                    <span>Step-by-Step Guide</span>
                                </span>
                                {activeTab === "steps" && (
                                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-cyan-500 to-green-500"></span>
                                )}
                            </button>
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {activeTab === "video" && hasVideo ? (
                        <div className="space-y-4">
                            {/* Video Container */}
                            <div className="relative w-full rounded-lg overflow-hidden border border-border bg-background/60 shadow-lg">
                                <div className="aspect-video bg-black">
                                    <iframe
                                        src={instructions.videoUrl}
                                        title={instructions.videoTitle || instructions.title}
                                        className="w-full h-full"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    ></iframe>
                                </div>
                            </div>
                            {instructions.videoTitle && (
                                <div className="p-4 rounded-lg bg-background/60 border border-border">
                                    <h4 className="font-semibold text-foreground mb-2">
                                        {instructions.videoTitle}
                                    </h4>
                                    <p className="text-sm text-muted-foreground">
                                        Watch this comprehensive tutorial to learn how to use this
                                        feature step-by-step.
                                    </p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {/* Steps Header */}
                            <div className="flex items-center space-x-2 mb-4">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-5 w-5 text-cyan-400"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth={2}
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                                    />
                                </svg>
                                <h4 className="text-lg font-semibold text-foreground">
                                    Step-by-Step Instructions
                                </h4>
                            </div>

                            {/* Steps List */}
                            <div className="space-y-3">
                                {instructions.steps.map((step, index) => (
                                    <div
                                        key={index}
                                        className="flex items-start space-x-4 p-4 rounded-lg bg-background/60 border border-border hover:border-cyan-500/50 transition-colors group"
                                    >
                                        <div className="flex-shrink-0">
                                            <span className="flex items-center justify-center h-8 w-8 rounded-full bg-gradient-to-r from-cyan-500 to-green-500 text-white font-bold text-sm shadow-lg group-hover:scale-110 transition-transform">
                                                {index + 1}
                                            </span>
                                        </div>
                                        <p className="text-foreground leading-relaxed pt-1 flex-1">
                                            {step}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-border flex-shrink-0 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-green-500 text-white font-medium hover:from-cyan-600 hover:to-green-600 transition-all duration-200 hover:shadow-[0_0_20px_rgba(34,211,238,0.3)] focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2"
                    >
                        Got it!
                    </button>
                </div>
            </div>
        </div>
    );
}
