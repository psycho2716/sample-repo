import React from "react";

interface AdminMessageAlertProps {
    message: string;
    type: "success" | "error";
    onDismiss?: () => void;
}

export function AdminMessageAlert({ message, type, onDismiss }: AdminMessageAlertProps) {
    const alertClasses = {
        success: "bg-neon-green/20 border-l-4 border-neon-green text-neon-green",
        error: "bg-destructive/20 border-l-4 border-destructive text-destructive"
    };

    return (
        <div className={`${alertClasses[type]} p-4 rounded-lg backdrop-blur-sm`}>
            <p className="text-sm">{message}</p>
            {onDismiss && (
                <button
                    onClick={onDismiss}
                    className="mt-2 text-sm underline hover:opacity-80 transition-opacity"
                >
                    Dismiss
                </button>
            )}
        </div>
    );
}
