"use client";

import React, { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import Image from "next/image";
import { getAppName } from "@/lib/utils";
import { SOCIAL_LINKS, PORTFOLIO_URL } from "@/constants/social";
import { SocialIcon } from "@/components/SocialIcon";
import { feedbackFormSchema, type FeedbackFormValues } from "@/types";
import { submitFeedback } from "@/app/actions/feedback-actions";
import BackButton from "@/components/ui/back-button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const SupportPage: React.FC = () => {
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const {
        control,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting }
    } = useForm<FeedbackFormValues>({
        resolver: zodResolver(feedbackFormSchema),
        defaultValues: {
            name: "",
            email: "",
            subject: "",
            message: ""
        }
    });

    const onSubmit = async (data: FeedbackFormValues) => {
        setSuccessMessage(null);
        setErrorMessage(null);

        const result = await submitFeedback(data);

        if (result.success) {
            setSuccessMessage(
                "Thank you for your feedback! We'll review it and get back to you if needed."
            );
            reset();
            setTimeout(() => setSuccessMessage(null), 10000);
        } else {
            setErrorMessage(result.error || "Failed to submit feedback. Please try again.");
        }
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <div className="bg-gradient-card backdrop-blur-sm border-b border-border sticky top-0 z-10">
                <div className="max-w-7xl mx-auto py-3 sm:py-4 px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between">
                        <BackButton title="Back to Home" />
                        <h1 className="text-base sm:text-lg font-semibold animated-gradient-text">
                            Support & Contact
                        </h1>
                        <div className="w-[120px]" />
                    </div>
                </div>
            </div>

            {/* Content */}
            <main className="max-w-4xl mx-auto py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
                <div className="bg-gradient-card backdrop-blur-sm rounded-xl border border-border shadow-card p-6 sm:p-8">
                    <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-6">
                        Support & Contact
                    </h2>

                    <div className="space-y-8">
                        {/* Get Help Section */}
                        <section>
                            <h3 className="text-xl font-semibold text-foreground mb-4">Get Help</h3>
                            <p className="text-muted-foreground mb-4">
                                We&apos;re here to help! If you have questions or need assistance
                                with {getAppName()}, please check our resources below.
                            </p>
                        </section>

                        {/* Quick Resources */}
                        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Link
                                href="/documentation"
                                className="flex items-start space-x-4 p-6 bg-background/60 border border-border rounded-lg hover:bg-background/80 transition-colors duration-200 hover:border-cyan-500/50"
                            >
                                <svg
                                    className="w-8 h-8 text-cyan-500 flex-shrink-0"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                                    />
                                </svg>
                                <div>
                                    <h4 className="font-semibold text-foreground mb-1">
                                        Documentation
                                    </h4>
                                    <p className="text-sm text-muted-foreground">
                                        Step-by-step guides and tutorials
                                    </p>
                                </div>
                            </Link>

                            <Link
                                href="/about"
                                className="flex items-start space-x-4 p-6 bg-background/60 border border-border rounded-lg hover:bg-background/80 transition-colors duration-200 hover:border-cyan-500/50"
                            >
                                <svg
                                    className="w-8 h-8 text-cyan-500 flex-shrink-0"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                                <div>
                                    <h4 className="font-semibold text-foreground mb-1">About Us</h4>
                                    <p className="text-sm text-muted-foreground">
                                        Learn more about our mission
                                    </p>
                                </div>
                            </Link>
                        </section>

                        {/* Contact Methods */}
                        <section className="border-t border-border pt-8">
                            <h3 className="text-xl font-semibold text-foreground mb-4">
                                Contact the Developer
                            </h3>
                            <div className="bg-background/60 rounded-lg p-6 border border-border">
                                <div className="flex items-center space-x-4 mb-4">
                                    <div className="flex-shrink-0">
                                        <div className="w-16 h-16 bg-gradient-to-r from-cyan-500/20 to-green-500/20 rounded-full flex items-center justify-center border border-cyan-500/30">
                                            <svg
                                                className="w-8 h-8 text-cyan-500"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                                />
                                            </svg>
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-foreground">
                                            Eric John Manzo
                                        </h4>
                                        <p className="text-sm text-muted-foreground">
                                            Developer & Maintainer
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <a
                                        href={PORTFOLIO_URL}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center space-x-3 text-muted-foreground hover:text-cyan-400 transition-colors duration-200"
                                    >
                                        <svg
                                            className="w-5 h-5"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                                            />
                                        </svg>
                                        <span className="text-sm">{PORTFOLIO_URL}</span>
                                    </a>
                                </div>
                            </div>
                        </section>

                        {/* Social Links */}
                        <section className="border-t border-border pt-8">
                            <h3 className="text-xl font-semibold text-foreground mb-4">
                                Connect on Social Media
                            </h3>
                            <p className="text-muted-foreground mb-4">
                                Follow us on social media for updates, tips, and announcements:
                            </p>
                            <div className="flex flex-wrap gap-4">
                                {SOCIAL_LINKS.map((social) => (
                                    <a
                                        key={social.name}
                                        href={social.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center space-x-2 px-4 py-2 bg-background/60 rounded-lg hover:bg-background/80 transition-all duration-200 border border-border hover:border-cyan-500/50"
                                        aria-label={social.ariaLabel}
                                    >
                                        <SocialIcon iconType={social.icon} className="w-5 h-5 text-cyan-500" />
                                        <span className="text-sm font-medium text-foreground">{social.name}</span>
                                    </a>
                                ))}
                            </div>
                        </section>

                        {/* Feedback Form Section */}
                        <section className="border-t border-border pt-8">
                            <h3 className="text-xl font-semibold text-foreground mb-4">
                                Send Us Your Feedback
                            </h3>
                            <p className="text-muted-foreground mb-6">
                                Your feedback helps us improve! Share your thoughts, suggestions, or
                                report issues.
                            </p>

                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                                {successMessage && (
                                    <div className="bg-green-500/10 border-l-4 border-green-500 text-green-400 p-4 rounded-lg">
                                        <p>{successMessage}</p>
                                    </div>
                                )}

                                {errorMessage && (
                                    <div className="bg-red-500/10 border-l-4 border-red-500 text-red-400 p-4 rounded-lg">
                                        <p>{errorMessage}</p>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label
                                            htmlFor="name"
                                            className="block text-sm font-medium text-foreground mb-2"
                                        >
                                            Name *
                                        </label>
                                        <Controller
                                            name="name"
                                            control={control}
                                            render={({ field }) => (
                                                <Input
                                                    {...field}
                                                    id="name"
                                                    type="text"
                                                    placeholder="Your name"
                                                />
                                            )}
                                        />
                                        {errors.name && (
                                            <p className="mt-1 text-sm text-red-400">
                                                {errors.name.message}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="email"
                                            className="block text-sm font-medium text-foreground mb-2"
                                        >
                                            Email *
                                        </label>
                                        <Controller
                                            name="email"
                                            control={control}
                                            render={({ field }) => (
                                                <Input
                                                    {...field}
                                                    id="email"
                                                    type="email"
                                                    placeholder="your.email@example.com"
                                                />
                                            )}
                                        />
                                        {errors.email && (
                                            <p className="mt-1 text-sm text-red-400">
                                                {errors.email.message}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="subject"
                                        className="block text-sm font-medium text-foreground mb-2"
                                    >
                                        Subject *
                                    </label>
                                    <Controller
                                        name="subject"
                                        control={control}
                                        render={({ field }) => (
                                            <Input
                                                {...field}
                                                id="subject"
                                                type="text"
                                                placeholder="Brief description of your feedback"
                                            />
                                        )}
                                    />
                                    {errors.subject && (
                                        <p className="mt-1 text-sm text-red-400">
                                            {errors.subject.message}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="message"
                                        className="block text-sm font-medium text-foreground mb-2"
                                    >
                                        Message *
                                    </label>
                                    <Controller
                                        name="message"
                                        control={control}
                                        render={({ field }) => (
                                            <textarea
                                                {...field}
                                                id="message"
                                                rows={6}
                                                className={cn(
                                                    "flex w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm transition-[color,box-shadow] outline-none placeholder:text-muted-foreground",
                                                    "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
                                                    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
                                                )}
                                                placeholder="Please share your thoughts, suggestions, or issues..."
                                            />
                                        )}
                                    />
                                    {errors.message && (
                                        <p className="mt-1 text-sm text-red-400">
                                            {errors.message.message}
                                        </p>
                                    )}
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Minimum 10 characters, maximum 1000 characters
                                    </p>
                                </div>

                                <div>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-cyan-500 to-green-500 hover:from-cyan-600 hover:to-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                                    >
                                        {isSubmitting ? "Submitting..." : "Submit Feedback"}
                                    </button>
                                </div>
                            </form>
                        </section>

                        {/* Response Time */}
                        <section className="bg-background/60 rounded-lg p-6 border border-border">
                            <div className="flex items-start space-x-3">
                                <svg
                                    className="w-6 h-6 text-yellow-500 flex-shrink-0 mt-1"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                                <div>
                                    <h4 className="font-semibold text-foreground mb-1">
                                        Response Time
                                    </h4>
                                    <p className="text-sm text-muted-foreground">
                                        As this is a free service maintained by an individual
                                        developer, response times may vary. We appreciate your
                                        patience and will do our best to respond to all inquiries.
                                    </p>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default SupportPage;
