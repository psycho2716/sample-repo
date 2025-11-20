"use client";

import React from "react";
import Link from "next/link";
import { Gamepad2, Star, Zap, Trophy } from "lucide-react";

interface Game {
    id: string;
    title: string;
    description: string;
    href: string;
    icon: React.ReactNode;
    features: string[];
    rewardInfo?: string;
    color: string;
    gradient: string;
}

const games: Game[] = [
    {
        id: "tetris",
        title: "Stardust Tetris",
        description:
            "Classic Tetris gameplay with 5 difficulty levels. Clear lines to earn Stardust points and compete for high scores!",
        href: "/games/tetris",
        icon: <Gamepad2 className="w-12 h-12" />,
        features: ["5 Difficulty Levels", "Earn Stardust Points", "Combo System", "Mobile Friendly"],
        rewardInfo: "Earn 50-2000 Stardust per game",
        color: "from-cyan-400 to-blue-500",
        gradient: "from-cyan-600/20 to-blue-600/20"
    },
    {
        id: "space-invaders",
        title: "Neon Invaders",
        description:
            "Retro Space Invaders game with a modern neon twist. Defend Earth from alien invaders in this classic arcade experience!",
        href: "/games/space-invaders",
        icon: <Zap className="w-12 h-12" />,
        features: ["Classic Gameplay", "Neon Graphics", "Retro Experience", "No Registration"],
        color: "from-green-400 to-emerald-500",
        gradient: "from-green-600/20 to-emerald-600/20"
    }
];

export default function GamesPage() {
    return (
        <div className="min-h-screen bg-background">
            {/* Header */}
            <div className="bg-gradient-card backdrop-blur-sm border-b border-border">
                <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between">
                        <Link
                            href="/"
                            className="flex items-center text-muted-foreground hover:text-neon-green transition-colors duration-200"
                        >
                            <svg
                                className="w-5 h-5 mr-2"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                                />
                            </svg>
                            Back to Home
                        </Link>
                        <h1 className="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">
                            Game Center
                        </h1>
                        <div className="w-[100px]"></div>
                    </div>
                </div>
            </div>

            {/* Games Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="text-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                        Choose Your Game
                    </h2>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                        Take a break and have some fun! Play our collection of retro games. Earn
                        Stardust points with Tetris!
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                    {games.map((game) => (
                        <Link
                            key={game.id}
                            href={game.href}
                            className="group relative bg-gradient-card backdrop-blur-sm border border-border rounded-xl p-8 hover:border-neon-cyan/50 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-cyan-500/20"
                        >
                            {/* Gradient Background */}
                            <div
                                className={`absolute inset-0 bg-gradient-to-br ${game.gradient} rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                            />

                            <div className="relative z-10">
                                {/* Icon */}
                                <div
                                    className={`inline-flex items-center justify-center w-20 h-20 rounded-xl bg-gradient-to-br ${game.color} mb-6 group-hover:scale-110 transition-transform duration-300`}
                                >
                                    <div className="text-white">{game.icon}</div>
                                </div>

                                {/* Title */}
                                <h3 className="text-2xl font-bold text-foreground mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-cyan-400 group-hover:to-purple-500 transition-all duration-300">
                                    {game.title}
                                </h3>

                                {/* Description */}
                                <p className="text-muted-foreground mb-6 leading-relaxed">
                                    {game.description}
                                </p>

                                {/* Features */}
                                <div className="space-y-2 mb-6">
                                    {game.features.map((feature, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center text-sm text-muted-foreground"
                                        >
                                            <svg
                                                className="w-4 h-4 mr-2 text-neon-green"
                                                fill="currentColor"
                                                viewBox="0 0 20 20"
                                            >
                                                <path
                                                    fillRule="evenodd"
                                                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                                    clipRule="evenodd"
                                                />
                                            </svg>
                                            {feature}
                                        </div>
                                    ))}
                                </div>

                                {/* Reward Info */}
                                {game.rewardInfo && (
                                    <div className="flex items-center gap-2 mb-6 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                                        <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                                        <span className="text-sm font-semibold text-yellow-500">
                                            {game.rewardInfo}
                                        </span>
                                    </div>
                                )}

                                {/* Play Button */}
                                <div className="flex items-center justify-between pt-4 border-t border-border">
                                    <span className="text-sm font-semibold text-foreground">
                                        Play Now
                                    </span>
                                    <svg
                                        className="w-5 h-5 text-neon-cyan group-hover:translate-x-1 transition-transform duration-300"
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
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                {/* Additional Info */}
                <div className="mt-12 flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
                    <div className="flex items-center">
                        <svg
                            className="w-4 h-4 mr-2 text-neon-green"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                        >
                            <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                clipRule="evenodd"
                            />
                        </svg>
                        <span>Free to Play</span>
                    </div>
                    <div className="flex items-center">
                        <svg
                            className="w-4 h-4 mr-2 text-neon-green"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                        >
                            <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                clipRule="evenodd"
                            />
                        </svg>
                        <span>No Registration Required</span>
                    </div>
                    <div className="flex items-center">
                        <svg
                            className="w-4 h-4 mr-2 text-neon-green"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                        >
                            <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                clipRule="evenodd"
                            />
                        </svg>
                        <span>Retro Gaming Experience</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

