/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Maximize, Minimize } from "lucide-react";

// --- Constants ---
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const PLAYER_WIDTH = 50;
const PLAYER_HEIGHT = 20;
const PLAYER_SPEED = 2; // Much slower for smoother movement
const PROJECTILE_WIDTH = 5;
const PROJECTILE_HEIGHT = 15;
const PROJECTILE_SPEED = 8; // Reduced from 10
const ALIEN_ROWS = 5;
const ALIEN_COLS = 10;
const ALIEN_WIDTH = 40;
const ALIEN_HEIGHT = 30;
const ALIEN_PADDING = 15;

// --- Types ---
type Position = { x: number; y: number };
type GameObject = Position & { width: number; height: number };
type Alien = GameObject & { alive: boolean; color: string };
type Projectile = GameObject;
type GameState = "START" | "PLAYING" | "WIN" | "GAME_OVER";
type Difficulty = "Easy" | "Medium" | "Hard";

// --- Difficulty Configurations ---
interface DifficultyConfig {
    alienSpeedStart: number;
    alienSpeedIncrease: number;
    alienShootMin: number;
    alienShootMax: number;
    alienProjectileSpeed: number;
    playerShootCooldown: number;
}

const DIFFICULTY_CONFIGS: Record<Difficulty, DifficultyConfig> = {
    Easy: {
        alienSpeedStart: 0.08,
        alienSpeedIncrease: 0.002,
        alienShootMin: 120,
        alienShootMax: 240,
        alienProjectileSpeed: 2,
        playerShootCooldown: 6
    },
    Medium: {
        alienSpeedStart: 0.1,
        alienSpeedIncrease: 0.004,
        alienShootMin: 90,
        alienShootMax: 180,
        alienProjectileSpeed: 2.5,
        playerShootCooldown: 8
    },
    Hard: {
        alienSpeedStart: 0.15,
        alienSpeedIncrease: 0.008,
        alienShootMin: 60,
        alienShootMax: 120,
        alienProjectileSpeed: 3.5,
        playerShootCooldown: 10
    }
};

// --- Drawing Utilities (Single Responsibility: Drawing on Canvas) ---
const drawRect = (
    ctx: CanvasRenderingContext2D,
    obj: GameObject,
    color: string,
    glowColor: string
) => {
    ctx.fillStyle = color;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 15;
    ctx.fillRect(obj.x, obj.y, obj.width, obj.height);
    ctx.shadowBlur = 0;
};

const drawPlayer = (ctx: CanvasRenderingContext2D, player: GameObject) => {
    const color = "#39FF14"; // Neon Green
    drawRect(ctx, player, color, color);
};

const drawAlien = (ctx: CanvasRenderingContext2D, alien: Alien) => {
    drawRect(ctx, alien, alien.color, alien.color);
};

const drawProjectile = (ctx: CanvasRenderingContext2D, projectile: Projectile, color: string) => {
    drawRect(ctx, projectile, color, color);
};

// --- Custom Hooks for Game Logic (Separation of Concerns) ---

/**
 * Manages keyboard input state.
 */
function useKeyboardControls() {
    const keys = useRef<{ [key: string]: boolean }>({});

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Prevent default behavior for game controls to avoid page scrolling
            if (
                e.code === "Space" ||
                e.code === "ArrowLeft" ||
                e.code === "ArrowRight" ||
                e.code === "KeyA" ||
                e.code === "KeyD"
            ) {
                e.preventDefault();
            }
            keys.current[e.code] = true;
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            // Prevent default behavior for game controls to avoid page scrolling
            if (
                e.code === "Space" ||
                e.code === "ArrowLeft" ||
                e.code === "ArrowRight" ||
                e.code === "KeyA" ||
                e.code === "KeyD"
            ) {
                e.preventDefault();
            }
            keys.current[e.code] = false;
        };

        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("keyup", handleKeyUp);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("keyup", handleKeyUp);
        };
    }, []);

    return keys;
}

/**
 * Manages the game's core state and logic.
 */
