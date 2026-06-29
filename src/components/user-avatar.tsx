"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";
import { Ghost } from "lucide-react";

export function UserAvatar({
  name,
  avatarUrl,
  isAnonymous,
  size = "default",
}: {
  name?: string | null;
  avatarUrl?: string | null;
  isAnonymous?: boolean;
  size?: "sm" | "default" | "lg";
}) {
  const sizeClasses = {
    sm: "h-6 w-6 text-xs",
    default: "h-8 w-8 text-sm",
    lg: "h-10 w-10 text-base",
  };

  if (isAnonymous) {
    return (
      <div
        className={`${sizeClasses[size]} rounded-full bg-muted flex items-center justify-center`}
      >
        <Ghost className="h-4 w-4 text-muted-foreground" />
      </div>
    );
  }

  return (
    <Avatar className={sizeClasses[size]}>
      {avatarUrl && <AvatarImage src={avatarUrl} alt={name ?? ""} />}
      <AvatarFallback className="text-xs">{getInitials(name ?? null)}</AvatarFallback>
    </Avatar>
  );
}
