"use client";

import React from "react";
import type { Board, TetrominoType, GameState } from "@/types";
import { TETROMINOES } from "@/constants/games/tetris";

interface Props {
    board: Board;
    playerPos: { x: number; y: number };
    tetromino: TetrominoType;
    rotation: number;
    ghostY: number;
    gameState: GameState;
    getShape: (t: TetrominoType, r: number) => number[][];
}

export const GameBoard: React.FC<Props> = ({
    board,
    playerPos,
    tetromino,
    rotation,
    ghostY,
    gameState,
    getShape
}) => {
    // Construct the display board by overlaying active piece and ghost
    const displayBoard = board.map((row) => [...row]);
    const activeShape = getShape(tetromino, rotation);

    // Draw Ghost
    if (!gameState.gameOver && !gameState.paused) {
        activeShape.forEach((row, y) => {
            row.forEach((val, x) => {
                if (val !== 0) {
                    const boardY = y + ghostY;
                    const boardX = x + playerPos.x;
                    if (displayBoard[boardY] && displayBoard[boardY][boardX] === 0) {
                        displayBoard[boardY][boardX] = "ghost";
                    }
                }
            });
        });
    }

    // Draw Active Piece
    if (!gameState.gameOver) {
        activeShape.forEach((row, y) => {
            row.forEach((val, x) => {
                if (val !== 0) {
                    const boardY = y + playerPos.y;
                    const boardX = x + playerPos.x;
                    if (displayBoard[boardY] && displayBoard[boardY][boardX] !== undefined) {
                        displayBoard[boardY][boardX] = TETROMINOES[tetromino].color;
                    }
                }
            });
        });
    }

    return (
        <div className="relative bg-slate-900 p-2 rounded-lg border-4 border-slate-700 shadow-2xl shadow-black">
            {/* Grid Overlay for effect */}
            <div className="absolute inset-0 pointer-events-none grid grid-rows-[repeat(20,1fr)] grid-cols-[repeat(10,1fr)] opacity-10">
                {Array.from({ length: 200 }).map((_, i) => (
                    <div key={i} className="border border-slate-400"></div>
                ))}
            </div>

            <div className="grid grid-rows-[repeat(20,minmax(0,1fr))] gap-[1px] bg-slate-800">
                {displayBoard.map((row, y) => (
                    <div key={y} className="grid grid-cols-[repeat(10,minmax(0,1fr))] gap-[1px]">
                        {row.map((cell, x) => {
                            let cellClass = "w-6 h-6 sm:w-8 sm:h-8 "; // Responsive cell size

                            if (cell === 0) {
                                cellClass += "bg-slate-900/90";
                            } else if (cell === "obstacle") {
                                cellClass += "bg-slate-600 border border-slate-500"; // Garbage block look
                            } else if (cell === "ghost") {
                                cellClass += "bg-white/10 border border-white/20"; // Ghost look
                            } else {
                                cellClass += `${cell} shadow-inner border-t border-l border-white/30`; // Tetromino block
                            }

                            return <div key={`${y}-${x}`} className={cellClass} />;
                        })}
                    </div>
                ))}
            </div>

            {gameState.paused && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-10">
                    <h2 className="text-4xl font-bold text-white animate-pulse">PAUSED</h2>
                </div>
            )}
        </div>
    );
};

