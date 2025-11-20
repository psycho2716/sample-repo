import React from "react";
import Link from "next/link";

export const CTASection: React.FC = () => {
    return (
        <div className="relative z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
                <div className="bg-gradient-card backdrop-blur-sm rounded-2xl p-12 border-glow shadow-card">
                    <h3 className="text-4xl font-bold text-foreground mb-6">
                        Ready to Enhance Your Teaching with Free AI Tools?
                    </h3>
                    <p className="text-xl text-muted-foreground mb-10 max-w-3xl mx-auto">
                        Start with our free TOS & Exam Generator and experience how AI can help you
                        create better assessments faster. No registration required, completely free
                        for all faculty members.
                    </p>
                    <Link
                        href="/tos-generator"
                        className="inline-flex items-center px-10 py-4 text-lg font-semibold bg-gradient-primary text-foreground rounded-xl border border-neon-green hover:glow-neon transition-all duration-300 hover:-translate-y-1"
                    >
                        Get Started Now
                        <svg
                            className="ml-3 w-5 h-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M13 7l5 5m0 0l-5 5m5-5H6"
                            />
                        </svg>
                    </Link>
                </div>
            </div>
        </div>
    );
};
