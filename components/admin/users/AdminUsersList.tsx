import React from "react";
import { AdminCard } from "../AdminCard";
import { AdminButton } from "../AdminButton";
import { AdminLoadingSpinner } from "../AdminLoadingSpinner";

interface AdminUser {
    user_id: string;
    email: string;
    created_at: string;
}

interface AdminUsersListProps {
    adminUsers: AdminUser[];
    loading: boolean;
    onDeleteUser: (userId: string) => void;
    deleteConfirm: string | null;
    setDeleteConfirm: (userId: string | null) => void;
}

export function AdminUsersList({
    adminUsers,
    loading,
    onDeleteUser,
    deleteConfirm,
    setDeleteConfirm
}: AdminUsersListProps) {
    if (loading) {
        return (
            <AdminCard className="p-6">
                <AdminLoadingSpinner message="Loading admin users..." />
            </AdminCard>
        );
    }

    return (
        <AdminCard className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Current Admin Users</h3>
            <div className="space-y-4">
                {adminUsers.map((user) => (
                    <div
                        key={user.user_id}
                        className="flex items-center justify-between p-4 bg-card/50 rounded-lg border border-border backdrop-blur-sm"
                    >
                        <div>
                            <p className="text-foreground font-medium">{user.email}</p>
                            <p className="text-sm text-muted-foreground">
                                Added on {new Date(user.created_at).toLocaleDateString()}
                            </p>
                        </div>
                        <div className="flex items-center space-x-2">
                            {user.email === "admin@ai-assess.app" ? (
                                <span className="px-3 py-1 bg-muted/20 text-muted-foreground rounded-full text-sm border border-border">
                                    Primary Admin
                                </span>
                            ) : (
                                <>
                                    {deleteConfirm === user.user_id ? (
                                        <div className="flex space-x-2">
                                            <AdminButton
                                                size="sm"
                                                variant="danger"
                                                className="text-foreground"
                                                onClick={() => onDeleteUser(user.user_id)}
                                            >
                                                Confirm
                                            </AdminButton>
                                            <AdminButton
                                                size="sm"
                                                variant="secondary"
                                                className="text-foreground hover:text-background"
                                                onClick={() => setDeleteConfirm(null)}
                                            >
                                                Cancel
                                            </AdminButton>
                                        </div>
                                    ) : (
                                        <AdminButton
                                            size="sm"
                                            variant="danger"
                                            className="text-foreground"
                                            onClick={() => setDeleteConfirm(user.user_id)}
                                        >
                                            Remove
                                        </AdminButton>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </AdminCard>
    );
}