function useGameState(difficulty: Difficulty) {
    const [gameState, setGameState] = useState<GameState>("START");
    const [score, setScore] = useState(0);
    const difficultyConfig = DIFFICULTY_CONFIGS[difficulty];

    const [player, setPlayer] = useState<GameObject>({
        x: CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2,
        y: CANVAS_HEIGHT - PLAYER_HEIGHT - 10,
        width: PLAYER_WIDTH,
        height: PLAYER_HEIGHT
    });

    const [aliens, setAliens] = useState<Alien[]>([]);
    const [playerProjectiles, setPlayerProjectiles] = useState<Projectile[]>([]);
    const [alienProjectiles, setAlienProjectiles] = useState<Projectile[]>([]);

    const alienDirection = useRef(1);
    const alienSpeed = useRef(difficultyConfig.alienSpeedStart);
    const timeToNextAlienShot = useRef(0);
    const shootCooldown = useRef(0);
    const spacePressed = useRef(false);

    const resetGame = useCallback(() => {
        setPlayer({
            x: CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2,
            y: CANVAS_HEIGHT - PLAYER_HEIGHT - 10,
            width: PLAYER_WIDTH,
            height: PLAYER_HEIGHT
        });
        const alienColors = ["#FF00FF", "#00FFFF", "#FFA500", "#FF073A", "#39FF14"];
        const newAliens: Alien[] = [];
        for (let row = 0; row < ALIEN_ROWS; row++) {
            for (let col = 0; col < ALIEN_COLS; col++) {
                newAliens.push({
                    x: col * (ALIEN_WIDTH + ALIEN_PADDING) + ALIEN_PADDING,
                    y: row * (ALIEN_HEIGHT + ALIEN_PADDING) + ALIEN_PADDING + 30,
                    width: ALIEN_WIDTH,
                    height: ALIEN_HEIGHT,
                    alive: true,
                    color: alienColors[row % alienColors.length]
                });
            }
        }
        setAliens(newAliens);
        setPlayerProjectiles([]);
        setAlienProjectiles([]);
        setScore(0);
        alienDirection.current = 1;
        alienSpeed.current = difficultyConfig.alienSpeedStart;
        timeToNextAlienShot.current =
            Math.random() * (difficultyConfig.alienShootMax - difficultyConfig.alienShootMin) +
            difficultyConfig.alienShootMin;
        shootCooldown.current = 0;
        spacePressed.current = false;
    }, [difficultyConfig]);

    const startGame = () => {
        resetGame();
        setGameState("PLAYING");
    };

    const collision = (a: GameObject, b: GameObject) =>
        a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;

    const updateGame = useCallback(
        (keys: React.RefObject<{ [key: string]: boolean }>) => {
            if (gameState !== "PLAYING") return;

            // --- 1. Compute next player position ---
            const nextPlayerState = { ...player };
            if (keys.current["ArrowLeft"] || keys.current["KeyA"])
                nextPlayerState.x -= PLAYER_SPEED;
            if (keys.current["ArrowRight"] || keys.current["KeyD"])
                nextPlayerState.x += PLAYER_SPEED;
            nextPlayerState.x = Math.max(
                0,
                Math.min(CANVAS_WIDTH - PLAYER_WIDTH, nextPlayerState.x)
            );

            // --- 2. Compute next player projectiles (including new shots) ---
            const nextPlayerProjectiles = [
                ...playerProjectiles
                    .map((p) => ({ ...p, y: p.y - PROJECTILE_SPEED }))
                    .filter((p) => p.y > 0)
            ];

            // Decrease shoot cooldown
            if (shootCooldown.current > 0) {
                shootCooldown.current--;
            }

            // Handle shooting with cooldown and key press detection
            const isShootPressed = keys.current["Space"];

            if (isShootPressed && !spacePressed.current && shootCooldown.current === 0) {
                // Fire a projectile
                nextPlayerProjectiles.push({
                    x: nextPlayerState.x + PLAYER_WIDTH / 2 - PROJECTILE_WIDTH / 2,
                    y: nextPlayerState.y,
                    width: PROJECTILE_WIDTH,
                    height: PROJECTILE_HEIGHT
                });
                shootCooldown.current = difficultyConfig.playerShootCooldown;
            }

            // Track shoot key state for next frame
            spacePressed.current = isShootPressed;

            // --- 3. Compute next alien state (movement) ---
            let edgeWasReached = false;
            const aliveAliens = aliens.filter((a) => a.alive);
            for (const alien of aliveAliens) {
                const testX = alien.x + alienSpeed.current * alienDirection.current;
                if (testX <= 0 || testX >= CANVAS_WIDTH - ALIEN_WIDTH) {
                    edgeWasReached = true;
                    break;
                }
            }

            if (edgeWasReached) {
                alienDirection.current *= -1;
            }

            let nextAliens = aliens.map((alien) => {
                if (!alien.alive) return alien;
                return {
                    ...alien,
                    x: alien.x + alienSpeed.current * alienDirection.current,
                    y: edgeWasReached ? alien.y + ALIEN_HEIGHT / 2 : alien.y
                };
            });

            // --- 4. Compute next alien projectiles (including new shots) ---
            const nextAlienProjectiles = [
                ...alienProjectiles
                    .map((p) => ({
                        ...p,
                        y: p.y + difficultyConfig.alienProjectileSpeed
                    }))
                    .filter((p) => p.y < CANVAS_HEIGHT)
            ];

            timeToNextAlienShot.current--;
            if (timeToNextAlienShot.current <= 0) {
                const aliveShooters = nextAliens.filter((a) => a.alive);
                if (aliveShooters.length > 0) {
                    const randomAlien =
                        aliveShooters[Math.floor(Math.random() * aliveShooters.length)];
                    nextAlienProjectiles.push({
                        x: randomAlien.x + ALIEN_WIDTH / 2 - PROJECTILE_WIDTH / 2,
                        y: randomAlien.y + ALIEN_HEIGHT,
                        width: PROJECTILE_WIDTH,
                        height: PROJECTILE_HEIGHT
                    });
                }
                timeToNextAlienShot.current =
                    Math.random() *
                        (difficultyConfig.alienShootMax - difficultyConfig.alienShootMin) +
                    difficultyConfig.alienShootMin;
            }

            // --- 5. Collision Detection ---
            let scoreIncrease = 0;
            let playerWasHit = false;

            // Player projectiles vs Aliens
            const finalPlayerProjectiles = [];
            for (const proj of nextPlayerProjectiles) {
                let projectileHit = false;
                nextAliens = nextAliens.map((alien) => {
                    if (alien.alive && !projectileHit && collision(proj, alien)) {
                        projectileHit = true;
                        scoreIncrease += 10;
                        return { ...alien, alive: false };
                    }
                    return alien;
                });

                if (!projectileHit) {
                    finalPlayerProjectiles.push(proj);
                }
            }

            if (scoreIncrease > 0) {
                alienSpeed.current +=
                    difficultyConfig.alienSpeedIncrease * (scoreIncrease / 10);
            }

            // Alien projectiles vs Player
            const finalAlienProjectiles = [];
            for (const proj of nextAlienProjectiles) {
                if (collision(proj, nextPlayerState)) {
                    playerWasHit = true;
                } else {
                    finalAlienProjectiles.push(proj);
                }
            }

            // --- 6. Final State Updates & Game State Transitions ---
            setPlayer(nextPlayerState);
            setPlayerProjectiles(finalPlayerProjectiles);
            setAlienProjectiles(finalAlienProjectiles);
            setAliens(nextAliens);

            if (scoreIncrease > 0) {
                setScore((s) => s + scoreIncrease);
            }

            let isGameOver = playerWasHit; // Game over on first hit

            // Aliens vs Player OR aliens reach bottom
            if (!isGameOver) {
                for (const alien of nextAliens) {
                    if (
                        alien.alive &&
                        (collision(alien, nextPlayerState) ||
                            alien.y + ALIEN_HEIGHT >= CANVAS_HEIGHT)
                    ) {
                        isGameOver = true;
                        break;
                    }
                }
            }

            if (isGameOver) {
                setGameState("GAME_OVER");
                return;
            }

            if (nextAliens.every((a) => !a.alive) && nextAliens.length > 0) {
                setGameState("WIN");
            }
        },
        [gameState, player, playerProjectiles, alienProjectiles, aliens, difficultyConfig]
    );

    return {
        gameState,
        score,
        player,
        aliens,
        playerProjectiles,
        alienProjectiles,
        updateGame,
        startGame,
        shootCooldown: shootCooldown.current
    };
}

