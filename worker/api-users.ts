import { XP_CHECKIN, progressOf } from "../shared/game";
import type { Env, SessionUser } from "./env";
import {
  createSession, destroySession, hashPassword, isMod, newSalt, requireUser, sessionUser,
  validateUsername, verifyPassword,
} from "./auth";
import {
  HttpError, clientIp, clearCookie, isSecure, json, nowIso, rateLimit, readJson, sessionCookie,
  shanghaiDate, str,
} from "./util";
import { authorOf, userOf } from "./view";
import { POST_COLUMNS, THREAD_COLUMNS, threadOf } from "./view";

type Row = Record<string, any>;

const THIRTY_DAYS = 30 * 86400;

/* ---------------------------------------------------------------- avatars */

/* 16×16 的像素头约 300 字符，48×48 的清晰头能到 8–10 KB，上限留足余量。 */
const AVATAR_MAX_CHARS = 12000;
const PNG_PREFIX = "data:image/png;base64,";

const LIB_AVATAR = /^\/avatars\/[a-z0-9-]{2,24}\.webp$/;

/**
 * An avatar is either a path to one of the nine library pictures under
 * /avatars/ (plain static files, the originals as uploaded), or the user's own
 * PNG data URL at 16×16 (pixelated) or 48×48 (kept sharp). Anything else would
 * happily become an <img src>, so the shape is enforced here as well.
 */
function validateAvatar(raw: string): string {
  if (raw === "") return "";
  if (raw.startsWith("/avatars/")) {
    if (!LIB_AVATAR.test(raw)) throw new HttpError(400, "头像地址不对");
    return raw;
  }
  if (!raw.startsWith(PNG_PREFIX)) throw new HttpError(400, "头像要么是库里的图，要么是 PNG 图片");
  const b64 = raw.slice(PNG_PREFIX.length);
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) throw new HttpError(400, "头像数据不完整，换一张试试");
  if (raw.length > AVATAR_MAX_CHARS) throw new HttpError(413, "头像太大了，压缩后再传");
  let bytes: Uint8Array;
  try {
    const bin = atob(b64);
    bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  } catch {
    throw new HttpError(400, "头像数据不完整，换一张试试");
  }
  if (bytes.length < 24 || bytes[0] !== 0x89 || bytes[1] !== 0x50 || bytes[2] !== 0x4e || bytes[3] !== 0x47) {
    throw new HttpError(400, "头像不是有效的 PNG");
  }
  const w = ((bytes[16] << 24) | (bytes[17] << 16) | (bytes[18] << 8) | bytes[19]) >>> 0;
  const h = ((bytes[20] << 24) | (bytes[21] << 16) | (bytes[22] << 8) | bytes[23]) >>> 0;
  if (w !== h) throw new HttpError(400, "头像必须是正方形");
  if (w < 4 || w > 64) throw new HttpError(400, "头像尺寸要是 4–64 像素的正方形");
  return raw;
}

function authResponse(user: Row, token: string, secure: boolean) {
  const fresh = mapSessionUser(user);
  return json(
    { user: userOf(fresh, { email: fresh.email }) },
    200,
    { "set-cookie": sessionCookie(token, THIRTY_DAYS, secure) },
  );
}

function mapSessionUser(row: Row): SessionUser {
  return {
    id: Number(row.id),
    username: String(row.username),
    role: row.role ?? "user",
    xp: Number(row.xp ?? 0),
    bio: String(row.bio ?? ""),
    signature: String(row.signature ?? ""),
    avatar: String(row.avatar ?? ""),
    email: String(row.email ?? ""),
    status: row.status ?? "active",
    createdAt: String(row.created_at ?? ""),
    streak: Number(row.streak ?? 0),
    lastCheckin: row.last_checkin ? String(row.last_checkin) : null,
  };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** 邮箱统一小写，注册和补填都走这一条规则。 */
function normalizeEmail(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) throw new HttpError(400, "邮箱不能为空");
  const email = value.trim().toLowerCase();
  if (!EMAIL_RE.test(email)) throw new HttpError(400, "邮箱格式不正确，检查一下有没有打错");
  if (email.length > 120) throw new HttpError(400, "邮箱最多 120 个字符");
  return email;
}

