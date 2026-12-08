import { NextResponse } from "next/server";
import { getExerciseDetail } from "@/lib/catalog";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const detail = getExerciseDetail((await params).id);
  return detail
    ? NextResponse.json(detail, { headers: { "Cache-Control": "public, max-age=3600" } })
    : NextResponse.json({ error: "Unknown exercise" }, { status: 404 });
}
