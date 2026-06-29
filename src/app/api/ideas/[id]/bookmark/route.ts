import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { toggleBookmark } from "@/lib/db";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const result = await toggleBookmark(id, session.user.id);
  return NextResponse.json(result);
}
