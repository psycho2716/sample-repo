import React from "react";
import { AdminCard } from "../AdminCard";

export function AdminUsersInfo() {
    return (
        <AdminCard className="p-6 bg-blue-500/10 border-blue-500/30">
            <div className="flex items-start space-x-3">
                <div className="p-2 bg-blue-500/20 rounded-full border border-blue-500/50">
                    <svg
                        className="w-5 h-5 text-blue-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                </div>
                <div>
                    <h4 className="text-lg font-semibold text-foreground mb-2">Important</h4>
                    <ul className="text-sm text-foreground space-y-1">
                        <li>• Admin users have full access to all admin features</li>
                        <li>• Use strong passwords for all admin accounts</li>
                        <li>• Only add trusted users as admins</li>
                        <li>• The primary admin (admin@ai-assess.app) cannot be removed</li>
                        <li>• You cannot remove yourself from the admin list</li>
                        <li>• Removed admins will no longer have dashboard access</li>
                    </ul>
                </div>
            </div>
        </AdminCard>
    );
}
