import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CategoryBadge } from "@/components/category-badge";
import { StatusBadge } from "@/components/status-badge";
import { AISummaryBadge, AITags } from "@/components/ai-summary-badge";
import { VoteButtons } from "@/components/vote-buttons";
import { BookmarkButton } from "@/components/bookmark-button";
import { UserAvatar } from "@/components/user-avatar";
import { formatRelativeTime } from "@/lib/utils";
import { MessageSquare, Pin } from "lucide-react";
import type { Idea } from "@/types";

export function IdeaCard({ idea }: { idea: Idea }) {
  return (
    <Link href={`/ideas/${idea.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer group">
        <CardContent className="p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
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
            </div>
            <StatusBadge status={idea.status} />
          </div>

          <h3 className="font-semibold text-lg tracking-tight group-hover:text-indigo-600 transition-colors">
            {idea.title}
          </h3>

          {idea.ai_summary && <AISummaryBadge summary={idea.ai_summary} />}

          <p className="text-muted-foreground text-sm line-clamp-3">
            {idea.description}
          </p>

          <AITags tags={idea.ai_tags} />

          <Separator />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <UserAvatar
                name={idea.author_name}
                avatarUrl={idea.author_avatar}
                isAnonymous={idea.is_anonymous}
                size="sm"
              />
              <span>
                {idea.is_anonymous ? "Anonymous" : idea.author_name ?? "Unknown"}
              </span>
              <span>·</span>
              <span>{formatRelativeTime(idea.created_at)}</span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <MessageSquare size={14} />
                {idea.comment_count}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <VoteButtons
                ideaId={idea.id}
                upvotes={idea.upvotes}
                downvotes={idea.downvotes}
                userVote={idea.user_vote ?? null}
              />
              <BookmarkButton
                ideaId={idea.id}
                isBookmarked={idea.is_bookmarked ?? false}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
