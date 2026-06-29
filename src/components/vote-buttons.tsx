"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { ChevronUp, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function VoteButtons({
  ideaId,
  upvotes: initialUpvotes,
  downvotes: initialDownvotes,
  userVote: initialUserVote,
}: {
  ideaId: string;
  upvotes: number;
  downvotes: number;
  userVote: "up" | "down" | null;
}) {
  const [upvotes, setUpvotes] = useState(initialUpvotes);
  const [downvotes, setDownvotes] = useState(initialDownvotes);
  const [userVote, setUserVote] = useState(initialUserVote);
  const [isPending, startTransition] = useTransition();

  function handleVote(voteType: "up" | "down") {
    const prevUp = upvotes;
    const prevDown = downvotes;
    const prevVote = userVote;

    if (userVote === voteType) {
      setUserVote(null);
      if (voteType === "up") setUpvotes((v) => v - 1);
      else setDownvotes((v) => v - 1);
    } else if (userVote) {
      setUserVote(voteType);
      if (voteType === "up") {
        setUpvotes((v) => v + 1);
        setDownvotes((v) => v - 1);
      } else {
        setDownvotes((v) => v + 1);
        setUpvotes((v) => v - 1);
      }
    } else {
      setUserVote(voteType);
      if (voteType === "up") setUpvotes((v) => v + 1);
      else setDownvotes((v) => v + 1);
    }

    startTransition(async () => {
      try {
        const res = await fetch(`/api/ideas/${ideaId}/vote`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ voteType }),
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        setUpvotes(data.upvotes);
        setDownvotes(data.downvotes);
        setUserVote(data.userVote);
      } catch {
        setUpvotes(prevUp);
        setDownvotes(prevDown);
        setUserVote(prevVote);
      }
    });
  }

  return (
    <div className="flex items-center gap-1">
      <Button
        variant={userVote === "up" ? "default" : "ghost"}
        size="sm"
        disabled={isPending}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          handleVote("up");
        }}
        className={cn(
          "gap-1 h-8",
          userVote === "up" && "bg-emerald-500 hover:bg-emerald-600 text-white"
        )}
      >
        <ChevronUp size={16} />
        {upvotes}
      </Button>
      <Button
        variant={userVote === "down" ? "default" : "ghost"}
        size="sm"
        disabled={isPending}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          handleVote("down");
        }}
        className={cn(
          "gap-1 h-8",
          userVote === "down" && "bg-red-500 hover:bg-red-600 text-white"
        )}
      >
        <ChevronDown size={16} />
        {downvotes}
      </Button>
    </div>
  );
}
