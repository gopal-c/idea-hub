import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createIdea, getIdeas, updateIdeaAI } from "@/lib/db";
import { enrichIdea } from "@/lib/groq";

export async function GET(req: NextRequest) {
  const session = await auth();
  const { searchParams } = new URL(req.url);
  const sort = (searchParams.get("sort") as "trending" | "newest" | "top" | "controversial") ?? "trending";
  const categoryId = searchParams.get("category") ?? undefined;
  const page = Number(searchParams.get("page") ?? "1");
  const search = searchParams.get("search") ?? undefined;

  const ideas = await getIdeas({
    userId: session?.user?.id,
    categoryId,
    sort,
    page,
    search,
  });

  return NextResponse.json(ideas);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { title, description, category_id, is_anonymous } = body;

  if (!title || !description || !category_id) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const idea = await createIdea({
    title,
    description,
    category_id,
    author_id: session.user.id,
    is_anonymous: is_anonymous ?? false,
  });

  enrichIdea(title, description).then(async (result) => {
    if (result.summary || result.tags.length > 0) {
      await updateIdeaAI(idea.id, result.summary, result.tags);
    }
  });

  return NextResponse.json(idea, { status: 201 });
}
