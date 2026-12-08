export type Role = "user" | "mod" | "admin";

export interface UserDTO {
  id: number;
  username: string;
  role: Role;
  xp: number;
  level: number;
  levelPercent?: number;
  rank: string;
  bio: string;
  signature: string;
  avatar?: string;
  /** 仅本人可见，不在公开资料里返回。 */
  email?: string;
  joinedAt: string;
  status: "active" | "muted" | "banned";
  streak?: number;
  checkedInToday?: boolean;
}

export interface AuthorDTO {
  id: number;
  username: string;
  role: Role;
  xp: number;
  level: number;
  rank: string;
  levelPercent?: number;
  signature?: string;
  avatar?: string;
}

export interface CategoryRef {
  slug: string;
  name: string;
  icon: string;
  accent: string;
}

export interface CategoryDTO extends CategoryRef {
  id: number;
  tagline: string;
  threadCount: number;
  postCount: number;
  lastThread?: ThreadSummary | null;
}

export interface ThreadSummary {
  id: number;
  title: string;
  excerpt?: string;
  category: CategoryRef;
  author: AuthorDTO;
  createdAt: string;
  lastActivityAt: string;
  replyCount: number;
  likeCount: number;
  views: number;
  pinned: boolean;
  locked: boolean;
  liked?: boolean;
}

export interface ThreadDetail extends ThreadSummary {
  body: string;
  canModerate?: boolean;
  canEdit?: boolean;
  bookmarked?: boolean;
  page: number;
  pageCount: number;
  postCount: number;
}

export interface QuoteDTO {
  id: number;
  author: AuthorDTO;
  body: string;
}

export interface PostDTO {
  id: number;
  author: AuthorDTO;
  body: string;
  createdAt: string;
  likeCount: number;
  liked: boolean;
  canEdit: boolean;
  quote: QuoteDTO | null;
}

export interface StatsDTO {
  users: number;
  online: number;
  threads: number;
  posts: number;
  threadsToday: number;
  postsToday: number;
  newest?: { username: string; joinedAt: string } | null;
}

export interface OverviewDTO {
  stats: StatsDTO;
  categories: CategoryDTO[];
  latest: ThreadSummary[];
  hot: ThreadSummary[];
  players: AuthorDTO[];
}

export interface NotificationDTO {
  id: number;
  kind: "reply" | "quote" | "like" | "system";
  actor: string | null;
  threadId: number | null;
  threadTitle: string | null;
  preview: string;
  read: boolean;
  createdAt: string;
}

export interface ReportDTO {
  id: number;
  reporter: string;
  targetType: string;
  targetId: number;
  reason: string;
  status: "open" | "closed";
  createdAt: string;
}

export interface AdminUserDTO {
  id: number;
  username: string;
  role: Role;
  status: string;
  xp: number;
  threads: number;
  posts: number;
  joinedAt: string;
}

export interface ListResponse<T> {
  items: T[];
  page: number;
  pageCount: number;
  total: number;
}
