import React from "react";
import type { Topic } from "@/types";

interface TopicBreakdownSectionProps {
    topics: Topic[];
    onTopicChange: (index: number, field: keyof Topic, value: string | number) => void;
    onAddTopic: () => void;
    onRemoveTopic: (index: number) => void;
    topicTotalPercent: number;
    disabled?: boolean;
}

export function TopicBreakdownSection({
    topics,
    onTopicChange,
    onAddTopic,
    onRemoveTopic,
    topicTotalPercent,
    disabled = false
}: TopicBreakdownSectionProps) {
    return (
        <div className="bg-gradient-card backdrop-blur-sm p-4 sm:p-6 rounded-xl border border-border shadow-card">
            <div className="flex justify-between items-center border-b border-border pb-2 sm:pb-3 mb-3 sm:mb-4 gap-2">
                <h2 className="text-base sm:text-lg font-semibold text-foreground flex items-center space-x-2 min-w-0">
                    <span className="text-white font-bold bg-gradient-to-r from-cyan-500 to-green-500 rounded-full h-5 w-5 sm:h-6 sm:w-6 flex items-center justify-center text-xs sm:text-sm shadow-lg flex-shrink-0">
                        3
                    </span>
                    <span className="truncate">Topic Breakdown</span>
                </h2>
                <div
                    className={`text-xs sm:text-sm font-medium flex-shrink-0 ${
                        topicTotalPercent === 100 ? "text-green-400" : "text-red-400"
                    }`}
                >
                    Total: {topicTotalPercent}%
                </div>
            </div>
            <div className="space-y-2 sm:space-y-3">
                {topics.map((topic, index) => (
                    <div key={topic.id} className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                        <input
                            type="text"
                            placeholder="Topic Name"
                            value={topic.name}
                            onChange={(e) => onTopicChange(index, "name", e.target.value)}
                            disabled={disabled}
                            className="flex-grow min-w-0 px-2 sm:px-3 py-2 text-sm sm:text-base bg-card/50 border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200 disabled:bg-muted/20 disabled:cursor-not-allowed"
                        />
                        <div className="flex items-center gap-1 sm:gap-2">
                            <input
                                type="number"
                                value={topic.percentage}
                                onChange={(e) => onTopicChange(index, "percentage", e.target.value)}
                                disabled={disabled}
                                className="w-16 sm:w-24 px-2 sm:px-3 py-2 text-sm sm:text-base bg-card/50 border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200 disabled:bg-muted/20 disabled:cursor-not-allowed"
                                placeholder="%"
                            />
                            <span className="text-muted-foreground text-sm sm:text-base">%</span>
                        </div>
                        <button
                            onClick={() => onRemoveTopic(index)}
                            className="p-1.5 sm:p-2 text-muted-foreground hover:text-red-400 rounded-full hover:bg-red-500/10 disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-muted-foreground transition-all duration-200 flex-shrink-0"
                            disabled={topics.length <= 1 || disabled}
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <circle cx="12" cy="12" r="10" />
                                <line x1="15" y1="9" x2="9" y2="15" />
                                <line x1="9" y1="9" x2="15" y2="15" />
                            </svg>
                        </button>
                    </div>
                ))}
            </div>
            {!disabled && (
                <button
                    onClick={onAddTopic}
                    className="mt-4 text-sm font-medium text-cyan-400 hover:text-green-400 flex items-center space-x-1 transition-colors duration-200"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    <span>Add Topic</span>
                </button>
            )}
        </div>
    );
}
