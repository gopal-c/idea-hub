import { neon } from "@neondatabase/serverless";

export const sql = neon(process.env.DATABASE_URL!);

export async function getIdeas({
  userId,
  categoryId,
  sort = "trending",
  page = 1,
  limit = 12,
}: {
  userId?: string;
  categoryId?: string;
  status?: string;
  search?: string;
  sort?: "trending" | "newest" | "top" | "controversial";
  page?: number;
  limit?: number;
}) {
  const offset = (page - 1) * limit;
  const userIdParam = userId ?? null;
  const catParam = categoryId ?? null;

  if (sort === "newest") {
    return sql`
      SELECT i.*, c.name AS category_name, c.color AS category_color, c.icon AS category_icon,
        CASE WHEN i.is_anonymous THEN NULL ELSE u.name END AS author_name,
        CASE WHEN i.is_anonymous THEN NULL ELSE u.avatar_url END AS author_avatar,
        v.vote_type AS user_vote,
        CASE WHEN b.id IS NOT NULL THEN true ELSE false END AS is_bookmarked
      FROM ideas i
      LEFT JOIN categories c ON i.category_id = c.id
      LEFT JOIN users u ON i.author_id = u.id
      LEFT JOIN votes v ON v.idea_id = i.id AND v.user_id = ${userIdParam}
      LEFT JOIN bookmarks b ON b.idea_id = i.id AND b.user_id = ${userIdParam}
      WHERE (${catParam}::uuid IS NULL OR i.category_id = ${catParam}::uuid)
      ORDER BY i.is_pinned DESC, i.created_at DESC
      LIMIT ${limit} OFFSET ${offset}
    `;
  }
  if (sort === "top") {
    return sql`
      SELECT i.*, c.name AS category_name, c.color AS category_color, c.icon AS category_icon,
        CASE WHEN i.is_anonymous THEN NULL ELSE u.name END AS author_name,
        CASE WHEN i.is_anonymous THEN NULL ELSE u.avatar_url END AS author_avatar,
        v.vote_type AS user_vote,
        CASE WHEN b.id IS NOT NULL THEN true ELSE false END AS is_bookmarked
      FROM ideas i
      LEFT JOIN categories c ON i.category_id = c.id
      LEFT JOIN users u ON i.author_id = u.id
      LEFT JOIN votes v ON v.idea_id = i.id AND v.user_id = ${userIdParam}
      LEFT JOIN bookmarks b ON b.idea_id = i.id AND b.user_id = ${userIdParam}
      WHERE (${catParam}::uuid IS NULL OR i.category_id = ${catParam}::uuid)
      ORDER BY i.is_pinned DESC, (i.upvotes - i.downvotes) DESC
      LIMIT ${limit} OFFSET ${offset}
    `;
  }
  if (sort === "controversial") {
    return sql`
      SELECT i.*, c.name AS category_name, c.color AS category_color, c.icon AS category_icon,
        CASE WHEN i.is_anonymous THEN NULL ELSE u.name END AS author_name,
        CASE WHEN i.is_anonymous THEN NULL ELSE u.avatar_url END AS author_avatar,
        v.vote_type AS user_vote,
        CASE WHEN b.id IS NOT NULL THEN true ELSE false END AS is_bookmarked
      FROM ideas i
      LEFT JOIN categories c ON i.category_id = c.id
      LEFT JOIN users u ON i.author_id = u.id
      LEFT JOIN votes v ON v.idea_id = i.id AND v.user_id = ${userIdParam}
      LEFT JOIN bookmarks b ON b.idea_id = i.id AND b.user_id = ${userIdParam}
      WHERE (${catParam}::uuid IS NULL OR i.category_id = ${catParam}::uuid)
      ORDER BY i.is_pinned DESC, i.comment_count DESC
      LIMIT ${limit} OFFSET ${offset}
    `;
  }
  // trending (default)
  return sql`
    SELECT i.*, c.name AS category_name, c.color AS category_color, c.icon AS category_icon,
      CASE WHEN i.is_anonymous THEN NULL ELSE u.name END AS author_name,
      CASE WHEN i.is_anonymous THEN NULL ELSE u.avatar_url END AS author_avatar,
      v.vote_type AS user_vote,
      CASE WHEN b.id IS NOT NULL THEN true ELSE false END AS is_bookmarked
    FROM ideas i
    LEFT JOIN categories c ON i.category_id = c.id
    LEFT JOIN users u ON i.author_id = u.id
    LEFT JOIN votes v ON v.idea_id = i.id AND v.user_id = ${userIdParam}
    LEFT JOIN bookmarks b ON b.idea_id = i.id AND b.user_id = ${userIdParam}
    WHERE (${catParam}::uuid IS NULL OR i.category_id = ${catParam}::uuid)
    ORDER BY i.is_pinned DESC, (i.upvotes * 2 + i.comment_count + i.view_count) DESC
    LIMIT ${limit} OFFSET ${offset}
  `;
}

