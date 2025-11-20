export interface Slide {
    title: string;
    content: string[];
    notes: string;
    videoUrl?: string;
}

export interface Presentation {
    title: string;
    slides: Slide[];
}

export interface Choice {
    text: string;
    isCorrect: boolean;
}

export interface QuizItem {
    question: string;
    choices: Choice[];
}

export interface OpenEndedQuestion {
    question: string;
    recommendedAnswer: string;
}

export interface Quiz {
    title: string;
    questions: QuizItem[];
    openEndedQuestion?: OpenEndedQuestion;
}

export interface Activity {
    title: string;
    description: string;
    materials: string[];
    instructions: string[];
}


