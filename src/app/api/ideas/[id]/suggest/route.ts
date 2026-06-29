import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getIdeaById } from "@/lib/db";
import { suggestImprovements } from "@/lib/groq";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const idea = await getIdeaById(id);
  if (!idea) {
    return NextResponse.json({ error: "Idea not found" }, { status: 404 });
  }

  const suggestions = await suggestImprovements(idea.title, idea.description);
  return NextResponse.json(suggestions);
}
