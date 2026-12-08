export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
}

export interface SessionUser {
  id: number;
  username: string;
  role: "user" | "mod" | "admin";
  xp: number;
  bio: string;
  signature: string;
  avatar: string;
  /** 只在本人视角（/me、自己的个人页）下发，公开资料里没有。 */
  email: string;
  status: "active" | "muted" | "banned";
  createdAt: string;
  streak: number;
  lastCheckin: string | null;
}
