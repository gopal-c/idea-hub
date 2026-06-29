"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";

export function BookmarkButton({
  ideaId,
  isBookmarked: initialBookmarked,
}: {
  ideaId: string;
  isBookmarked: boolean;
}) {
  const [isBookmarked, setIsBookmarked] = useState(initialBookmarked);
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    const prev = isBookmarked;
    setIsBookmarked(!isBookmarked);

    startTransition(async () => {
      try {
        const res = await fetch(`/api/ideas/${ideaId}/bookmark`, {
          method: "POST",
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        setIsBookmarked(data.bookmarked);
      } catch {
        setIsBookmarked(prev);
      }
    });
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      disabled={isPending}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        handleToggle();
      }}
      className={cn("gap-1 h-8", isBookmarked && "text-amber-500")}
    >
      <Bookmark size={16} className={cn(isBookmarked && "fill-current")} />
    </Button>
  );
}
