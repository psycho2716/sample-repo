import type { LevelConfig, Tetromino, TetrominoType } from "@/types";

export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;

export const TETROMINOES: Record<TetrominoType, Tetromino> = {
    I: {
        type: "I",
        shape: [
            [0, 1, 0, 0],
            [0, 1, 0, 0],
            [0, 1, 0, 0],
            [0, 1, 0, 0]
        ],
        color: "bg-cyan-400",
        borderColor: "border-cyan-200"
    },
    O: {
        type: "O",
        shape: [
            [1, 1],
            [1, 1]
        ],
        color: "bg-yellow-400",
        borderColor: "border-yellow-200"
    },
    T: {
        type: "T",
        shape: [
            [0, 1, 0],
            [1, 1, 1],
            [0, 0, 0]
        ],
        color: "bg-purple-500",
        borderColor: "border-purple-300"
    },
    S: {
        type: "S",
        shape: [
            [0, 1, 1],
            [1, 1, 0],
            [0, 0, 0]
        ],
        color: "bg-green-500",
        borderColor: "border-green-300"
    },
    Z: {
        type: "Z",
        shape: [
            [1, 1, 0],
            [0, 1, 1],
            [0, 0, 0]
        ],
        color: "bg-red-500",
        borderColor: "border-red-300"
    },
    J: {
        type: "J",
        shape: [
            [0, 1, 0],
            [0, 1, 0],
            [1, 1, 0]
        ],
        color: "bg-blue-500",
        borderColor: "border-blue-300"
    },
    L: {
        type: "L",
        shape: [
            [0, 1, 0],
            [0, 1, 0],
            [0, 1, 1]
        ],
        color: "bg-orange-500",
        borderColor: "border-orange-300"
    }
};

export const LEVELS: LevelConfig[] = [
    {
        id: 1,
        name: "Beginner",
        speed: 800,
        startingHeight: 0,
        rewardRange: [50, 150],
        linesToClear: 10,
        description: "Perfect for new players.",
        color: "text-green-400",
        multiplier: 1
    },
    {
        id: 2,
        name: "Intermediate",
        speed: 500,
        startingHeight: 3,
        rewardRange: [150, 300],
        linesToClear: 20,
        description: "Moderate challenge.",
        color: "text-cyan-400",
        multiplier: 1.5
    },
    {
        id: 3,
        name: "Advanced",
        speed: 300,
        startingHeight: 5,
        rewardRange: [300, 500],
        linesToClear: 30,
        description: "Fast-paced gameplay.",
        color: "text-yellow-400",
        multiplier: 2
    },
    {
        id: 4,
        name: "Expert",
        speed: 200,
        startingHeight: 7,
        rewardRange: [500, 1000],
        linesToClear: 40,
        description: "Extreme challenge.",
        color: "text-orange-500",
        multiplier: 2.5
    },
    {
        id: 5,
        name: "Master",
        speed: 100,
        startingHeight: 9,
        rewardRange: [1000, 2000],
        linesToClear: 50,
        description: "Only for the bravest.",
        color: "text-red-600",
        multiplier: 3
    }
];

export const POINTS = {
    SINGLE: 100,
    DOUBLE: 300,
    TRIPLE: 500,
    TETRIS: 800,
    SOFT_DROP: 1,
    HARD_DROP: 2,
    COMBO_MULTIPLIER: 50,
    MAX_COMBO_BONUS: 500
};

