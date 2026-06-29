import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { updateIdeaStatus, createNotification, getIdeaById } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.role || !["admin", "co_admin"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const { status, is_pinned } = await req.json();

  if (status && !["open", "under_review", "accepted", "rejected"].includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  await updateIdeaStatus(id, status, is_pinned);

  if (status) {
    const idea = await getIdeaById(id);
    if (idea && idea.author_id && !idea.is_anonymous) {
      await createNotification(
        idea.author_id,
        `Your idea "${idea.title}" has been ${status === "under_review" ? "marked for review" : status}.`,
        id
      );
    }
  }

  return NextResponse.json({ success: true });
}
