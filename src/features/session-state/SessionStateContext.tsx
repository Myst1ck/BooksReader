"use client";

import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
    type ReactNode,
} from "react";

import { DEFAULT_ENABLE_AI_OUTLINE_VALIDATION } from "@/constants/filter";
import { DEFAULT_MAX_TOKENS_PER_SEGMENT } from "@/constants/segmenter";
import { sanitizeContent } from "@/lib/content-filter";
import { validateSections } from "@/lib/outline-validator";
import { segmentByHeadings } from "@/lib/segmenter-headings";
import type { IReadingSegment } from "@/types/segments";
import type { IQuizQuestion } from "@/types/questions";
import { SessionFlowRoute } from "@/types/session-flow";
import type { IReadingSession } from "@/types/sessions";

type StartSessionPayload = {
    text: string;
    wordsPerMinute: number;
};

type AppendSegmentResultPayload = {
    scorePercent: number;
    userAnswers: number[];
    questions: IQuizQuestion[];
};

type SessionStateContextValue = {
    session: IReadingSession | null;
    currentSegment: IReadingSegment | null;
    startSession: (payload: StartSessionPayload) => Promise<void>;
    continueToNextSegment: () => SessionFlowRoute | null;
    resetSession: () => void;
    appendSegmentResult: (payload: AppendSegmentResultPayload) => boolean;
    updateWordsPerMinute: (wpm: number) => void;
    updateCurrentSegmentIndex: (index: number) => void;
    updateSegments: (segments: IReadingSegment[]) => void;
    exportSession: () => void;
    restoreSession: (json: IReadingSession) => void;
};

const SessionStateContext = createContext<SessionStateContextValue | undefined>(
    undefined,
);

export function SessionStateProvider({ children }: { children: ReactNode }) {
    const [session, setSession] = useState<IReadingSession | null>(null);

    const currentSegment = useMemo(() => {
        if (!session) {
            return null;
        }

        return session.segments[session.currentSegmentIndex] ?? null;
    }, [session]);

    const startSession = useCallback(async (payload: StartSessionPayload) => {
        // Layer 1: Rule-based content filtering (always applied)
        const cleanedText = sanitizeContent(payload.text);

        // Layer 2: AI-powered outline validation (opt-in, prevents
        // non-learning content like ToC / index from being studied)
        const textToSegment = DEFAULT_ENABLE_AI_OUTLINE_VALIDATION
            ? await validateSections(cleanedText)
            : cleanedText;

        const segments = segmentByHeadings(
            textToSegment,
            DEFAULT_MAX_TOKENS_PER_SEGMENT,
        );

        const now = new Date().toISOString();

        setSession({
            id: crypto.randomUUID(),
            wordsPerMinute: payload.wordsPerMinute,
            segments,
            currentSegmentIndex: 0,
            results: [],
            createdAt: now,
            updatedAt: now,
        });
    }, []);

    const updateWordsPerMinute = useCallback((wpm: number) => {
        setSession((prev) => {
            if (!prev) {
                return prev;
            }
            return {
                ...prev,
                wordsPerMinute: wpm,
                updatedAt: new Date().toISOString(),
            };
        });
    }, []);

    const continueToNextSegment = useCallback(() => {
        if (!session) {
            return null;
        }

        const nextIndex = session.currentSegmentIndex + 1;
        if (nextIndex >= session.segments.length) {
            return SessionFlowRoute.Finished;
        }

        setSession({
            ...session,
            currentSegmentIndex: nextIndex,
            updatedAt: new Date().toISOString(),
        });

        return SessionFlowRoute.Reading;
    }, [session]);

    const resetSession = useCallback(() => {
        setSession(null);
    }, [setSession]);

    const appendSegmentResult = useCallback(
        ({
            scorePercent,
            userAnswers,
            questions,
        }: AppendSegmentResultPayload) => {
            if (!session || !currentSegment) {
                return false;
            }

            setSession((prev) => {
                if (!prev) {
                    return prev;
                }

                return {
                    ...prev,
                    results: [
                        ...prev.results,
                        {
                            segmentIndex: prev.currentSegmentIndex,
                            scorePercent,
                            userAnswers,
                            questions,
                            submittedAt: new Date().toISOString(),
                        },
                    ],
                    updatedAt: new Date().toISOString(),
                };
            });

            return true;
        },
        [currentSegment, session],
    );

    const updateCurrentSegmentIndex = useCallback((index: number) => {
        setSession((prev) => {
            if (!prev) {
                return prev;
            }
            const clamped = Math.max(
                0,
                Math.min(prev.segments.length - 1, index),
            );
            return {
                ...prev,
                currentSegmentIndex: clamped,
                updatedAt: new Date().toISOString(),
            };
        });
    }, []);

    const updateSegments = useCallback((segments: IReadingSegment[]) => {
        setSession((prev) => {
            if (!prev) {
                return prev;
            }
            return {
                ...prev,
                segments,
                currentSegmentIndex: 0,
                updatedAt: new Date().toISOString(),
            };
        });
    }, []);

    const exportSession = useCallback(() => {
        if (!session) {
            return;
        }

        const blob = new Blob([JSON.stringify(session, null, 2)], {
            type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `session-${session.id.slice(0, 8)}.json`;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    }, [session]);

    const restoreSession = useCallback((json: IReadingSession) => {
        setSession({ ...json, updatedAt: new Date().toISOString() });
    }, []);

    const value = useMemo<SessionStateContextValue>(
        () => ({
            session,
            currentSegment,
            startSession,
            continueToNextSegment,
            resetSession,
            appendSegmentResult,
            updateWordsPerMinute,
            updateCurrentSegmentIndex,
            updateSegments,
            exportSession,
            restoreSession,
        }),
        [
            appendSegmentResult,
            continueToNextSegment,
            currentSegment,
            exportSession,
            resetSession,
            restoreSession,
            session,
            startSession,
            updateCurrentSegmentIndex,
            updateSegments,
            updateWordsPerMinute,
        ],
    );

    return (
        <SessionStateContext.Provider value={value}>
            {children}
        </SessionStateContext.Provider>
    );
}

export function useSessionState() {
    const context = useContext(SessionStateContext);

    if (!context) {
        throw new Error(
            "useSessionState must be used within SessionStateProvider.",
        );
    }

    return context;
}