export async function register(req: Request, env: Env) {
  rateLimit(`reg:${clientIp(req)}`, 5, 60 * 60_000);
  const body = await readJson<{ username?: string; password?: string; email?: string; avatar?: string }>(req);
  const username = validateUsername(str(body.username, "用户名", 3, 16));
  const password = str(body.password, "密码", 8, 72);
  // 注册时就能挑一张库里的脸；不挑就留空，前端按用户名分配。
  const avatar = body.avatar === undefined ? "" : validateAvatar(String(body.avatar));
  // 注册必须留邮箱：唯一、大小写不敏感，只用来证明这个号是你的，不对外公开。
  if (!body.email || !String(body.email).trim()) throw new HttpError(400, "注册需要填一个邮箱");
  const email = normalizeEmail(body.email);

  const exists = await env.DB.prepare("SELECT id FROM users WHERE username_lower = ?")
    .bind(username.toLowerCase())
    .first();
  if (exists) throw new HttpError(409, "这个用户名已经被占用了");

  const taken = await env.DB.prepare("SELECT id FROM users WHERE email_lower = ?").bind(email).first();
  if (taken) throw new HttpError(409, "这个邮箱已经注册过了，换个邮箱或直接登录");

  const salt = newSalt();
  const hash = await hashPassword(password, salt);
  const now = nowIso();
  // 第一个注册的账号自动成为管理员，避免新部署的站点无人可管理
  const first = !(await env.DB.prepare("SELECT id FROM users LIMIT 1").first());
  const inserted = await env.DB.prepare(
    `INSERT INTO users (username, username_lower, email, email_lower, password_hash, salt, role, avatar, created_at, last_seen_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(username, username.toLowerCase(), email, email, hash, salt, first ? "admin" : "user", avatar, now, now)
    .run();
  const id = Number(inserted.meta.last_row_id);
  const row = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(id).first<Row>();
  const session = await createSession(env, id, req.headers.get("user-agent"));
  return authResponse(row!, session.token, isSecure(req));
}

export async function login(req: Request, env: Env) {
  const ip = clientIp(req);
  rateLimit(`login:${ip}`, 10, 15 * 60_000);
  const body = await readJson<{ username?: string; password?: string }>(req);
  const username = str(body.username, "用户名", 3, 16);
  const password = str(body.password, "密码", 1, 72);

  const row = await env.DB.prepare("SELECT * FROM users WHERE username_lower = ?")
    .bind(username.toLowerCase())
    .first<Row>();
  if (!row) throw new HttpError(401, "用户名或密码不正确");
  if (row.status === "banned") throw new HttpError(403, "这个账号已被封禁");
  if (!(await verifyPassword(password, String(row.salt), String(row.password_hash)))) {
    throw new HttpError(401, "用户名或密码不正确");
  }

  await env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(nowIso()).run();
  const session = await createSession(env, Number(row.id), req.headers.get("user-agent"));
  await env.DB.prepare("UPDATE users SET last_seen_at = ? WHERE id = ?").bind(nowIso(), row.id).run();
  return authResponse(row, session.token, isSecure(req));
}

export async function logout(req: Request, env: Env) {
  const token = req.headers.get("cookie")?.match(/craft_session=([^;]+)/)?.[1];
  if (token) await destroySession(env, token);
  return json({ ok: true }, 200, { "set-cookie": clearCookie(isSecure(req)) });
}

export async function me(req: Request, env: Env, user: SessionUser | null) {
  if (!user) return json({ user: null, unread: 0 });
  const unread = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM notifications WHERE user_id = ? AND read_at IS NULL",
  )
    .bind(user.id)
    .first<{ n: number }>();
  return json({
    user: userOf(user, { checkedInToday: user.lastCheckin === shanghaiDate(), email: user.email }),
    unread: Number(unread?.n ?? 0),
  });
}

export async function updateMe(req: Request, env: Env, user: SessionUser | null) {
  const me = requireUser(user);
  const body = await readJson<{ bio?: string; signature?: string; avatar?: string; email?: string }>(req);
  const bio = body.bio === undefined ? null : str(body.bio, "简介", 0, 200);
  const signature = body.signature === undefined ? null : str(body.signature, "签名", 0, 120);
  const avatar = body.avatar === undefined ? null : validateAvatar(String(body.avatar));
  // 老账号（0004 之前注册的）可以补填一次邮箱，绑上就锁死，避免占用和互相抢号。
  const email = body.email === undefined ? null : normalizeEmail(body.email);
  if (email !== null) {
    if (me.email) throw new HttpError(400, "这个号已经绑过邮箱了，不能改");
    const taken = await env.DB.prepare("SELECT id FROM users WHERE email_lower = ?").bind(email).first();
    if (taken) throw new HttpError(409, "这个邮箱已经注册过了");
  }
  if (bio === null && signature === null && avatar === null && email === null)
    throw new HttpError(400, "没有要保存的内容");
  if (avatar !== null) rateLimit(`avatar:${me.id}`, 12, 60 * 60_000);
  const sets: string[] = [];
  const values: unknown[] = [];
  if (bio !== null) {
    sets.push("bio = ?");
    values.push(bio);
  }
  if (signature !== null) {
    sets.push("signature = ?");
    values.push(signature);
  }
  if (avatar !== null) {
    sets.push("avatar = ?");
    values.push(avatar);
  }
  if (email !== null) {
    sets.push("email = ?", "email_lower = ?");
    values.push(email, email);
  }
  await env.DB.prepare(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`).bind(...values, me.id).run();
  const row = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(me.id).first<Row>();
  const fresh = mapSessionUser(row!);
  return json({ user: userOf(fresh, { email: fresh.email }) });
}

