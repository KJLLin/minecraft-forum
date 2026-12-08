import type { Env, SessionUser } from "./env";
import { HttpError, parseCookies, sessionCookie, isSecure, nowIso } from "./util";

const encoder = new TextEncoder();
const SESSION_TTL = 30 * 86400; // seconds
const ITERATIONS = 10_000;

function toB64(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let out = "";
  for (let i = 0; i < bytes.length; i += 4096) {
    out += String.fromCharCode(...bytes.subarray(i, i + 4096));
  }
  return btoa(out);
}

function randomB64(bytes = 24): string {
  const raw = new Uint8Array(bytes);
  crypto.getRandomValues(raw);
  return toB64(raw).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function newSalt(): string {
  const raw = new Uint8Array(16);
  crypto.getRandomValues(raw);
  return toB64(raw);
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: encoder.encode(salt), iterations: ITERATIONS, hash: "SHA-256" },
    key,
    256,
  );
  return `pbkdf2$${ITERATIONS}$${toB64(bits)}`;
}

export async function verifyPassword(password: string, salt: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 3) return false;
  const iterations = Number(parts[1]);
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: encoder.encode(salt), iterations, hash: "SHA-256" },
    key,
    256,
  );
  const candidate = toB64(bits);
  if (candidate.length !== parts[2].length) return false;
  let diff = 0;
  for (let i = 0; i < candidate.length; i++) {
    diff |= candidate.charCodeAt(i) ^ parts[2].charCodeAt(i);
  }
  return diff === 0;
}

async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(token));
  return toB64(digest);
}

export async function createSession(env: Env, userId: number, userAgent: string | null) {
  const token = randomB64(32);
  const tokenHash = await hashToken(token);
  const now = new Date();
  const expires = new Date(now.getTime() + SESSION_TTL * 1000).toISOString();
  await env.DB.prepare(
    "INSERT INTO sessions (token_hash, user_id, created_at, expires_at, user_agent) VALUES (?, ?, ?, ?, ?)",
  )
    .bind(tokenHash, userId, now.toISOString(), expires, userAgent?.slice(0, 200) ?? null)
    .run();
  return { token, expires };
}

export function setSessionHeaders(token: string, expires: string, secure: boolean, extra: Record<string, string> = {}) {
  return sessionCookie(token, SESSION_TTL, secure);
}

export async function destroySession(env: Env, token: string) {
  const tokenHash = await hashToken(token);
  await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
}

function mapUser(row: Record<string, unknown>): SessionUser {
  return {
    id: Number(row.id),
    username: String(row.username),
    role: (row.role as SessionUser["role"]) ?? "user",
    xp: Number(row.xp ?? 0),
    bio: String(row.bio ?? ""),
    signature: String(row.signature ?? ""),
    avatar: String(row.avatar ?? ""),
    email: String(row.email ?? ""),
    status: (row.status as SessionUser["status"]) ?? "active",
    createdAt: String(row.created_at ?? ""),
    streak: Number(row.streak ?? 0),
    lastCheckin: row.last_checkin ? String(row.last_checkin) : null,
  };
}

export async function sessionUser(req: Request, env: Env): Promise<SessionUser | null> {
  const token = parseCookies(req).craft_session;
  if (!token) return null;
  const tokenHash = await hashToken(token);
  const row = await env.DB.prepare(
    `SELECT u.*, s.expires_at FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?`,
  )
    .bind(tokenHash)
    .first<Record<string, unknown>>();
  if (!row) return null;
  if (String(row.expires_at) < nowIso()) {
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
    return null;
  }
  const lastSeen = String(row.last_seen_at ?? "");
  const cutoff = new Date(Date.now() - 5 * 60_000).toISOString();
  if (!lastSeen || lastSeen < cutoff) {
    await env.DB.prepare("UPDATE users SET last_seen_at = ? WHERE id = ?")
      .bind(nowIso(), Number(row.id))
      .run();
  }
  return mapUser(row);
}

export function requireUser(user: SessionUser | null): SessionUser {
  if (!user) throw new HttpError(401, "请先登录");
  if (user.status === "banned") throw new HttpError(403, "这个账号已被封禁");
  return user;
}

export function requireWritable(user: SessionUser | null): SessionUser {
  const u = requireUser(user);
  if (u.status === "muted") throw new HttpError(403, "你正在被禁言");
  return u;
}

export function isMod(user: SessionUser | null): boolean {
  return !!user && (user.role === "mod" || user.role === "admin");
}

export const RESERVED_NAMES = new Set([
  "admin", "administrator", "root", "system", "mod", "moderator", "craftforum", "server",
  "管理员", "官方", "版主",
]);

export function validateUsername(username: string): string {
  if (!/^[A-Za-z0-9_]{3,16}$/.test(username)) {
    throw new HttpError(400, "用户名是 3-16 位字母、数字或下划线");
  }
  if (RESERVED_NAMES.has(username.toLowerCase())) throw new HttpError(400, "这个用户名被保留了");
  return username;
}
