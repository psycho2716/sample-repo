import React from "react";

interface AdminCardProps {
    children: React.ReactNode;
    className?: string;
}

export function AdminCard({ children, className = "" }: AdminCardProps) {
    return (
        <div
            className={`bg-gradient-card backdrop-blur-sm rounded-xl border border-border shadow-card ${className}`}
        >
            {children}
        </div>
    );
}