export async function getIdeaById(ideaId: string, userId?: string) {
  const userIdParam = userId ?? null;
  const rows = await sql`
    SELECT i.*, c.name AS category_name, c.color AS category_color, c.icon AS category_icon,
      CASE WHEN i.is_anonymous THEN NULL ELSE u.name END AS author_name,
      CASE WHEN i.is_anonymous THEN NULL ELSE u.avatar_url END AS author_avatar,
      v.vote_type AS user_vote,
      CASE WHEN b.id IS NOT NULL THEN true ELSE false END AS is_bookmarked
    FROM ideas i
    LEFT JOIN categories c ON i.category_id = c.id
    LEFT JOIN users u ON i.author_id = u.id
    LEFT JOIN votes v ON v.idea_id = i.id AND v.user_id = ${userIdParam}
    LEFT JOIN bookmarks b ON b.idea_id = i.id AND b.user_id = ${userIdParam}
    WHERE i.id = ${ideaId}
  `;
  return rows[0] ?? null;
}

export async function createIdea(data: {
  title: string;
  description: string;
  category_id: string;
  author_id: string;
  is_anonymous: boolean;
}) {
  const rows = await sql`
    INSERT INTO ideas (title, description, category_id, author_id, is_anonymous)
    VALUES (${data.title}, ${data.description}, ${data.category_id}, ${data.author_id}, ${data.is_anonymous})
    RETURNING *
  `;
  return rows[0];
}

export async function updateIdeaAI(
  ideaId: string,
  aiSummary: string,
  aiTags: string[]
) {
  await sql`
    UPDATE ideas SET ai_summary = ${aiSummary}, ai_tags = ${aiTags}, updated_at = NOW()
    WHERE id = ${ideaId}
  `;
}

export async function castVote(
  ideaId: string,
  userId: string,
  voteType: "up" | "down"
) {
  const [existing] = await sql`
    SELECT id, vote_type FROM votes WHERE idea_id = ${ideaId} AND user_id = ${userId}
  `;

  if (existing) {
    if (existing.vote_type === voteType) {
      await sql`DELETE FROM votes WHERE idea_id = ${ideaId} AND user_id = ${userId}`;
      await sql`
        UPDATE ideas SET
          upvotes = upvotes - ${voteType === "up" ? 1 : 0},
          downvotes = downvotes - ${voteType === "down" ? 1 : 0},
          updated_at = NOW()
        WHERE id = ${ideaId}
      `;
    } else {
      await sql`UPDATE votes SET vote_type = ${voteType} WHERE id = ${existing.id}`;
      await sql`
        UPDATE ideas SET
          upvotes = upvotes + ${voteType === "up" ? 1 : -1},
          downvotes = downvotes + ${voteType === "down" ? 1 : -1},
          updated_at = NOW()
        WHERE id = ${ideaId}
      `;
    }
  } else {
    await sql`INSERT INTO votes (idea_id, user_id, vote_type) VALUES (${ideaId}, ${userId}, ${voteType})`;
    await sql`
      UPDATE ideas SET
        upvotes = upvotes + ${voteType === "up" ? 1 : 0},
        downvotes = downvotes + ${voteType === "down" ? 1 : 0},
        updated_at = NOW()
      WHERE id = ${ideaId}
    `;
  }

  const [idea] = await sql`SELECT upvotes, downvotes FROM ideas WHERE id = ${ideaId}`;
  const [vote] = await sql`SELECT vote_type FROM votes WHERE idea_id = ${ideaId} AND user_id = ${userId}`;
  return { upvotes: idea.upvotes, downvotes: idea.downvotes, userVote: vote?.vote_type ?? null };
}

