"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { TETROMINOES, BOARD_WIDTH, BOARD_HEIGHT, LEVELS, POINTS } from "@/constants/games/tetris";
import type { Board, GameState, TetrominoType, RewardBreakdown } from "@/types";
import {
    createEmptyBoard,
    createBoardWithObstacles,
    getRandomTetrominoKey,
    calculateStardustReward
} from "@/utils/games/tetris/gameLogic";

interface PlayerPosition {
    x: number;
    y: number;
    collided: boolean;
}

export const useTetris = () => {
    const [board, setBoard] = useState<Board>(createEmptyBoard());
    const [playerPos, setPlayerPos] = useState<PlayerPosition>({ x: 0, y: 0, collided: false });
    const [tetromino, setTetromino] = useState<TetrominoType>("I"); // Default, overwritten immediately
    const [nextTetromino, setNextTetromino] = useState<TetrominoType>("O");
    const [rotation, setRotation] = useState(0); // 0, 1, 2, 3

    const [gameState, setGameState] = useState<GameState>({
        score: 0,
        level: 1,
        lines: 0,
        combo: 0,
        maxCombo: 0,
        gameOver: false,
        paused: false,
        gameWon: false
    });

    const [finalReward, setFinalReward] = useState<RewardBreakdown | null>(null);
    const [gameStartTime, setGameStartTime] = useState<number>(0);

    // We use a ref for the drop interval to pause/resume correctly without dependency loops
    const requestRef = useRef<number>();
    const lastTimeRef = useRef<number>();
    const dropTimeRef = useRef<number>(1000); // Default, updated by level

    // Helper to rotate matrix
    const rotateMatrix = (matrix: number[][], dir: number) => {
        // Only handling 90 deg clockwise for now as per requirement "Up Arrow = Rotate"
        const m = matrix.length;
        const newMatrix = matrix.map((row, i) => row.map((val, j) => matrix[m - 1 - j][i]));
        return newMatrix;
    };

    const getShape = (type: TetrominoType, rot: number) => {
        let shape = TETROMINOES[type].shape;
        for (let i = 0; i < rot; i++) {
            shape = rotateMatrix(shape, 1);
        }
        return shape;
    };

    // Collision detection
    const checkCollision = (
        pos: { x: number; y: number },
        type: TetrominoType,
        rot: number,
        currentBoard: Board
    ) => {
        const shape = getShape(type, rot);
        for (let y = 0; y < shape.length; y += 1) {
            for (let x = 0; x < shape[y].length; x += 1) {
                if (shape[y][x] !== 0) {
                    // Check board boundaries
                    if (
                        !currentBoard[y + pos.y] ||
                        currentBoard[y + pos.y][x + pos.x] === undefined ||
                        // Check if cell is occupied
                        currentBoard[y + pos.y][x + pos.x] !== 0
                    ) {
                        return true;
                    }
                }
            }
        }
        return false;
    };

    // Calculate ghost position
    const getGhostY = () => {
        let ghostY = playerPos.y;
        while (!checkCollision({ x: playerPos.x, y: ghostY + 1 }, tetromino, rotation, board)) {
            ghostY += 1;
        }
        return ghostY;
    };

    const startGame = (levelId: number) => {
        const levelConfig = LEVELS.find((l) => l.id === levelId)!;

        setBoard(createBoardWithObstacles(levelConfig.startingHeight));
        setGameState({
            score: 0,
            level: levelId,
            lines: 0,
            combo: 0,
            maxCombo: 0,
            gameOver: false,
            paused: false,
            gameWon: false
        });
        setFinalReward(null);
        setGameStartTime(Date.now());

        const first = getRandomTetrominoKey();
        const second = getRandomTetrominoKey();
        setTetromino(first);
        setNextTetromino(second);
        setRotation(0);
        setPlayerPos({ x: BOARD_WIDTH / 2 - 2, y: 0, collided: false });

        dropTimeRef.current = levelConfig.speed;
        lastTimeRef.current = 0;
    };

    const updateScore = (linesCleared: number, hardDropDist: number = 0) => {
        if (linesCleared === 0 && hardDropDist === 0) return;

        let points = 0;
        const levelConfig = LEVELS.find((l) => l.id === gameState.level) || LEVELS[0];
        const multiplier = levelConfig.multiplier;

        // Line points
        if (linesCleared > 0) {
            if (linesCleared === 1) points += POINTS.SINGLE * multiplier;
            else if (linesCleared === 2) points += POINTS.DOUBLE * multiplier;
            else if (linesCleared === 3) points += POINTS.TRIPLE * multiplier;
            else if (linesCleared === 4) points += POINTS.TETRIS * multiplier;

            // Combo
            const comboBonus = gameState.combo * POINTS.COMBO_MULTIPLIER;
            points += Math.min(comboBonus, POINTS.MAX_COMBO_BONUS);

            setGameState((prev) => ({
                ...prev,
                score: prev.score + Math.floor(points),
                lines: prev.lines + linesCleared,
                combo: prev.combo + 1,
                maxCombo: Math.max(prev.maxCombo, prev.combo + 1)
            }));
        } else {
            // Hard drop points
            points += hardDropDist * POINTS.HARD_DROP;
            setGameState((prev) => ({
                ...prev,
                score: prev.score + Math.floor(points)
            }));
        }
    };

    const checkWinCondition = () => {
        const levelConfig = LEVELS.find((l) => l.id === gameState.level);
        if (levelConfig && gameState.lines >= levelConfig.linesToClear && !gameState.gameWon) {
            endGame(true);
        }
    };

    const endGame = async (won: boolean) => {
        setGameState((prev) => ({ ...prev, gameOver: true, gameWon: won, paused: true }));
        const reward = calculateStardustReward(gameState.level, gameState.score, gameState.maxCombo, won);
        setFinalReward(reward);

        // Calculate game duration
        const gameDuration = Math.floor((Date.now() - gameStartTime) / 1000);

        // Call API to save game session and award Stardust
        // This will be handled by the GameOverModal component
        return {
            reward,
            gameDuration,
            stats: {
                score: gameState.score,
                linesCleared: gameState.lines,
                maxCombo: gameState.maxCombo,
                level: gameState.level,
                completed: won
            }
        };
    };

    const resetPlayer = () => {
        setTetromino(nextTetromino);
        setNextTetromino(getRandomTetrominoKey());
        setPlayerPos({ x: BOARD_WIDTH / 2 - 2, y: 0, collided: false });
        setRotation(0);

        // Check immediate collision (Game Over)
        if (checkCollision({ x: BOARD_WIDTH / 2 - 2, y: 0 }, nextTetromino, 0, board)) {
            endGame(false);
        }
    };

    const sweepRows = (newBoard: Board) => {
        let cleared = 0;
        const finalBoard = newBoard.reduce((acc, row) => {
            if (row.every((cell) => cell !== 0)) {
                cleared += 1;
                acc.unshift(Array(BOARD_WIDTH).fill(0));
                return acc;
            }
            acc.push(row);
            return acc;
        }, [] as Board);

        if (cleared > 0) {
            updateScore(cleared);
            setBoard(finalBoard);
        } else {
            // Reset combo if no lines cleared
            setGameState((prev) => ({ ...prev, combo: 0 }));
        }
        return cleared;
    };

    const drop = () => {
        if (gameState.paused || gameState.gameOver) return;

        if (!checkCollision({ x: playerPos.x, y: playerPos.y + 1 }, tetromino, rotation, board)) {
            setPlayerPos((prev) => ({ ...prev, y: prev.y + 1, collided: false }));
        } else {
            // Lock
            if (playerPos.y < 1) {
                endGame(false);
                return;
            }

            // Add to board
            const shape = getShape(tetromino, rotation);
            const newBoard = [...board.map((row) => [...row])];

            shape.forEach((row, y) => {
                row.forEach((value, x) => {
                    if (value !== 0) {
                        newBoard[y + playerPos.y][x + playerPos.x] = TETROMINOES[tetromino].color;
                    }
                });
            });

            setBoard(newBoard);
            sweepRows(newBoard);
            resetPlayer();
        }
    };

    // Hard Drop
    const hardDrop = () => {
        if (gameState.paused || gameState.gameOver) return;

        let dist = 0;
        let newY = playerPos.y;
        while (!checkCollision({ x: playerPos.x, y: newY + 1 }, tetromino, rotation, board)) {
            newY += 1;
            dist += 1;
        }

        updateScore(0, dist);

        // Instant Lock
        const shape = getShape(tetromino, rotation);
        const newBoard = [...board.map((row) => [...row])];
        shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    newBoard[y + newY][x + playerPos.x] = TETROMINOES[tetromino].color;
                }
            });
        });

        setBoard(newBoard);
        sweepRows(newBoard);
        resetPlayer();
    };

    const move = ({ x, y }: { x: number; y: number }) => {
        if (gameState.paused || gameState.gameOver) return;

        if (!checkCollision({ x: playerPos.x + x, y: playerPos.y + y }, tetromino, rotation, board)) {
            setPlayerPos((prev) => ({ ...prev, x: prev.x + x, y: prev.y + y }));
        }
    };

    const rotate = () => {
        if (gameState.paused || gameState.gameOver) return;
        const nextRot = (rotation + 1) % 4;

        // Basic Wall kick (simple version)
        // Try normal, then left, then right, then up (for floor)
        const kicks = [
            { x: 0, y: 0 },
            { x: -1, y: 0 },
            { x: 1, y: 0 },
            { x: -2, y: 0 },
            { x: 2, y: 0 },
            { x: 0, y: -1 } // Floor kick
        ];

        for (const k of kicks) {
            if (!checkCollision({ x: playerPos.x + k.x, y: playerPos.y + k.y }, tetromino, nextRot, board)) {
                setRotation(nextRot);
                setPlayerPos((prev) => ({ ...prev, x: prev.x + k.x, y: prev.y + k.y }));
                return;
            }
        }
    };

    const togglePause = () => {
        if (!gameState.gameOver) {
            setGameState((prev) => ({ ...prev, paused: !prev.paused }));
        }
    };

    // Game Loop
    const animate = (time: number) => {
        if (!gameState.paused && !gameState.gameOver) {
            if (!lastTimeRef.current) lastTimeRef.current = time;
            const deltaTime = time - lastTimeRef.current;

            if (deltaTime > dropTimeRef.current) {
                drop();
                lastTimeRef.current = time;
            }
        }
        requestRef.current = requestAnimationFrame(animate);
    };

    useEffect(() => {
        requestRef.current = requestAnimationFrame(animate);
        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
        };
    });

    // Check win condition on stats update
    useEffect(() => {
        checkWinCondition();
    }, [gameState.lines]);

    return {
        board,
        playerPos,
        tetromino,
        nextTetromino,
        rotation,
        gameState,
        finalReward,
        ghostY: getGhostY(),
        actions: {
            move,
            rotate,
            drop,
            hardDrop,
            togglePause,
            startGame
        },
        helpers: {
            getShape
        }
    };
};

