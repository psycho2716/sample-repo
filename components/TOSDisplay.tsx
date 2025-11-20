import React, { useMemo } from "react";
import type { TOSDisplayProps } from "@/types";

const LoadingSkeleton: React.FC = () => (
    <div className="space-y-6 animate-pulse">
        <div className="space-y-2">
            <div className="h-5 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
        <div className="space-y-4">
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-4/6 ml-4"></div>
            <div className="h-4 bg-gray-200 rounded w-4/6 ml-4"></div>
        </div>
        <div className="space-y-4">
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
            <div className="h-4 bg-gray-200 rounded w-4/6 ml-4"></div>
            <div className="h-4 bg-gray-200 rounded w-4/6 ml-4"></div>
        </div>
        <div className="space-y-2 pt-4 border-t">
            <div className="h-5 bg-gray-200 rounded w-1/3"></div>
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
        </div>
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
                <path d="M12 22h6a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3" />
                <path d="M14 2v4a2 2 0 0 0 2 2h4" />
                <path d="M2 15h2" />
                <path d="M3 18h2" />
                <path d="M2 21h2" />
                <path d="M7 15h2" />
                <path d="M8 18h2" />
                <path d="M7 21h2" />
            </svg>
        </div>
        <h3 className="mt-2 text-lg font-medium text-gray-900">No Content Generated</h3>
        <p className="mt-1 text-sm text-gray-500">
            Fill out the form and click &quot;Generate&quot; to see your Table of Specifications.
        </p>
    </div>
);

export const TOSDisplay: React.FC<TOSDisplayProps> = ({ content, isLoading }) => {
    const formattedContent = useMemo(() => {
        if (!content) return [];
        let isFirstTopic = true;

        return content.split("\n").map((line, index) => {
            const trimmedLine = line.trim();
            if (trimmedLine === "") return <div key={index} className="h-4"></div>;

            // Main Title
            if (trimmedLine.startsWith("Table of Specifications:")) {
                return (
                    <h3 key={index} className="text-xl font-bold text-gray-900 mb-2">
                        {trimmedLine.replace("Table of Specifications: ", "")}
                    </h3>
                );
            }

            // Topic Title (Markdown Bold)
            if (trimmedLine.startsWith("**") && trimmedLine.endsWith("**")) {
                const topicTitle = (
                    <h4
                        key={index}
                        className="text-lg font-semibold text-gray-800 pt-6 mt-6 border-t"
                    >
                        {trimmedLine.slice(2, -2)}
                    </h4>
                );
                if (isFirstTopic) {
                    isFirstTopic = false;
                    return (
                        <h4 key={index} className="text-lg font-semibold text-gray-800">
                            {trimmedLine.slice(2, -2)}
                        </h4>
                    );
                }
                return topicTitle;
            }

            // LLT/HLT Headers
            if (trimmedLine.startsWith("Lower-Level") || trimmedLine.startsWith("Higher-Level")) {
                return (
                    <p key={index} className="font-semibold text-primary-700 mt-4 mb-1">
                        {trimmedLine}
                    </p>
                );
            }

            // Summary Title
            if (trimmedLine.startsWith("Summary Totals")) {
                return (
                    <h4
                        key={index}
                        className="text-lg font-semibold text-gray-800 pt-6 mt-6 border-t"
                    >
                        {trimmedLine}
                    </h4>
                );
            }

            // List items (* item)
            if (trimmedLine.startsWith("*")) {
                return (
                    <div key={index} className="flex items-start pl-4">
                        <span className="mr-2 text-gray-600">•</span>
                        <p className="text-sm text-gray-700 flex-1">
                            {trimmedLine.substring(1).trim()}
                        </p>
                    </div>
                );
            }

            // Other info like Percentage, Total Items, Summary totals
            if (
                trimmedLine.startsWith("Percentage:") ||
                trimmedLine.startsWith("Total Items:") ||
                trimmedLine.startsWith("Total LLT") ||
                trimmedLine.startsWith("Total HLT") ||
                trimmedLine.startsWith("Total Exam")
            ) {
                return (
                    <p key={index} className="text-sm text-gray-600">
                        {trimmedLine}
                    </p>
                );
            }

            // Fallback for any other lines
            return (
                <p key={index} className="text-sm text-gray-600">
                    {trimmedLine}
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

    return <div className="prose prose-sm max-w-none text-gray-800">{formattedContent}</div>;
};
