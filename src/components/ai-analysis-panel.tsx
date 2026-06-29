"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Loader2, ChevronDown, ChevronUp } from "lucide-react";

interface Analysis {
  strengths: string[];
  improvements: string[];
  similar_concepts: string[];
  impact_score: number;
  feasibility_score: number;
}

export function AIAnalysisPanel({ ideaId }: { ideaId: string }) {
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  async function loadAnalysis() {
    if (analysis) {
      setExpanded(!expanded);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/ideas/${ideaId}/suggest`);
      if (res.ok) {
        const data = await res.json();
        setAnalysis(data);
        setExpanded(true);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <Button
        variant="outline"
        onClick={loadAnalysis}
        disabled={loading}
        className="w-full gap-2"
      >
        {loading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <Sparkles size={16} className="text-indigo-500" />
        )}
        {loading
          ? "Analyzing..."
          : analysis
            ? expanded
              ? "Hide AI Analysis"
              : "Show AI Analysis"
            : "Get AI Analysis"}
        {analysis &&
          (expanded ? (
            <ChevronUp size={16} />
          ) : (
            <ChevronDown size={16} />
          ))}
      </Button>

      {analysis && expanded && (
        <Card>
          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">
                  Impact Score
                </p>
                <Progress value={analysis.impact_score * 10} />
                <p className="text-sm font-bold">{analysis.impact_score}/10</p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">
                  Feasibility Score
                </p>
                <Progress value={analysis.feasibility_score * 10} />
                <p className="text-sm font-bold">
                  {analysis.feasibility_score}/10
                </p>
              </div>
            </div>

            {analysis.strengths?.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-emerald-600 mb-2">
                  Strengths
                </h4>
                <ul className="space-y-1">
                  {analysis.strengths.map((s, i) => (
                    <li
                      key={i}
                      className="text-sm text-muted-foreground flex gap-2"
                    >
                      <span className="text-emerald-500">+</span> {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.improvements?.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-amber-600 mb-2">
                  Improvement Suggestions
                </h4>
                <ul className="space-y-1">
                  {analysis.improvements.map((s, i) => (
                    <li
                      key={i}
                      className="text-sm text-muted-foreground flex gap-2"
                    >
                      <span className="text-amber-500">→</span> {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {analysis.similar_concepts?.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-indigo-600 mb-2">
                  Similar Concepts
                </h4>
                <ul className="space-y-1">
                  {analysis.similar_concepts.map((s, i) => (
                    <li
                      key={i}
                      className="text-sm text-muted-foreground flex gap-2"
                    >
                      <span className="text-indigo-500">•</span> {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
