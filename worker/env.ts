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
  status: "active" | "muted" | "banned";
  createdAt: string;
  streak: number;
  lastCheckin: string | null;
}
