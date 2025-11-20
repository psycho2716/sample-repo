"use client";

import React from "react";
import {
    Header,
    HeroSection,
    FeaturesSection,
    GameBreakSection,
    CTASection,
    features
} from "@/components/landing";

const HomePage: React.FC = () => {
    return (
        <div className="min-h-screen bg-background">
            <Header />
            <HeroSection />
            <FeaturesSection features={features} />
            <GameBreakSection />
            <CTASection />
        </div>
    );
};

export default HomePage;
