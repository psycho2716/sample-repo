import React from "react";
import Link from "next/link";
import { AdminCard } from "../AdminCard";
import { AdminLoading } from "../AdminLoading";
import type { UserFeedback } from "@/types";

interface RecentFeedbackProps {
    feedbackList: UserFeedback[];
    loading: boolean;
}

export function RecentFeedback({ feedbackList, loading }: RecentFeedbackProps) {
    const recentFeedback = feedbackList.slice(0, 5);

    const getStatusBadge = (status: string) => {
        const statusClasses = {
            new: "bg-cyan-500/20 text-cyan-400 border border-cyan-500/50",
            reviewed: "bg-yellow-500/20 text-yellow-400 border border-yellow-500/50",
            resolved: "bg-green-500/20 text-green-400 border border-green-500/50"
        };

        return statusClasses[status as keyof typeof statusClasses] || statusClasses.new;
    };

    return (
        <AdminCard className="p-6">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-foreground">Recent Feedback</h2>
                <Link
                    href="/admin/feedback"
                    className="text-cyan-400 hover:text-green-400 transition-colors duration-200"
                >
                    View all feedback
                </Link>
            </div>

            {loading ? (
                <AdminLoading variant="spinner" size="md" message="Loading feedback..." />
            ) : recentFeedback.length === 0 ? (
                <div className="text-center py-8">
                    <p className="text-muted-foreground">No feedback available</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {recentFeedback.map((feedback) => (
                        <div
                            key={feedback.id}
                            className="
                                bg-card/50 rounded-lg border border-border backdrop-blur-sm p-4 
                                hover:bg-card/70 transition-all duration-300 ease-out
                                hover:border-neon-cyan/30 hover:shadow-[0_0_15px_rgba(0,255,255,0.1)]
                                hover:scale-[1.02] hover:-translate-y-1 cursor-pointer group
                            "
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <h3 className="text-foreground font-medium mb-1 group-hover:text-cyan-400 transition-colors duration-300">
                                        {feedback.subject}
                                    </h3>
                                    <p className="text-sm text-muted-foreground mb-2 group-hover:text-foreground transition-colors duration-300">
                                        {feedback.name} •{" "}
                                        {new Date(feedback.created_at).toLocaleDateString()}
                                    </p>
                                    <p className="text-sm text-muted-foreground line-clamp-2 group-hover:text-foreground/80 transition-colors duration-300">
                                        {feedback.message}
                                    </p>
                                </div>
                                <span
                                    className={`px-2 py-1 rounded-full text-xs font-medium transition-all duration-300 group-hover:scale-110 ${getStatusBadge(feedback.status)}`}
                                >
                                    {feedback.status}
                                </span>
                            </div>
                            <div className="mt-3">
                                <Link
                                    href={`/admin/feedback`}
                                    className="text-cyan-400 hover:text-green-400 text-sm transition-colors duration-200"
                                >
                                    View
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </AdminCard>
    );
}