export async function toggleBookmark(ideaId: string, userId: string) {
  const [existing] = await sql`
    SELECT id FROM bookmarks WHERE idea_id = ${ideaId} AND user_id = ${userId}
  `;
  if (existing) {
    await sql`DELETE FROM bookmarks WHERE idea_id = ${ideaId} AND user_id = ${userId}`;
    return { bookmarked: false };
  } else {
    await sql`INSERT INTO bookmarks (idea_id, user_id) VALUES (${ideaId}, ${userId})`;
    return { bookmarked: true };
  }
}

export async function getBookmarkedIdeas(userId: string) {
  return sql`
    SELECT i.*, c.name AS category_name, c.color AS category_color, c.icon AS category_icon,
      CASE WHEN i.is_anonymous THEN NULL ELSE u.name END AS author_name,
      CASE WHEN i.is_anonymous THEN NULL ELSE u.avatar_url END AS author_avatar,
      v.vote_type AS user_vote,
      true AS is_bookmarked
    FROM bookmarks b
    JOIN ideas i ON b.idea_id = i.id
    LEFT JOIN categories c ON i.category_id = c.id
    LEFT JOIN users u ON i.author_id = u.id
    LEFT JOIN votes v ON v.idea_id = i.id AND v.user_id = ${userId}
    WHERE b.user_id = ${userId}
    ORDER BY b.created_at DESC
  `;
}

export async function addComment(data: {
  idea_id: string;
  author_id: string;
  content: string;
  is_anonymous: boolean;
}) {
  const rows = await sql`
    INSERT INTO comments (idea_id, author_id, content, is_anonymous)
    VALUES (${data.idea_id}, ${data.author_id}, ${data.content}, ${data.is_anonymous})
    RETURNING *
  `;
  await sql`UPDATE ideas SET comment_count = comment_count + 1, updated_at = NOW() WHERE id = ${data.idea_id}`;
  return rows[0];
}

export async function getComments(ideaId: string) {
  return sql`
    SELECT c.*,
      CASE WHEN c.is_anonymous THEN NULL ELSE u.name END AS author_name,
      CASE WHEN c.is_anonymous THEN NULL ELSE u.avatar_url END AS author_avatar
    FROM comments c
    LEFT JOIN users u ON c.author_id = u.id
    WHERE c.idea_id = ${ideaId}
    ORDER BY c.created_at ASC
  `;
}

export async function getCategories() {
  return sql`SELECT * FROM categories ORDER BY name ASC`;
}

export async function incrementViewCount(ideaId: string) {
  await sql`UPDATE ideas SET view_count = view_count + 1 WHERE id = ${ideaId}`;
}

export async function updateIdeaStatus(
  ideaId: string,
  status: string,
  isPinned?: boolean
) {
  if (isPinned !== undefined) {
    await sql`UPDATE ideas SET status = ${status}, is_pinned = ${isPinned}, updated_at = NOW() WHERE id = ${ideaId}`;
  } else {
    await sql`UPDATE ideas SET status = ${status}, updated_at = NOW() WHERE id = ${ideaId}`;
  }
}

export async function getUsers() {
  return sql`SELECT id, email, name, avatar_url, role, created_at FROM users ORDER BY created_at DESC`;
}

export async function updateUserRole(userId: string, role: string) {
  await sql`UPDATE users SET role = ${role} WHERE id = ${userId}`;
}

