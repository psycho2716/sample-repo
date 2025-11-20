"use client";

import React from "react";
import { Sidebar } from "@/components/admin/Sidebar";
import { useAuth } from "@/providers/auth-context";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const { loading } = useAuth();

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-background">
            <div className="w-64 flex-shrink-0">
                <Sidebar />
            </div>
            <div className="flex-1 bg-background">
                <div className="p-8">{children}</div>
            </div>
        </div>
    );
}
