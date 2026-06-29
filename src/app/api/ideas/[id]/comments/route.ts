import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { addComment, getComments } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const comments = await getComments(id);
  return NextResponse.json(comments);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { content, is_anonymous } = await req.json();

  if (!content?.trim()) {
    return NextResponse.json({ error: "Content required" }, { status: 400 });
  }

  const comment = await addComment({
    idea_id: id,
    author_id: session.user.id,
    content: content.trim(),
    is_anonymous: is_anonymous ?? false,
  });

  return NextResponse.json(comment, { status: 201 });
}
