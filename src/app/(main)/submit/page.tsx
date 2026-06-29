import { getCategories } from "@/lib/db";
import { SubmitForm } from "@/components/submit-form";
import type { Category } from "@/types";

export default async function SubmitPage() {
  const categories = await getCategories();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Submit an Idea</h1>
        <p className="text-muted-foreground mt-2">
          Share your innovation with the team
        </p>
      </div>
      <SubmitForm categories={categories as Category[]} />
    </div>
  );
}
