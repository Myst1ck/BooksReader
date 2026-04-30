"use client";

import { useCallback, useRef, useState } from "react";

import { useQuestionsApi } from "@/hooks/useQuestionsApi";
import type { IQuizQuestion } from "@/types/questions";
import type { IReadingSegment } from "@/types/segments";

export function useQuestionGeneration(currentSegment: IReadingSegment | null) {
    const { generateQuestions, getErrorMessage } = useQuestionsApi();
    const [questions, setQuestions] = useState<IQuizQuestion[]>([]);
    const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);
    const [questionError, setQuestionError] = useState<string | null>(null);
    const pendingRef = useRef(false);

    const requestQuestions = useCallback(async () => {
        if (!currentSegment || pendingRef.current) {
            return false;
        }

        pendingRef.current = true;
        setIsLoadingQuestions(true);
        setQuestionError(null);

        // Read the custom prompt from localStorage if the user has set one
        let customPrompt: string | undefined;
        try {
            const stored = localStorage.getItem("books-reader-custom-prompt");
            if (stored?.trim()) {
                customPrompt = stored.trim();
            }
        } catch {
            // localStorage may be unavailable
        }

        try {
            const data = await generateQuestions({
                segmentText: currentSegment.text,
                customPrompt,
            });
            setQuestions(data.questions);
            return true;
        } catch (error) {
            setQuestionError(getErrorMessage(error));
            return false;
        } finally {
            pendingRef.current = false;
            setIsLoadingQuestions(false);
        }
    }, [currentSegment, generateQuestions, getErrorMessage]);

    const resetQuestionState = useCallback(() => {
        pendingRef.current = false;
        setQuestions([]);
        setQuestionError(null);
    }, []);

    return {
        questions,
        isLoadingQuestions,
        questionError,
        requestQuestions,
        resetQuestionState,
    };
}
