import type {
  AdminUserDTO, CategoryDTO, ListResponse, NotificationDTO, OverviewDTO, ReportDTO, StatsDTO,
  ThreadDetail, ThreadSummary, UserDTO,
} from "../shared/types";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    credentials: "same-origin",
    headers: {
      ...(init.body ? { "content-type": "application/json" } : {}),
      ...init.headers,
    },
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new ApiError(res.status, data?.error ?? "请求失败");
  return data as T;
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
  register: (username: string, password: string, email?: string) =>
    post<{ user: UserDTO }>("/auth/register", { username, password, email }),
  login: (username: string, password: string) => post<{ user: UserDTO }>("/auth/login", { username, password }),
  logout: () => post<{ ok: true }>("/auth/logout"),
  checkin: () => post<{ gain: number; streak: number; xp: number; level: number; rank: string; percent: number }>("/me/checkin"),
  updateMe: (data: { bio?: string; signature?: string }) => patch<{ user: UserDTO }>("/me", data),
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
