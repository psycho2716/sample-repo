import React from "react";
import { AdminCard } from "../AdminCard";
import { FeedbackItem } from "./FeedbackItem";
import type { UserFeedback, FeedbackStatus } from "@/types";
import { AdminLoading } from "../AdminLoading";

interface FeedbackListProps {
    feedbackList: UserFeedback[];
    loading: boolean;
    onStatusChange: (id: string, status: FeedbackStatus) => void;
}

export function FeedbackList({ feedbackList, loading, onStatusChange }: FeedbackListProps) {
    return (
        <AdminCard>
            {loading ? (
                <AdminLoading variant="spinner" size="md" message="Loading feedback..." />
            ) : feedbackList.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                    <p>No feedback found</p>
                </div>
            ) : (
                <div className="divide-y divide-border">
                    {feedbackList.map((feedback) => (
                        <FeedbackItem
                            key={feedback.id}
                            feedback={feedback}
                            onStatusChange={onStatusChange}
                        />
                    ))}
                </div>
            )}
        </AdminCard>
    );
}
