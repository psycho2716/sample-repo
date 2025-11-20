import type { Topic, CognitiveLevel } from "./types";

export const INITIAL_TOPICS: Topic[] = [{ id: 1, name: "", percentage: "" }];

export const INITIAL_COGNITIVE_LEVELS: CognitiveLevel[] = [
    { name: "Remembering", percentage: 20 },
    { name: "Understanding", percentage: 10 },
    { name: "Applying", percentage: 10 },
    { name: "Analyzing", percentage: 25 },
    { name: "Evaluating", percentage: 25 },
    { name: "Creating", percentage: 10 }
];

// Re-export constants from subdirectories for easier access
export * from "./constants/footer";
export * from "./constants/social";
