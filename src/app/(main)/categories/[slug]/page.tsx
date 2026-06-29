import { auth } from "@/lib/auth";
import { getIdeas, getCategories } from "@/lib/db";
import { IdeaList } from "@/components/idea-list";
import { CategoryBadge } from "@/components/category-badge";
import type { Idea, Category } from "@/types";

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const sort = (sp.sort as "trending" | "newest" | "top" | "controversial") ?? "trending";

  const session = await auth();
  const [ideas, categories] = await Promise.all([
    getIdeas({ userId: session?.user?.id, categoryId: slug, sort }),
    getCategories(),
  ]);

  const category = (categories as Category[]).find((c) => c.id === slug);

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        {category && (
          <CategoryBadge
            name={category.name}
            color={category.color}
            icon={category.icon}
          />
        )}
        <h1 className="text-2xl font-bold tracking-tight">
          {category?.name ?? "Category"} Ideas
        </h1>
      </div>
      <IdeaList initialIdeas={ideas as Idea[]} sort={sort} categoryId={slug} />
    </div>
  );
}
