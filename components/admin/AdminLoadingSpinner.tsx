interface AdminLoadingSpinnerProps {
    message?: string;
}

export function AdminLoadingSpinner({ message = "Loading..." }: AdminLoadingSpinnerProps) {
    return (
        <div className="flex items-center justify-center py-12">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neon-cyan mx-auto mb-4"></div>
                <p className="text-muted-foreground">{message}</p>
            </div>
        </div>
    );
}
