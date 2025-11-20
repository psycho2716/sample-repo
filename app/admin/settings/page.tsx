/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { getAppSettings, updateAppSettings } from "@/app/admin/actions";
import { settingsFormSchema, type SettingsFormValues } from "@/types";
import {
    AdminPageHeader,
    AdminMessageAlert,
    SettingsFormSection,
    SettingsFormActions,
    AdminLoading
} from "@/components/admin";

const AdminSettingsPage: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting }
    } = useForm<SettingsFormValues>({
        resolver: zodResolver(settingsFormSchema),
        defaultValues: {
            app_name: "",
            app_description: "",
            developer_name: "",
            portfolio_url: "",
            social_facebook: "",
            social_youtube: "",
            social_linkedin: "",
            admin_email: ""
        }
    });

    const loadSettings = useCallback(async () => {
        setLoading(true);
        const result = await getAppSettings();
        if (result.success && result.data) {
            reset(result.data as SettingsFormValues);
        }
        setLoading(false);
    }, [reset]);

    useEffect(() => {
        loadSettings();
    }, [loadSettings]);

    const onSubmit = async (data: SettingsFormValues) => {
        setSuccessMessage(null);
        setErrorMessage(null);

        const result = await updateAppSettings(data);

        if (result.success) {
            setSuccessMessage("Settings updated successfully!");
            setTimeout(() => setSuccessMessage(null), 5000);
        } else {
            setErrorMessage(result.error || "Failed to update settings");
        }
    };

    if (loading) {
        return (
            <div className="w-full min-h-screen flex items-center justify-center">
                <AdminLoading variant="spinner" size="md" message="Loading settings..." />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Settings"
                description="Manage your application settings and configuration"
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

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <SettingsFormSection
                    title="App Configuration"
                    control={control as any}
                    errors={errors}
                    fields={[
                        {
                            name: "app_name",
                            label: "App Name",
                            type: "text"
                        },
                        {
                            name: "app_description",
                            label: "App Description",
                            type: "textarea",
                            rows: 3
                        }
                    ]}
                />

                <SettingsFormSection
                    title="Developer Information"
                    control={control as any}
                    errors={errors}
                    fields={[
                        {
                            name: "developer_name",
                            label: "Developer Name",
                            type: "text"
                        },
                        {
                            name: "portfolio_url",
                            label: "Portfolio URL",
                            type: "url"
                        },
                        {
                            name: "admin_email",
                            label: "Admin Email (for notifications)",
                            type: "email"
                        }
                    ]}
                />

                <SettingsFormSection
                    title="Social Media Links"
                    control={control as any}
                    errors={errors}
                    fields={[
                        {
                            name: "social_facebook",
                            label: "Facebook URL",
                            type: "url"
                        },
                        {
                            name: "social_youtube",
                            label: "YouTube URL",
                            type: "url"
                        },
                        {
                            name: "social_linkedin",
                            label: "LinkedIn URL",
                            type: "url"
                        }
                    ]}
                />

                <SettingsFormActions isSubmitting={isSubmitting} onReset={loadSettings} />
            </form>
        </div>
    );
};

export default AdminSettingsPage;
