import React from "react";
import type { AppStage } from "@/types";
import Divider from "../ui/divider";

interface ActionButtonsProps {
    appStage: AppStage;
    isGeneratingTOS: boolean;
    isGeneratingQuestions: boolean;
    onTOSGenerate: () => void;
    onQuestionsGenerate: () => void;
    onReset: () => void;
}

export function ActionButtons({
    appStage,
    isGeneratingTOS,
    isGeneratingQuestions,
    onTOSGenerate,
    onQuestionsGenerate
}: ActionButtonsProps) {
    const renderButton = () => {
        if (appStage === "TOS_INPUT") {
            return (
                <>
                    <button
                        onClick={onTOSGenerate}
                        disabled={isGeneratingTOS}
                        className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-cyan-500 to-green-500 hover:from-cyan-600 hover:to-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                    >
                        {isGeneratingTOS ? (
                            <>
                                <div className="animate-spin -ml-1 mr-3 h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                                Generating...
                            </>
                        ) : (
                            "Generate Table of Specifications"
                        )}
                    </button>
                </>
            );
        }

        if (appStage === "TOS_READY" || appStage === "RESULTS") {
            return (
                <>
                    <button
                        onClick={onQuestionsGenerate}
                        disabled={isGeneratingQuestions}
                        className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-cyan-500 to-green-500 hover:from-cyan-600 hover:to-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                    >
                        {isGeneratingQuestions ? (
                            <>
                                <div className="animate-spin -ml-1 mr-3 h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                                Generating...
                            </>
                        ) : appStage === "RESULTS" ? (
                            "Regenerate Exam Questions"
                        ) : (
                            "Generate Exam Questions"
                        )}
                    </button>
                    <Divider className="my-4" />
                    <button
                        type="button"
                        onClick={onTOSGenerate}
                        disabled={isGeneratingTOS || isGeneratingQuestions}
                        className="mt-2 w-full flex justify-center items-center py-3 px-4 border border-cyan-500/60 rounded-lg text-xs font-medium text-cyan-400 hover:text-green-400 hover:border-green-400/70 bg-transparent disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
                    >
                        {isGeneratingTOS ? "Generating..." : "Try Again"}
                    </button>
                </>
            );
        }

        return null;
    };

    return <div className="pt-2">{renderButton()}</div>;
}
