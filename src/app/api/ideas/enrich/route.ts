import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { enrichIdea, suggestImprovements } from "@/lib/groq";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { title, description } = await req.json();
  if (!title || !description) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const [enrichment, suggestions] = await Promise.all([
    enrichIdea(title, description),
    suggestImprovements(title, description),
  ]);

  return NextResponse.json({ ...enrichment, ...suggestions });
}
