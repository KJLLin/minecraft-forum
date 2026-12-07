import { XP_LIKE_RECEIVED, XP_REPLY, XP_THREAD } from "../shared/game";
import type { Env, SessionUser } from "./env";
import { isMod, requireUser, requireWritable } from "./auth";
import {
  HttpError, escapeLike, intParam, json, nowIso, pageOf, rateLimit, readJson, str,
} from "./util";
import { POST_COLUMNS, THREAD_COLUMNS, authorOf, categoryOf, postOf, threadOf } from "./view";
import { shanghaiDate } from "./util";

type Row = Record<string, any>;

const PAGE_SIZE = 12;

function excerptOf(body: string) {
  const plain = body
    .replace(/```[\s\S]*?```/g, " [代码] ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " [图片] ")
    .replace(/[#>*_`~\-\[\]()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return plain.slice(0, 120);
}

async function likedIds(db: D1Database, userId: number | undefined, type: string, ids: number[]) {
  if (!userId || ids.length === 0) return new Set<number>();
  const marks = ids.map(() => "?").join(",");
  const { results } = await db
    .prepare(`SELECT target_id FROM likes WHERE user_id = ? AND target_type = ? AND target_id IN (${marks})`)
    .bind(userId, type, ...ids)
    .all<{ target_id: number }>();
  return new Set(results.map((r) => Number(r.target_id)));
}

async function notify(
  env: Env,
  userId: number,
  actorId: number,
  kind: string,
  threadId: number,
  postId: number | null,
  preview: string,
) {
  if (userId === actorId) return;
  await env.DB.prepare(
    "INSERT INTO notifications (user_id, actor_id, kind, thread_id, post_id, preview, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
  )
    .bind(userId, actorId, kind, threadId, postId, preview.slice(0, 120), nowIso())
    .run();
}

async function mentionNotify(env: Env, actor: SessionUser, text: string, threadId: number, postId: number | null) {
  const names = new Set<string>();
  for (const m of text.matchAll(/@([A-Za-z0-9_]{3,16})/g)) names.add(m[1].toLowerCase());
  if (names.size === 0) return;
  const list = [...names].slice(0, 5);
  const marks = list.map(() => "?").join(",");
  const { results } = await env.DB.prepare(
    `SELECT id, username FROM users WHERE username_lower IN (${marks}) AND id != ?`,
  )
    .bind(...list, actor.id)
    .all<{ id: number; username: string }>();
  for (const u of results) {
    await notify(env, Number(u.id), actor.id, "system", threadId, postId, `${actor.username} 在帖子里提到了你`);
  }
}

export async function getOverview(_req: Request, env: Env, user: SessionUser | null) {
  const dayStart = new Date(`${shanghaiDate()}T00:00:00+08:00`).toISOString();
  const [stats, categories, latest, hot, players, lastThreads, newest] = await Promise.all([
    env.DB.prepare(
      `SELECT
        (SELECT COUNT(*) FROM users WHERE status != 'banned') AS users,
        (SELECT COUNT(*) FROM users WHERE status != 'banned' AND last_seen_at >= ?2) AS online,
        (SELECT COUNT(*) FROM threads WHERE deleted = 0) AS threads,
        (SELECT COUNT(*) FROM posts WHERE deleted = 0) AS posts,
        (SELECT COUNT(*) FROM threads WHERE deleted = 0 AND created_at >= ?1) AS threads_today,
        (SELECT COUNT(*) FROM posts WHERE deleted = 0 AND created_at >= ?1) AS posts_today`,
    )
      .bind(dayStart, new Date(Date.now() - 10 * 60_000).toISOString())
      .first<Row>(),
    env.DB.prepare(
      `SELECT c.id, c.slug, c.name, c.tagline, c.icon, c.accent, c.sort_order,
        (SELECT COUNT(*) FROM threads t WHERE t.category_id = c.id AND t.deleted = 0) AS thread_count,
        (SELECT COUNT(*) FROM posts p JOIN threads t ON t.id = p.thread_id
          WHERE t.category_id = c.id AND p.deleted = 0) AS post_count
       FROM categories c ORDER BY c.sort_order`,
    ).all<Row>(),
    env.DB.prepare(
      `SELECT ${THREAD_COLUMNS} FROM threads t
       JOIN categories c ON c.id = t.category_id JOIN users u ON u.id = t.author_id
       WHERE t.deleted = 0 ORDER BY t.pinned DESC, t.last_activity_at DESC LIMIT 6`,
    ).all<Row>(),
    env.DB.prepare(
      `SELECT ${THREAD_COLUMNS} FROM threads t
       JOIN categories c ON c.id = t.category_id JOIN users u ON u.id = t.author_id
       WHERE t.deleted = 0 AND t.created_at >= ?
       ORDER BY (t.like_count * 3 + t.reply_count * 2 + t.views * 0.1) DESC LIMIT 5`,
    )
      .bind(new Date(Date.now() - 14 * 86400_000).toISOString())
      .all<Row>(),
    env.DB.prepare(
      `SELECT id, username, role, xp, avatar FROM users WHERE status != 'banned' ORDER BY xp DESC LIMIT 6`,
    ).all<Row>(),
    env.DB.prepare(
      `SELECT * FROM (
         SELECT ${THREAD_COLUMNS}, ROW_NUMBER() OVER (PARTITION BY t.category_id ORDER BY t.last_activity_at DESC) rn
         FROM threads t JOIN categories c ON c.id = t.category_id JOIN users u ON u.id = t.author_id
         WHERE t.deleted = 0
       ) x WHERE x.rn = 1`,
    ).all<Row>(),
    env.DB.prepare(
      `SELECT username, created_at FROM users WHERE status != 'banned' ORDER BY created_at DESC LIMIT 1`,
    ).first<Row>(),
  ]);

  const liked = await likedIds(env.DB, user?.id, "thread", latest.results.map((r) => Number(r.id)));
  const lastByCategory = new Map<number, Row>();
  for (const row of lastThreads.results) lastByCategory.set(Number(row.category_id), row);

  return json({
    stats: {
      users: Number(stats?.users ?? 0),
      online: Number(stats?.online ?? 0),
      threads: Number(stats?.threads ?? 0),
      posts: Number(stats?.posts ?? 0),
      threadsToday: Number(stats?.threads_today ?? 0),
      postsToday: Number(stats?.posts_today ?? 0),
      newest: newest ? { username: newest.username, joinedAt: newest.created_at } : null,
    },
    categories: categories.results.map((row) =>
      categoryOf(row, lastByCategory.has(Number(row.id)) ? threadOf(lastByCategory.get(Number(row.id))!) : null),
    ),
    latest: latest.results.map((r) => threadOf(r, liked.has(Number(r.id)))).map((t) => ({ ...t, excerpt: undefined })),
    hot: hot.results.map((r) => threadOf(r, liked.has(Number(r.id)))).map((t) => ({ ...t, excerpt: undefined })),
    players: players.results.map((r) =>
      authorOf({ author_id: r.id, author_name: r.username, author_role: r.role, author_xp: r.xp, author_avatar: r.avatar }, "author_"),
    ),
  });
}

export async function getCategory(req: Request, env: Env, user: SessionUser | null, slug: string) {
  const url = new URL(req.url);
  const sort = url.searchParams.get("sort") ?? "latest";
  const page = intParam(url.searchParams.get("page"), 1, 1, 500);

  const cat = await env.DB.prepare("SELECT * FROM categories WHERE slug = ?").bind(slug).first<Row>();
  if (!cat) throw new HttpError(404, "没有这个版块");
  const counts = await env.DB.prepare(
    `SELECT
      (SELECT COUNT(*) FROM threads t WHERE t.category_id = ?1 AND t.deleted = 0) AS thread_count,
      (SELECT COUNT(*) FROM posts p JOIN threads t ON t.id = p.thread_id WHERE t.category_id = ?1 AND p.deleted = 0) AS post_count`,
  )
    .bind(cat.id)
    .first<Row>();

  const order =
    sort === "hot"
      ? "t.pinned DESC, (t.like_count * 3 + t.reply_count * 2 + t.views * 0.1) DESC"
      : sort === "top"
        ? "t.pinned DESC, t.like_count DESC, t.reply_count DESC"
        : "t.pinned DESC, t.last_activity_at DESC";

  const total = Number(counts?.thread_count ?? 0);
  const { results } = await env.DB.prepare(
    `SELECT ${THREAD_COLUMNS} FROM threads t
     JOIN categories c ON c.id = t.category_id JOIN users u ON u.id = t.author_id
     WHERE t.category_id = ? AND t.deleted = 0
     ORDER BY ${order} LIMIT ? OFFSET ?`,
  )
    .bind(cat.id, PAGE_SIZE, (page - 1) * PAGE_SIZE)
    .all<Row>();

  const liked = await likedIds(env.DB, user?.id, "thread", results.map((r) => Number(r.id)));
  return json({
    category: categoryOf({ ...cat, thread_count: total, post_count: Number(counts?.post_count ?? 0) }),
    items: results.map((r) => threadOf(r, liked.has(Number(r.id)))).map((t) => ({ ...t, excerpt: undefined })),
    page,
    pageCount: pageOf(total, PAGE_SIZE),
    total,
  });
}

export async function getThread(req: Request, env: Env, user: SessionUser | null, id: number) {
  const url = new URL(req.url);
  const page = intParam(url.searchParams.get("page"), 1, 1, 999);
  const row = await env.DB.prepare(
    `SELECT ${THREAD_COLUMNS}, t.body AS full_body, t.author_id AS op_author, t.category_id,
       EXISTS(SELECT 1 FROM bookmarks b WHERE b.thread_id = t.id AND b.user_id = ?) AS bookmarked
     FROM threads t JOIN categories c ON c.id = t.category_id JOIN users u ON u.id = t.author_id
     WHERE t.id = ? AND t.deleted = 0`,
  )
    .bind(user?.id ?? -1, id)
    .first<Row>();
  if (!row) throw new HttpError(404, "帖子不存在或已被删除");

  await env.DB.prepare("UPDATE threads SET views = views + 1 WHERE id = ?").bind(id).run();

  const totalPosts = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM posts WHERE thread_id = ? AND deleted = 0",
  )
    .bind(id)
    .first<{ n: number }>();

  const { results } = await env.DB.prepare(
    `SELECT ${POST_COLUMNS} FROM posts p
     JOIN users u ON u.id = p.author_id
     LEFT JOIN posts qp ON qp.id = p.quote_post_id AND qp.deleted = 0
     LEFT JOIN users qu ON qu.id = qp.author_id
     WHERE p.thread_id = ? AND p.deleted = 0
     ORDER BY p.created_at ASC, p.id ASC LIMIT ? OFFSET ?`,
  )
    .bind(id, PAGE_SIZE, (page - 1) * PAGE_SIZE)
    .all<Row>();

  const likedPosts = await likedIds(env.DB, user?.id, "post", results.map((r) => Number(r.id)));
  const threadLiked = await likedIds(env.DB, user?.id, "thread", [id]);

  const summary = threadOf({ ...row, views: Number(row.views) + 1 }, threadLiked.has(id));
  const canEdit = !!user && (user.id === Number(row.op_author) || isMod(user));

  return json({
    ...summary,
    body: String(row.full_body),
    excerpt: undefined,
    canEdit,
    bookmarked: Number(row.bookmarked ?? 0) === 1,
    canModerate: isMod(user),
    page,
    pageCount: pageOf(Number(totalPosts?.n ?? 0), PAGE_SIZE),
    postCount: Number(totalPosts?.n ?? 0),
    posts: results.map((r) => postOf(r, likedPosts.has(Number(r.id)), user?.id)),
  });
}

export async function createThread(req: Request, env: Env, user: SessionUser | null) {
  const me = requireWritable(user);
  rateLimit(`thread:${me.id}`, 6, 60 * 60_000);
  const body = await readJson<{ category?: string; title?: string; body?: string }>(req);
  const title = str(body.title, "标题", 4, 60);
  const content = str(body.body, "正文", 10, 20_000);

  const cat = await env.DB.prepare("SELECT * FROM categories WHERE slug = ?")
    .bind(String(body.category ?? ""))
    .first<Row>();
  if (!cat) throw new HttpError(400, "请选择一个版块");
  if (cat.post_role === "admin" && me.role !== "admin") throw new HttpError(403, "这个版块只有管理员能发帖");
  if (cat.post_role === "mod" && !isMod(me)) throw new HttpError(403, "这个版块只有版主能发帖");

  const now = nowIso();
  const result = await env.DB.prepare(
    `INSERT INTO threads (category_id, author_id, title, body, created_at, updated_at, last_activity_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(cat.id, me.id, title, content, now, now, now)
    .run();
  const id = Number(result.meta.last_row_id);
  await env.DB.batch([
    env.DB.prepare("UPDATE users SET xp = xp + ? WHERE id = ?").bind(XP_THREAD, me.id),
    env.DB.prepare("UPDATE users SET last_seen_at = ? WHERE id = ?").bind(now, me.id),
  ]);
  await mentionNotify(env, me, content, id, null);
  return json({ id }, 201);
}

export async function updateThread(req: Request, env: Env, user: SessionUser | null, id: number) {
  const me = requireWritable(user);
  const row = await env.DB.prepare("SELECT * FROM threads WHERE id = ? AND deleted = 0")
    .bind(id)
    .first<Row>();
  if (!row) throw new HttpError(404, "帖子不存在");
  const isAuthor = Number(row.author_id) === me.id;
  if (!isAuthor && !isMod(me)) throw new HttpError(403, "你无权修改这个帖子");
  if (Number(row.locked) === 1 && !isMod(me)) throw new HttpError(403, "帖子已锁定");

  const body = await readJson<{ title?: string; body?: string; pinned?: boolean; locked?: boolean }>(req);
  const sets: string[] = [];
  const values: unknown[] = [];
  if (body.title !== undefined || body.body !== undefined) {
    if (!isAuthor) throw new HttpError(403, "只有作者能改标题和正文");
    if (body.title !== undefined) {
      sets.push("title = ?");
      values.push(str(body.title, "标题", 4, 60));
    }
    if (body.body !== undefined) {
      sets.push("body = ?");
      values.push(str(body.body, "正文", 10, 20_000));
    }
  }
  if (body.pinned !== undefined || body.locked !== undefined) {
    if (!isMod(me)) throw new HttpError(403, "只有版主能置顶或锁定");
    if (body.pinned !== undefined) {
      sets.push("pinned = ?");
      values.push(body.pinned ? 1 : 0);
    }
    if (body.locked !== undefined) {
      sets.push("locked = ?");
      values.push(body.locked ? 1 : 0);
    }
  }
  if (sets.length === 0) throw new HttpError(400, "没有要修改的内容");
  sets.push("updated_at = ?");
  values.push(nowIso());
  await env.DB.prepare(`UPDATE threads SET ${sets.join(", ")} WHERE id = ?`)
    .bind(...values, id)
    .run();
  return json({ ok: true });
}

export async function deleteThread(_req: Request, env: Env, user: SessionUser | null, id: number) {
  const me = requireUser(user);
  const row = await env.DB.prepare("SELECT author_id FROM threads WHERE id = ? AND deleted = 0")
    .bind(id)
    .first<{ author_id: number }>();
  if (!row) throw new HttpError(404, "帖子不存在");
  if (Number(row.author_id) !== me.id && !isMod(me)) throw new HttpError(403, "你无权删除这个帖子");
  await env.DB.prepare("UPDATE threads SET deleted = 1, updated_at = ? WHERE id = ?")
    .bind(nowIso(), id)
    .run();
  return json({ ok: true });
}

export async function createPost(req: Request, env: Env, user: SessionUser | null, id: number) {
  const me = requireWritable(user);
  rateLimit(`reply:${me.id}`, 20, 60 * 60_000);
  const thread = await env.DB.prepare("SELECT * FROM threads WHERE id = ? AND deleted = 0")
    .bind(id)
    .first<Row>();
  if (!thread) throw new HttpError(404, "帖子不存在");
  if (Number(thread.locked) === 1) throw new HttpError(403, "帖子已锁定，无法回复");

  const body = await readJson<{ body?: string; quoteId?: number | null }>(req);
  const content = str(body.body, "回复", 2, 8_000);
  let quoteId: number | null = null;
  if (body.quoteId) {
    const q = await env.DB.prepare("SELECT id, author_id FROM posts WHERE id = ? AND thread_id = ? AND deleted = 0")
      .bind(Number(body.quoteId), id)
      .first<{ id: number; author_id: number }>();
    if (q) quoteId = Number(q.id);
  }

  const now = nowIso();
  const inserted = await env.DB.prepare(
    "INSERT INTO posts (thread_id, author_id, body, quote_post_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
  )
    .bind(id, me.id, content, quoteId, now, now)
    .run();
  const postId = Number(inserted.meta.last_row_id);

  await env.DB.batch([
    env.DB.prepare(
      "UPDATE threads SET reply_count = reply_count + 1, last_activity_at = ?, updated_at = ? WHERE id = ?",
    ).bind(now, now, id),
    env.DB.prepare("UPDATE users SET xp = xp + ? WHERE id = ?").bind(XP_REPLY, me.id),
    env.DB.prepare("UPDATE users SET last_seen_at = ? WHERE id = ?").bind(now, me.id),
  ]);

  await notify(env, Number(thread.author_id), me.id, "reply", id, postId, `${me.username} 回复了你的帖子`);
  if (quoteId) {
    const q = await env.DB.prepare("SELECT author_id FROM posts WHERE id = ?")
      .bind(quoteId)
      .first<{ author_id: number }>();
    if (q) await notify(env, Number(q.author_id), me.id, "quote", id, postId, `${me.username} 引用了你的回复`);
  }
  await mentionNotify(env, me, content, id, postId);
  return json({ id: postId }, 201);
}

export async function updatePost(req: Request, env: Env, user: SessionUser | null, id: number) {
  const me = requireUser(user);
  const row = await env.DB.prepare("SELECT * FROM posts WHERE id = ? AND deleted = 0")
    .bind(id)
    .first<Row>();
  if (!row) throw new HttpError(404, "回复不存在");
  if (Number(row.author_id) !== me.id && !isMod(me)) throw new HttpError(403, "你无权修改这条回复");
  const body = await readJson<{ body?: string }>(req);
  const content = str(body.body, "回复", 2, 8_000);
  await env.DB.prepare("UPDATE posts SET body = ?, updated_at = ? WHERE id = ?")
    .bind(content, nowIso(), id)
    .run();
  return json({ ok: true });
}

export async function deletePost(_req: Request, env: Env, user: SessionUser | null, id: number) {
  const me = requireUser(user);
  const row = await env.DB.prepare("SELECT * FROM posts WHERE id = ? AND deleted = 0")
    .bind(id)
    .first<Row>();
  if (!row) throw new HttpError(404, "回复不存在");
  if (Number(row.author_id) !== me.id && !isMod(me)) throw new HttpError(403, "你无权删除这条回复");
  const now = nowIso();
  await env.DB.batch([
    env.DB.prepare("UPDATE posts SET deleted = 1, updated_at = ? WHERE id = ?").bind(now, id),
    env.DB.prepare("UPDATE threads SET reply_count = MAX(reply_count - 1, 0) WHERE id = ?").bind(row.thread_id),
  ]);
  return json({ ok: true });
}

export async function toggleLike(req: Request, env: Env, user: SessionUser | null) {
  const me = requireUser(user);
  rateLimit(`like:${me.id}`, 60, 60_000);
  const body = await readJson<{ targetType?: string; targetId?: number }>(req);
  const type = body.targetType === "post" ? "post" : body.targetType === "thread" ? "thread" : null;
  if (!type) throw new HttpError(400, "点赞对象不正确");
  const targetId = Number(body.targetId);
  if (!Number.isInteger(targetId) || targetId <= 0) throw new HttpError(400, "点赞对象不正确");

  const table = type === "thread" ? "threads" : "posts";
  const target = await env.DB.prepare(`SELECT id, author_id, ${type === "thread" ? "id AS thread_id" : "thread_id"} FROM ${table} WHERE id = ? AND deleted = 0`)
    .bind(targetId)
    .first<Row>();
  if (!target) throw new HttpError(404, "被点赞的内容不存在");
  const authorId = Number(target.author_id);
  if (authorId === me.id) throw new HttpError(400, "不能给自己点赞");

  const existing = await env.DB.prepare(
    "SELECT 1 FROM likes WHERE user_id = ? AND target_type = ? AND target_id = ?",
  )
    .bind(me.id, type, targetId)
    .first();
  const now = nowIso();

  if (existing) {
    await env.DB.batch([
      env.DB.prepare("DELETE FROM likes WHERE user_id = ? AND target_type = ? AND target_id = ?").bind(me.id, type, targetId),
      env.DB.prepare(`UPDATE ${table} SET like_count = MAX(like_count - 1, 0) WHERE id = ?`).bind(targetId),
    ]);
    const fresh = await env.DB.prepare(`SELECT like_count FROM ${table} WHERE id = ?`).bind(targetId).first<{ like_count: number }>();
    return json({ liked: false, count: Number(fresh?.like_count ?? 0) });
  }

  await env.DB.batch([
    env.DB.prepare("INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (?, ?, ?, ?)").bind(me.id, type, targetId, now),
    env.DB.prepare(`UPDATE ${table} SET like_count = like_count + 1 WHERE id = ?`).bind(targetId),
    env.DB.prepare("UPDATE users SET xp = xp + ? WHERE id = ?").bind(XP_LIKE_RECEIVED, authorId),
  ]);
  if (type === "thread") {
    await notify(env, authorId, me.id, "like", targetId, null, `${me.username} 给你的帖子点了赞`);
  }
  const fresh = await env.DB.prepare(`SELECT like_count FROM ${table} WHERE id = ?`).bind(targetId).first<{ like_count: number }>();
  return json({ liked: true, count: Number(fresh?.like_count ?? 0) });
}

export async function search(req: Request, env: Env, user: SessionUser | null) {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  if (q.length < 2) return json({ threads: [], users: [], total: 0 });
  const page = intParam(url.searchParams.get("page"), 1, 1, 100);
  const like = `%${escapeLike(q)}%`;
  const total = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM threads WHERE deleted = 0 AND (title LIKE ? OR body LIKE ?)",
  )
    .bind(like, like)
    .first<{ n: number }>();
  const { results } = await env.DB.prepare(
    `SELECT ${THREAD_COLUMNS} FROM threads t
     JOIN categories c ON c.id = t.category_id JOIN users u ON u.id = t.author_id
     WHERE t.deleted = 0 AND (t.title LIKE ? OR t.body LIKE ?)
     ORDER BY t.last_activity_at DESC LIMIT ? OFFSET ?`,
  )
    .bind(like, like, PAGE_SIZE, (page - 1) * PAGE_SIZE)
    .all<Row>();
  const liked = await likedIds(env.DB, user?.id, "thread", results.map((r) => Number(r.id)));
  const { results: users } = await env.DB.prepare(
    "SELECT id, username, role, xp, avatar FROM users WHERE username LIKE ? AND status != 'banned' LIMIT 6",
  )
    .bind(like)
    .all<Row>();
  return json({
    threads: results.map((r) => threadOf(r, liked.has(Number(r.id)))).map((t) => ({ ...t, excerpt: excerptOf(t.excerpt ?? "") })),
    users: users.map((r) => authorOf({ author_id: r.id, author_name: r.username, author_role: r.role, author_xp: r.xp, author_avatar: r.avatar }, "author_")),
    page,
    pageCount: pageOf(Number(total?.n ?? 0), PAGE_SIZE),
    total: Number(total?.n ?? 0),
  });
}

export async function getCategories(_req: Request, env: Env) {
  const [categories, lastThreads] = await Promise.all([
    env.DB.prepare(
      `SELECT c.id, c.slug, c.name, c.tagline, c.icon, c.accent, c.post_role, c.sort_order,
        (SELECT COUNT(*) FROM threads t WHERE t.category_id = c.id AND t.deleted = 0) AS thread_count,
        (SELECT COUNT(*) FROM posts p JOIN threads t ON t.id = p.thread_id
          WHERE t.category_id = c.id AND p.deleted = 0) AS post_count
       FROM categories c ORDER BY c.sort_order`,
    ).all<Row>(),
    // 每个版块最近活跃的一帖：列表右侧不留大片空白，也方便判断该去哪个版块
    env.DB.prepare(
      `SELECT * FROM (
         SELECT ${THREAD_COLUMNS}, ROW_NUMBER() OVER (PARTITION BY t.category_id ORDER BY t.last_activity_at DESC) rn
         FROM threads t JOIN categories c ON c.id = t.category_id JOIN users u ON u.id = t.author_id
         WHERE t.deleted = 0
       ) x WHERE x.rn = 1`,
    ).all<Row>(),
  ]);
  const lastByCategory = new Map<number, Row>();
  for (const row of lastThreads.results) lastByCategory.set(Number(row.category_id), row);

  return json({
    items: categories.results.map((r) => ({
      ...categoryOf(r, lastByCategory.has(Number(r.id)) ? threadOf(lastByCategory.get(Number(r.id))!) : null),
      postRole: r.post_role,
    })),
  });
}

export async function toggleBookmark(req: Request, env: Env, user: SessionUser | null, threadId: number) {
  const me = requireWritable(user);
  rateLimit(`bookmark:${me.id}`, 60, 60_000);
  const thread = await env.DB.prepare("SELECT id, like_count FROM threads WHERE id = ? AND deleted = 0")
    .bind(threadId)
    .first<Row>();
  if (!thread) throw new HttpError(404, "帖子不存在或已被删除");
  const existing = await env.DB.prepare("SELECT 1 AS ok FROM bookmarks WHERE user_id = ? AND thread_id = ?")
    .bind(me.id, threadId)
    .first<Row>();
  if (existing) {
    await env.DB.prepare("DELETE FROM bookmarks WHERE user_id = ? AND thread_id = ?").bind(me.id, threadId).run();
  } else {
    await env.DB.prepare("INSERT INTO bookmarks (user_id, thread_id, created_at) VALUES (?, ?, ?)")
      .bind(me.id, threadId, nowIso())
      .run();
  }
  const count = await env.DB.prepare("SELECT COUNT(*) AS n FROM bookmarks WHERE thread_id = ?")
    .bind(threadId)
    .first<{ n: number }>();
  return json({ bookmarked: !existing, count: Number(count?.n ?? 0) });
}
