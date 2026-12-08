import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ApiError, UNAUTHORIZED_EVENT, api } from "./api";
import type { UserDTO } from "../shared/types";

/* ------------------------------------------------------------------ toasts */

type ToastKind = "success" | "info" | "error" | "xp";

interface Toast {
  id: number;
  kind: ToastKind;
  title: string;
  detail?: string;
}

interface ToastCtx {
  push: (title: string, kind?: ToastKind, detail?: string) => void;
}

const ToastContext = createContext<ToastCtx | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("Toast provider missing");
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const push = useCallback((title: string, kind: ToastKind = "success", detail?: string) => {
    const id = Date.now() + Math.random();
    setItems((list) => [...list.slice(-2), { id, kind, title, detail }]);
    window.setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), 3600);
  }, []);

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="toast-stack" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`toast toast-${t.kind}`}>
            <div className={`toast-badge ${t.kind === "xp" ? "toast-badge-xp" : ""}`} aria-hidden="true">
              {t.kind === "xp" ? (
                <img className="toast-block" src="/blocks/emerald_block.png" alt="" width={26} height={26} />
              ) : t.kind === "error" ? "!" : "✓"}
            </div>
            <div>
              <p className="toast-title">{t.title}</p>
              {t.detail && <p className="toast-detail">{t.detail}</p>}
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/* ------------------------------------------------------------------- auth */

interface AuthCtx {
  user: UserDTO | null;
  unread: number;
  ready: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, email: string, avatar?: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  checkin: () => Promise<void>;
  setUnread: (n: number) => void;
}

const AuthContext = createContext<AuthCtx | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("Auth provider missing");
  return ctx;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDTO | null>(null);
  const [unread, setUnread] = useState(0);
  const [ready, setReady] = useState(false);
  const { push } = useToast();

  const applyUser = useCallback(
    (next: UserDTO | null, prev: UserDTO | null) => {
      if (next && prev && next.level > prev.level) {
        push(`升到了 Lv.${next.level}`, "xp", `现在的称号是「${next.rank}」`);
      }
      setUser(next);
    },
    [push],
  );

  const refresh = useCallback(async () => {
    try {
      const data = await api.me();
      setUser((prev) => {
        if (data.user && prev && data.user.level > prev.level) {
          push(`升到了 Lv.${data.user.level}`, "xp", `现在的称号是「${data.user.rank}」`);
        }
        return data.user;
      });
      setUnread(data.unread);
    } catch {
      /* offline: keep whatever we had */
    } finally {
      setReady(true);
    }
  }, [push]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // A 401 from any call means the cookie expired or was cleared elsewhere.
  // Drop the cached identity right away so the header stops showing a ghost login.
  useEffect(() => {
    let last = 0;
    const onUnauthorized = () => {
      const now = Date.now();
      if (now - last < 4000) return;
      last = now;
      setUser(null);
      setUnread(0);
      push("登录状态已过期，请重新登录", "error", "刷新页面不会丢草稿");
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [push]);

  const login = useCallback(
    async (username: string, password: string) => {
      const { user: next } = await api.login(username, password);
      applyUser(next, user);
      push(`欢迎回来，${next.username}`, "success");
      void refresh();
    },
    [applyUser, push, refresh, user],
  );

  const register = useCallback(
    async (username: string, password: string, email: string, avatar?: string) => {
      const { user: next } = await api.register(username, password, email, avatar);
      applyUser(next, null);
      push("注册成功，开始挖矿吧", "success", "先发一帖认识大家");
      void refresh();
    },
    [applyUser, push, refresh],
  );

  const logout = useCallback(async () => {
    await api.logout();
    setUser(null);
    setUnread(0);
    push("已退出登录", "info");
  }, [push]);

  const checkin = useCallback(async () => {
    const res = await api.checkin();
    push(`成就达成！签到 +${res.gain} XP`, "xp", `连续签到 ${res.streak} 天`);
    await refresh();
  }, [push, refresh]);

  const value = useMemo(
    () => ({ user, unread, ready, login, register, logout, refresh, checkin, setUnread }),
    [user, unread, ready, login, register, logout, refresh, checkin],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/* ------------------------------------------------------------------ theme */

export type Theme = "night" | "day";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem("craft:theme");
    return saved === "day" ? "day" : "night";
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("craft:theme", theme);
    const meta = document.querySelectorAll('meta[name="theme-color"]');
    meta.forEach((m) => {
      const media = m.getAttribute("media");
      if (!media) return;
      if (media.includes("dark")) m.setAttribute("content", theme === "night" ? "#0A1024" : "#1A2338");
      if (media.includes("light")) m.setAttribute("content", theme === "day" ? "#79B9E6" : "#D6EEFC");
    });
  }, [theme]);
  const toggle = () => setTheme((t) => (t === "night" ? "day" : "night"));
  return { theme, toggle };
}

type PushToast = (title: string, kind?: ToastKind, detail?: string) => void;

/**
 * Show a failure. 401s are already announced by the session guard, so they are
 * skipped here to avoid two toasts for one expired cookie.
 */
export function notifyError(push: PushToast, err: unknown) {
  if (err instanceof ApiError && err.status === 401) return;
  push(errorText(err), "error");
}

export function errorText(err: unknown) {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error && err.message) return err.message;
  return "网络不太稳定，再试一次";
}
