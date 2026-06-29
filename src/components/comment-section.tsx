"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { UserAvatar } from "@/components/user-avatar";
import { formatRelativeTime } from "@/lib/utils";
import { Send, Ghost } from "lucide-react";
import type { Comment } from "@/types";

export function CommentSection({
  ideaId,
  initialComments,
}: {
  ideaId: string;
  initialComments: Comment[];
}) {
  const [comments, setComments] = useState(initialComments);
  const [content, setContent] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit() {
    if (!content.trim()) return;

    startTransition(async () => {
      const res = await fetch(`/api/ideas/${ideaId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, is_anonymous: isAnonymous }),
      });
      if (res.ok) {
        setContent("");
        const refreshed = await fetch(`/api/ideas/${ideaId}/comments`);
        const data = await refreshed.json();
        setComments(data);
      }
    });
  }

  return (
    <div className="space-y-6">
      <h3 className="font-semibold text-lg">
        Comments ({comments.length})
      </h3>

      <div className="space-y-4">
        <Textarea
          placeholder="Share your thoughts..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
        />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Switch
              id="anonymous-comment"
              checked={isAnonymous}
              onCheckedChange={setIsAnonymous}
            />
            <Label
              htmlFor="anonymous-comment"
              className="flex items-center gap-1 text-sm text-muted-foreground"
            >
              <Ghost size={14} />
              Post anonymously
            </Label>
          </div>
          <Button
            onClick={handleSubmit}
            disabled={isPending || !content.trim()}
            size="sm"
            className="gap-1"
          >
            <Send size={14} />
            Comment
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment.id} className="flex gap-3 p-3 rounded-lg bg-muted/50">
            <UserAvatar
              name={comment.author_name}
              avatarUrl={comment.author_avatar}
              isAnonymous={comment.is_anonymous}
            />
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">
                  {comment.is_anonymous
                    ? "Anonymous"
                    : comment.author_name ?? "Unknown"}
                </span>
                <span className="text-muted-foreground">
                  {formatRelativeTime(comment.created_at)}
                </span>
              </div>
              <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
            </div>
          </div>
        ))}

        {comments.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-4">
            No comments yet. Be the first to share your thoughts!
          </p>
        )}
      </div>
    </div>
  );
}
