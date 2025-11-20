import React from "react";
import { AdminStatsCard } from "../AdminStatsCard";
import type { UserFeedback } from "@/types";

interface DashboardStatsProps {
    feedbackList: UserFeedback[];
}

export function DashboardStats({ feedbackList }: DashboardStatsProps) {
    const newFeedbackCount = feedbackList.filter((f) => f.status === "new").length;
    const reviewedFeedbackCount = feedbackList.filter((f) => f.status === "reviewed").length;
    const resolvedFeedbackCount = feedbackList.filter((f) => f.status === "resolved").length;

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <AdminStatsCard
                title="New Feedback"
                value={newFeedbackCount}
                color="cyan"
                icon={
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                        />
                    </svg>
                }
            />
            <AdminStatsCard
                title="Reviewed"
                value={reviewedFeedbackCount}
                color="yellow"
                icon={
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                }
            />
            <AdminStatsCard
                title="Resolved"
                value={resolvedFeedbackCount}
                color="green"
                icon={
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                        />
                    </svg>
                }
            />
        </div>
    );
}
