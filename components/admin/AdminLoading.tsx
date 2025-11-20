import React from "react";

interface AdminLoadingProps {
    variant?: "spinner";
    size?: "sm" | "md" | "lg";
    message?: string;
    fullScreen?: boolean;
    className?: string;
}

export function AdminLoading({
    size = "md",
    message = "Loading...",
    fullScreen = false,
    className = ""
}: AdminLoadingProps) {
    const sizeClasses = {
        sm: {
            spinner: "h-6 w-6",
            message: "text-sm"
        },
        md: {
            spinner: "h-12 w-12",
            message: "text-base"
        },
        lg: {
            spinner: "h-16 w-16",
            message: "text-lg"
        }
    };

    const sizes = sizeClasses[size];

    const renderSpinner = () => (
        <div className={`${sizes.spinner} relative`}>
            {/* Outer ring */}
            <div className="absolute inset-0 rounded-full border-4 border-cyan-500/20"></div>
            {/* Spinning ring */}
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-cyan-400 border-r-green-400 animate-spin"></div>
            {/* Inner glow */}
            <div className="absolute inset-2 rounded-full bg-gradient-to-r from-cyan-500/10 to-green-500/10 animate-pulse"></div>
        </div>
    );

    const containerClasses = fullScreen
        ? "fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50"
        : "flex flex-col items-center justify-center py-8";

    return (
        <div className={`${containerClasses} ${className}`}>
            {/* Loading animation */}
            <div className="mb-4 flex items-center justify-center">{renderSpinner()}</div>

            {/* Loading message */}
            {message && (
                <div className={`text-center ${sizes.message}`}>
                    <p className="text-muted-foreground font-medium">{message}</p>
                    <div className="mt-2 flex justify-center">
                        <div className="flex space-x-1">
                            {[0, 1, 2].map((index) => (
                                <div
                                    key={index}
                                    className="w-1 h-1 bg-cyan-400 rounded-full animate-pulse"
                                    style={{
                                        animationDelay: `${index * 0.3}s`,
                                        animationDuration: "1.5s"
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Preset loading components for common use cases
export function AdminPageLoading({ message = "Loading page..." }: { message?: string }) {
    return <AdminLoading variant="spinner" size="lg" message={message} className="min-h-[400px]" />;
}

export function AdminCardLoading({ message = "Loading..." }: { message?: string }) {
    return <AdminLoading variant="spinner" size="md" message={message} className="py-6" />;
}

export function AdminTableLoading() {
    return <AdminLoading variant="spinner" size="md" message="Loading data..." className="py-8" />;
}

export function AdminFullScreenLoading({ message = "Loading..." }: { message?: string }) {
    return <AdminLoading variant="spinner" size="lg" message={message} fullScreen={true} />;
}

export function AdminFormLoading({ message = "Processing..." }: { message?: string }) {
    return <AdminLoading variant="spinner" size="sm" message={message} className="py-4" />;
}
