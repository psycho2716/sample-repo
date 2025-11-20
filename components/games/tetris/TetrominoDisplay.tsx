"use client";

import React from "react";
import { TETROMINOES } from "@/constants/games/tetris";
import type { TetrominoType } from "@/types";

interface Props {
    type: TetrominoType;
}

export const TetrominoDisplay: React.FC<Props> = ({ type }) => {
    const tetromino = TETROMINOES[type];
    const shape = tetromino.shape;

    return (
        <div className="grid grid-cols-4 gap-1 w-max mx-auto p-4 bg-slate-900/50 rounded-lg border border-slate-700">
            {shape.map((row, y) =>
                row.map((cell, x) => (
                    <div
                        key={`${y}-${x}`}
                        className={`w-4 h-4 ${cell ? tetromino.color : "bg-transparent"}`}
                    />
                ))
            )}
        </div>
    );
};

