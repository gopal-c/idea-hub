export interface User {
  id: string;
  email: string;
  name: string | null;
  avatar_url: string | null;
  role: "member" | "co_admin" | "admin";
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  created_at: string;
}

export interface Idea {
  id: string;
  title: string;
  description: string;
  category_id: string | null;
  author_id: string | null;
  is_anonymous: boolean;
  status: "open" | "under_review" | "accepted" | "rejected";
  ai_summary: string | null;
  ai_tags: string[] | null;
  upvotes: number;
  downvotes: number;
  comment_count: number;
  view_count: number;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
  // Joined fields
  category_name?: string;
  category_color?: string;
  category_icon?: string;
  author_name?: string | null;
  author_avatar?: string | null;
  user_vote?: "up" | "down" | null;
  is_bookmarked?: boolean;
}

export interface Vote {
  id: string;
  idea_id: string;
  user_id: string;
  vote_type: "up" | "down";
  created_at: string;
}

export interface Comment {
  id: string;
  idea_id: string;
  author_id: string | null;
  is_anonymous: boolean;
  content: string;
  created_at: string;
  // Joined
  author_name?: string | null;
  author_avatar?: string | null;
}

export interface Bookmark {
  id: string;
  user_id: string;
  idea_id: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  message: string;
  idea_id: string | null;
  is_read: boolean;
  created_at: string;
}
