import { NextResponse } from "next/server";
import { extractTextFromPdf } from "@/lib/pdf/extract-text";

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const file = formData.get("file");

        if (!file || !(file instanceof File)) {
            return NextResponse.json(
                { error: "A PDF file is required." },
                { status: 400 },
            );
        }

        if (file.type !== "application/pdf") {
            return NextResponse.json(
                { error: "File must be a PDF." },
                { status: 400 },
            );
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const text = await extractTextFromPdf(buffer);

        return NextResponse.json({ text });
    } catch (error) {
        const message =
            error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
