import { auth } from "@/lib/auth";
import { getUsers } from "@/lib/db";
import { AdminUserTable } from "@/components/admin-user-table";

export default async function AdminUsersPage() {
  const session = await auth();
  const users = await getUsers();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Manage Users</h1>
      <AdminUserTable
        users={users as { id: string; email: string; name: string; avatar_url: string; role: string; created_at: string }[]}
        isAdmin={session?.user?.role === "admin"}
      />
    </div>
  );
}
