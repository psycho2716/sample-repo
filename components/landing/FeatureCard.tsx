import React from "react";
import Link from "next/link";
import { FeatureIcon } from "@/components/ui/FeatureIcon";
import type { Feature } from "@/types";

interface FeatureCardProps {
    title: string;
    description: string;
    icon: React.ReactNode;
    href: string;
    isAvailable: boolean;
    comingSoon?: boolean;
}

// New interface for database features
export interface DatabaseFeatureCardProps {
    feature: Feature;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({
    title,
    description,
    icon,
    href,
    isAvailable,
    comingSoon = false
}) => {
    const cardContent = (
        <div className="group relative bg-gradient-card backdrop-blur-sm p-8 rounded-xl border-glow shadow-card hover:shadow-neon transition-all duration-300 hover:-translate-y-2 h-full flex flex-col">
            {/* Coming Soon Badge */}
            {comingSoon && (
                <div className="absolute top-4 right-4 z-10">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-destructive/20 text-destructive border border-destructive/30">
                        Coming Soon
                    </span>
                </div>
            )}

            {/* Main Content */}
            <div className="flex flex-col items-center text-center flex-grow">
                {/* Icon */}
                <div className="p-6 rounded-full bg-gradient-primary border border-neon-green group-hover:glow-neon transition-all duration-300 mb-6">
                    {icon}
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-foreground mb-4">{title}</h3>

                {/* Description - Fixed height area */}
                <div className="flex-grow flex items-start">
                    <p className="text-muted-foreground text-sm leading-relaxed min-h-[4.5rem]">
                        {description}
                    </p>
                </div>
            </div>

            {/* Action Button - Always present for consistent spacing */}
            <div className="mt-6 flex justify-center min-h-[2rem]">
                {isAvailable ? (
                    <span className="inline-flex items-center text-neon-green hover:text-neon-cyan font-semibold text-sm group-hover:translate-x-1 transition-transform duration-300">
                        Get Started
                        <svg
                            className="ml-2 w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 5l7 7-7 7"
                            />
                        </svg>
                    </span>
                ) : (
                    <span className="inline-flex items-center text-muted-foreground/60 font-medium text-sm">
                        {comingSoon ? "Coming Soon" : "Not Available"}
                    </span>
                )}
            </div>
        </div>
    );

    if (isAvailable) {
        return <Link href={href}>{cardContent}</Link>;
    }

    return <div className="opacity-60 cursor-not-allowed">{cardContent}</div>;
};

// New component for database features
export const DatabaseFeatureCard: React.FC<DatabaseFeatureCardProps> = ({ feature }) => {
    const cardContent = (
        <div className="group relative bg-gradient-card backdrop-blur-sm p-8 rounded-xl border-glow shadow-card hover:shadow-neon transition-all duration-300 hover:-translate-y-2 h-full flex flex-col">
            {/* Coming Soon Badge */}
            {feature.coming_soon && (
                <div className="absolute top-4 right-4 z-10">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-destructive/20 text-destructive border border-destructive/30">
                        Coming Soon
                    </span>
                </div>
            )}

            {/* Main Content */}
            <div className="flex flex-col items-center text-center flex-grow">
                {/* Icon */}
                <div className="p-6 rounded-full bg-gradient-primary border border-neon-green group-hover:glow-neon transition-all duration-300 mb-6">
                    <FeatureIcon
                        iconName={feature.icon_name}
                        className="w-8 h-8"
                        color={feature.icon_color}
                    />
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-foreground mb-4">{feature.title}</h3>

                {/* Description - Fixed height area */}
                <div className="flex-grow flex items-start">
                    <p className="text-muted-foreground text-sm leading-relaxed min-h-[4.5rem]">
                        {feature.description}
                    </p>
                </div>
            </div>

            {/* Action Button - Always present for consistent spacing */}
            <div className="mt-6 flex justify-center min-h-[2rem]">
                {feature.is_available ? (
                    <span className="inline-flex items-center text-neon-green hover:text-neon-cyan font-semibold text-sm group-hover:translate-x-1 transition-transform duration-300">
                        Get Started
                        <svg
                            className="ml-2 w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 5l7 7-7 7"
                            />
                        </svg>
                    </span>
                ) : (
                    <span className="inline-flex items-center text-muted-foreground/60 font-medium text-sm">
                        {feature.coming_soon ? "Coming Soon" : "Not Available"}
                    </span>
                )}
            </div>
        </div>
    );

    if (feature.is_available) {
        return <Link href={feature.href}>{cardContent}</Link>;
    }

    return <div className="opacity-60 cursor-not-allowed">{cardContent}</div>;
};
