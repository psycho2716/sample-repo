import React from "react";
import type { UserFeedback, FeedbackStatus } from "@/types";

interface FeedbackItemProps {
    feedback: UserFeedback;
    onStatusChange: (id: string, status: FeedbackStatus) => void;
}

export function FeedbackItem({ feedback, onStatusChange }: FeedbackItemProps) {
    const getStatusBadge = (status: string) => {
        const statusClasses = {
            new: "bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50",
            reviewed: "bg-yellow-500/20 text-yellow-500 border border-yellow-500/50",
            resolved: "bg-neon-green/20 text-neon-green border border-neon-green/50"
        };

        return statusClasses[status as keyof typeof statusClasses] || statusClasses.new;
    };

    return (
        <div className="p-6 hover:bg-card/50 transition-colors duration-200">
            <div className="flex items-start justify-between">
                <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-foreground">
                            {feedback.subject}
                        </h3>
                        <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(feedback.status)}`}
                        >
                            {feedback.status}
                        </span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
                        <span className="font-medium">{feedback.name}</span>
                        <span>{feedback.email}</span>
                        <span>{new Date(feedback.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className="text-foreground whitespace-pre-wrap">{feedback.message}</p>
                </div>
                <div className="ml-4">
                    <select
                        value={feedback.status}
                        onChange={(e) =>
                            onStatusChange(feedback.id, e.target.value as FeedbackStatus)
                        }
                        className="px-3 py-2 bg-card border border-border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-neon-cyan focus:border-neon-cyan text-sm transition-all duration-200 text-foreground"
                    >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="resolved">Resolved</option>
                    </select>
                </div>
            </div>
        </div>
    );
}
