import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { api } from "../api";
import { useApi } from "../lib/hooks";
import { PixelIcon } from "../components/PixelIcon";
import { BlockIcon } from "../components/BlockIcon";
import { Avatar } from "../components/Avatar";
import { Empty, ErrorState, Panel, Skeleton, Tag, Pagination } from "../components/Bits";
import { timeAgo } from "../lib/format";
import { useAuth, useToast, notifyError } from "../state";

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const page = Math.max(1, Number(params.get("page") ?? 1));
  const [text, setText] = useState(q);

  useEffect(() => setText(q), [q]);

  const { data, loading, error, retriable, retry } = useApi(() => api.search(q, page), [q, page], { enabled: q.trim().length > 0 });

  return (
    <div className="container page-top">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const p = new URLSearchParams();
          if (text.trim()) p.set("q", text.trim());
          setParams(p);
        }}
        style={{ display: "flex", gap: 8, marginBottom: 18 }}
        role="search"
      >
        <input
          className="input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="搜主题、正文或玩家名"
          aria-label="搜索关键词"
          enterKeyHint="search"
        />
        <button className="btn btn-primary btn-md" type="submit">搜索</button>
      </form>

      {!q && (
        <Empty icon="search" title="想找点什么？" detail="输入关键词，比如「史莱姆农场」「光影推荐」「联机」。" />
      )}
      {error && (
        <ErrorState
          message={error}
          detail={retriable ? "搜索服务没响应，再试一次。" : "换个关键词试试。"}
          onRetry={retriable ? retry : undefined}
          icon="search"
        />
      )}

      {q && (
        <>
          <div className="section-head">
            <h1 className="section-title" style={{ fontSize: 24 }}>“{q}” 的结果</h1>
            {data && <span className="section-note">{data.total} 个主题</span>}
          </div>

          {loading ? (
            <Skeleton rows={5} />
          ) : (
            <>
              {(data?.users ?? []).length > 0 && (
                <Panel style={{ padding: 12, marginBottom: 14 }}>
                  <p className="reply-title" style={{ marginBottom: 8 }}>相关玩家</p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {data!.users.map((u) => (
                      <Link key={u.id} to={`/u/${u.username}`} className="tag" style={{ height: 34, gap: 8, padding: "0 10px" }}>
                        <Avatar name={u.username} avatar={u.avatar} size={20} />
                        {u.username}
                      </Link>
                    ))}
                  </div>
                </Panel>
              )}

              <Panel className="rail-panel">
                {(data?.threads ?? []).length === 0 ? (
                  <Empty icon="search" title="没有找到相关主题" detail="换个关键词，或者干脆自己发一帖。" />
                ) : (
                  data!.threads.map((t) => (
                    <Link key={t.id} to={`/t/${t.id}`} className="thread-row" style={{ gridTemplateColumns: "36px minmax(0,1fr) auto" }}>
                      <span className="thread-icon"><BlockIcon slug={t.category.slug} size={22} /></span>
                      <span>
                        <span className="thread-title" style={{ fontSize: 14.5 }}>{t.title}</span>
                        <span className="thread-sub">
                          <span className="cat-accent" style={{ color: t.category.accent }}>{t.category.name}</span>
                          <span>{t.author.username}</span>
                          <span>{timeAgo(t.lastActivityAt)}</span>
                        </span>
                      </span>
                      <span className="thread-stats">
                        <span><PixelIcon name="chat" size={12} />{t.replyCount}</span>
                        <span><PixelIcon name="heart" size={12} />{t.likeCount}</span>
                      </span>
                    </Link>
                  ))
                )}
              </Panel>

              {data && (
                <Pagination
                  page={data.page}
                  pageCount={data.pageCount}
                  onChange={(p) => {
                    const next = new URLSearchParams(params);
                    next.set("page", String(p));
                    setParams(next);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                />
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

export function LeaderboardPage() {
  const { data, loading, error, retriable, retry } = useApi(() => api.leaderboard(), []);

  return (
    <div className="container page-top">
      <div className="section-head" style={{ marginTop: 0 }}>
        <h1 className="section-title"><PixelIcon name="crown" size={24} />玩家排行</h1>
        <span className="section-note">按经验值排序 · 前 20 名</span>
      </div>
      {error && !data && (
        <ErrorState
          message={error}
          detail={retriable ? "排行榜没加载出来，重试一下。" : "排行榜暂时不可用。"}
          onRetry={retriable ? retry : undefined}
          icon="crown"
        />
      )}
      <Panel className="rank-list">
        {loading && <Skeleton rows={6} />}
        {(data?.players ?? []).map((p) => (
          <Link key={p.id} to={`/u/${p.username}`} className="rank-row">
            <span className="rank-place">{String(p.place).padStart(2, "0")}</span>
            <Avatar name={p.username} avatar={p.avatar} size={30} />
            <span style={{ minWidth: 0 }}>
              <span className="rank-name">{p.username}</span>
              <span className="rank-sub">Lv.{p.level} · {p.rank} · {p.threadCount} 主题 / {p.postCount} 回复</span>
            </span>
            <span className="rank-bar"><i style={{ width: `${Math.min(100, Math.max(0, p.levelPercent ?? 0))}%` }} /></span>
            <span className="rank-xp">{p.xp.toLocaleString("en-US")} XP</span>
          </Link>
        ))}
      </Panel>
    </div>
  );
}

export function CategoriesPage() {
  const { data, loading, error, retriable, retry } = useApi(() => api.categories(), []);

  return (
    <div className="container page-top">
      <div className="section-head" style={{ marginTop: 0 }}>
        <h1 className="section-title"><PixelIcon name="book" size={24} />全部版块</h1>
        <span className="section-note">八个据点，随便逛</span>
      </div>
      {error && !data && (
        <ErrorState
          message={error}
          detail={retriable ? "版块列表没拿到，重试一下。" : "版块列表暂时不可用。"}
          onRetry={retriable ? retry : undefined}
          icon="shelves"
        />
      )}
      <Panel className="server-list">
        {loading && <Skeleton rows={6} />}
        {(data?.items ?? []).map((c) => (
          <Link key={c.slug} to={`/c/${c.slug}`} className="server-item">
            <span className="server-icon"><BlockIcon slug={c.slug} size={32} tip /></span>
            <span className="server-main">
              <span className="server-title">{c.name}</span>
              <span className="server-tagline">{c.tagline}</span>
              {c.lastThread && (
                <span className="server-last">
                  <span>最新：</span>
                  {c.lastThread.title}
                </span>
              )}
            </span>
            <span className="server-meta">
              <span><b>{c.threadCount}</b> 主题</span>
              <span className="meta-dot" aria-hidden="true">·</span>
              <span><b>{c.postCount}</b> 回复</span>
            </span>
          </Link>
        ))}
      </Panel>
    </div>
  );
}

export function NotificationsPage() {
  const { user, setUnread } = useAuth();
  // 未登录时不要发请求：否则 401 会同时冒出「请先登录」和「没有新消息」两块提示。
  const { data, setData, loading, error, retriable, retry } = useApi(() => api.notifications(), [], { enabled: !!user });
  const { push } = useToast();
  const [read, setRead] = useState(false);

  // Update in place instead of reloading: keeps scroll position and avoids a full refetch.
  const markAll = async () => {
    try {
      await api.readNotifications();
      setRead(true);
      setUnread(0);
      setData((prev) => (prev ? { ...prev, unread: 0, items: prev.items.map((n) => ({ ...n, read: true })) } : prev));
    } catch (err) {
      notifyError(push, err);
    }
  };

  return (
    <div className="container page-top">
      <div className="section-head" style={{ marginTop: 0 }}>
        <h1 className="section-title"><PixelIcon name="bell" size={24} />通知</h1>
        {!read && data && data.unread > 0 && (
          <button className="btn btn-sm" onClick={markAll}>全部标记已读</button>
        )}
      </div>
      {error && !data && (
        <ErrorState
          message={error}
          detail={retriable ? "通知没加载出来，重试一下。" : "通知暂时不可用。"}
          onRetry={retriable ? retry : undefined}
          icon="bell"
        />
      )}
      {!user ? (
        <Panel className="rail-panel">
          <Empty
            icon="bell"
            title="登录后才能看通知"
            detail="被回复、被点赞、被 @ 的时候，这里会亮起来。"
            action={<Link to={`/login?next=${encodeURIComponent("/notifications")}`} className="btn btn-primary btn-sm">去登录</Link>}
          />
        </Panel>
      ) : (
      <Panel className="rail-panel">
        {loading && <Skeleton rows={5} />}
        {(data?.items ?? []).length === 0 && !loading && (
          <Empty icon="bell" title="没有新消息" detail="有人回复或点赞你的帖子时，会出现在这里。" />
        )}
        {(data?.items ?? []).map((n) => (
          <Link key={n.id} to={n.threadId ? `/t/${n.threadId}` : "/"} className={`notif-row ${n.read ? "" : "is-unread"}`}>
            <PixelIcon name={n.kind === "like" ? "heart" : n.kind === "quote" ? "book" : n.kind === "reply" ? "chat" : "star"} size={18} />
            <span>
              <span className="notif-text">{n.preview}</span>
              <span className="notif-meta">
                {n.threadTitle ? `《${n.threadTitle}》 · ` : ""}{timeAgo(n.createdAt)}
              </span>
            </span>
            {!n.read && <Tag color="var(--grass)">未读</Tag>}
          </Link>
        ))}
      </Panel>
      )}
    </div>
  );
}

export function NotFound() {
  return (
    <div className="container page-top">
      <Empty
        icon="frame"
        title="这里只有一个空物品框"
        detail="页面可能被搬走了，或者链接拼错了。"
        action={<Link to="/" className="btn btn-primary btn-sm">回主城</Link>}
      />
    </div>
  );
}
