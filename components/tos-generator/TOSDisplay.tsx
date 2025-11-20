import React, { useMemo } from "react";
import { AdminLoading } from "@/components/admin";
import { FileIcon } from "lucide-react";

interface TOSDisplayProps {
    content: string;
    isLoading: boolean;
    loadingMessage?: string;
}

const EmptyState: React.FC = () => (
    <div className="text-center py-12">
        <div className="mx-auto bg-gradient-to-r from-cyan-500/10 to-green-500/10 p-4 rounded-full w-fit backdrop-blur-sm border border-cyan-500/20">
            <FileIcon className="w-10 h-10 text-neon-green" />
        </div>
        <h3 className="mt-2 text-lg font-medium text-foreground">No Content Generated</h3>
        <p className="mt-1 text-sm text-muted-foreground">
            Fill out the form and click &quot;Generate&quot; to see your Table of Specifications.
        </p>
    </div>
);

export const TOSDisplay: React.FC<TOSDisplayProps> = ({
    content,
    isLoading,
    loadingMessage = "Generating TOS..."
}) => {
    const formattedContent = useMemo(() => {
        if (!content) return [];

        let isFirstTopic = true;

        return content.split("\n").map((line, index) => {
            const trimmedLine = line.trim();
            if (trimmedLine === "") return <div key={index} className="h-4"></div>;

            // Main Title
            if (trimmedLine.startsWith("Table of Specifications:")) {
                return (
                    <h3 key={index} className="text-xl font-bold text-foreground mb-2">
                        {trimmedLine.replace("Table of Specifications: ", "")}
                    </h3>
                );
            }

            // Topic Title (Markdown Bold)
            if (trimmedLine.startsWith("**") && trimmedLine.endsWith("**")) {
                const topicTitle = (
                    <h4
                        key={index}
                        className="text-lg font-semibold text-foreground pt-6 mt-6 border-t border-border"
                    >
                        {trimmedLine.slice(2, -2)}
                    </h4>
                );
                if (isFirstTopic) {
                    isFirstTopic = false;
                    return (
                        <h4 key={index} className="text-lg font-semibold text-foreground">
                            {trimmedLine.slice(2, -2)}
                        </h4>
                    );
                }
                return topicTitle;
            }

            // LLT/HLT Headers
            if (trimmedLine.startsWith("Lower-Level") || trimmedLine.startsWith("Higher-Level")) {
                return (
                    <p key={index} className="font-semibold text-cyan-400 mt-4 mb-1">
                        {trimmedLine}
                    </p>
                );
            }

            // Summary Title
            if (trimmedLine.startsWith("Summary Totals")) {
                return (
                    <h4
                        key={index}
                        className="text-lg font-semibold text-foreground pt-6 mt-6 border-t border-border"
                    >
                        {trimmedLine}
                    </h4>
                );
            }

            // List items (* item)
            if (trimmedLine.startsWith("*")) {
                return (
                    <div key={index} className="flex items-start pl-4">
                        <span className="mr-2 text-cyan-400">•</span>
                        <p className="text-sm text-foreground flex-1">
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
                    <p key={index} className="text-sm text-muted-foreground">
                        {trimmedLine}
                    </p>
                );
            }

            // Fallback for any other lines
            return (
                <p key={index} className="text-sm text-muted-foreground">
                    {trimmedLine}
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

    return <div className="prose prose-sm max-w-none text-foreground">{formattedContent}</div>;
};
