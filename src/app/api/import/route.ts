import { NextResponse } from "next/server";
import { parseApkg } from "@/lib/apkg";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Upload an .apkg file." }, { status: 400 });
    }

    if (!file.name.toLowerCase().endsWith(".apkg")) {
      return NextResponse.json({ error: "Only .apkg files are supported." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await parseApkg(buffer);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Import failed." },
      { status: 500 },
    );
  }
}
