import React from "react";

export interface Feature {
    title: string;
    description: string;
    icon: React.ReactNode;
    href: string;
    isAvailable: boolean;
    comingSoon?: boolean;
}

export const features: Feature[] = [
    {
        title: "TOS & Exam Generator",
        description:
            "Generate comprehensive Table of Specifications and exam questions with AI-powered analysis based on Bloom's Taxonomy.",
        icon: (
            <svg
                className="w-8 h-8 text-neon-green"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
            </svg>
        ),
        href: "/tos-generator",
        isAvailable: true
    },
    {
        title: "Presentation Generator",
        description:
            "Automatically create structured lecture presentations from your course syllabus, including objectives, content slides, and optional video resources.",
        icon: (
            <svg
                className="w-8 h-8 text-neon-cyan"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 6h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2z"
                />
            </svg>
        ),
        href: "/presentation-generator",
        isAvailable: true
    },
    {
        title: "Quiz Generator",
        description:
            "Generate randomized, high-quality quizzes from your presentations with multiple difficulty levels and optional open-ended questions.",
        icon: (
            <svg
                className="w-8 h-8 text-neon-green"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 10h.01M12 10h.01M16 10h.01M9 16h6M5 6h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2z"
                />
            </svg>
        ),
        href: "/quiz-generator",
        isAvailable: true
    },
    {
        title: "Activity Generator",
        description:
            "Design engaging, hands-on classroom activities based on your lecture content or presentations.",
        icon: (
            <svg
                className="w-8 h-8 text-neon-purple"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-3-3v6m9-1a9 9 0 11-18 0 9 9 0 0118 0z"
                />
            </svg>
        ),
        href: "/activity-generator",
        isAvailable: true
    },
    {
        title: "Analytics Dashboard",
        description:
            "Track assessment performance and analyze student learning patterns with comprehensive analytics and insights.",
        icon: (
            <svg
                className="w-8 h-8 text-neon-cyan"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
            </svg>
        ),
        href: "/analytics",
        isAvailable: false,
        comingSoon: true
    },
    {
        title: "Rubric Builder",
        description:
            "Create detailed assessment rubrics with AI assistance for consistent and fair evaluation criteria.",
        icon: (
            <svg
                className="w-8 h-8 text-neon-cyan"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                />
            </svg>
        ),
        href: "/rubric-builder",
        isAvailable: false,
        comingSoon: true
    },
    {
        title: "Learning Objectives Generator",
        description:
            "Generate clear, measurable learning objectives aligned with curriculum standards and Bloom's Taxonomy.",
        icon: (
            <svg
                className="w-8 h-8 text-neon-cyan"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                />
            </svg>
        ),
        href: "/learning-objectives",
        isAvailable: false,
        comingSoon: true
    },
    {
        title: "Question Bank Manager",
        description:
            "Organize and manage your question banks with AI-powered categorization and difficulty assessment.",
        icon: (
            <svg
                className="w-8 h-8 text-neon-cyan"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 10h16M4 14h16M4 18h16"
                />
            </svg>
        ),
        href: "/question-bank",
        isAvailable: false,
        comingSoon: true
    },
    {
        title: "Grade Calculator",
        description:
            "Calculate weighted grades and generate comprehensive grade reports with customizable grading scales.",
        icon: (
            <svg
                className="w-8 h-8 text-neon-cyan"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                />
            </svg>
        ),
        href: "/grade-calculator",
        isAvailable: false,
        comingSoon: true
    }
];
