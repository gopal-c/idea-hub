import { auth } from "@/lib/auth";
import { getBookmarkedIdeas } from "@/lib/db";
import { IdeaCard } from "@/components/idea-card";
import { Bookmark } from "lucide-react";
import type { Idea } from "@/types";

export default async function BookmarksPage() {
  const session = await auth();
  const ideas = (await getBookmarkedIdeas(session?.user?.id ?? "")) as Idea[];

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="flex items-center gap-2 mb-6">
        <Bookmark size={24} className="text-amber-500" />
        <h1 className="text-2xl font-bold tracking-tight">Saved Ideas</h1>
      </div>

      {ideas.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Bookmark size={48} className="mx-auto mb-4 opacity-50" />
          <p className="text-lg">No saved ideas yet</p>
          <p className="text-sm mt-1">
            Bookmark ideas from the feed to find them here
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {ideas.map((idea) => (
            <IdeaCard key={idea.id} idea={idea} />
          ))}
        </div>
      )}
    </div>
  );
}
