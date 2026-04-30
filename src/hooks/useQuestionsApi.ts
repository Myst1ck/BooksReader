"use client";

import { useCallback } from "react";
import axios from "axios";

import { QUESTIONS_GENERATION_ERROR_MESSAGE } from "@/constants/questions";
import type {
    QuestionsApiErrorResponse,
    QuestionsApiSuccessResponse,
} from "@/types/session-flow";

type GenerateQuestionsPayload = {
    segmentText: string;
    questionCount?: number;
    customPrompt?: string;
};

export function useQuestionsApi() {
    const generateQuestions = useCallback(
        async (
            payload: GenerateQuestionsPayload,
        ): Promise<QuestionsApiSuccessResponse> => {
            const response = await axios.post<QuestionsApiSuccessResponse>(
                "/api/questions",
                payload,
            );

            return response.data;
        },
        [],
    );

    const getErrorMessage = useCallback((error: unknown): string => {
        if (axios.isAxiosError<QuestionsApiErrorResponse>(error)) {
            return (
                error.response?.data?.error ??
                error.message ??
                QUESTIONS_GENERATION_ERROR_MESSAGE
            );
        }

        if (error instanceof Error) {
            return error.message;
        }

        return QUESTIONS_GENERATION_ERROR_MESSAGE;
    }, []);

    return {
        generateQuestions,
        getErrorMessage,
    };
}
