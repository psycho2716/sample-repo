"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useTetris } from "@/hooks/useTetris";
import { GameBoard } from "@/components/games/tetris/GameBoard";
import { LevelSelector } from "@/components/games/tetris/LevelSelector";
import { GameOverModal } from "@/components/games/tetris/GameOverModal";
import { TetrominoDisplay } from "@/components/games/tetris/TetrominoDisplay";
import { LEVELS } from "@/constants/games/tetris";
import { Pause, Play, RotateCw, ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";

export default function TetrisGamePage() {
    const [inGame, setInGame] = useState(false);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [gameStartTime, setGameStartTime] = useState<number>(0);
    const {
        board,
        playerPos,
        tetromino,
        nextTetromino,
        rotation,
        gameState,
        finalReward,
        ghostY,
        actions,
        helpers
    } = useTetris();

    const handleStart = async (levelId: number) => {
        try {
            // Start game session via API
            const response = await fetch("/api/tetris/start-game", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ level: levelId })
            });

            const data = await response.json();

            if (data.success && data.sessionId) {
                setSessionId(data.sessionId);
                setInGame(true);
                setGameStartTime(Date.now());
                // Small delay to allow render
                setTimeout(() => actions.startGame(levelId), 50);
            } else {
                console.error("Failed to start game:", data.error);
                alert("Failed to start game. Please try again.");
            }
        } catch (error) {
            console.error("Error starting game:", error);
            alert("Failed to start game. Please try again.");
        }
    };

    const handleHome = () => {
        setInGame(false);
        setSessionId(null);
    };

    const handleRestart = async () => {
        if (!sessionId) return;

        try {
            // Start new game session
            const response = await fetch("/api/tetris/start-game", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ level: gameState.level })
            });

            const data = await response.json();

            if (data.success && data.sessionId) {
                setSessionId(data.sessionId);
                setGameStartTime(Date.now());
                actions.startGame(gameState.level);
            }
        } catch (error) {
            console.error("Error restarting game:", error);
        }
    };

    // Calculate game duration
    const gameDuration = gameStartTime > 0 ? Math.floor((Date.now() - gameStartTime) / 1000) : 0;

    // Keyboard Controls
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!inGame || gameState.gameOver) return;

            // Prevent default scrolling for arrow keys
            if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
                e.preventDefault();
            }

            switch (e.key) {
                case "ArrowLeft":
                case "a":
                case "A":
                    actions.move({ x: -1, y: 0 });
                    break;
                case "ArrowRight":
                case "d":
                case "D":
                    actions.move({ x: 1, y: 0 });
                    break;
                case "ArrowDown":
                case "s":
                case "S":
                    actions.drop(); // Soft drop
                    break;
                case "ArrowUp":
                case "w":
                case "W":
                    actions.rotate();
                    break;
                case " ":
                    actions.hardDrop();
                    break;
                case "p":
                case "P":
                    actions.togglePause();
                    break;
                default:
                    break;
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [inGame, gameState.gameOver, gameState.paused, actions]);

    return (
        <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-cyan-500/30">
            {!inGame ? (
                <div className="min-h-screen flex flex-col">
                    {/* Header */}
                    <div className="border-b border-slate-800">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                            <Link
                                href="/"
                                className="flex items-center text-muted-foreground hover:text-cyan-400 transition-colors duration-200"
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
                        </div>
                    </div>

                    {/* Level Selector */}
                    <div className="flex-1 flex items-center justify-center py-12">
                        <LevelSelector onSelectLevel={handleStart} />
                    </div>
                </div>
            ) : (
                <div className="max-w-6xl mx-auto p-4 min-h-screen flex flex-col justify-center">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-6 bg-slate-900/50 p-4 rounded-xl border border-slate-800 backdrop-blur">
                        <div className="flex flex-col">
                            <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
                                STARDUST TETRIS
                            </h1>
                            <span className="text-slate-400 text-sm">
                                Level: {LEVELS.find((l) => l.id === gameState.level)?.name}
                            </span>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={actions.togglePause}
                                className="p-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                            >
                                {gameState.paused ? <Play size={20} /> : <Pause size={20} />}
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col lg:flex-row gap-8 justify-center items-start">
                        {/* Left Stats Panel */}
                        <div className="hidden lg:flex flex-col gap-4 w-48">
                            <div className="bg-slate-900 p-4 rounded-lg border border-slate-800 shadow-lg">
                                <div className="text-slate-500 text-xs uppercase tracking-wider mb-1">
                                    Score
                                </div>
                                <div className="text-2xl font-mono text-white font-bold">
                                    {gameState.score.toLocaleString()}
                                </div>
                            </div>
                            <div className="bg-slate-900 p-4 rounded-lg border border-slate-800 shadow-lg">
                                <div className="text-slate-500 text-xs uppercase tracking-wider mb-1">
                                    Lines
                                </div>
                                <div className="text-2xl font-mono text-white font-bold">
                                    {gameState.lines}{" "}
                                    <span className="text-sm text-slate-500">
                                        / {LEVELS.find((l) => l.id === gameState.level)?.linesToClear}
                                    </span>
                                </div>
                            </div>
                            <div className="bg-slate-900 p-4 rounded-lg border border-slate-800 shadow-lg">
                                <div className="text-slate-500 text-xs uppercase tracking-wider mb-1">
                                    Combo
                                </div>
                                <div
                                    className={`text-2xl font-mono font-bold ${
                                        gameState.combo > 1
                                            ? "text-yellow-400 animate-pulse"
                                            : "text-slate-600"
                                    }`}
                                >
                                    {gameState.combo}x
                                </div>
                            </div>
                        </div>

                        {/* Game Board Area */}
                        <div className="flex-shrink-0 mx-auto">
                            <GameBoard
                                board={board}
                                playerPos={playerPos}
                                tetromino={tetromino}
                                rotation={rotation}
                                ghostY={ghostY}
                                gameState={gameState}
                                getShape={helpers.getShape}
                            />
                        </div>

                        {/* Right Info Panel (Mobile adjusted) */}
                        <div className="w-full lg:w-48 flex flex-col gap-4">
                            {/* Next Piece */}
                            <div className="bg-slate-900 p-4 rounded-lg border border-slate-800 shadow-lg text-center">
                                <div className="text-slate-500 text-xs uppercase tracking-wider mb-2">
                                    Next
                                </div>
                                <TetrominoDisplay type={nextTetromino} />
                            </div>

                            {/* Mobile Stats (Visible only on small screens) */}
                            <div className="grid grid-cols-2 gap-2 lg:hidden">
                                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                                    <div className="text-slate-500 text-xs">Score</div>
                                    <div className="text-lg font-bold">{gameState.score}</div>
                                </div>
                                <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                                    <div className="text-slate-500 text-xs">Lines</div>
                                    <div className="text-lg font-bold">{gameState.lines}</div>
                                </div>
                            </div>

                            {/* Controls Help */}
                            <div className="bg-slate-900/50 p-4 rounded-lg border border-slate-800 text-xs text-slate-400 space-y-2 hidden sm:block">
                                <div className="font-bold text-slate-300 mb-2">CONTROLS</div>
                                <div className="flex justify-between">
                                    <span>Rotate</span>
                                    <span className="bg-slate-800 px-1 rounded text-slate-200">↑ / W</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Move</span>
                                    <span className="bg-slate-800 px-1 rounded text-slate-200">← →</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Soft Drop</span>
                                    <span className="bg-slate-800 px-1 rounded text-slate-200">↓ / S</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Hard Drop</span>
                                    <span className="bg-slate-800 px-1 rounded text-slate-200">Space</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Pause</span>
                                    <span className="bg-slate-800 px-1 rounded text-slate-200">P</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Mobile Touch Controls */}
                    <div className="lg:hidden grid grid-cols-3 gap-2 mt-6 max-w-sm mx-auto w-full px-4">
                        <div className="col-start-2">
                            <button
                                className="w-full h-16 bg-slate-800 rounded-lg flex items-center justify-center active:bg-slate-700 active:scale-95 transition-all"
                                onClick={actions.rotate}
                            >
                                <RotateCw size={24} />
                            </button>
                        </div>
                        <div className="col-start-1 row-start-2">
                            <button
                                className="w-full h-16 bg-slate-800 rounded-lg flex items-center justify-center active:bg-slate-700 active:scale-95 transition-all"
                                onClick={() => actions.move({ x: -1, y: 0 })}
                            >
                                <ArrowLeft size={24} />
                            </button>
                        </div>
                        <div className="col-start-2 row-start-2">
                            <button
                                className="w-full h-16 bg-slate-800 rounded-lg flex items-center justify-center active:bg-slate-700 active:scale-95 transition-all"
                                onClick={actions.drop}
                            >
                                <ArrowDown size={24} />
                            </button>
                        </div>
                        <div className="col-start-3 row-start-2">
                            <button
                                className="w-full h-16 bg-slate-800 rounded-lg flex items-center justify-center active:bg-slate-700 active:scale-95 transition-all"
                                onClick={() => actions.move({ x: 1, y: 0 })}
                            >
                                <ArrowRight size={24} />
                            </button>
                        </div>
                        <div className="col-start-2 row-start-3">
                            <button
                                className="w-full h-12 bg-slate-800/50 border border-slate-700 rounded-lg flex items-center justify-center text-xs font-bold active:bg-slate-700"
                                onClick={actions.hardDrop}
                            >
                                DROP
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Game Over Modal */}
            {gameState.gameOver && (
                <GameOverModal
                    gameState={gameState}
                    reward={finalReward}
                    sessionId={sessionId}
                    gameDuration={gameDuration}
                    onRestart={handleRestart}
                    onHome={handleHome}
                />
            )}
        </div>
    );
}

