export interface IGenerateQuestionsParams {
    segmentText: string;
    questionCount?: number;
    customPrompt?: string;
}

export interface ILlmResponseShape {
    questions: Array<{
        prompt: string;
        options: string[];
        correctOptionIndex: number;
        explanation?: string;
    }>;
}
