import React from "react";

interface GeneralInfoSectionProps {
    subjectTitle: string;
    totalItems: number | string;
    onSubjectTitleChange: (value: string) => void;
    onTotalItemsChange: (value: number | string) => void;
    disabled?: boolean;
}

export function GeneralInfoSection({
    subjectTitle,
    totalItems,
    onSubjectTitleChange,
    onTotalItemsChange,
    disabled = false
}: GeneralInfoSectionProps) {
    return (
        <div className="bg-gradient-card backdrop-blur-sm p-4 sm:p-6 rounded-xl border border-border shadow-card">
            <h2 className="text-base sm:text-lg font-semibold text-foreground border-b border-border pb-2 sm:pb-3 mb-3 sm:mb-4 flex items-center space-x-2">
                <span className="text-white font-bold bg-gradient-to-r from-cyan-500 to-green-500 rounded-full h-5 w-5 sm:h-6 sm:w-6 flex items-center justify-center text-xs sm:text-sm shadow-lg flex-shrink-0">
                    1
                </span>
                <span className="truncate">General Information</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                    <label
                        htmlFor="subject"
                        className="block text-sm font-medium text-foreground mb-2"
                    >
                        Subject Title
                    </label>
                    <input
                        type="text"
                        id="subject"
                        value={subjectTitle}
                        onChange={(e) => onSubjectTitleChange(e.target.value)}
                        disabled={disabled}
                        className="w-full px-3 py-2 bg-card/50 border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200 disabled:bg-muted/20 disabled:cursor-not-allowed"
                        placeholder="e.g., IT205: Cloud Computing"
                    />
                </div>
                <div>
                    <label
                        htmlFor="items"
                        className="block text-sm font-medium text-foreground mb-2"
                    >
                        Total Exam Items
                    </label>
                    <input
                        type="number"
                        id="items"
                        value={totalItems}
                        onChange={(e) =>
                            onTotalItemsChange(
                                e.target.value === ""
                                    ? ""
                                    : Math.max(0, parseInt(e.target.value, 10))
                            )
                        }
                        disabled={disabled}
                        className="w-full px-3 py-2 bg-card/50 border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200 disabled:bg-muted/20 disabled:cursor-not-allowed"
                        placeholder="e.g., 60"
                    />
                </div>
            </div>
        </div>
    );
}
