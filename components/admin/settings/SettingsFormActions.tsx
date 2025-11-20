import React from "react";
import { AdminButton } from "../AdminButton";

interface SettingsFormActionsProps {
    isSubmitting: boolean;
    onReset: () => void;
}

export function SettingsFormActions({ isSubmitting, onReset }: SettingsFormActionsProps) {
    return (
        <div className="flex justify-end space-x-4">
            <AdminButton variant="secondary" className="hover:text-background" onClick={onReset}>
                Reset
            </AdminButton>
            <AdminButton
                type="submit"
                variant="primary"
                className="border border-neon-cyan text-foreground"
                isLoading={isSubmitting}
            >
                {isSubmitting ? "Saving..." : "Save Changes"}
            </AdminButton>
        </div>
    );
}
