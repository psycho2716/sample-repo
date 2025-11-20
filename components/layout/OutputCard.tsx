import { cn } from "@/lib/utils";
import React from "react";

const OutputCard = ({
    children,
    title,
    actionButtons,
    className
}: {
    children: React.ReactNode;
    title?: string;
    actionButtons?: React.ReactNode;
    className?: string;
}) => {
    return (
        <div
            className={cn(
                "lg:col-span-3 bg-gradient-card backdrop-blur-sm p-4 sm:p-6 rounded-xl border border-border shadow-card flex flex-col h-full max-h-[calc(170vh-5rem)] custom-scrollbar overflow-y-auto",
                className
            )}
        >
            {title && (
                <div className="flex items-center justify-between mb-3 sm:mb-4 gap-2">
                    <h2 className="text-base sm:text-lg font-semibold text-foreground truncate">{title}</h2>
                    {actionButtons && <div className="flex-shrink-0">{actionButtons}</div>}
                </div>
            )}
            <div className="flex-1 overflow-y-auto rounded-lg border border-border bg-background/60 px-3 sm:px-4 py-2 sm:py-3 custom-scrollbar">
                {children}
            </div>
        </div>
    );
};

export default OutputCard;
