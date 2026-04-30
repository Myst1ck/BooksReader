"use client";

import { useCallback, useState } from "react";

import { scoreAnswers } from "@/lib/scoring";
import type { IQuizQuestion } from "@/types/questions";
import type { IReadingSegment } from "@/types/segments";
import type { IReadingSession } from "@/types/sessions";

type UseAnswerSubmissionParams = {
    session: IReadingSession | null;
    currentSegment: IReadingSegment | null;
    questions: IQuizQuestion[];
    appendSegmentResult: (payload: {
        scorePercent: number;
        userAnswers: number[];
        questions: IQuizQuestion[];
    }) => boolean;
};

export function useAnswerSubmission({
    session,
    currentSegment,
    questions,
    appendSegmentResult,
}: UseAnswerSubmissionParams) {
    const [lastSegmentScore, setLastSegmentScore] = useState<number | null>(
        null,
    );

    const submitAnswers = useCallback(
        (answers: number[]) => {
            if (!session || !currentSegment) {
                return false;
            }

            const scorePercent = scoreAnswers(questions, answers);
            setLastSegmentScore(scorePercent);
            return appendSegmentResult({
                scorePercent,
                userAnswers: answers,
                questions,
            });
        },
        [appendSegmentResult, currentSegment, questions, session],
    );

    const resetLastSegmentScore = useCallback(() => {
        setLastSegmentScore(null);
    }, []);

    return {
        lastSegmentScore,
        submitAnswers,
        resetLastSegmentScore,
    };
}
