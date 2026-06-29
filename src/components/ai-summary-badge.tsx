import { Sparkles } from "lucide-react";

export function AISummaryBadge({ summary }: { summary: string }) {
  if (!summary) return null;

  return (
    <div className="flex items-start gap-1.5 text-muted-foreground italic text-sm">
      <Sparkles size={14} className="mt-0.5 text-indigo-400 shrink-0" />
      <span>{summary}</span>
    </div>
  );
}

export function AITags({ tags }: { tags: string[] | null }) {
  if (!tags || tags.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center rounded-full bg-indigo-500/10 px-2 py-0.5 text-xs font-medium text-indigo-600 dark:text-indigo-400"
        >
          {tag}
        </span>
      ))}
    </div>
  );
}
