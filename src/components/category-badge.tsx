import { Badge } from "@/components/ui/badge";
import {
  Package,
  Code2,
  Palette,
  Settings2,
  Heart,
  Users,
  Lightbulb,
} from "lucide-react";

const iconMap: Record<string, React.ComponentType<{ size?: number }>> = {
  package: Package,
  "code-2": Code2,
  palette: Palette,
  "settings-2": Settings2,
  heart: Heart,
  users: Users,
  lightbulb: Lightbulb,
};

export function CategoryBadge({
  name,
  color,
  icon,
}: {
  name: string;
  color: string;
  icon: string;
}) {
  const IconComp = iconMap[icon] ?? Lightbulb;

  return (
    <Badge
      variant="outline"
      className="gap-1 font-medium"
      style={{
        backgroundColor: `${color}15`,
        color: color,
        borderColor: `${color}40`,
      }}
    >
      <IconComp size={12} />
      {name}
    </Badge>
  );
}