export async function changePassword(req: Request, env: Env, user: SessionUser | null) {
  const me = requireUser(user);
  rateLimit(`password:${me.id}`, 5, 60 * 60_000);
  const body = await readJson<{ current?: string; next?: string }>(req);
  const current = str(body.current, "当前密码", 1, 64);
  const next = str(body.next, "新密码", 8, 64);
  const row = await env.DB.prepare("SELECT password_hash, salt FROM users WHERE id = ?")
    .bind(me.id)
    .first<Row>();
  if (!row) throw new HttpError(404, "用户不存在");
  const ok = await verifyPassword(current, String(row.salt), String(row.password_hash));
  if (!ok) throw new HttpError(400, "当前密码不正确");
  if (current === next) throw new HttpError(400, "新密码和当前密码一样");
  const salt = newSalt();
  const hash = await hashPassword(next, salt);
  await env.DB.prepare("UPDATE users SET password_hash = ?, salt = ? WHERE id = ?")
    .bind(hash, salt, me.id)
    .run();
  return json({ ok: true });
}

export async function checkin(_req: Request, env: Env, user: SessionUser | null) {
  const me = requireUser(user);
  if (me.status === "muted") throw new HttpError(403, "你正在被禁言");
  const today = shanghaiDate();
  if (me.lastCheckin === today) throw new HttpError(409, "今天已经签到过了，明天再来");
  const yesterday = shanghaiDate(-1);
  const streak = me.lastCheckin === yesterday ? me.streak + 1 : 1;
  const bonus = Math.min(streak, 7);
  const gain = XP_CHECKIN + bonus;
  await env.DB.prepare("UPDATE users SET xp = xp + ?, streak = ?, last_checkin = ? WHERE id = ?")
    .bind(gain, streak, today, me.id)
    .run();
  const row = await env.DB.prepare("SELECT * FROM users WHERE id = ?").bind(me.id).first<Row>();
  const u = mapSessionUser(row!);
  const p = progressOf(u.xp);
  return json({ gain, streak, xp: u.xp, level: p.level, rank: p.rank.title, percent: p.percent });
}

