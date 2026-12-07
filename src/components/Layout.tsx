import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Avatar } from "./Avatar";
import { PixelIcon } from "./PixelIcon";
import { BlockIcon } from "./BlockIcon";
import { useAuth, useTheme } from "../state";

export const REPO_URL = "https://github.com/KJLLin/minecraft-forum";

const NAV = [
  { to: "/", label: "首页", icon: "compass", end: true },
  { to: "/c/general", label: "综合", icon: "chat" },
  { to: "/c/builds", label: "建筑", icon: "planks" },
  { to: "/c/redstone", label: "红石", icon: "torch" },
  { to: "/c/mods", label: "模组", icon: "frame" },
  { to: "/c/servers", label: "服务器", icon: "shelves" },
  { to: "/c/help", label: "求助", icon: "book" },
  { to: "/leaderboard", label: "排行", icon: "crown" },
] as const;

export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);
  return null;
}

/**
 * A quiet pill that only shows up when the network really drops.
 * The app keeps rendering cached data, so a full-screen error would be overkill.
 */
function ConnectionPill() {
  const [state, setState] = useState<"on" | "off" | "back">("on");

  useEffect(() => {
    let timer = 0;
    const goOffline = () => {
      window.clearTimeout(timer);
      setState("off");
    };
    const goOnline = () => {
      setState("back");
      timer = window.setTimeout(() => setState("on"), 2600);
    };
    if (!navigator.onLine) setState("off");
    window.addEventListener("offline", goOffline);
    window.addEventListener("online", goOnline);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("online", goOnline);
    };
  }, []);

  if (state === "on") return null;
  return (
    <div className={`conn-pill conn-${state}`} role="status" aria-live="polite">
      <span className="conn-dot" aria-hidden="true" />
      {state === "off" ? "网络已断开，恢复后可以继续操作" : "网络恢复了"}
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { user, unread } = useAuth();
  const { theme, toggle } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [q, setQ] = useState("");

  const isActive = (to: string, end?: boolean) =>
    end ? location.pathname === to : location.pathname === to || location.pathname.startsWith(`${to}/`);

  return (
    <>
      <ScrollToTop />
      <ConnectionPill />
      <a href="#main" className="skip-link">跳到主要内容</a>
      <header className="site-header">
        <div className="topbar container">
          <Link to="/" className="brand" aria-label="方块论坛首页">
            <span className="brand-cube" aria-hidden="true">
              <span className="cube-top" />
              <span className="cube-left" />
              <span className="cube-right" />
            </span>
            <span className="brand-text">
              <span className="brand-cn">方块论坛</span>
              <span className="brand-en">CRAFTFORUM</span>
            </span>
          </Link>

          <div className="top-actions">
            <form
              className="search-mini"
              onSubmit={(e) => {
                e.preventDefault();
                if (q.trim().length > 1) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
              }}
              role="search"
            >
              <PixelIcon name="search" size={18} />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="搜帖子、玩家"
                aria-label="搜索论坛"
                enterKeyHint="search"
              />
            </form>

            <Link to="/search" className="icon-btn mobile-search" aria-label="搜索论坛">
              <PixelIcon name="search" size={20} />
            </Link>

            {user && user.role !== "user" && (
              <Link to="/admin" className="icon-btn admin-entry" aria-label="管理台" data-tip="管理台">
                <PixelIcon name="shield" size={20} />
              </Link>
            )}

            {user && (
              <Link to="/notifications" className="icon-btn icon-btn-bell" aria-label={`通知${unread ? `，${unread} 条未读` : ""}`} data-tip="通知">
                <PixelIcon name="bell" size={20} />
                {unread > 0 && <span className="badge">{unread > 9 ? "9+" : unread}</span>}
              </Link>
            )}

            <button className="icon-btn" onClick={toggle} aria-label={theme === "night" ? "切换到白天" : "切换到夜晚"} data-tip={theme === "night" ? "白天模式" : "夜晚模式"}>
              <PixelIcon name={theme === "night" ? "moon" : "sun"} size={20} />
            </button>

            {user ? (
              <Link to={`/u/${user.username}`} className="user-chip" aria-label={`我的主页：${user.username}`}>
                <Avatar name={user.username} avatar={user.avatar} size={26} />
                <span className="user-chip-text">
                  <span className="user-chip-name">{user.username}</span>
                  <span className="user-chip-lv">Lv.{user.level}</span>
                </span>
              </Link>
            ) : (
              <div className="auth-actions">
                <Link to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} className="btn btn-ghost btn-sm">登录</Link>
                <Link to={`/login?mode=register&next=${encodeURIComponent(location.pathname + location.search)}`} className="btn btn-primary btn-sm">注册</Link>
              </div>
            )}
          </div>
        </div>

        <nav className="hotbar container" aria-label="版块导航">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`slot nav-slot ${isActive(item.to, "end" in item ? item.end : false) ? "is-on" : ""}`}
              aria-current={isActive(item.to, "end" in item ? item.end : false) ? "page" : undefined}
            >
              {item.to.startsWith("/c/") ? (
                <BlockIcon slug={item.to.slice(3)} size={30} />
              ) : (
                <PixelIcon name={item.icon} size={24} />
              )}
              <span className="slot-label">{item.label}</span>
            </Link>
          ))}
          <Link to="/new" className="slot nav-slot nav-slot-new" aria-label="发新帖">
            <PixelIcon name="plus" size={20} />
            <span className="slot-label">发帖</span>
          </Link>
        </nav>
      </header>

      <main className="page" id="main" tabIndex={-1}>{children}</main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <BlockIcon slug="general" size={24} />
            <div>
              <p className="footer-name">方块论坛 · CRAFTFORUM</p>
              <p className="footer-note">一个由玩家自己搭的 Minecraft 中文社区，跑在 Cloudflare 免费额度上。</p>
            </div>
          </div>
          <div className="footer-col">
            <p className="footer-head">站点</p>
            <Link to="/categories">全部版块</Link>
            <Link to="/leaderboard">玩家排行</Link>
            <Link to="/new">发布新帖</Link>
            <a href="/feed.xml" type="application/rss+xml">RSS 订阅</a>
          </div>
          <div className="footer-col">
            <p className="footer-head">技术</p>
            <a href={REPO_URL} target="_blank" rel="noreferrer noopener">GitHub 源码</a>
            <a href="https://developers.cloudflare.com/workers/" target="_blank" rel="noreferrer noopener">Cloudflare Workers</a>
            <a href="https://developers.cloudflare.com/d1/" target="_blank" rel="noreferrer noopener">D1 数据库</a>
          </div>
        </div>
        <div className="container footer-bottom">
          <p>MIT License · 像素字体 Fusion Pixel 与 Monocraft · 本站与 Mojang 无关</p>
          <p className="footer-ascii" aria-hidden="true">▚▚▚ 挖点方块，聊点别的 ▚▚▚</p>
        </div>
      </footer>

      <nav className="dock" aria-label="快捷导航">
        {[
          { to: "/", label: "首页", icon: "compass" },
          { to: "/categories", label: "版块", icon: "book" },
          { to: "/new", label: "发帖", icon: "plus" },
          { to: "/leaderboard", label: "排行", icon: "crown" },
          { to: user ? `/u/${user.username}` : "/login", label: "我的", icon: "user" },
        ].map((item) => (
          <Link key={item.label} to={item.to} className={`dock-item ${isActive(item.to, item.to === "/") ? "is-on" : ""}`}>
            <PixelIcon name={item.icon as any} size={20} />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
