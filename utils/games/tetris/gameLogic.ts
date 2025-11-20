import { BOARD_HEIGHT, BOARD_WIDTH, LEVELS } from "@/constants/games/tetris";
import type { Board, CellValue, RewardBreakdown, TetrominoType } from "@/types";

export const createEmptyBoard = (): Board => {
    return Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(0));
};

export const createBoardWithObstacles = (height: number): Board => {
    const board = createEmptyBoard();
    const obstacleRows = height;

    // Fill from bottom up
    for (let y = BOARD_HEIGHT - 1; y >= BOARD_HEIGHT - obstacleRows; y--) {
        // Create a row with 1-9 obstacles (at least one empty space)
        const holes = Math.floor(Math.random() * 2) + 1; // 1 or 2 holes
        const row: CellValue[] = Array(BOARD_WIDTH).fill("obstacle" as CellValue);

        // Place holes
        for (let h = 0; h < holes; h++) {
            const holeIndex: number = Math.floor(Math.random() * BOARD_WIDTH);
            row[holeIndex] = 0;
        }
        board[y] = row;
    }
    return board;
};

export const getRandomTetrominoKey = (): TetrominoType => {
    const keys: TetrominoType[] = ["I", "J", "L", "O", "S", "T", "Z"];
    return keys[Math.floor(Math.random() * keys.length)];
};

export const calculateStardustReward = (
    levelId: number,
    score: number,
    maxCombo: number,
    completed: boolean
): RewardBreakdown => {
    const levelConfig = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    const [min, max] = levelConfig.rewardRange;

    const baseReward = Math.floor(Math.random() * (max - min + 1)) + min;
    const scoreBonus = Math.min(Math.floor(score / 1000), 200);
    const comboBonus = Math.min(maxCombo * 10, 100);
    const randomBonus = Math.floor(Math.random() * 51);
    const completionBonus = completed ? 50 : 0;

    return {
        baseReward,
        scoreBonus,
        comboBonus,
        randomBonus,
        completionBonus,
        total: baseReward + scoreBonus + comboBonus + randomBonus + completionBonus
    };
};