export async function profile(req: Request, env: Env, viewer: SessionUser | null, username: string) {
  const row = await env.DB.prepare("SELECT * FROM users WHERE username_lower = ?")
    .bind(username.toLowerCase())
    .first<Row>();
  if (!row || row.status === "banned") throw new HttpError(404, "找不到这位玩家");
  const id = Number(row.id);
  const [threads, posts, likesReceived, recentThreads, recentPosts, bookmarks] = await Promise.all([
    env.DB.prepare("SELECT COUNT(*) AS n FROM threads WHERE author_id = ? AND deleted = 0").bind(id).first<{ n: number }>(),
    env.DB.prepare("SELECT COUNT(*) AS n FROM posts WHERE author_id = ? AND deleted = 0").bind(id).first<{ n: number }>(),
    env.DB.prepare(
      `SELECT (SELECT COALESCE(SUM(like_count),0) FROM threads WHERE author_id = ?1 AND deleted = 0)
            + (SELECT COALESCE(SUM(like_count),0) FROM posts WHERE author_id = ?1 AND deleted = 0) AS n`,
    )
      .bind(id)
      .first<{ n: number }>(),
    env.DB.prepare(
      `SELECT ${THREAD_COLUMNS} FROM threads t
       JOIN categories c ON c.id = t.category_id JOIN users u ON u.id = t.author_id
       WHERE t.author_id = ? AND t.deleted = 0 ORDER BY t.created_at DESC LIMIT 5`,
    )
      .bind(id)
      .all<Row>(),
    env.DB.prepare(
      `SELECT ${POST_COLUMNS}, th.title AS thread_title, th.id AS thread_id FROM posts p
       JOIN users u ON u.id = p.author_id
       LEFT JOIN posts qp ON qp.id = p.quote_post_id AND qp.deleted = 0
       LEFT JOIN users qu ON qu.id = qp.author_id
       JOIN threads th ON th.id = p.thread_id
       WHERE p.author_id = ? AND p.deleted = 0 ORDER BY p.created_at DESC LIMIT 5`,
    )
      .bind(id)
      .all<Row>(),
    env.DB.prepare(
      `SELECT ${THREAD_COLUMNS} FROM bookmarks b
       JOIN threads t ON t.id = b.thread_id
       JOIN categories c ON c.id = t.category_id JOIN users u ON u.id = t.author_id
       WHERE b.user_id = ? AND t.deleted = 0 ORDER BY b.created_at DESC LIMIT 8`,
    )
      .bind(viewer && viewer.id === id ? id : -1)
      .all<Row>(),
  ]);
  const p = progressOf(Number(row.xp));
  const self = mapSessionUser(row);
  const isSelf = !!viewer && viewer.id === id;
  const userView = userOf(self, {
    threadCount: Number(threads?.n ?? 0),
    postCount: Number(posts?.n ?? 0),
    likesReceived: Number(likesReceived?.n ?? 0),
    ...(isSelf ? { email: self.email } : {}),
  });
  return json({
    user: userView,
    progress: p,
    recentThreads: recentThreads.results.map((r) => threadOf(r)).map((t) => ({ ...t, excerpt: undefined })),
    bookmarks: bookmarks.results.map((r) => threadOf(r)).map((t) => ({ ...t, excerpt: undefined })),
    recentPosts: recentPosts.results.map((r) => ({
      id: Number(r.id),
      body: String(r.body).slice(0, 160),
      createdAt: String(r.created_at),
      threadId: Number(r.thread_id),
      threadTitle: String(r.thread_title),
    })),
    isSelf,
  });
}

