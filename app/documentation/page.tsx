"use client";

import React from "react";
import Link from "next/link";
import { getAppName } from "@/lib/utils";
import BackButton from "@/components/ui/back-button";

const DocumentationPage: React.FC = () => {
    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <div className="bg-gradient-card backdrop-blur-sm border-b border-border sticky top-0 z-10">
                <div className="max-w-7xl mx-auto py-3 sm:py-4 px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between">
                        <BackButton title="Back to Home" />
                        <h1 className="text-base sm:text-lg font-semibold animated-gradient-text">
                            Documentation
                        </h1>
                        <div className="w-[120px]" />
                    </div>
                </div>
            </div>

            {/* Content */}
            <main className="max-w-6xl mx-auto py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
                <div className="bg-gradient-card backdrop-blur-sm rounded-xl border border-border shadow-card p-6 sm:p-8">
                    <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-6">
                        Documentation
                    </h2>

                    <div className="prose prose-lg max-w-none">
                        {/* TOS & Exam Generator Section */}
                        <section className="mb-12">
                            <h3 className="text-2xl font-semibold text-foreground mb-4">
                                TOS & Exam Generator
                            </h3>

                            <div className="space-y-6">
                                <div>
                                    <h4 className="text-xl font-semibold text-foreground mb-3">
                                        Getting Started
                                    </h4>
                                    <p className="text-muted-foreground mb-4">
                                        The TOS & Exam Generator helps you create comprehensive
                                        Table of Specifications and exam questions based on
                                        Bloom&apos;s Taxonomy. Follow these steps:
                                    </p>
                                </div>

                                <div className="bg-background/60 rounded-lg p-6 border border-border">
                                    <h5 className="font-semibold text-foreground mb-3">
                                        Step 1: General Information
                                    </h5>
                                    <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                                        <li>
                                            Enter your subject title (e.g., &quot;IT205: Cloud
                                            Computing&quot;)
                                        </li>
                                        <li>
                                            Specify the total number of exam items you want to
                                            generate
                                        </li>
                                    </ul>
                                </div>

                                <div className="bg-background/60 rounded-lg p-6 border border-border">
                                    <h5 className="font-semibold text-foreground mb-3">
                                        Step 2: Source Materials (Optional)
                                    </h5>
                                    <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                                        <li>Upload PDF files containing your course materials</li>
                                        <li>
                                            The AI will use these to generate more relevant
                                            questions
                                        </li>
                                        <li>Multiple files are supported</li>
                                    </ul>
                                </div>

                                <div className="bg-background/60 rounded-lg p-6 border border-border">
                                    <h5 className="font-semibold text-foreground mb-3">
                                        Step 3: Topic Breakdown
                                    </h5>
                                    <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                                        <li>Add topics relevant to your subject</li>
                                        <li>Assign percentage distribution for each topic</li>
                                        <li>Ensure percentages add up to 100%</li>
                                        <li>You can add or remove topics as needed</li>
                                    </ul>
                                </div>

                                <div className="bg-background/60 rounded-lg p-6 border border-border">
                                    <h5 className="font-semibold text-foreground mb-3">
                                        Step 4: Cognitive Levels
                                    </h5>
                                    <p className="text-muted-foreground mb-3">
                                        Set percentage distribution for each of the six Bloom&apos;s
                                        Taxonomy levels:
                                    </p>
                                    <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                                        <li>
                                            <strong className="text-foreground">Remembering:</strong>{" "}
                                            Recall facts and basic concepts
                                        </li>
                                        <li>
                                            <strong className="text-foreground">Understanding:</strong>{" "}
                                            Explain ideas or concepts
                                        </li>
                                        <li>
                                            <strong className="text-foreground">Applying:</strong> Use
                                            information in new situations
                                        </li>
                                        <li>
                                            <strong className="text-foreground">Analyzing:</strong>{" "}
                                            Draw connections among ideas
                                        </li>
                                        <li>
                                            <strong className="text-foreground">Evaluating:</strong>{" "}
                                            Justify decisions or courses of action
                                        </li>
                                        <li>
                                            <strong className="text-foreground">Creating:</strong>{" "}
                                            Produce new or original work
                                        </li>
                                    </ul>
                                    <p className="text-muted-foreground mt-3">
                                        <strong className="text-foreground">Note:</strong> Ensure
                                        percentages add up to 100%
                                    </p>
                                </div>

                                <div className="bg-gradient-to-r from-cyan-500/10 to-green-500/10 rounded-lg p-6 border border-cyan-500/20">
                                    <h5 className="font-semibold text-foreground mb-3">
                                        Step 5: Generate
                                    </h5>
                                    <ol className="list-decimal list-inside space-y-2 text-muted-foreground ml-4">
                                        <li>Click &quot;Generate Table of Specifications&quot;</li>
                                        <li>Review the generated TOS blueprint</li>
                                        <li>
                                            Click &quot;Generate Exam Questions&quot; to create
                                            questions
                                        </li>
                                        <li>
                                            Review and use the generated exam questions with answers
                                        </li>
                                    </ol>
                                </div>
                            </div>
                        </section>

                        {/* Tips Section */}
                        <section className="mb-12 border-t border-border pt-8">
                            <h3 className="text-2xl font-semibold text-foreground mb-4">
                                Tips for Best Results
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-green-500/10 rounded-lg p-4 border border-green-500/20">
                                    <h5 className="font-semibold text-green-400 mb-2">✓ Do</h5>
                                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground ml-2">
                                        <li>Upload relevant course materials</li>
                                        <li>Be specific with topic names</li>
                                        <li>Balance cognitive level distribution</li>
                                        <li>Review generated content</li>
                                    </ul>
                                </div>
                                <div className="bg-red-500/10 rounded-lg p-4 border border-red-500/20">
                                    <h5 className="font-semibold text-red-400 mb-2">✗ Avoid</h5>
                                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground ml-2">
                                        <li>Vague or generic topic names</li>
                                        <li>Unbalanced percentage distributions</li>
                                        <li>Too many or too few topics</li>
                                        <li>Skipping the review step</li>
                                    </ul>
                                </div>
                            </div>
                        </section>

                        {/* FAQ Section */}
                        <section className="mb-12 border-t border-border pt-8">
                            <h3 className="text-2xl font-semibold text-foreground mb-4">
                                Frequently Asked Questions
                            </h3>
                            <div className="space-y-4">
                                <div className="bg-background/60 rounded-lg p-4 border border-border">
                                    <h5 className="font-semibold text-foreground mb-2">
                                        Is there a limit to the number of exam items?
                                    </h5>
                                    <p className="text-muted-foreground text-sm">
                                        While there&apos;s no strict limit, we recommend keeping it
                                        between 20-100 items for optimal results and reasonable
                                        generation time.
                                    </p>
                                </div>
                                <div className="bg-background/60 rounded-lg p-4 border border-border">
                                    <h5 className="font-semibold text-foreground mb-2">
                                        What file formats are supported?
                                    </h5>
                                    <p className="text-muted-foreground text-sm">
                                        Currently, we support PDF files for source materials. Make
                                        sure your PDFs contain readable text (not just images).
                                    </p>
                                </div>
                                <div className="bg-background/60 rounded-lg p-4 border border-border">
                                    <h5 className="font-semibold text-foreground mb-2">
                                        Can I edit the generated content?
                                    </h5>
                                    <p className="text-muted-foreground text-sm">
                                        Yes! The generated content is meant to be a starting point.
                                        You can copy and edit it in your preferred text editor or
                                        word processor.
                                    </p>
                                </div>
                                <div className="bg-background/60 rounded-lg p-4 border border-border">
                                    <h5 className="font-semibold text-foreground mb-2">
                                        Is my data saved or stored?
                                    </h5>
                                    <p className="text-muted-foreground text-sm">
                                        No, we do not store your uploaded files or generated
                                        content. Everything is processed in real-time and not saved
                                        on our servers.
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* CTA Section */}
                        <section className="border-t border-border pt-8">
                            <div className="bg-gradient-to-r from-cyan-500/10 to-green-500/10 rounded-lg p-6 border border-cyan-500/20">
                                <h3 className="text-xl font-semibold text-foreground mb-2">
                                    Ready to Get Started?
                                </h3>
                                <p className="text-muted-foreground mb-4">
                                    Try our TOS & Exam Generator now and experience the power of
                                    AI-driven assessment creation.
                                </p>
                                <Link
                                    href="/tos-generator"
                                    className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-gradient-to-r from-cyan-500 to-green-500 hover:from-cyan-600 hover:to-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 transition-all duration-200 hover:shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                                >
                                    Start Generating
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
                            </div>
                        </section>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default DocumentationPage;
