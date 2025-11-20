import React from "react";

interface AdminButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "danger" | "outline";
    size?: "sm" | "md" | "lg";
    isLoading?: boolean;
    children: React.ReactNode;
}

export function AdminButton({
    variant = "primary",
    size = "md",
    isLoading = false,
    disabled,
    children,
    className = "",
    ...props
}: AdminButtonProps) {
    const baseClasses =
        "font-medium rounded-lg border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

    const variantClasses = {
        primary:
            "dark:bg-neon-green text-foreground dark:text-background border border-neon-green hover:from-cyan-600 hover:to-green-600 focus:ring-cyan-500 border-transparent hover:shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:scale-105",
        secondary:
            "text-foreground bg-card border border-border hover:bg-card/80 hover:text-foreground focus:ring-cyan-500",
        danger: "bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800 focus:ring-red-500 border-transparent hover:shadow-[0_0_20px_rgba(239,68,68,0.3)]",
        outline:
            "text-foreground bg-transparent border border-border hover:bg-card hover:text-foreground focus:ring-cyan-500"
    };

    const sizeClasses = {
        sm: "px-3 py-1.5 text-sm",
        md: "px-4 py-2 text-sm",
        lg: "px-6 py-2.5 text-sm"
    };

    const classes = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

    return (
        <button disabled={disabled || isLoading} className={classes} {...props}>
            {isLoading ? "Loading..." : children}
        </button>
    );
}