export async function leaderboard(_req: Request, env: Env) {
  const { results } = await env.DB.prepare(
    `SELECT id, username, role, xp, bio, avatar,
      (SELECT COUNT(*) FROM threads t WHERE t.author_id = users.id AND t.deleted = 0) AS thread_count,
      (SELECT COUNT(*) FROM posts p WHERE p.author_id = users.id AND p.deleted = 0) AS post_count
     FROM users WHERE status != 'banned' ORDER BY xp DESC LIMIT 20`,
  ).all<Row>();
  return json({
    players: results.map((r, i) => ({
      place: i + 1,
      ...authorOf({ author_id: r.id, author_name: r.username, author_role: r.role, author_xp: r.xp, author_avatar: r.avatar }, "author_"),
      bio: String(r.bio ?? ""),
      threadCount: Number(r.thread_count ?? 0),
      postCount: Number(r.post_count ?? 0),
    })),
  });
}

export async function notifications(_req: Request, env: Env, user: SessionUser | null) {
  const me = requireUser(user);
  const { results } = await env.DB.prepare(
    `SELECT n.*, a.username AS actor_name, t.title AS thread_title
     FROM notifications n
     LEFT JOIN users a ON a.id = n.actor_id
     LEFT JOIN threads t ON t.id = n.thread_id
     WHERE n.user_id = ? ORDER BY n.created_at DESC LIMIT 40`,
  )
    .bind(me.id)
    .all<Row>();
  return json({
    items: results.map((r) => ({
      id: Number(r.id),
      kind: r.kind,
      actor: r.actor_name ?? null,
      threadId: r.thread_id ? Number(r.thread_id) : null,
      threadTitle: r.thread_title ?? null,
      preview: String(r.preview ?? ""),
      read: !!r.read_at,
      createdAt: String(r.created_at),
    })),
    unread: results.filter((r) => !r.read_at).length,
  });
}

export async function readNotifications(req: Request, env: Env, user: SessionUser | null) {
  const me = requireUser(user);
  const body = await readJson<{ ids?: number[] }>(req).catch(() => ({} as { ids?: number[] }));
  const now = nowIso();
  if (Array.isArray(body.ids) && body.ids.length > 0) {
    const ids = body.ids.slice(0, 40).map(Number).filter(Number.isInteger);
    if (ids.length === 0) return json({ ok: true });
    const marks = ids.map(() => "?").join(",");
    await env.DB.prepare(`UPDATE notifications SET read_at = ? WHERE user_id = ? AND id IN (${marks})`)
      .bind(now, me.id, ...ids)
      .run();
  } else {
    await env.DB.prepare("UPDATE notifications SET read_at = ? WHERE user_id = ? AND read_at IS NULL")
      .bind(now, me.id)
      .run();
  }
  return json({ ok: true });
}

export async function report(req: Request, env: Env, user: SessionUser | null) {
  const me = requireUser(user);
  rateLimit(`report:${me.id}`, 5, 60 * 60_000);
  const body = await readJson<{ targetType?: string; targetId?: number; reason?: string }>(req);
  const type = body.targetType === "thread" || body.targetType === "post" ? body.targetType : null;
  if (!type) throw new HttpError(400, "举报对象不正确");
  const id = Number(body.targetId);
  const reason = str(body.reason, "举报理由", 4, 200);
  const table = type === "thread" ? "threads" : "posts";
  const exists = await env.DB.prepare(`SELECT id FROM ${table} WHERE id = ? AND deleted = 0`).bind(id).first();
  if (!exists) throw new HttpError(404, "内容不存在");
  await env.DB.prepare(
    "INSERT INTO reports (reporter_id, target_type, target_id, reason, created_at) VALUES (?, ?, ?, ?, ?)",
  )
    .bind(me.id, type, id, reason, nowIso())
    .run();
  return json({ ok: true }, 201);
}

