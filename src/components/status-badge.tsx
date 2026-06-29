import { Badge } from "@/components/ui/badge";

const statusConfig: Record<string, { label: string; className: string }> = {
  open: {
    label: "Open",
    className: "bg-indigo-500/10 text-indigo-600 border-indigo-500/30",
  },
  under_review: {
    label: "Under Review",
    className: "bg-amber-500/10 text-amber-600 border-amber-500/30",
  },
  accepted: {
    label: "Accepted",
    className: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-500/10 text-red-600 border-red-500/30",
  },
};

export function StatusBadge({ status }: { status: string }) {
  const config = statusConfig[status] ?? statusConfig.open;
  return (
    <Badge variant="outline" className={config.className}>
      {config.label}
    </Badge>
  );
}
