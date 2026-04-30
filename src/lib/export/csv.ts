import type { IQuizQuestion } from "@/types/questions";

/**
 * Escape a CSV field value — wrap in quotes if it contains commas, quotes, or newlines.
 */
function escapeCsvField(value: string): string {
    if (
        value.includes(",") ||
        value.includes('"') ||
        value.includes("\n") ||
        value.includes("\r")
    ) {
        return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
}

/**
 * Convert a list of questions to a CSV string containing the questions,
 * their options, and the correct answer — no user data.
 */
export function questionsToCsv(questions: IQuizQuestion[]): string {
    const header = ["Question #", "Prompt", "Options", "Correct Answer"];

    const rows = questions.map((question, index) => {
        const optionsList = question.options.join("; ");

        return [
            String(index + 1),
            question.prompt,
            optionsList,
            question.options[question.correctOptionIndex],
        ]
            .map(escapeCsvField)
            .join(",");
    });

    return [header.map(escapeCsvField).join(","), ...rows].join("\n");
}

/**
 * Convert questions grouped by segment into a single CSV string.
 * Each row includes the segment number to distinguish them.
 */
export function allQuestionsToCsv(
    segments: Array<{
        segmentIndex: number;
        questions: IQuizQuestion[];
    }>,
): string {
    const header = [
        "Segment",
        "Question #",
        "Prompt",
        "Options",
        "Correct Answer",
    ];

    const rows: string[] = [];

    for (const { segmentIndex, questions } of segments) {
        for (let i = 0; i < questions.length; i++) {
            const question = questions[i];
            rows.push(
                [
                    String(segmentIndex + 1),
                    String(i + 1),
                    question.prompt,
                    question.options.join("; "),
                    question.options[question.correctOptionIndex],
                ]
                    .map(escapeCsvField)
                    .join(","),
            );
        }
    }

    return [header.map(escapeCsvField).join(","), ...rows].join("\n");
}

/**
 * Trigger a browser download of a CSV string.
 */
export function downloadCsv(csvContent: string, filename: string): void {
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}
