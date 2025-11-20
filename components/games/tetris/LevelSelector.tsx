"use client";

import React from "react";
import { LEVELS } from "@/constants/games/tetris";
import { Play, Trophy, Zap } from "lucide-react";

interface Props {
    onSelectLevel: (id: number) => void;
}

export const LevelSelector: React.FC<Props> = ({ onSelectLevel }) => {
    return (
        <div className="max-w-4xl mx-auto p-6">
            <div className="text-center mb-10">
                <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 mb-4 drop-shadow-[0_0_15px_rgba(6,182,212,0.5)]">
                    STARDUST TETRIS
                </h1>
                <p className="text-slate-400 text-lg">Choose your difficulty to earn Stardust</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {LEVELS.map((level) => (
                    <div
                        key={level.id}
                        className="relative group bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:bg-slate-800 hover:border-cyan-500/50 transition-all duration-300 hover:-translate-y-1 shadow-lg hover:shadow-cyan-500/20 cursor-pointer overflow-hidden"
                        onClick={() => onSelectLevel(level.id)}
                    >
                        {/* Decoration Glow */}
                        <div
                            className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-transparent to-${level.color.replace("text-", "bg-")}/20 rounded-bl-full -mr-10 -mt-10 transition-opacity opacity-50 group-hover:opacity-100`}
                        />

                        <div className="flex justify-between items-start mb-4">
                            <span
                                className={`text-sm font-bold px-3 py-1 rounded-full bg-slate-900/80 border border-slate-700 ${level.color}`}
                            >
                                LEVEL {level.id}
                            </span>
                            <div className="flex items-center gap-1 text-yellow-400 text-sm">
                                <Zap size={14} fill="currentColor" />
                                <span>{level.multiplier}x Score</span>
                            </div>
                        </div>

                        <h3 className={`text-2xl font-bold mb-2 text-white`}>{level.name}</h3>
                        <p className="text-slate-400 text-sm mb-6 h-10">{level.description}</p>

                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Speed</span>
                                <span className="text-slate-300">{(1000 - level.speed) / 10}%</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Goal</span>
                                <span className="text-slate-300">{level.linesToClear} Lines</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">Start Height</span>
                                <span className="text-slate-300">{level.startingHeight} Rows</span>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-slate-700/50">
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-xs uppercase tracking-wider text-slate-500">
                                    Reward Potential
                                </span>
                                <div className="flex items-center gap-1 text-cyan-400 font-mono">
                                    <Trophy size={14} />
                                    {level.rewardRange[0]}-{level.rewardRange[1]}
                                </div>
                            </div>

                            <button className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-900/20">
                                <Play size={18} fill="currentColor" />
                                START GAME
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

