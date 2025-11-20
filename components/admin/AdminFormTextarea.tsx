import React from "react";
import { Control, Controller, FieldPath, FieldValues } from "react-hook-form";

interface AdminFormTextareaProps<T extends FieldValues>
    extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label: string;
    name: FieldPath<T>;
    control: Control<T>;
    error?: string;
    className?: string;
}

export function AdminFormTextarea<T extends FieldValues>({
    label,
    name,
    control,
    error,
    className = "",
    ...props
}: AdminFormTextareaProps<T>) {
    return (
        <div>
            <label htmlFor={name} className="block text-sm font-medium text-foreground">
                {label}
            </label>
            <Controller
                name={name}
                control={control}
                render={({ field }) => (
                    <textarea
                        {...field}
                        {...props}
                        id={name}
                        className={`mt-1 block w-full px-3 py-2 bg-card border border-border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-neon-cyan focus:border-neon-cyan sm:text-sm transition-all duration-200 text-foreground ${className}`}
                    />
                )}
            />
            {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
        </div>
    );
}
