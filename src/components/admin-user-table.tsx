"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/user-avatar";
import { Shield, ShieldOff } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";

interface UserRow {
  id: string;
  email: string;
  name: string;
  avatar_url: string;
  role: string;
  created_at: string;
}

export function AdminUserTable({
  users: initialUsers,
  isAdmin,
}: {
  users: UserRow[];
  isAdmin: boolean;
}) {
  const [users, setUsers] = useState(initialUsers);
  const [isPending, startTransition] = useTransition();

  function toggleRole(userId: string, currentRole: string) {
    const newRole = currentRole === "co_admin" ? "member" : "co_admin";
    startTransition(async () => {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
        );
      }
    });
  }

  const roleBadgeColor: Record<string, string> = {
    admin: "bg-indigo-500/10 text-indigo-600 border-indigo-500/30",
    co_admin: "bg-amber-500/10 text-amber-600 border-amber-500/30",
    member: "bg-muted text-muted-foreground",
  };

  return (
    <div className="border rounded-lg overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-muted/50">
          <tr>
            <th className="text-left p-3 font-medium">User</th>
            <th className="text-left p-3 font-medium">Email</th>
            <th className="text-left p-3 font-medium">Role</th>
            <th className="text-left p-3 font-medium">Joined</th>
            {isAdmin && <th className="text-left p-3 font-medium">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-t hover:bg-muted/30">
              <td className="p-3">
                <div className="flex items-center gap-2">
                  <UserAvatar name={user.name} avatarUrl={user.avatar_url} />
                  <span className="font-medium">{user.name}</span>
                </div>
              </td>
              <td className="p-3 text-muted-foreground">{user.email}</td>
              <td className="p-3">
                <Badge
                  variant="outline"
                  className={roleBadgeColor[user.role] ?? roleBadgeColor.member}
                >
                  {user.role === "co_admin" ? "Co-Admin" : user.role}
                </Badge>
              </td>
              <td className="p-3 text-muted-foreground">
                {formatRelativeTime(user.created_at)}
              </td>
              {isAdmin && (
                <td className="p-3">
                  {user.role !== "admin" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={isPending}
                      onClick={() => toggleRole(user.id, user.role)}
                      className="gap-1"
                    >
                      {user.role === "co_admin" ? (
                        <>
                          <ShieldOff size={14} />
                          Revoke
                        </>
                      ) : (
                        <>
                          <Shield size={14} />
                          Promote
                        </>
                      )}
                    </Button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
