// Re-export core types
export type { Topic, CognitiveLevel } from "./core";

// Re-export component types
export type { TOSDisplayProps, QuestionsDisplayProps } from "./components";

// Re-export app types
export type { AppStage, GenerationType } from "./app";

// Re-export admin types
export type {
    AdminUser,
    AppSettings,
    SettingKey,
    SettingsFormData,
    FeedbackStatus,
    UserFeedback,
    FeedbackSubmission,
    Feature
} from "./admin";

// Re-export API types
export type {
    GenerateResponsePayload,
    GenerateRequestFile,
    UploadedSourceFile,
    UploadStatus,
    CreateUploadUrlResult
} from "./api";

// Teaching tool types
export type {
    Slide,
    Presentation,
    Choice,
    QuizItem,
    OpenEndedQuestion,
    Quiz,
    Activity
} from "./teaching";

// Re-export validation types and schemas
export type { LoginFormValues, FeedbackFormValues, SettingsFormValues } from "./validation";
export { loginFormSchema, feedbackFormSchema, settingsFormSchema } from "./validation";

// Re-export Tetris game types
export type {
    TetrominoType,
    Tetromino,
    CellValue,
    Board,
    LevelConfig,
    GameState,
    GameStats,
    RewardBreakdown,
    TetrisGameSession,
    StartGameRequest,
    StartGameResponse,
    EndGameRequest,
    EndGameResponse
} from "./tetris";

// Re-export Stardust types
export type {
    StardustBalance,
    StardustTransaction,
    StardustBalanceResponse,
    AwardStardustRequest,
    AwardStardustResponse
} from "./stardust";