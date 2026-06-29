import { Navbar } from "@/components/navbar";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Lightbulb,
  Users,
  FolderOpen,
  Brain,
} from "lucide-react";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/ideas", label: "Manage Ideas", icon: Lightbulb },
  { href: "/admin/users", label: "Manage Users", icon: Users },
  { href: "/admin/categories", label: "Categories", icon: FolderOpen },
  { href: "/admin/insights", label: "AI Insights", icon: Brain },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        <aside className="w-56 border-r p-4 hidden md:block space-y-1">
          <p className="text-xs font-medium text-muted-foreground mb-3 px-2">
            ADMIN
          </p>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "w-full justify-start gap-2"
              )}
            >
              <item.icon size={16} />
              {item.label}
            </Link>
          ))}
        </aside>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