// --- Components ---

// Reusable Difficulty Selector Component
const DifficultySelector: React.FC<{
    difficulty: Difficulty;
    onDifficultyChange: (diff: Difficulty) => void;
}> = ({ difficulty, onDifficultyChange }) => {
    return (
        <div className="mb-6">
            <label
                className="block text-sm font-medium mb-3"
                style={{ color: "#f0f0f0" }}
            >
                Difficulty:
            </label>
            <div className="flex gap-3 justify-center">
                {(["Easy", "Medium", "Hard"] as Difficulty[]).map((diff) => (
                    <button
                        key={diff}
                        onClick={() => onDifficultyChange(diff)}
                        className="px-4 py-2 text-sm font-bold rounded-md transition-all duration-200 cursor-pointer"
                        style={{
                            backgroundColor:
                                difficulty === diff ? "#FF00FF" : "transparent",
                            border: "2px solid #FF00FF",
                            color: difficulty === diff ? "#000" : "#FF00FF",
                            textShadow:
                                difficulty === diff ? "none" : "0 0 5px #FF00FF",
                            boxShadow:
                                difficulty === diff
                                    ? "0 0 15px #FF00FF"
                                    : "0 0 5px #FF00FF"
                        }}
                        onMouseEnter={(e) => {
                            if (difficulty !== diff) {
                                e.currentTarget.style.backgroundColor = "#FF00FF";
                                e.currentTarget.style.color = "#000";
                                e.currentTarget.style.boxShadow = "0 0 15px #FF00FF";
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (difficulty !== diff) {
                                e.currentTarget.style.backgroundColor = "transparent";
                                e.currentTarget.style.color = "#FF00FF";
                                e.currentTarget.style.boxShadow = "0 0 5px #FF00FF";
                            }
                        }}
                    >
                        {diff}
                    </button>
                ))}
            </div>
        </div>
    );
};

function Game() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const gameContainerRef = useRef<HTMLDivElement>(null);
    const keys = useKeyboardControls();
    const [difficulty, setDifficulty] = useState<Difficulty>("Medium");
    const [isFullscreen, setIsFullscreen] = useState(false);

    const {
        gameState,
        score,
        player,
        aliens,
        playerProjectiles,
        alienProjectiles,
        updateGame,
        startGame,
        shootCooldown
    } = useGameState(difficulty);

    // Fullscreen toggle
    const toggleFullscreen = useCallback(() => {
        if (!gameContainerRef.current) return;

        if (!isFullscreen) {
            if (gameContainerRef.current.requestFullscreen) {
                gameContainerRef.current.requestFullscreen();
            }
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            }
        }
    }, [isFullscreen]);

    // Listen for fullscreen changes
    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };

        document.addEventListener("fullscreenchange", handleFullscreenChange);
        return () => {
            document.removeEventListener("fullscreenchange", handleFullscreenChange);
        };
    }, []);

    // Use refs to access current state values without causing infinite loops
    const gameStateRef = useRef(gameState);
    const playerRef = useRef(player);
    const aliensRef = useRef(aliens);
    const playerProjectilesRef = useRef(playerProjectiles);
    const alienProjectilesRef = useRef(alienProjectiles);
    const shootCooldownRef = useRef(shootCooldown);

    // Update refs when state changes
    gameStateRef.current = gameState;
    playerRef.current = player;
    aliensRef.current = aliens;
    playerProjectilesRef.current = playerProjectiles;
    alienProjectilesRef.current = alienProjectiles;
    shootCooldownRef.current = shootCooldown;

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext("2d");
        if (!context) return;

        let animationFrameId: number;

        const render = () => {
            updateGame(keys);

            context.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

            if (gameStateRef.current === "PLAYING") {
                drawPlayer(context, playerRef.current);
                aliensRef.current.forEach((a) => a.alive && drawAlien(context, a));
                playerProjectilesRef.current.forEach((p) => drawProjectile(context, p, "#39FF14")); // Green
                alienProjectilesRef.current.forEach((p) => drawProjectile(context, p, "#FF073A")); // Red
            }

            animationFrameId = window.requestAnimationFrame(render);
        };

        render();

        return () => {
            window.cancelAnimationFrame(animationFrameId);
        };
    }, [gameState, updateGame, keys]);

    return (
        <div
            ref={gameContainerRef}
            className="relative flex flex-col items-center justify-center w-full max-w-4xl mx-auto p-5 rounded-xl"
            style={{
                border: "2px solid #00FFFF",
                boxShadow: "0 0 15px #00FFFF, 0 0 25px #00FFFF inset",
                backgroundColor: "rgba(0, 0, 0, 0.5)"
            }}
        >
            {/* Fullscreen Toggle Button */}
            <button
                onClick={toggleFullscreen}
                className="absolute top-8 right-10 z-20 p-2 rounded-md transition-all duration-200 cursor-pointer"
                style={{
                    backgroundColor: "transparent",
                    border: "2px solid #00FFFF",
                    color: "#00FFFF",
                    textShadow: "0 0 5px #00FFFF",
                    boxShadow: "0 0 10px #00FFFF"
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#00FFFF";
                    e.currentTarget.style.color = "#000";
                    e.currentTarget.style.boxShadow = "0 0 20px #00FFFF";
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "transparent";
                    e.currentTarget.style.color = "#00FFFF";
                    e.currentTarget.style.boxShadow = "0 0 10px #00FFFF";
                }}
                title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
            >
                {isFullscreen ? (
                    <Minimize className="w-5 h-5" />
                ) : (
                    <Maximize className="w-5 h-5" />
                )}
            </button>

            <div
                className="absolute top-8 left-10 text-2xl font-bold"
                style={{
                    color: "#00FFFF",
                    textShadow: "0 0 5px #00FFFF, 0 0 10px #00FFFF"
                }}
            >
                Score: {score}
            </div>
            {gameState === "PLAYING" && (
                <div
                    className="absolute top-16 right-10 text-lg font-bold flex items-center"
                    style={{
                        color: shootCooldown > 0 ? "#FF073A" : "#39FF14",
                        textShadow:
                            shootCooldown > 0
                                ? "0 0 5px #FF073A, 0 0 10px #FF073A"
                                : "0 0 5px #39FF14, 0 0 10px #39FF14"
                    }}
                >
                    <span className="mr-2">🔥</span>
                    {shootCooldown > 0 ? `Reloading... (${shootCooldown})` : "Ready to Fire"}
                </div>
            )}
            {gameState === "PLAYING" && (
                <div
                    className="absolute top-16 left-10 text-sm font-bold"
                    style={{
                        color: "#00FFFF",
                        textShadow: "0 0 5px #00FFFF, 0 0 10px #00FFFF"
                    }}
                >
                    Difficulty: {difficulty}
                </div>
            )}
            <canvas
                ref={canvasRef}
                width={CANVAS_WIDTH}
                height={CANVAS_HEIGHT}
                tabIndex={0}
                style={{
                    backgroundColor: "#000",
                    display: "block",
                    maxWidth: "100%",
                    height: "auto",
                    outline: "none"
                }}
                onFocus={(e) => e.target.blur()}
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                {gameState === "START" && (
                    <div
                        className="absolute top-1/2 left-1/2 p-10 rounded-xl text-center pointer-events-auto"
                        style={{
                            transform: "translate(-50%, -50%)",
                            backgroundColor: "rgba(0, 0, 0, 0.7)",
                            border: "2px solid #FF00FF",
                            boxShadow: "0 0 15px #FF00FF"
                        }}
                    >
                        <h1
                            className="text-4xl font-bold mb-5"
                            style={{
                                color: "#FF00FF",
                                textShadow: "0 0 5px #FF00FF, 0 0 10px #FF00FF"
                            }}
                        >
                            NEON INVADERS
                        </h1>
                        <p className="text-lg mb-6" style={{ color: "#f0f0f0" }}>
                            Use Arrow Keys or A/D to move, Space to shoot
                        </p>

                        {/* Difficulty Selector */}
                        <DifficultySelector
                            difficulty={difficulty}
                            onDifficultyChange={setDifficulty}
                        />

                        <button
                            onClick={startGame}
                            className="px-8 py-4 text-base font-bold rounded-md transition-all duration-200 cursor-pointer"
                            style={{
                                backgroundColor: "transparent",
                                border: "2px solid #39FF14",
                                color: "#39FF14",
                                textShadow: "0 0 5px #39FF14",
                                boxShadow: "0 0 10px #39FF14, 0 0 15px #39FF14 inset"
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = "#39FF14";
                                e.currentTarget.style.color = "#0d0221";
                                e.currentTarget.style.boxShadow =
                                    "0 0 20px #39FF14, 0 0 30px #39FF14";
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = "transparent";
                                e.currentTarget.style.color = "#39FF14";
                                e.currentTarget.style.boxShadow =
                                    "0 0 10px #39FF14, 0 0 15px #39FF14 inset";
                            }}
                        >
                            Start Game
                        </button>
                    </div>
                )}
                {gameState === "GAME_OVER" && (
                    <div
                        className="absolute top-1/2 left-1/2 p-10 rounded-xl text-center pointer-events-auto"
                        style={{
                            transform: "translate(-50%, -50%)",
                            backgroundColor: "rgba(0, 0, 0, 0.7)",
                            border: "2px solid #FF00FF",
                            boxShadow: "0 0 15px #FF00FF"
                        }}
                    >
                        <h1
                            className="text-4xl font-bold mb-5"
                            style={{
                                color: "#FF00FF",
                                textShadow: "0 0 5px #FF00FF, 0 0 10px #FF00FF"
                            }}
                        >
                            GAME OVER
                        </h1>
                        <p className="text-lg mb-6" style={{ color: "#f0f0f0" }}>
                            Final Score: {score}
                        </p>

                        {/* Difficulty Selector */}
                        <DifficultySelector
                            difficulty={difficulty}
                            onDifficultyChange={setDifficulty}
                        />

                        <button
                            onClick={startGame}
                            className="px-8 py-4 text-base font-bold rounded-md transition-all duration-200 cursor-pointer"
                            style={{
                                backgroundColor: "transparent",
                                border: "2px solid #39FF14",
                                color: "#39FF14",
                                textShadow: "0 0 5px #39FF14",
                                boxShadow: "0 0 10px #39FF14, 0 0 15px #39FF14 inset"
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = "#39FF14";
                                e.currentTarget.style.color = "#0d0221";
                                e.currentTarget.style.boxShadow =
                                    "0 0 20px #39FF14, 0 0 30px #39FF14";
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = "transparent";
                                e.currentTarget.style.color = "#39FF14";
                                e.currentTarget.style.boxShadow =
                                    "0 0 10px #39FF14, 0 0 15px #39FF14 inset";
                            }}
                        >
                            Play Again
                        </button>
                    </div>
                )}
                {gameState === "WIN" && (
                    <div
                        className="absolute top-1/2 left-1/2 p-10 rounded-xl text-center pointer-events-auto"
                        style={{
                            transform: "translate(-50%, -50%)",
                            backgroundColor: "rgba(0, 0, 0, 0.7)",
                            border: "2px solid #FF00FF",
                            boxShadow: "0 0 15px #FF00FF"
                        }}
                    >
                        <h1
                            className="text-4xl font-bold mb-5"
                            style={{
                                color: "#FF00FF",
                                textShadow: "0 0 5px #FF00FF, 0 0 10px #FF00FF"
                            }}
                        >
                            YOU WIN!
                        </h1>
                        <p className="text-lg mb-6" style={{ color: "#f0f0f0" }}>
                            Final Score: {score}
                        </p>

                        {/* Difficulty Selector */}
                        <DifficultySelector
                            difficulty={difficulty}
                            onDifficultyChange={setDifficulty}
                        />

                        <button
                            onClick={startGame}
                            className="px-8 py-4 text-base font-bold rounded-md transition-all duration-200 cursor-pointer"
                            style={{
                                backgroundColor: "transparent",
                                border: "2px solid #39FF14",
                                color: "#39FF14",
                                textShadow: "0 0 5px #39FF14",
                                boxShadow: "0 0 10px #39FF14, 0 0 15px #39FF14 inset"
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = "#39FF14";
                                e.currentTarget.style.color = "#0d0221";
                                e.currentTarget.style.boxShadow =
                                    "0 0 20px #39FF14, 0 0 30px #39FF14";
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = "transparent";
                                e.currentTarget.style.color = "#39FF14";
                                e.currentTarget.style.boxShadow =
                                    "0 0 10px #39FF14, 0 0 15px #39FF14 inset";
                            }}
                        >
                            Play Again
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export function SpaceInvaders() {
    return <Game />;
}
