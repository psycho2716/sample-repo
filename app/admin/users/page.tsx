/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { getAdminUsers, createAdminUser, deleteAdminUser } from "@/app/admin/actions";
import {
    AdminPageHeader,
    AdminMessageAlert,
    CreateAdminForm,
    AdminUsersList,
    AdminUsersInfo
} from "@/components/admin";

interface AdminUserType {
    user_id: string;
    email: string;
    created_at: string;
}

const createAdminSchema = z.object({
    email: z.string().min(1, { message: "Email is required" }).email({ message: "Invalid email" }),
    password: z
        .string()
        .min(8, { message: "Password must be at least 8 characters" })
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
            message: "Password must contain uppercase, lowercase, and number"
        })
});

type CreateAdminValues = z.infer<typeof createAdminSchema>;

const AdminUsersPage: React.FC = () => {
    const [adminUsers, setAdminUsers] = useState<AdminUserType[]>([]);
    const [loading, setLoading] = useState(true);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting }
    } = useForm<CreateAdminValues>({
        resolver: zodResolver(createAdminSchema),
        defaultValues: {
            email: "",
            password: ""
        }
    });

    useEffect(() => {
        loadAdminUsers();
    }, []);

    const loadAdminUsers = async () => {
        setLoading(true);
        const result = await getAdminUsers();
        if (result.success && result.data) {
            setAdminUsers(result.data);
        }
        setLoading(false);
    };

    const onSubmit = async (data: CreateAdminValues) => {
        setSuccessMessage(null);
        setErrorMessage(null);

        const result = await createAdminUser(data.email, data.password);

        if (result.success) {
            setSuccessMessage("Admin user created successfully!");
            reset();
            loadAdminUsers();
            setTimeout(() => setSuccessMessage(null), 5000);
        } else {
            setErrorMessage(result.error || "Failed to create admin user");
        }
    };

    const handleDeleteUser = async (userId: string) => {
        const result = await deleteAdminUser(userId);
        if (result.success) {
            setSuccessMessage("Admin user removed successfully!");
            loadAdminUsers();
            setDeleteConfirm(null);
            setTimeout(() => setSuccessMessage(null), 5000);
        } else {
            setErrorMessage(result.error || "Failed to remove admin user");
        }
    };

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Admin Users"
                description="Manage admin users who can access this dashboard"
            />

            {successMessage && (
                <AdminMessageAlert
                    message={successMessage}
                    type="success"
                    onDismiss={() => setSuccessMessage(null)}
                />
            )}

            {errorMessage && (
                <AdminMessageAlert
                    message={errorMessage}
                    type="error"
                    onDismiss={() => setErrorMessage(null)}
                />
            )}

            <CreateAdminForm
                control={control as any}
                errors={errors}
                isSubmitting={isSubmitting}
                onSubmit={handleSubmit(onSubmit)}
            />

            <AdminUsersList
                adminUsers={adminUsers}
                loading={loading}
                onDeleteUser={handleDeleteUser}
                deleteConfirm={deleteConfirm}
                setDeleteConfirm={setDeleteConfirm}
            />

            <AdminUsersInfo />
        </div>
    );
};

export default AdminUsersPage;
