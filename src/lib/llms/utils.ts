import type { IQuizQuestion } from "@/types/questions";
import { ILlmResponseShape } from "./types";

type Question = ILlmResponseShape["questions"][number];

export const validateQuestion = (question: Question): boolean => {
  return typeof question.prompt === "string" &&
    Array.isArray(question.options) &&
    question.options.length === 4 &&
    Number.isInteger(question.correctOptionIndex);
};

export const formatQuestion = (question: Question, id: string): IQuizQuestion => {
  return {
    id: id,
    prompt: question.prompt.trim(),
    options: question.options.map((option) => option.trim()),
    correctOptionIndex: Math.max(0, Math.min(3, question.correctOptionIndex)),
    explanation: question.explanation?.trim(),
  };
};

