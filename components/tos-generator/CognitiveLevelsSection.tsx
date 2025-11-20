import React from "react";
import type { CognitiveLevel } from "@/types";

interface CognitiveLevelsSectionProps {
    cognitiveLevels: CognitiveLevel[];
    onCognitiveChange: (index: number, value: string) => void;
    cognitiveTotalPercent: number;
    disabled?: boolean;
}

export function CognitiveLevelsSection({
    cognitiveLevels,
    onCognitiveChange,
    cognitiveTotalPercent,
    disabled = false
}: CognitiveLevelsSectionProps) {
    return (
        <div className="bg-gradient-card backdrop-blur-sm p-4 sm:p-6 rounded-xl border border-border shadow-card">
            <div className="flex justify-between items-center border-b border-border pb-2 sm:pb-3 mb-3 sm:mb-4 gap-2">
                <h2 className="text-base sm:text-lg font-semibold text-foreground flex items-center space-x-2 min-w-0">
                    <span className="text-white font-bold bg-gradient-to-r from-cyan-500 to-green-500 rounded-full h-5 w-5 sm:h-6 sm:w-6 flex items-center justify-center text-xs sm:text-sm shadow-lg flex-shrink-0">
                        4
                    </span>
                    <span className="truncate">Cognitive Levels</span>
                </h2>
                <div
                    className={`text-xs sm:text-sm font-medium flex-shrink-0 ${
                        cognitiveTotalPercent === 100 ? "text-green-400" : "text-red-400"
                    }`}
                >
                    Total: {cognitiveTotalPercent}%
                </div>
            </div>
            <div className="grid grid-cols-1 gap-y-3 sm:gap-y-4">
                <div className="space-y-3 sm:space-y-4">
                    {cognitiveLevels.slice(0, 3).map((level, index) => (
                        <div key={level.name} className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                            <label className="w-28 sm:w-40 text-xs sm:text-sm text-muted-foreground flex-shrink-0">
                                {level.name}
                            </label>
                            <div className="flex items-center gap-1 sm:gap-2 flex-1 min-w-0">
                                <input
                                    type="number"
                                    value={level.percentage}
                                    onChange={(e) => onCognitiveChange(index, e.target.value)}
                                    disabled={disabled}
                                    className="flex-1 min-w-0 px-2 sm:px-3 py-2 text-sm sm:text-base bg-card/50 border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200 disabled:bg-muted/20 disabled:cursor-not-allowed"
                                    placeholder="%"
                                />
                                <span className="text-muted-foreground text-sm sm:text-base flex-shrink-0">%</span>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="space-y-3 sm:space-y-4">
                    {cognitiveLevels.slice(3, 6).map((level, index) => (
                        <div key={level.name} className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                            <label className="w-28 sm:w-40 text-xs sm:text-sm text-muted-foreground flex-shrink-0">
                                {level.name}
                            </label>
                            <div className="flex items-center gap-1 sm:gap-2 flex-1 min-w-0">
                                <input
                                    type="number"
                                    value={level.percentage}
                                    onChange={(e) => onCognitiveChange(index + 3, e.target.value)}
                                    disabled={disabled}
                                    className="flex-1 min-w-0 px-2 sm:px-3 py-2 text-sm sm:text-base bg-card/50 border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200 disabled:bg-muted/20 disabled:cursor-not-allowed"
                                    placeholder="%"
                                />
                                <span className="text-muted-foreground text-sm sm:text-base flex-shrink-0">%</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
