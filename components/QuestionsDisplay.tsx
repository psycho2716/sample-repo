import React, { useMemo } from "react";
import type { QuestionsDisplayProps } from "@/types";

const LoadingSkeleton: React.FC = () => (
    <div className="space-y-8 animate-pulse">
        {[...Array(3)].map((_, i) => (
            <div key={i} className="space-y-4">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="space-y-2 pl-4">
                    <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                    <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                    <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                    <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                </div>
                <div className="h-3 bg-gray-200 rounded w-1/4 ml-4 mt-2"></div>
            </div>
        ))}
    </div>
);

const EmptyState: React.FC = () => (
    <div className="text-center py-12">
        <div className="mx-auto bg-gray-100 p-4 rounded-full w-fit">
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-gray-400"
            >
                <path d="M4 22h14a2 2 0 0 0 2-2V7.5L14.5 2H6a2 2 0 0 0-2 2v4" />
                <path d="M14 2v6h6" />
                <path d="M2 15h8" />
                <path d="M2 19h8" />
                <path d="M10 15h.01" />
                <path d="M10 19h.01" />
            </svg>
        </div>
        <h3 className="mt-2 text-lg font-medium text-gray-900">No Questions Generated</h3>
        <p className="mt-1 text-sm text-gray-500">
            Generate a blueprint first, then click &quot;Generate Exam Questions&quot; to see the
            output.
        </p>
    </div>
);

export const QuestionsDisplay: React.FC<QuestionsDisplayProps> = ({ content, isLoading }) => {
    const formattedContent = useMemo(() => {
        if (!content) return [];
        let isFirstTopic = true; // To avoid top border on the very first topic
        return content.split("\n").map((line, index) => {
            line = line.trim();
            if (line === "") return <div key={index} className="h-2"></div>;

            // Handle markdown bold titles: **Title** or **Title (Items ...)**
            if (line.startsWith("**") && line.endsWith("**")) {
                const text = line.slice(2, -2);

                // Main Exam Title (no items)
                if (!text.includes("(Items")) {
                    return (
                        <h3 key={index} className="text-xl font-bold text-gray-900 mb-4">
                            {text}
                        </h3>
                    );
                }

                // Cognitive level title
                const isCognitive =
                    /^(Remembering|Understanding|Applying|Analyzing|Evaluating|Creating)/.test(
                        text
                    );
                if (isCognitive) {
                    return (
                        <p key={index} className="font-bold text-primary-700 mt-4 mb-2">
                            {text}
                        </p>
                    );
                }

                // Topic title
                const topicClass = isFirstTopic ? "" : "pt-6 mt-6 border-t";
                isFirstTopic = false;
                return (
                    <h4 key={index} className={`text-lg font-bold text-gray-800 ${topicClass}`}>
                        {text}
                    </h4>
                );
            }

            // Question: e.g., 1. What is the primary benefit of cloud computing?
            if (line.match(/^\d+\./)) {
                return (
                    <p key={index} className="font-medium text-gray-800 mt-4">
                        {line}
                    </p>
                );
            }

            // Options: e.g., A. Lower cost
            if (line.match(/^[A-D]\./)) {
                return (
                    <p key={index} className="pl-6 text-gray-700">
                        {line}
                    </p>
                );
            }

            // Answer: e.g., Answer: A
            if (line.startsWith("Answer:")) {
                return (
                    <p key={index} className="pl-6 font-semibold text-green-700">
                        {line}
                    </p>
                );
            }

            // Fallback for any other lines (or older non-bold formats)
            return (
                <p key={index} className="text-sm">
                    {line}
                </p>
            );
        });
    }, [content]);

    if (isLoading) {
        return <LoadingSkeleton />;
    }

    if (!content) {
        return <EmptyState />;
    }

    return <div className="prose prose-sm max-w-none text-left">{formattedContent}</div>;
};
