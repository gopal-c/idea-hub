import { getCategoryStats } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { CategoryBadge } from "@/components/category-badge";

export default async function AdminCategoriesPage() {
  const categories = await getCategoryStats();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Categories</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(
          categories as {
            id: string;
            name: string;
            color: string;
            icon: string;
            idea_count: number;
          }[]
        ).map((cat) => (
          <Card key={cat.id}>
            <CardContent className="p-4 flex items-center justify-between">
              <CategoryBadge
                name={cat.name}
                color={cat.color}
                icon={cat.icon}
              />
              <span className="text-lg font-bold">{cat.idea_count}</span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