export async function adminReports(_req: Request, env: Env, user: SessionUser | null) {
  const me = requireUser(user);
  if (!isMod(me)) throw new HttpError(403, "需要版主权限");
  const { results } = await env.DB.prepare(
    `SELECT r.*, u.username AS reporter_name FROM reports r
     JOIN users u ON u.id = r.reporter_id
     ORDER BY (r.status = 'open') DESC, r.created_at DESC LIMIT 60`,
  ).all<Row>();
  const open = await env.DB.prepare("SELECT COUNT(*) AS n FROM reports WHERE status = 'open'").first<{ n: number }>();
  return json({
    items: results.map((r) => ({
      id: Number(r.id),
      reporter: String(r.reporter_name),
      targetType: String(r.target_type),
      targetId: Number(r.target_id),
      reason: String(r.reason),
      status: r.status,
      createdAt: String(r.created_at),
    })),
    open: Number(open?.n ?? 0),
  });
}

export async function resolveReport(req: Request, env: Env, user: SessionUser | null, id: number) {
  const me = requireUser(user);
  if (!isMod(me)) throw new HttpError(403, "需要版主权限");
  await env.DB.prepare("UPDATE reports SET status = 'closed' WHERE id = ?").bind(id).run();
  return json({ ok: true });
}

export async function adminUsers(req: Request, env: Env, user: SessionUser | null) {
  const me = requireUser(user);
  if (!isMod(me)) throw new HttpError(403, "需要版主权限");
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  const where = q ? "WHERE username LIKE ?" : "";
  const { results } = await env.DB.prepare(
    `SELECT id, username, role, status, xp, created_at,
      (SELECT COUNT(*) FROM threads t WHERE t.author_id = users.id AND t.deleted = 0) AS thread_count,
      (SELECT COUNT(*) FROM posts p WHERE p.author_id = users.id AND p.deleted = 0) AS post_count
     FROM users ${where} ORDER BY created_at DESC LIMIT 40`,
  )
    .bind(...(q ? [`%${q}%`] : []))
    .all<Row>();
  return json({
    items: results.map((r) => ({
      id: Number(r.id),
      username: String(r.username),
      role: r.role,
      status: r.status,
      xp: Number(r.xp),
      threads: Number(r.thread_count ?? 0),
      posts: Number(r.post_count ?? 0),
      joinedAt: String(r.created_at),
    })),
  });
}

export async function adminUpdateUser(req: Request, env: Env, user: SessionUser | null, id: number) {
  const me = requireUser(user);
  if (!isMod(me)) throw new HttpError(403, "需要版主权限");
  if (me.role !== "admin") throw new HttpError(403, "只有管理员能调整账号权限");
  if (id === me.id) throw new HttpError(400, "不能修改自己的账号");
  const body = await readJson<{ role?: string; status?: string }>(req);
  const target = await env.DB.prepare("SELECT id, role FROM users WHERE id = ?").bind(id).first<Row>();
  if (!target) throw new HttpError(404, "用户不存在");
  if (target.role === "admin" && body.role !== "admin") throw new HttpError(400, "不能降级其他管理员");

  const sets: string[] = [];
  const values: unknown[] = [];
  if (body.role !== undefined) {
    if (!["user", "mod", "admin"].includes(body.role)) throw new HttpError(400, "角色不正确");
    sets.push("role = ?");
    values.push(body.role);
  }
  if (body.status !== undefined) {
    if (!["active", "muted", "banned"].includes(body.status)) throw new HttpError(400, "状态不正确");
    sets.push("status = ?");
    values.push(body.status);
  }
  if (sets.length === 0) throw new HttpError(400, "没有要修改的内容");
  await env.DB.prepare(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`).bind(...values, id).run();
  if (body.status === "banned" || body.status === "muted") {
    await env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id).run();
  }
  return json({ ok: true });
}

export async function currentUser(req: Request, env: Env) {
  return sessionUser(req, env);
}
