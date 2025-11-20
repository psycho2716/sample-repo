"use client";

import React from "react";
import Link from "next/link";
import { getAppName } from "@/lib/utils";
import BackButton from "@/components/ui/back-button";

const AboutPage: React.FC = () => {
    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <div className="bg-gradient-card backdrop-blur-sm border-b border-border sticky top-0 z-10">
                <div className="max-w-7xl mx-auto py-3 sm:py-4 px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between">
                        <BackButton title="Back to Home" />
                        <h1 className="text-base sm:text-lg font-semibold animated-gradient-text">
                            About {getAppName()}
                        </h1>
                        <div className="w-[120px]" />
                    </div>
                </div>
            </div>

            {/* Content */}
            <main className="max-w-4xl mx-auto py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
                <div className="bg-gradient-card backdrop-blur-sm rounded-xl border border-border shadow-card p-6 sm:p-8">
                    <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-6">
                        About {getAppName()}
                    </h2>

                    <div className="space-y-6 text-foreground">
                        <section>
                            <h3 className="text-xl font-semibold text-foreground mb-3">
                                Our Mission
                            </h3>
                            <p className="leading-relaxed text-muted-foreground">
                                {getAppName()} is dedicated to empowering educators with free,
                                AI-powered tools that streamline the assessment creation process. We
                                believe that quality educational tools should be accessible to all
                                faculty members, regardless of budget constraints.
                            </p>
                        </section>

                        <section>
                            <h3 className="text-xl font-semibold text-foreground mb-3">
                                What We Offer
                            </h3>
                            <p className="leading-relaxed mb-4 text-muted-foreground">
                                Our platform provides a comprehensive suite of educational tools
                                designed specifically for faculty members. Currently, we offer:
                            </p>
                            <ul className="list-disc list-inside space-y-2 ml-4 text-muted-foreground">
                                <li>
                                    <strong className="text-foreground">TOS & Exam Generator:</strong>{" "}
                                    Create detailed Table of Specifications and generate exam questions
                                    aligned with Bloom&apos;s Taxonomy
                                </li>
                                <li>
                                    <strong className="text-foreground">AI-Powered Content:</strong>{" "}
                                    Leverage advanced AI technology to generate high-quality assessment
                                    materials
                                </li>
                                <li>
                                    <strong className="text-foreground">PDF Integration:</strong> Upload
                                    course materials to inform question generation
                                </li>
                            </ul>
                        </section>

                        <section>
                            <h3 className="text-xl font-semibold text-foreground mb-3">
                                Why Choose Us?
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex items-start space-x-3 p-4 bg-background/60 rounded-lg border border-border">
                                    <svg
                                        className="w-6 h-6 text-neon-green flex-shrink-0 mt-1"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                    <div>
                                        <h4 className="font-semibold text-foreground">100% Free</h4>
                                        <p className="text-sm text-muted-foreground">
                                            No hidden costs or subscriptions
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-3 p-4 bg-background/60 rounded-lg border border-border">
                                    <svg
                                        className="w-6 h-6 text-neon-green flex-shrink-0 mt-1"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                    <div>
                                        <h4 className="font-semibold text-foreground">
                                            No Registration
                                        </h4>
                                        <p className="text-sm text-muted-foreground">
                                            Start using tools immediately
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-3 p-4 bg-background/60 rounded-lg border border-border">
                                    <svg
                                        className="w-6 h-6 text-neon-green flex-shrink-0 mt-1"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                    <div>
                                        <h4 className="font-semibold text-foreground">AI-Powered</h4>
                                        <p className="text-sm text-muted-foreground">
                                            Advanced technology for quality output
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-start space-x-3 p-4 bg-background/60 rounded-lg border border-border">
                                    <svg
                                        className="w-6 h-6 text-neon-green flex-shrink-0 mt-1"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                    <div>
                                        <h4 className="font-semibold text-foreground">
                                            Education-Focused
                                        </h4>
                                        <p className="text-sm text-muted-foreground">
                                            Built specifically for educators
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section>
                            <h3 className="text-xl font-semibold text-foreground mb-3">
                                Our Commitment
                            </h3>
                            <p className="leading-relaxed text-muted-foreground">
                                We are committed to continuously improving and expanding our tool
                                collection. Your feedback helps us build better tools that truly
                                serve the needs of educators. All our tools will always remain free
                                for faculty members.
                            </p>
                        </section>

                        <section className="pt-6 border-t border-border">
                            <h3 className="text-xl font-semibold text-foreground mb-3">
                                Get Started
                            </h3>
                            <p className="leading-relaxed mb-4 text-muted-foreground">
                                Ready to streamline your assessment creation process?
                            </p>
                            <Link
                                href="/"
                                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-gradient-to-r from-cyan-500 to-green-500 hover:from-cyan-600 hover:to-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 transition-all duration-200 hover:shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                            >
                                Explore Our Tools
                                <svg
                                    className="ml-2 w-5 h-5"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                                    />
                                </svg>
                            </Link>
                        </section>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AboutPage;
