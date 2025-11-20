import React from "react";
import { FeatureCard, DatabaseFeatureCard } from "./FeatureCard";
import { useFeatures } from "@/hooks/useFeatures";

interface StaticFeature {
    title: string;
    description: string;
    icon: React.ReactNode;
    href: string;
    isAvailable: boolean;
    comingSoon?: boolean;
}

interface FeaturesSectionProps {
    features: StaticFeature[];
}

export const FeaturesSection: React.FC<FeaturesSectionProps> = ({ features }) => {
    const { features: dbFeatures, loading, error } = useFeatures();

    // Check if we're loading database features
    const isLoading = dbFeatures.length === 0 && loading;
    return (
        <div className="relative z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                <div className="text-center mb-16">
                    <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
                        Choose Your Free <span className="text-gradient">Educational Tool</span>
                    </h2>
                    <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                        Select from our collection of AI-powered educational tools designed
                        specifically for faculty members.
                    </p>
                </div>

                {isLoading ? (
                    <div className="flex justify-center items-center py-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-neon-green"></div>
                    </div>
                ) : error ? (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground">
                            Failed to load features. Using default features.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-8 items-stretch">
                            {features.map((feature, index) => (
                                <FeatureCard key={index} {...feature} />
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
                        {dbFeatures.length > 0
                            ? dbFeatures.map((feature) => (
                                  <DatabaseFeatureCard key={feature.id} feature={feature} />
                              ))
                            : features.map((feature, index) => (
                                  <FeatureCard key={index} {...feature} />
                              ))}
                    </div>
                )}
            </div>
        </div>
    );
};
