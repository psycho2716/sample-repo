"use client";

import React, { useEffect, useState } from "react";
import { getUserFeedback, updateFeedbackStatus } from "@/app/admin/actions";
import type { UserFeedback, FeedbackStatus } from "@/types";
import { AdminPageHeader, FeedbackFilters, FeedbackList } from "@/components/admin";

const AdminFeedbackPage: React.FC = () => {
    const [feedbackList, setFeedbackList] = useState<UserFeedback[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<FeedbackStatus | "all">("all");
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        loadFeedback();
    }, []);

    const loadFeedback = async () => {
        setLoading(true);
        const result = await getUserFeedback();
        if (result.success && result.data) {
            setFeedbackList(result.data);
        }
        setLoading(false);
    };

    const handleStatusChange = async (id: string, status: FeedbackStatus) => {
        const result = await updateFeedbackStatus(id, status);
        if (result.success) {
            loadFeedback();
        }
    };

    const filteredFeedback = feedbackList.filter((feedback) => {
        const matchesFilter = filter === "all" || feedback.status === filter;
        const matchesSearch =
            searchTerm === "" ||
            feedback.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            feedback.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            feedback.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
            feedback.message.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="User Feedback"
                description="Review and manage user feedback and suggestions"
            />

            <FeedbackFilters
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                filter={filter}
                onFilterChange={(value) => setFilter(value as FeedbackStatus | "all")}
            />

            <FeedbackList
                feedbackList={filteredFeedback}
                loading={loading}
                onStatusChange={handleStatusChange}
            />
        </div>
    );
};

export default AdminFeedbackPage;
