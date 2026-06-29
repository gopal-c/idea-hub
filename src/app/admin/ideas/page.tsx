import { getIdeas } from "@/lib/db";
import { AdminIdeaTable } from "@/components/admin-idea-table";
import type { Idea } from "@/types";

export default async function AdminIdeasPage() {
  const ideas = await getIdeas({ sort: "newest", limit: 100 });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Manage Ideas</h1>
      <AdminIdeaTable ideas={ideas as Idea[]} />
    </div>
  );
}