export async function getUserById(userId: string) {
  const rows = await sql`SELECT * FROM users WHERE id = ${userId}`;
  return rows[0] ?? null;
}

export async function getUserByEmail(email: string) {
  const rows = await sql`SELECT * FROM users WHERE email = ${email}`;
  return rows[0] ?? null;
}

export async function getTrendingIdeas(limit = 5) {
  return sql`
    SELECT i.id, i.title, i.upvotes, i.downvotes, i.comment_count, i.view_count,
      c.name AS category_name, c.color AS category_color
    FROM ideas i
    LEFT JOIN categories c ON i.category_id = c.id
    WHERE i.created_at > NOW() - INTERVAL '7 days'
    ORDER BY (i.upvotes * 2 + i.comment_count + i.view_count) DESC
    LIMIT ${limit}
  `;
}

export async function getStats() {
  const [total] = await sql`SELECT COUNT(*) AS count FROM ideas`;
  const [thisWeek] = await sql`SELECT COUNT(*) AS count FROM ideas WHERE created_at > NOW() - INTERVAL '7 days'`;
  const [pending] = await sql`SELECT COUNT(*) AS count FROM ideas WHERE status = 'under_review'`;
  const [accepted] = await sql`SELECT COUNT(*) AS count FROM ideas WHERE status = 'accepted'`;
  const [rejected] = await sql`SELECT COUNT(*) AS count FROM ideas WHERE status = 'rejected'`;
  const [activeVoters] = await sql`SELECT COUNT(DISTINCT user_id) AS count FROM votes WHERE created_at > NOW() - INTERVAL '7 days'`;

  return {
    total: Number(total.count),
    thisWeek: Number(thisWeek.count),
    pending: Number(pending.count),
    accepted: Number(accepted.count),
    rejected: Number(rejected.count),
    activeVoters: Number(activeVoters.count),
  };
}

export async function getLeaderboard(type: "ideators" | "impactful" | "engaged") {
  if (type === "ideators") {
    return sql`
      SELECT u.id, u.name, u.avatar_url, COUNT(i.id) AS score
      FROM users u
      JOIN ideas i ON i.author_id = u.id AND i.is_anonymous = false
      GROUP BY u.id, u.name, u.avatar_url
      ORDER BY score DESC
      LIMIT 20
    `;
  }
  if (type === "impactful") {
    return sql`
      SELECT u.id, u.name, u.avatar_url, COALESCE(SUM(i.upvotes - i.downvotes), 0) AS score
      FROM users u
      JOIN ideas i ON i.author_id = u.id AND i.is_anonymous = false
      GROUP BY u.id, u.name, u.avatar_url
      ORDER BY score DESC
      LIMIT 20
    `;
  }
  return sql`
    SELECT u.id, u.name, u.avatar_url,
      (SELECT COUNT(*) FROM comments c WHERE c.author_id = u.id) +
      (SELECT COUNT(*) FROM votes v WHERE v.user_id = u.id) AS score
    FROM users u
    ORDER BY score DESC
    LIMIT 20
  `;
}

export async function getCategoryStats() {
  return sql`
    SELECT c.id, c.name, c.color, c.icon, COUNT(i.id) AS idea_count
    FROM categories c
    LEFT JOIN ideas i ON i.category_id = c.id
    GROUP BY c.id, c.name, c.color, c.icon
    ORDER BY idea_count DESC
  `;
}

export async function getNotifications(userId: string) {
  return sql`
    SELECT * FROM notifications
    WHERE user_id = ${userId}
    ORDER BY created_at DESC
    LIMIT 20
  `;
}

export async function markNotificationsRead(userId: string) {
  await sql`UPDATE notifications SET is_read = true WHERE user_id = ${userId}`;
}

export async function createNotification(userId: string, message: string, ideaId?: string) {
  await sql`
    INSERT INTO notifications (user_id, message, idea_id)
    VALUES (${userId}, ${message}, ${ideaId ?? null})
  `;
}
