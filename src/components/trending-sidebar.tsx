import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getTrendingIdeas, getStats, getCategoryStats } from "@/lib/db";
import { Flame, BarChart3, TrendingUp, Users, Lightbulb } from "lucide-react";

export async function TrendingSidebar() {
  const [trending, stats, categories] = await Promise.all([
    getTrendingIdeas(5),
    getStats(),
    getCategoryStats(),
  ]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Flame size={16} className="text-orange-500" />
            Trending This Week
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {trending.length > 0 ? (
            trending.map(
              (idea, i) => (
                <Link
                  key={idea.id}
                  href={`/ideas/${idea.id}`}
                  className="block group"
                >
                  <div className="flex items-start gap-2">
                    <span className="text-sm font-bold text-muted-foreground w-5">
                      {i + 1}.
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate group-hover:text-indigo-600 transition-colors">
                        {idea.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        <span style={{ color: idea.category_color }}>
                          {idea.category_name}
                        </span>
                        {" · "}
                        {idea.upvotes - idea.downvotes} votes
                      </p>
                    </div>
                  </div>
                </Link>
              )
            )
          ) : (
            <p className="text-sm text-muted-foreground">
              No trending ideas this week
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <BarChart3 size={16} className="text-indigo-500" />
            Quick Stats
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            <div className="text-center p-2 rounded-lg bg-muted/50">
              <Lightbulb size={16} className="mx-auto mb-1 text-amber-500" />
              <p className="text-lg font-bold">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Total Ideas</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-muted/50">
              <TrendingUp size={16} className="mx-auto mb-1 text-emerald-500" />
              <p className="text-lg font-bold">{stats.thisWeek}</p>
              <p className="text-xs text-muted-foreground">This Week</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-muted/50">
              <Users size={16} className="mx-auto mb-1 text-indigo-500" />
              <p className="text-lg font-bold">{stats.activeVoters}</p>
              <p className="text-xs text-muted-foreground">Active Voters</p>
            </div>
            <div className="text-center p-2 rounded-lg bg-muted/50">
              <BarChart3 size={16} className="mx-auto mb-1 text-rose-500" />
              <p className="text-lg font-bold">{stats.accepted}</p>
              <p className="text-xs text-muted-foreground">Accepted</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Categories</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {categories.map(
            (cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.id}`}
                className="flex items-center justify-between text-sm hover:bg-muted/50 rounded px-2 py-1 transition-colors"
              >
                <span style={{ color: cat.color }}>{cat.name}</span>
                <span className="text-muted-foreground text-xs">
                  {cat.idea_count}
                </span>
              </Link>
            )
          )}
        </CardContent>
      </Card>
    </div>
  );
}
