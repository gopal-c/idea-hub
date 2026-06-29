"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusBadge } from "@/components/status-badge";
import { Pin, Search } from "lucide-react";
import { cn, formatRelativeTime } from "@/lib/utils";
import type { Idea } from "@/types";

export function AdminIdeaTable({ ideas: initialIdeas }: { ideas: Idea[] }) {
  const [ideas, setIdeas] = useState(initialIdeas);
  const [search, setSearch] = useState("");
  const [isPending, startTransition] = useTransition();

  const filtered = ideas.filter(
    (i) =>
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.description.toLowerCase().includes(search.toLowerCase())
  );

  function updateStatus(ideaId: string, status: string) {
    startTransition(async () => {
      const res = await fetch(`/api/admin/ideas/${ideaId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setIdeas((prev) =>
          prev.map((i) => (i.id === ideaId ? { ...i, status: status as Idea["status"] } : i))
        );
      }
    });
  }

  function togglePin(ideaId: string, currentlyPinned: boolean) {
    startTransition(async () => {
      const idea = ideas.find((i) => i.id === ideaId);
      const res = await fetch(`/api/admin/ideas/${ideaId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: idea?.status ?? "open",
          is_pinned: !currentlyPinned,
        }),
      });
      if (res.ok) {
        setIdeas((prev) =>
          prev.map((i) =>
            i.id === ideaId ? { ...i, is_pinned: !currentlyPinned } : i
          )
        );
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search ideas..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left p-3 font-medium">Title</th>
              <th className="text-left p-3 font-medium">Status</th>
              <th className="text-left p-3 font-medium">Votes</th>
              <th className="text-left p-3 font-medium">Date</th>
              <th className="text-left p-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((idea) => (
              <tr key={idea.id} className="border-t hover:bg-muted/30">
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    {idea.is_pinned && (
                      <Pin size={12} className="text-amber-500 fill-amber-500 shrink-0" />
                    )}
                    <span className="truncate max-w-[300px]">{idea.title}</span>
                  </div>
                </td>
                <td className="p-3">
                  <StatusBadge status={idea.status} />
                </td>
                <td className="p-3">
                  <span className="text-emerald-600">+{idea.upvotes}</span>
                  {" / "}
                  <span className="text-red-500">-{idea.downvotes}</span>
                </td>
                <td className="p-3 text-muted-foreground">
                  {formatRelativeTime(idea.created_at)}
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <Select
                      defaultValue={idea.status}
                      onValueChange={(v) => { if (v) updateStatus(idea.id, v); }}
                      disabled={isPending}
                    >
                      <SelectTrigger className="w-36 h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">Open</SelectItem>
                        <SelectItem value="under_review">Under Review</SelectItem>
                        <SelectItem value="accepted">Accepted</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => togglePin(idea.id, idea.is_pinned)}
                      disabled={isPending}
                    >
                      <Pin
                        size={14}
                        className={cn(
                          idea.is_pinned && "text-amber-500 fill-amber-500"
                        )}
                      />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <p className="text-center py-8 text-muted-foreground">No ideas found</p>
        )}
      </div>
    </div>
  );
}
