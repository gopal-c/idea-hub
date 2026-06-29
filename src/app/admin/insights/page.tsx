"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Loader2 } from "lucide-react";

export default function AdminInsightsPage() {
  const [digest, setDigest] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function generateDigest() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/insights");
      if (res.ok) {
        const data = await res.json();
        setDigest(data.digest);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">AI Insights</h1>
        <Button onClick={generateDigest} disabled={loading} className="gap-2">
          {loading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Brain size={16} />
          )}
          Generate Weekly Digest
        </Button>
      </div>

      {digest && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Brain size={18} className="text-indigo-500" />
              Weekly Digest
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose dark:prose-invert max-w-none">
              <p className="whitespace-pre-wrap text-sm">{digest}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
