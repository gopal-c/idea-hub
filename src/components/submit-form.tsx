"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { AISummaryBadge, AITags } from "@/components/ai-summary-badge";
import {
  Package,
  Code2,
  Palette,
  Settings2,
  Heart,
  Users,
  Lightbulb,
  Ghost,
  Sparkles,
  Send,
  ChevronRight,
  ChevronLeft,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

const iconMap: Record<string, React.ComponentType<{ size?: number; className?: string; style?: React.CSSProperties }>> = {
  package: Package,
  "code-2": Code2,
  palette: Palette,
  "settings-2": Settings2,
  heart: Heart,
  users: Users,
  lightbulb: Lightbulb,
};

interface AIAnalysis {
  summary: string;
  tags: string[];
  strengths: string[];
  improvements: string[];
  impact_score: number;
  feasibility_score: number;
}

export function SubmitForm({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [isPending, startTransition] = useTransition();

  async function getAIAnalysis() {
    setAiLoading(true);
    try {
      const res = await fetch("/api/ideas/enrich", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      });
      if (res.ok) {
        const data = await res.json();
        setAiAnalysis(data);
      }
    } finally {
      setAiLoading(false);
    }
  }

  function handleSubmit() {
    startTransition(async () => {
      const res = await fetch("/api/ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          category_id: categoryId,
          is_anonymous: isAnonymous,
        }),
      });
      if (res.ok) {
        const idea = await res.json();
        router.push(`/ideas/${idea.id}`);
      }
    });
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div
              className={cn(
                "h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors",
                step >= s
                  ? "bg-indigo-500 text-white"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {s}
            </div>
            <span className="text-sm font-medium hidden sm:inline">
              {s === 1 ? "Details" : s === 2 ? "Category" : "Preview"}
            </span>
            {s < 3 && <div className="flex-1 h-px bg-border" />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="A clear, concise title for your idea"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe your idea in detail. What problem does it solve? How would it work?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={8}
            />
          </div>
          <div className="flex justify-end">
            <Button
              onClick={() => setStep(2)}
              disabled={!title.trim() || !description.trim()}
              className="gap-1"
            >
              Next <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <Label>Select a Category</Label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {categories.map((cat) => {
              const IconComp = iconMap[cat.icon] ?? Lightbulb;
              return (
                <Card
                  key={cat.id}
                  className={cn(
                    "cursor-pointer transition-all hover:shadow-md",
                    categoryId === cat.id && "ring-2 ring-indigo-500"
                  )}
                  onClick={() => setCategoryId(cat.id)}
                >
                  <CardContent className="p-4 text-center space-y-2">
                    <IconComp
                      size={24}
                      className="mx-auto"
                      style={{ color: cat.color } as React.CSSProperties}
                    />
                    <p className="text-sm font-medium">{cat.name}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(1)} className="gap-1">
              <ChevronLeft size={16} /> Back
            </Button>
            <Button
              onClick={() => setStep(3)}
              disabled={!categoryId}
              className="gap-1"
            >
              Next <ChevronRight size={16} />
            </Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6 space-y-4">
              <h3 className="font-semibold text-lg">{title}</h3>
              <p className="text-muted-foreground text-sm whitespace-pre-wrap">
                {description}
              </p>

              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Switch
                  id="anonymous"
                  checked={isAnonymous}
                  onCheckedChange={setIsAnonymous}
                />
                <Label htmlFor="anonymous" className="flex items-center gap-2 cursor-pointer">
                  <Ghost size={16} className={cn(isAnonymous && "text-indigo-500")} />
                  <span>
                    {isAnonymous
                      ? "Posting as Anonymous"
                      : "Posting as yourself"}
                  </span>
                </Label>
              </div>

              {isAnonymous && (
                <p className="text-xs text-muted-foreground italic">
                  Your identity is hidden from everyone, including admins.
                </p>
              )}
            </CardContent>
          </Card>

          {!aiAnalysis && (
            <Button
              variant="outline"
              onClick={getAIAnalysis}
              disabled={aiLoading}
              className="w-full gap-2"
            >
              {aiLoading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Sparkles size={16} className="text-indigo-500" />
              )}
              {aiLoading ? "Analyzing..." : "Get AI Analysis"}
            </Button>
          )}

          {aiAnalysis && (
            <Card>
              <CardContent className="p-6 space-y-4">
                <h4 className="font-medium flex items-center gap-2">
                  <Sparkles size={16} className="text-indigo-500" />
                  AI Analysis
                </h4>
                {aiAnalysis.summary && (
                  <AISummaryBadge summary={aiAnalysis.summary} />
                )}
                <AITags tags={aiAnalysis.tags} />

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Impact</p>
                    <Progress value={aiAnalysis.impact_score * 10} />
                    <p className="text-xs font-medium">
                      {aiAnalysis.impact_score}/10
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Feasibility</p>
                    <Progress value={aiAnalysis.feasibility_score * 10} />
                    <p className="text-xs font-medium">
                      {aiAnalysis.feasibility_score}/10
                    </p>
                  </div>
                </div>

                {aiAnalysis.strengths?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-emerald-600 mb-1">
                      Strengths
                    </p>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {aiAnalysis.strengths.map((s, i) => (
                        <li key={i}>• {s}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {aiAnalysis.improvements?.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-amber-600 mb-1">
                      Suggestions
                    </p>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {aiAnalysis.improvements.map((s, i) => (
                        <li key={i}>• {s}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <div className="flex justify-between">
            <Button variant="outline" onClick={() => setStep(2)} className="gap-1">
              <ChevronLeft size={16} /> Back
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isPending}
              className="gap-2"
            >
              {isPending ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Send size={16} />
              )}
              Submit Idea
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
