"use client";

import React from "react";
import {
    FileText,
    BarChart3,
    Grid3x3,
    BadgeCheck,
    List,
    Calculator,
    GraduationCap,
    Puzzle,
    Lightbulb,
    Settings,
    Users,
    ShieldCheck,
    Cloud,
    Heart,
    Star,
    type LucideIcon
} from "lucide-react";

interface FeatureIconProps {
    iconName: string;
    className?: string;
    color?: string;
}

const iconMap: Record<string, LucideIcon> = {
    "document-text": FileText,
    "chart-bar": BarChart3,
    "squares-2x2": Grid3x3,
    "check-badge": BadgeCheck,
    "list-bullet": List,
    calculator: Calculator,
    "academic-cap": GraduationCap,
    "puzzle-piece": Puzzle,
    "light-bulb": Lightbulb,
    "cog-6-tooth": Settings,
    users: Users,
    "shield-check": ShieldCheck,
    cloud: Cloud,
    heart: Heart,
    star: Star
};

export const FeatureIcon: React.FC<FeatureIconProps> = ({
    iconName,
    className = "w-8 h-8",
    color
}) => {
    const IconComponent = iconMap[iconName] || FileText;

    return (
        <div className={className}>
            <IconComponent className={`w-full h-full ${color || ""}`} />
        </div>
    );
};
