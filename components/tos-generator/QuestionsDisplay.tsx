import React, { useMemo } from "react";
import { AdminLoading } from "@/components/admin";

interface QuestionsDisplayProps {
    content: string;
    isLoading: boolean;
    loadingMessage?: string;
}

const EmptyState: React.FC = () => (
    <div className="text-center py-12">
        <div className="mx-auto bg-gradient-to-r from-cyan-500/10 to-green-500/10 p-4 rounded-full w-fit backdrop-blur-sm border border-cyan-500/20">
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
                className="text-cyan-400"
            >
                <path d="M4 22h14a2 2 0 0 0 2-2V7.5L14.5 2H6a2 2 0 0 0-2 2v4" />
                <path d="M14 2v6h6" />
                <path d="M2 15h8" />
                <path d="M2 19h8" />
                <path d="M10 15h.01" />
                <path d="M10 19h.01" />
            </svg>
        </div>
        <h3 className="mt-2 text-lg font-medium text-foreground">No Questions Generated</h3>
        <p className="mt-1 text-sm text-muted-foreground">
            Generate a blueprint first, then click &quot;Generate Exam Questions&quot; to see the
            output.
        </p>
    </div>
);

export const QuestionsDisplay: React.FC<QuestionsDisplayProps> = ({
    content,
    isLoading,
    loadingMessage = "Generating questions..."
}) => {
    const formattedContent = useMemo(() => {
        if (!content) return [];
        let isFirstTopic = true; // To avoid top border on the very first topic
        return content.split("\n").map((rawLine, index) => {
            const line = rawLine.trim();
            if (line === "") return <div key={index} className="h-2"></div>;

            // Markdown-style headings used by quiz generator (e.g. # Title, ### Question 1)
            if (line.startsWith("#")) {
                const level = line.match(/^#+/)?.[0].length ?? 1;
                const text = line.replace(/^#+\s*/, "");

                if (level === 1) {
                    return (
                        <h2 key={index} className="text-2xl font-bold text-foreground mb-4">
                            {text}
                        </h2>
                    );
                }
                if (level === 2) {
                    return (
                        <h3 key={index} className="text-xl font-semibold text-foreground mt-4 mb-2">
                            {text}
                        </h3>
                    );
                }
                return (
                    <h4 key={index} className="text-lg font-semibold text-foreground mt-3 mb-1">
                        {text}
                    </h4>
                );
            }

            // Handle markdown bold titles: **Title** or **Title (Items ...)**
            if (line.startsWith("**") && line.endsWith("**")) {
                const text = line.slice(2, -2);

                // Main Exam Title (no items)
                if (!text.includes("(Items")) {
                    return (
                        <h3 key={index} className="text-xl font-bold text-foreground mb-4">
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
                        <p key={index} className="font-bold text-cyan-400 mt-4 mb-2">
                            {text}
                        </p>
                    );
                }

                // Topic title
                const topicClass = isFirstTopic ? "" : "pt-6 mt-6 border-t border-border";
                isFirstTopic = false;
                return (
                    <h4 key={index} className={`text-lg font-bold text-foreground ${topicClass}`}>
                        {text}
                    </h4>
                );
            }

            // Question: e.g., 1. What is the primary benefit of cloud computing?
            if (line.match(/^\d+\./)) {
                return (
                    <p key={index} className="font-medium text-foreground mt-4">
                        {line}
                    </p>
                );
            }

            // Quiz options: "- A. Option" or "A. Option"
            if (line.match(/^-\s*[A-D]\./) || line.match(/^[A-D]\./)) {
                const text = line.replace(/^-+\s*/, "");
                return (
                    <p key={index} className="pl-6 text-foreground">
                        {text}
                    </p>
                );
            }

            // Answer: e.g., Answer: A or **Answer:** A
            if (line.startsWith("Answer:") || line.startsWith("**Answer:**")) {
                const text = line.replace(/^\*\*Answer:\*\*\s*/i, "Answer: ");
                return (
                    <p key={index} className="pl-6 font-semibold text-green-400">
                        {text}
                    </p>
                );
            }

            // Fallback for any other lines (or older non-bold formats)
            return (
                <p key={index} className="text-sm text-muted-foreground">
                    {line}
                </p>
            );
        });
    }, [content]);

    if (isLoading) {
        return <AdminLoading variant="spinner" size="md" message={loadingMessage} />;
    }

    if (!content) {
        return <EmptyState />;
    }

    return (
        <div className="prose prose-sm max-w-none text-left text-foreground">
            {formattedContent}
        </div>
    );
};
