import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { getIdeaById, getComments, incrementViewCount } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CategoryBadge } from "@/components/category-badge";
import { StatusBadge } from "@/components/status-badge";
import { AISummaryBadge, AITags } from "@/components/ai-summary-badge";
import { VoteButtons } from "@/components/vote-buttons";
import { BookmarkButton } from "@/components/bookmark-button";
import { UserAvatar } from "@/components/user-avatar";
import { CommentSection } from "@/components/comment-section";
import { AIAnalysisPanel } from "@/components/ai-analysis-panel";
import { formatRelativeTime } from "@/lib/utils";
import { Eye, Share2, MessageSquare, Pin } from "lucide-react";
import type { Idea, Comment } from "@/types";

export default async function IdeaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const idea = (await getIdeaById(id, session?.user?.id)) as Idea | null;

  if (!idea) notFound();

  await incrementViewCount(id);

  const comments = (await getComments(id)) as Comment[];

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Card>
        <CardContent className="p-6 md:p-8 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              {idea.is_pinned && (
                <Pin size={14} className="text-amber-500 fill-amber-500" />
              )}
              {idea.category_name && (
                <CategoryBadge
                  name={idea.category_name}
                  color={idea.category_color ?? "#6366f1"}
                  icon={idea.category_icon ?? "lightbulb"}
                />
              )}
              <StatusBadge status={idea.status} />
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Eye size={14} />
              {idea.view_count} views
            </div>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            {idea.title}
          </h1>

          {idea.ai_summary && <AISummaryBadge summary={idea.ai_summary} />}

          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <UserAvatar
              name={idea.author_name}
              avatarUrl={idea.author_avatar}
              isAnonymous={idea.is_anonymous}
            />
            <span className="font-medium">
              {idea.is_anonymous ? "Anonymous" : idea.author_name ?? "Unknown"}
            </span>
            <span>·</span>
            <span>{formatRelativeTime(idea.created_at)}</span>
          </div>

          <Separator />

          <div className="prose dark:prose-invert max-w-none">
            <p className="whitespace-pre-wrap">{idea.description}</p>
          </div>

          <AITags tags={idea.ai_tags} />

          <Separator />

          <div className="flex items-center justify-between flex-wrap gap-4">
            <VoteButtons
              ideaId={idea.id}
              upvotes={idea.upvotes}
              downvotes={idea.downvotes}
              userVote={idea.user_vote ?? null}
            />

            <div className="flex items-center gap-2">
              <BookmarkButton
                ideaId={idea.id}
                isBookmarked={idea.is_bookmarked ?? false}
              />
              <CopyLinkButton />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8">
        <AIAnalysisPanel ideaId={idea.id} />
      </div>

      <div className="mt-8">
        <CommentSection ideaId={idea.id} initialComments={comments} />
      </div>
    </div>
  );
}

function CopyLinkButton() {
  return (
    <form>
      <Button
        variant="ghost"
        size="sm"
        className="gap-1"
        formAction={async () => {
          "use server";
        }}
        onClick={() => {
          if (typeof window !== "undefined") {
            navigator.clipboard.writeText(window.location.href);
          }
        }}
        type="button"
      >
        <Share2 size={14} />
        Share
      </Button>
    </form>
  );
}
