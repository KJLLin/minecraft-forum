import type {
  AdminUserDTO, CategoryDTO, ListResponse, NotificationDTO, OverviewDTO, ReportDTO, StatsDTO,
  ThreadDetail, ThreadSummary, UserDTO,
} from "../shared/types";

import { failureFrom, isRetriable, parseJsonText } from "./lib/http";

export type ApiErrorKind = "http" | "network" | "timeout";

export class ApiError extends Error {
  constructor(public status: number, message: string, public kind: ApiErrorKind = "http") {
    super(message);
  }
  /** Network blips and 5xx are worth retrying; a 404 or 403 is not. */
  get retriable() {
    return this.kind !== "http" || isRetriable(this.status);
  }
}

/** Fired once per failed call when the session cookie is gone, so the shell can react. */
export const UNAUTHORIZED_EVENT = "craft:unauthorized";

const TIMEOUT_MS = 20_000;

function sleep(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function once<T>(path: string, init: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      ...init,
      credentials: "same-origin",
      signal: controller.signal,
      headers: {
        ...(init.body ? { "content-type": "application/json" } : {}),
        ...init.headers,
      },
    });
  } catch (err) {
    if ((err as Error)?.name === "AbortError") {
      throw new ApiError(0, "请求超时了，检查网络后重试", "timeout");
    }
    throw new ApiError(0, "网络连不上，检查网络后重试", "network");
  } finally {
    window.clearTimeout(timer);
  }

  const text = await res.text().catch(() => "");
  if (!res.ok) {
    if (res.status === 401 && !path.startsWith("/auth/")) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    const failure = failureFrom(res.status, text);
    throw new ApiError(failure.status, failure.message);
  }
  if (!text) return null as T;
  const data = parseJsonText(text);
  if (data === null) throw new ApiError(res.status, "服务返回了无法识别的内容，稍后再试", "network");
  return data as T;
}

/**
 * Read-only calls get one silent retry: mobile networks drop the first packet
 * often enough that this alone removes most "点一下就好了" moments.
 * Writes are never retried, so a reply can never be posted twice.
 */
async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method ?? "GET").toUpperCase();
  const idempotent = method === "GET" || method === "HEAD";
  try {
    return await once<T>(path, init);
  } catch (err) {
    if (!idempotent || !(err instanceof ApiError) || err.status !== 0) throw err;
    await sleep(350);
    return once<T>(path, init);
  }
}

const get = <T>(path: string) => request<T>(path);
const post = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) });
const patch = <T>(path: string, body: unknown) =>
  request<T>(path, { method: "PATCH", body: JSON.stringify(body) });
const del = <T>(path: string) => request<T>(path, { method: "DELETE" });

export interface ThreadPage extends ListResponse<ThreadSummary> {
  category: CategoryDTO;
}

export interface ThreadView extends ThreadDetail {
  posts: {
    id: number;
    author: ThreadSummary["author"];
    body: string;
    createdAt: string;
    likeCount: number;
    liked: boolean;
    canEdit: boolean;
    quote: { id: number; author: ThreadSummary["author"]; body: string } | null;
  }[];
}

export interface ProfileView {
  user: UserDTO & { threadCount: number; postCount: number; likesReceived: number };
  progress: { level: number; rank: { title: string; en: string }; intoLevel: number; needed: number; percent: number; nextAt: number };
  recentThreads: ThreadSummary[];
  recentPosts: { id: number; body: string; createdAt: string; threadId: number; threadTitle: string }[];
  isSelf: boolean;
  bookmarks: ThreadSummary[];
}

export const api = {
  me: () => get<{ user: UserDTO | null; unread: number }>("/me"),
  register: (username: string, password: string, email: string, avatar?: string) =>
    post<{ user: UserDTO }>("/auth/register", { username, password, email, avatar }),
  login: (username: string, password: string) => post<{ user: UserDTO }>("/auth/login", { username, password }),
  logout: () => post<{ ok: true }>("/auth/logout"),
  checkin: () => post<{ gain: number; streak: number; xp: number; level: number; rank: string; percent: number }>("/me/checkin"),
  updateMe: (data: { bio?: string; signature?: string; avatar?: string; email?: string }) => patch<{ user: UserDTO }>("/me", data),
  changePassword: (data: { current: string; next: string }) => post<{ ok: true }>("/me/password", data),

  overview: () => get<OverviewDTO>("/overview"),
  categories: () => get<{ items: (CategoryDTO & { postRole: string })[] }>("/categories"),
  category: (slug: string, sort = "latest", page = 1) =>
    get<ThreadPage>(`/categories/${slug}?sort=${sort}&page=${page}`),
  thread: (id: number, page = 1) => get<ThreadView>(`/threads/${id}?page=${page}`),
  createThread: (category: string, title: string, body: string) =>
    post<{ id: number }>("/threads", { category, title, body }),
  updateThread: (id: number, data: { title?: string; body?: string; pinned?: boolean; locked?: boolean }) =>
    patch<{ ok: true }>(`/threads/${id}`, data),
  deleteThread: (id: number) => del<{ ok: true }>(`/threads/${id}`),
  reply: (threadId: number, body: string, quoteId?: number) =>
    post<{ id: number }>(`/threads/${threadId}/posts`, { body, quoteId }),
  updatePost: (id: number, body: string) => patch<{ ok: true }>(`/posts/${id}`, { body }),
  deletePost: (id: number) => del<{ ok: true }>(`/posts/${id}`),
  toggleBookmark: (id: number) => post<{ bookmarked: boolean; count: number }>(`/threads/${id}/bookmark`),
  like: (targetType: "thread" | "post", targetId: number) =>
    post<{ liked: boolean; count: number }>("/likes", { targetType, targetId }),
  search: (q: string, page = 1) =>
    get<{ threads: ThreadSummary[]; users: ThreadSummary["author"][]; page: number; pageCount: number; total: number }>(
      `/search?q=${encodeURIComponent(q)}&page=${page}`,
    ),
  profile: (username: string) => get<ProfileView>(`/users/${username}`),
  leaderboard: () =>
    get<{ players: (ThreadSummary["author"] & { place: number; bio: string; threadCount: number; postCount: number })[] }>(
      "/leaderboard",
    ),
  notifications: () => get<{ items: NotificationDTO[]; unread: number }>("/notifications"),
  readNotifications: (ids?: number[]) => post<{ ok: true }>("/notifications/read", ids ? { ids } : {}),
  report: (targetType: string, targetId: number, reason: string) => post<{ ok: true }>("/reports", { targetType, targetId, reason }),
  adminReports: () => get<{ items: ReportDTO[]; open: number }>("/admin/reports"),
  resolveReport: (id: number) => post<{ ok: true }>(`/admin/reports/${id}/resolve`),
  adminUsers: (q = "") => get<{ items: AdminUserDTO[] }>(`/admin/users?q=${encodeURIComponent(q)}`),
  adminUpdateUser: (id: number, data: { role?: string; status?: string }) =>
    patch<{ ok: true }>(`/admin/users/${id}`, data),
};

export type { StatsDTO };
