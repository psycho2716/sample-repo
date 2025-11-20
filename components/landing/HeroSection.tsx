import React from "react";

export const HeroSection: React.FC = () => {
    return (
        <div className="relative z-10">
            <div className="max-w-7xl min-h-screen flex items-center justify-center mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="text-center">
                    <h1 className="text-5xl md:text-7xl font-bold text-foreground mb-8 leading-tight">
                        Free AI-Powered <span className="text-gradient">Educational Tools</span> for
                        Faculty
                    </h1>
                    <p className="text-xl text-muted-foreground max-w-4xl mx-auto mb-12 leading-relaxed">
                        A comprehensive collection of free educational tools designed to help
                        faculty members streamline assessment creation, generate exam questions, and
                        enhance teaching effectiveness. All tools are completely free to use for
                        educators.
                    </p>

                    {/* Badges */}
                    <div className="flex flex-wrap justify-center gap-6 mb-12">
                        <div className="flex items-center bg-gradient-primary backdrop-blur-sm text-foreground px-6 py-3 rounded-full border border-neon-green glow-subtle">
                            <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                                <path
                                    fillRule="evenodd"
                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            <span className="font-semibold">100% Free for Faculty</span>
                        </div>
                        <div className="flex items-center bg-gradient-primary backdrop-blur-sm text-foreground px-6 py-3 rounded-full border border-neon-green glow-subtle">
                            <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                                <path
                                    fillRule="evenodd"
                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            <span className="font-semibold">No Registration Required</span>
                        </div>
                        <div className="flex items-center bg-gradient-primary backdrop-blur-sm text-foreground px-6 py-3 rounded-full border border-neon-green glow-subtle">
                            <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                                <path
                                    fillRule="evenodd"
                                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            <span className="font-semibold">AI-Powered Analysis</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
