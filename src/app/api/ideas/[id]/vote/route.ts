import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { castVote } from "@/lib/db";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { voteType } = await req.json();

  if (!["up", "down"].includes(voteType)) {
    return NextResponse.json({ error: "Invalid vote type" }, { status: 400 });
  }

  const result = await castVote(id, session.user.id, voteType);
  return NextResponse.json(result);
}
