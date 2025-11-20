import React from "react";

import BackButton from "@/components/ui/back-button";
import ResetButton from "@/components/ui/reset-button";
import { GenerationPointsDisplay } from "./GenerationPointsDisplay";
import { StardustBalanceDisplay } from "./StardustBalanceDisplay";

interface FeatureHeaderProps {
    title: string;
    showReset?: boolean;
    resetDisabled?: boolean;
    onReset?: () => void;
    resetLabel?: string;
}

export const FeatureHeader: React.FC<FeatureHeaderProps> = ({
    title,
    showReset = false,
    resetDisabled,
    onReset,
    resetLabel = "Start Over"
}) => {
    return (
        <div className="bg-gradient-card backdrop-blur-sm border-b border-border sticky top-0 z-10">
            <div className="max-w-7xl mx-auto py-3 sm:py-4 px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between gap-2 sm:gap-4">
                    <BackButton />
                    <h1 className="text-base sm:text-lg font-semibold animated-gradient-text truncate flex-1 text-center px-2">
                        {title}
                    </h1>
                    <div className="flex items-center gap-2">
                        <GenerationPointsDisplay />
                        <StardustBalanceDisplay />
                        {showReset ? (
                            <ResetButton
                                handleAction={onReset}
                                disabled={resetDisabled}
                                title={resetLabel}
                            />
                        ) : (
                            <div className="w-[88px] hidden sm:block" />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
