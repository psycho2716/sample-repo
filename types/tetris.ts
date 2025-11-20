export type TetrominoType = "I" | "O" | "T" | "S" | "Z" | "J" | "L";

export interface Tetromino {
    type: TetrominoType;
    shape: number[][];
    color: string;
    borderColor: string;
}

// 0 = empty, 1 = occupied (standard), 2 = obstacle (gray/garbage)
export type CellValue = 0 | string | "obstacle";

export type Board = CellValue[][];

export interface LevelConfig {
    id: number;
    name: string;
    speed: number; // ms
    startingHeight: number; // rows of garbage
    rewardRange: [number, number];
    linesToClear: number;
    description: string;
    color: string;
    multiplier: number;
}

export interface GameState {
    score: number;
    level: number;
    lines: number;
    combo: number;
    maxCombo: number;
    gameOver: boolean;
    paused: boolean;
    gameWon: boolean;
}

export interface GameStats {
    score: number;
    linesCleared: number;
    maxCombo: number;
    level: number;
    completed: boolean;
}

export interface RewardBreakdown {
    baseReward: number;
    scoreBonus: number;
    comboBonus: number;
    randomBonus: number;
    completionBonus: number;
    total: number;
}

export interface TetrisGameSession {
    id: string;
    ip_address: string;
    level: number;
    score: number;
    lines_cleared: number;
    max_combo: number;
    game_duration: number;
    stardust_earned: number;
    completed: boolean;
    game_state: Record<string, unknown> | null;
    created_at: string;
    updated_at: string;
}

export interface StartGameRequest {
    level: number;
}

export interface StartGameResponse {
    success: boolean;
    sessionId?: string;
    level?: number;
    startingHeight?: number;
    fallSpeed?: number;
    error?: string;
}

export interface EndGameRequest {
    sessionId: string;
    score: number;
    linesCleared: number;
    maxCombo: number;
    gameDuration: number;
    completed: boolean;
    gameState?: {
        board: number[][];
        finalLevel: number;
    };
}

export interface EndGameResponse {
    success: boolean;
    stardustEarned?: number;
    newBalance?: number;
    rewardBreakdown?: RewardBreakdown;
    error?: string;
}

