import { NextResponse } from "next/server";

import { generateQuestionsForSegment } from "@/lib/llms/llm";

type QuestionsRequest = {
    segmentText?: string;
    customPrompt?: string;
};

export async function POST(request: Request) {
    try {
        const body = (await request.json()) as QuestionsRequest;
        const segmentText = body.segmentText?.trim();

        if (!segmentText) {
            return NextResponse.json(
                { error: "segmentText is required." },
                { status: 400 },
            );
        }

        const questions = await generateQuestionsForSegment({
            segmentText,
            customPrompt: body.customPrompt,
        });

        return NextResponse.json({ questions });
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
