import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getTrendingIdeas } from "@/lib/db";
import { generateWeeklyDigest } from "@/lib/groq";

export async function GET() {
  const session = await auth();
  if (!session?.user?.role || !["admin", "co_admin"].includes(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const trending = await getTrendingIdeas(10);
  const digest = await generateWeeklyDigest(
    trending.map((i) => ({
      title: i.title as string,
      votes: Number(i.upvotes) - Number(i.downvotes),
    }))
  );

  return NextResponse.json({ digest });
}
