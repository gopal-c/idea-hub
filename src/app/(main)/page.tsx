import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { getIdeas, getCategories } from "@/lib/db";
import { IdeaList } from "@/components/idea-list";
import { TrendingSidebar } from "@/components/trending-sidebar";
import { CategoryBadge } from "@/components/category-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import type { Idea, Category } from "@/types";

export default async function FeedPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string; category?: string; search?: string }>;
}) {
  const params = await searchParams;
  const sort = (params.sort as "trending" | "newest" | "top" | "controversial") ?? "trending";
  const categoryId = params.category;
  const search = params.search;

  const session = await auth();
  const [ideas, categories] = await Promise.all([
    getIdeas({ userId: session?.user?.id, sort, categoryId, search }),
    getCategories(),
  ]);

  const sortOptions = [
    { value: "trending", label: "Trending" },
    { value: "newest", label: "Newest" },
    { value: "top", label: "Top Voted" },
    { value: "controversial", label: "Most Discussed" },
  ];

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex gap-8">
        <div className="flex-1 min-w-0 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1 flex-wrap">
              <Link href="/">
                <Button
                  variant={!categoryId ? "default" : "outline"}
                  size="sm"
                >
                  All
                </Button>
              </Link>
              {(categories as Category[]).map((cat) => (
                <Link key={cat.id} href={`/?category=${cat.id}&sort=${sort}`}>
                  <div className={!categoryId || categoryId === cat.id ? "" : "opacity-50"}>
                    <CategoryBadge
                      name={cat.name}
                      color={cat.color}
                      icon={cat.icon}
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1 border-b pb-2">
            {sortOptions.map((opt) => (
              <Link
                key={opt.value}
                href={`/?sort=${opt.value}${categoryId ? `&category=${categoryId}` : ""}${search ? `&search=${search}` : ""}`}
              >
                <Button
                  variant={sort === opt.value ? "default" : "ghost"}
                  size="sm"
                >
                  {opt.label}
                </Button>
              </Link>
            ))}
          </div>

          <IdeaList
            initialIdeas={ideas as Idea[]}
            sort={sort}
            categoryId={categoryId}
            search={search}
          />
        </div>

        <aside className="hidden lg:block w-80 shrink-0">
          <Suspense
            fallback={
              <div className="space-y-4">
                <Skeleton className="h-64" />
                <Skeleton className="h-48" />
              </div>
            }
          >
            <TrendingSidebar />
          </Suspense>
        </aside>
      </div>
    </div>
  );
}
