/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { Control, FieldErrors } from "react-hook-form";
import { AdminCard } from "../AdminCard";
import { AdminFormInput } from "../AdminFormInput";
import { AdminButton } from "../AdminButton";

interface CreateAdminFormProps {
    control: Control<Record<string, any>>;
    errors: FieldErrors<Record<string, any>>;
    isSubmitting: boolean;
    onSubmit: (e: React.FormEvent) => void;
}

export function CreateAdminForm({ control, errors, isSubmitting, onSubmit }: CreateAdminFormProps) {
    return (
        <AdminCard className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Add New Admin User</h3>
            <form onSubmit={onSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <AdminFormInput
                        label="Email Address *"
                        name="email"
                        control={control}
                        type="email"
                        placeholder="admin@example.com"
                        error={errors.email?.message as string}
                    />
                    <AdminFormInput
                        label="Password *"
                        name="password"
                        control={control}
                        type="password"
                        placeholder="Min. 8 characters"
                        error={errors.password?.message as string}
                    />
                </div>
                <p className="text-sm text-muted-foreground">
                    Must contain uppercase, lowercase, and number.
                </p>
                <div className="flex justify-end">
                    <AdminButton type="submit" isLoading={isSubmitting} disabled={isSubmitting}>
                        {isSubmitting ? "Creating..." : "Create Admin User"}
                    </AdminButton>
                </div>
            </form>
        </AdminCard>
    );
}
