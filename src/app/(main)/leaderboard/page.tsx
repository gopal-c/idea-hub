import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { UserAvatar } from "@/components/user-avatar";
import { getLeaderboard } from "@/lib/db";
import { Trophy, TrendingUp, MessageSquare } from "lucide-react";

const rankBadges = [
  { title: "Chief Innovator", emoji: "🏆" },
  { title: "Idea Architect", emoji: "🥈" },
  { title: "Innovation Catalyst", emoji: "🥉" },
];

function LeaderboardList({
  users,
  scoreLabel,
}: {
  users: { id: string; name: string; avatar_url: string; score: number }[];
  scoreLabel: string;
}) {
  return (
    <div className="space-y-3">
      {users.map((user, i) => (
        <Card key={user.id}>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="text-2xl font-bold text-muted-foreground w-8 text-center">
              {i < 3 ? rankBadges[i].emoji : `${i + 1}`}
            </div>
            <UserAvatar name={user.name} avatarUrl={user.avatar_url} size="lg" />
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{user.name ?? "Unknown"}</p>
              <p className="text-xs text-muted-foreground">
                {i < 3 ? rankBadges[i].title : "Idea Contributor 💡"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold">{Number(user.score)}</p>
              <p className="text-xs text-muted-foreground">{scoreLabel}</p>
            </div>
          </CardContent>
        </Card>
      ))}
      {users.length === 0 && (
        <p className="text-center text-muted-foreground py-8">
          No data yet. Start submitting ideas!
        </p>
      )}
    </div>
  );
}

export default async function LeaderboardPage() {
  const [ideators, impactful, engaged] = await Promise.all([
    getLeaderboard("ideators"),
    getLeaderboard("impactful"),
    getLeaderboard("engaged"),
  ]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="flex items-center gap-2 mb-6">
        <Trophy size={24} className="text-amber-500" />
        <h1 className="text-2xl font-bold tracking-tight">Leaderboard</h1>
      </div>

      <Tabs defaultValue="ideators">
        <TabsList className="w-full">
          <TabsTrigger value="ideators" className="flex-1 gap-1">
            <Trophy size={14} />
            Top Ideators
          </TabsTrigger>
          <TabsTrigger value="impactful" className="flex-1 gap-1">
            <TrendingUp size={14} />
            Most Impactful
          </TabsTrigger>
          <TabsTrigger value="engaged" className="flex-1 gap-1">
            <MessageSquare size={14} />
            Most Engaged
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ideators" className="mt-4">
          <LeaderboardList
            users={ideators as { id: string; name: string; avatar_url: string; score: number }[]}
            scoreLabel="ideas"
          />
        </TabsContent>
        <TabsContent value="impactful" className="mt-4">
          <LeaderboardList
            users={impactful as { id: string; name: string; avatar_url: string; score: number }[]}
            scoreLabel="net votes"
          />
        </TabsContent>
        <TabsContent value="engaged" className="mt-4">
          <LeaderboardList
            users={engaged as { id: string; name: string; avatar_url: string; score: number }[]}
            scoreLabel="interactions"
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
