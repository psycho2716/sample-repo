"use client";

import React, { useEffect, useState } from "react";
import { getUserFeedback } from "@/app/admin/actions";
import {
    AdminPageHeader,
    DashboardStats,
    DashboardQuickActions,
    RecentFeedback
} from "@/components/admin";
import type { UserFeedback } from "@/types";

const AdminDashboardPage: React.FC = () => {
    const [feedbackList, setFeedbackList] = useState<UserFeedback[]>([]);
    const [loading, setLoading] = useState(true);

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

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Admin Dashboard"
                description="Welcome to the admin panel. Manage your application settings and user feedback."
            />

            <DashboardStats feedbackList={feedbackList} />

            <div>
                <h2 className="text-xl font-semibold text-foreground mb-4">Quick Actions</h2>
                <DashboardQuickActions />
            </div>

            <RecentFeedback feedbackList={feedbackList} loading={loading} />
        </div>
    );
};

export default AdminDashboardPage;
