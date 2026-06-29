import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getStats } from "@/lib/db";
import {
  Lightbulb,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";

export default async function AdminDashboardPage() {
  const stats = await getStats();

  const statCards = [
    {
      label: "Total Ideas",
      value: stats.total,
      icon: Lightbulb,
      color: "text-indigo-500",
    },
    {
      label: "This Week",
      value: stats.thisWeek,
      icon: TrendingUp,
      color: "text-sky-500",
    },
    {
      label: "Pending Review",
      value: stats.pending,
      icon: Clock,
      color: "text-amber-500",
    },
    {
      label: "Accepted",
      value: stats.accepted,
      icon: CheckCircle,
      color: "text-emerald-500",
    },
    {
      label: "Rejected",
      value: stats.rejected,
      icon: XCircle,
      color: "text-red-500",
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4 text-center">
              <stat.icon size={24} className={`mx-auto mb-2 ${stat.color}`} />
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
