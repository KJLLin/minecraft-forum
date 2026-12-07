import { progressOf } from "../shared/game";
import type { AuthorDTO, ThreadSummary, PostDTO, CategoryDTO } from "../shared/types";
import type { SessionUser } from "./env";

type Row = Record<string, any>;

export function authorOf(row: Row, prefix = ""): AuthorDTO {
  const p = progressOf(Number(row[`${prefix}xp`] ?? 0));
  return {
    id: Number(row[`${prefix}id`]),
    username: String(row[`${prefix}name`]),
    role: (row[`${prefix}role`] as AuthorDTO["role"]) ?? "user",
    xp: Number(row[`${prefix}xp`] ?? 0),
    level: p.level,
    rank: p.rank.title,
    levelPercent: p.percent,
    signature: row[`${prefix}signature`] ? String(row[`${prefix}signature`]) : undefined,
    avatar: row[`${prefix}avatar`] ? String(row[`${prefix}avatar`]) : undefined,
  };
}

export function userOf(user: SessionUser, extra: Record<string, unknown> = {}) {
  const p = progressOf(user.xp);
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    xp: user.xp,
    level: p.level,
    rank: p.rank.title,
    levelPercent: p.percent,
    bio: user.bio,
    signature: user.signature,
    avatar: user.avatar || undefined,
    joinedAt: user.createdAt,
    status: user.status,
    streak: user.streak,
    ...extra,
  };
}

export function categoryOf(row: Row, lastThread: ThreadSummary | null = null): CategoryDTO {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    tagline: String(row.tagline ?? ""),
    icon: String(row.icon ?? "grass"),
    accent: String(row.accent ?? "#7CB342"),
    threadCount: Number(row.thread_count ?? 0),
    postCount: Number(row.post_count ?? 0),
    lastThread,
  };
}

export function threadOf(row: Row, liked = false): ThreadSummary {
  return {
    id: Number(row.id),
    title: String(row.title),
    excerpt: row.excerpt ? String(row.excerpt) : undefined,
    category: {
      slug: String(row.cat_slug),
      name: String(row.cat_name),
      icon: String(row.cat_icon ?? "grass"),
      accent: String(row.cat_accent ?? "#7CB342"),
    },
    author: authorOf(row, "author_"),
    createdAt: String(row.created_at),
    lastActivityAt: String(row.last_activity_at),
    replyCount: Number(row.reply_count ?? 0),
    likeCount: Number(row.like_count ?? 0),
    views: Number(row.views ?? 0),
    pinned: Number(row.pinned ?? 0) === 1,
    locked: Number(row.locked ?? 0) === 1,
    liked,
  };
}

export function postOf(row: Row, liked = false, viewerId?: number, threadAuthorId?: number): PostDTO {
  return {
    id: Number(row.id),
    author: authorOf(row, "author_"),
    body: String(row.body),
    createdAt: String(row.created_at),
    likeCount: Number(row.like_count ?? 0),
    liked,
    canEdit: !!viewerId && Number(row.author_id) === viewerId,
    quote: row.quote_id
      ? {
          id: Number(row.quote_id),
          author: authorOf(row, "quote_author_"),
          body: String(row.quote_body ?? ""),
        }
      : null,
  };
}

export const THREAD_COLUMNS = `
  t.id, t.category_id, t.title, substr(t.body, 1, 180) AS excerpt, t.created_at, t.last_activity_at,
  t.reply_count, t.like_count, t.views, t.pinned, t.locked,
  c.slug AS cat_slug, c.name AS cat_name, c.icon AS cat_icon, c.accent AS cat_accent,
  u.id AS author_id, u.username AS author_name, u.role AS author_role, u.xp AS author_xp,
  u.signature AS author_signature, u.avatar AS author_avatar
`;

export const POST_COLUMNS = `
  p.id, p.body, p.created_at, p.like_count, p.quote_post_id,
  u.id AS author_id, u.username AS author_name, u.role AS author_role, u.xp AS author_xp,
  u.signature AS author_signature, u.avatar AS author_avatar,
  qp.id AS quote_id, qp.body AS quote_body,
  qu.id AS quote_author_id, qu.username AS quote_author_name,
  qu.role AS quote_author_role, qu.xp AS quote_author_xp, qu.avatar AS quote_author_avatar
`;
