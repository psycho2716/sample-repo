"use client";

import React, { useState } from "react";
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
    ChevronDown,
    type LucideIcon
} from "lucide-react";

export interface IconOption {
    name: string;
    icon: LucideIcon;
    label: string;
}

export interface IconPickerProps {
    selectedIcon: string;
    onIconSelect: (iconName: string) => void;
    className?: string;
}

// Predefined icon set
const iconOptions: IconOption[] = [
    {
        name: "document-text",
        label: "Document",
        icon: FileText
    },
    {
        name: "chart-bar",
        label: "Analytics",
        icon: BarChart3
    },
    {
        name: "squares-2x2",
        label: "Grid",
        icon: Grid3x3
    },
    {
        name: "check-badge",
        label: "Badge",
        icon: BadgeCheck
    },
    {
        name: "list-bullet",
        label: "List",
        icon: List
    },
    {
        name: "calculator",
        label: "Calculator",
        icon: Calculator
    },
    {
        name: "academic-cap",
        label: "Education",
        icon: GraduationCap
    },
    {
        name: "puzzle-piece",
        label: "Puzzle",
        icon: Puzzle
    },
    {
        name: "light-bulb",
        label: "Ideas",
        icon: Lightbulb
    },
    {
        name: "cog-6-tooth",
        label: "Settings",
        icon: Settings
    },
    {
        name: "users",
        label: "Users",
        icon: Users
    },
    {
        name: "shield-check",
        label: "Security",
        icon: ShieldCheck
    },
    {
        name: "cloud",
        label: "Cloud",
        icon: Cloud
    },
    {
        name: "heart",
        label: "Heart",
        icon: Heart
    },
    {
        name: "star",
        label: "Star",
        icon: Star
    }
];

export const IconPicker: React.FC<IconPickerProps> = ({
    selectedIcon,
    onIconSelect,
    className = ""
}) => {
    const [isOpen, setIsOpen] = useState(false);

    const selectedIconData =
        iconOptions.find((icon) => icon.name === selectedIcon) || iconOptions[0];
    const SelectedIconComponent = selectedIconData.icon;

    return (
        <div className={`relative ${className}`}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between px-3 py-2 border border-border rounded-md bg-background text-foreground hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-colors"
            >
                <div className="flex items-center space-x-3">
                    <div className="text-neon-green">
                        <SelectedIconComponent className="w-6 h-6" />
                    </div>
                    <span className="text-sm font-medium">{selectedIconData.label}</span>
                </div>
                <ChevronDown
                    className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`}
                />
            </button>

            {isOpen && (
                <div className="absolute z-50 w-full mt-1 bg-card border border-border rounded-md shadow-lg max-h-64 overflow-y-auto">
                    <div className="p-2">
                        <div className="grid grid-cols-4 gap-2">
                            {iconOptions.map((icon) => {
                                const IconComponent = icon.icon;
                                return (
                                    <button
                                        key={icon.name}
                                        type="button"
                                        onClick={() => {
                                            onIconSelect(icon.name);
                                            setIsOpen(false);
                                        }}
                                        className={`flex flex-col items-center p-3 rounded-md border transition-colors ${
                                            selectedIcon === icon.name
                                                ? "border-neon-green bg-neon-green/10 text-neon-green"
                                                : "border-border hover:border-neon-green/50 hover:bg-accent text-foreground"
                                        }`}
                                    >
                                        <div className="mb-1">
                                            <IconComponent className="w-6 h-6" />
                                        </div>
                                        <span className="text-xs text-center">{icon.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
