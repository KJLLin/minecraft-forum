import type { Env } from "./env";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers,
    },
  });
}

export async function readJson<T = Record<string, unknown>>(req: Request): Promise<T> {
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > 200_000) throw new HttpError(413, "内容太长了，先精简一下");
  try {
    return (await req.json()) as T;
  } catch {
    throw new HttpError(400, "请求格式不正确");
  }
}

export function str(value: unknown, field: string, min: number, max: number): string {
  if (typeof value !== "string") throw new HttpError(400, `${field}不能为空`);
  const s = value.trim();
  if (s.length < min) throw new HttpError(400, `${field}至少 ${min} 个字符`);
  if (s.length > max) throw new HttpError(400, `${field}最多 ${max} 个字符`);
  return s;
}

export function intParam(value: unknown, fallback: number, min: number, max: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(n)));
}

export function nowIso() {
  return new Date().toISOString();
}

/** Today's date in Asia/Shanghai, used for check-in streaks. */
export function shanghaiDate(offsetDays = 0) {
  const ms = Date.now() + 8 * 3600_000 + offsetDays * 86400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

export function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.get("cookie") ?? "";
  const out: Record<string, string> = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}

export function sessionCookie(token: string, maxAge: number, secure: boolean) {
  return [
    `craft_session=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
    secure ? "Secure" : "",
  ]
    .filter(Boolean)
    .join("; ");
}

export function clearCookie(secure: boolean) {
  return sessionCookie("", 0, secure);
}

export function isSecure(req: Request) {
  return new URL(req.url).protocol === "https:";
}

/** Reject cross-site state changes. Browsers always send Origin for them. */
export function assertSameOrigin(req: Request) {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") return;
  const origin = req.headers.get("origin");
  if (!origin) return;
  const host = req.headers.get("host");
  try {
    if (new URL(origin).host !== host) throw new HttpError(403, "跨站请求被拒绝");
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(403, "来源不合法");
  }
}

const buckets = new Map<string, { count: number; reset: number }>();

/** Best-effort per-isolate limiter; keeps spam bursts away without extra storage. */
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return;
  }
  bucket.count += 1;
  if (bucket.count > limit) throw new HttpError(429, "手速太快了，歇一会儿再来");
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
  }
}

export function clientIp(req: Request) {
  return req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for") ?? "unknown";
}

export function pageOf(total: number, per: number) {
  return Math.max(1, Math.ceil(total / per));
}

export function escapeLike(q: string) {
  return q.replace(/[%_\\]/g, (c) => `\\${c}`);
}
