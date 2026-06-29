import Link from "next/link";
import { auth, signOut } from "@/lib/auth";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/user-avatar";
import { ThemeToggle } from "@/components/theme-toggle";
import { NotificationBell } from "@/components/notification-bell";
import { cn } from "@/lib/utils";
import {
  Lightbulb,
  PlusCircle,
  Bookmark,
  Trophy,
  Shield,
  LogOut,
} from "lucide-react";

export async function Navbar() {
  const session = await auth();
  const isAdmin =
    session?.user?.role === "admin" || session?.user?.role === "co_admin";

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <div className="h-8 w-8 rounded-lg bg-indigo-500 flex items-center justify-center">
              <Lightbulb size={18} className="text-white" />
            </div>
            <span className="hidden sm:inline tracking-tight">IdeaForge</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link
              href="/"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
            >
              Feed
            </Link>
            <Link
              href="/leaderboard"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "gap-1"
              )}
            >
              <Trophy size={14} />
              Leaderboard
            </Link>
            <Link
              href="/bookmarks"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "gap-1"
              )}
            >
              <Bookmark size={14} />
              Saved
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "gap-1"
                )}
              >
                <Shield size={14} />
                Admin
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/submit"
            className={cn(buttonVariants({ size: "sm" }), "gap-1")}
          >
            <PlusCircle size={14} />
            <span className="hidden sm:inline">Submit Idea</span>
          </Link>

          <NotificationBell />
          <ThemeToggle />

          <DropdownMenu>
            <DropdownMenuTrigger className="rounded-full outline-none">
              <UserAvatar
                name={session?.user?.name}
                avatarUrl={session?.user?.image}
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <div className="px-2 py-1.5">
                <p className="text-sm font-medium">{session?.user?.name}</p>
                <p className="text-xs text-muted-foreground">
                  {session?.user?.email}
                </p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Link href="/bookmarks" className="flex items-center w-full">
                  <Bookmark size={14} className="mr-2" />
                  Saved Ideas
                </Link>
              </DropdownMenuItem>
              {isAdmin && (
                <DropdownMenuItem>
                  <Link href="/admin" className="flex items-center w-full">
                    <Shield size={14} className="mr-2" />
                    Admin
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/login" });
                }}
              >
                <DropdownMenuItem>
                  <button type="submit" className="flex items-center w-full">
                    <LogOut size={14} className="mr-2" />
                    Sign out
                  </button>
                </DropdownMenuItem>
              </form>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
