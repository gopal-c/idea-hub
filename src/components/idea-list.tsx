"use client";

import { useState, useEffect, useCallback } from "react";
import { IdeaCard } from "@/components/idea-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Idea } from "@/types";

export function IdeaList({
  initialIdeas,
  sort,
  categoryId,
  search,
}: {
  initialIdeas: Idea[];
  sort: string;
  categoryId?: string;
  search?: string;
}) {
  const [ideas, setIdeas] = useState<Idea[]>(initialIdeas);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialIdeas.length === 12);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setIdeas(initialIdeas);
    setPage(1);
    setHasMore(initialIdeas.length === 12);
  }, [initialIdeas]);

  const loadMore = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ sort, page: String(page + 1) });
    if (categoryId) params.set("category", categoryId);
    if (search) params.set("search", search);

    const res = await fetch(`/api/ideas?${params}`);
    const data = await res.json();
    setIdeas((prev) => [...prev, ...data]);
    setPage((p) => p + 1);
    setHasMore(data.length === 12);
    setLoading(false);
  }, [sort, page, categoryId, search]);

  if (ideas.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg">No ideas found</p>
        <p className="text-sm mt-1">Be the first to submit one!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {ideas.map((idea) => (
        <IdeaCard key={idea.id} idea={idea} />
      ))}
      {hasMore && (
        <div className="text-center py-4">
          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-40 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          ) : (
            <Button variant="outline" onClick={loadMore}>
              Load More
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
