import React from "react";

interface ErrorDisplayProps {
    tosError: string | null;
    questionError: string | null;
}

export function ErrorDisplay({ tosError, questionError }: ErrorDisplayProps) {
    if (!tosError && !questionError) return null;

    return (
        <div className="space-y-4">
            {tosError && (
                <div
                    className="bg-red-500/10 border-l-4 border-red-500 text-red-400 p-4 rounded-lg backdrop-blur-sm"
                    role="alert"
                >
                    <p className="font-medium">{tosError}</p>
                </div>
            )}
            {questionError && (
                <div
                    className="bg-red-500/10 border-l-4 border-red-500 text-red-400 p-4 rounded-lg backdrop-blur-sm"
                    role="alert"
                >
                    <p className="font-medium">{questionError}</p>
                </div>
            )}
        </div>
    );
}
