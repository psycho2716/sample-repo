/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { Control, FieldErrors } from "react-hook-form";
import { AdminCard } from "../AdminCard";
import { AdminFormInput } from "../AdminFormInput";
import { AdminFormTextarea } from "../AdminFormTextarea";

interface SettingsFormSectionProps {
    title: string;
    control: Control<Record<string, any>>;
    errors: FieldErrors<Record<string, any>>;
    fields: Array<{
        name: string;
        label: string;
        type?: string;
        placeholder?: string;
        rows?: number;
    }>;
}

export function SettingsFormSection({ title, control, errors, fields }: SettingsFormSectionProps) {
    return (
        <AdminCard className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">{title}</h3>
            <div className="space-y-4">
                {fields.map((field) => {
                    if (field.type === "textarea") {
                        return (
                            <AdminFormTextarea
                                key={field.name}
                                label={field.label}
                                name={field.name as any}
                                control={control}
                                rows={field.rows || 3}
                                error={errors[field.name]?.message as string}
                            />
                        );
                    }

                    return (
                        <AdminFormInput
                            key={field.name}
                            label={field.label}
                            name={field.name as any}
                            control={control}
                            type={field.type || "text"}
                            placeholder={field.placeholder}
                            error={errors[field.name]?.message as string}
                        />
                    );
                })}
            </div>
        </AdminCard>
    );
}
