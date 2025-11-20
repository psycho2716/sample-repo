import React from "react";
import { getAppName } from "@/lib/utils";

export const Header: React.FC = () => {
    return (
        <div className="relative z-10 glow-wide">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div className="flex items-center">
                    <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-gradient-primary border border-neon-green flex items-center justify-center mr-4 glow-neon">
                            <span className="text-primary-background font-bold text-md">AI</span>
                        </div>
                        <h1 className="text-2xl font-bold text-gradient">{getAppName()}</h1>
                    </div>
                </div>
            </div>
        </div>
    );
};
