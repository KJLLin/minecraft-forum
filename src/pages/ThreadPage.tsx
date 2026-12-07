import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { useApi, usePageTitle } from "../lib/hooks";
import { useAuth, useToast, notifyError } from "../state";
import { Avatar } from "../components/Avatar";
import { PixelIcon } from "../components/PixelIcon";
import { BlockIcon } from "../components/BlockIcon";
import { Markdown } from "../components/Markdown";
import { Btn, BtnLink, Confirm, Empty, ErrorState, LevelBar, Modal, Pagination, Panel, Skeleton, Tag } from "../components/Bits";
import { timeAgo, formatDate, roleName } from "../lib/format";

export function ThreadPage() {
  const { id } = useParams();
  const threadId = Number(id);
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get("page") ?? 1));
  const [tick, setTick] = useState(0);
  const { data, loading, error, retriable, retry, setData } = useApi(
    () => api.thread(threadId, page),
    [threadId, page, tick],
  );

  const { user, refresh } = useAuth();
  const { push } = useToast();
  const [reply, setReply] = useState("");
  const [quote, setQuote] = useState<{ id: number; author: string; body: string } | null>(null);
  const [draftSaved, setDraftSaved] = useState(false);
  const [sending, setSending] = useState(false);
  const [editing, setEditing] = useState<
    | { kind: "thread"; title: string; body: string }
    | { kind: "post"; id: number; body: string }
    | null
  >(null);
  const [editBusy, setEditBusy] = useState(false);
  usePageTitle(data?.title);
  const [deleting, setDeleting] = useState<{ kind: "thread" } | { kind: "post"; id: number } | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [reporting, setReporting] = useState<{ type: "thread" | "post"; id: number } | null>(null);
  const [reportReason, setReportReason] = useState("");
  const editorRef = useRef<HTMLTextAreaElement>(null);

  // A long reply should survive a reload or a stray tap on the back button.
  const draftKey = `craft:draft:reply:${threadId}`;
  useEffect(() => {
    try {
      const saved = localStorage.getItem(draftKey);
      if (saved) setReply(saved);
    } catch {
      /* storage may be blocked; replies still work without drafts */
    }
  }, [draftKey]);

  useEffect(() => {
    if (reply.length < 2) return;
    const t = window.setTimeout(() => {
      try {
        localStorage.setItem(draftKey, reply);
        setDraftSaved(true);
        window.setTimeout(() => setDraftSaved(false), 1400);
      } catch {
        /* ignore quota errors */
      }
    }, 500);
    return () => window.clearTimeout(t);
  }, [reply, draftKey]);

  const isOwner = !!user && data?.author.id === user.id;
  const canMod = !!data?.canModerate;

  const floorStart = ((data?.page ?? 1) - 1) * 12;

  const replyTo = (post: { id: number; author: { username: string }; body: string }) => {
    setQuote({ id: post.id, author: post.author.username, body: post.body.slice(0, 220) });
    editorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => editorRef.current?.focus(), 300);
  };

  /** Write the like state straight into the cache; the request reconciles later. */
  const writeLike = (type: "thread" | "post", targetId: number, liked: boolean, count?: number) => {
    setData((prev) => {
      if (!prev) return prev;
      if (type === "thread") return { ...prev, liked, likeCount: count ?? prev.likeCount };
      return {
        ...prev,
        posts: prev.posts.map((p) => (p.id === targetId ? { ...p, liked, likeCount: count ?? p.likeCount } : p)),
      };
    });
  };

  const like = async (type: "thread" | "post", targetId: number) => {
    if (!user) {
      push("先登录才能点赞", "info");
      return;
    }
    if (!data) return;
    const post = type === "post" ? data.posts.find((p) => p.id === targetId) : undefined;
    const wasLiked = type === "thread" ? !!data.liked : !!post?.liked;
    const wasCount = type === "thread" ? data.likeCount ?? 0 : post?.likeCount ?? 0;
    // Flip immediately so the tap feels instant, then roll back if the server disagrees.
    writeLike(type, targetId, !wasLiked, Math.max(0, wasCount + (wasLiked ? -1 : 1)));
    try {
      const res = await api.like(type, targetId);
      writeLike(type, targetId, res.liked, res.count);
    } catch (err) {
      writeLike(type, targetId, wasLiked, wasCount);
      notifyError(push, err);
    }
  };

  const bookmark = async () => {
    if (!user || !data) {
      push("先登录才能收藏", "info");
      return;
    }
    const was = !!data.bookmarked;
    setData((prev) => (prev ? { ...prev, bookmarked: !was } : prev));
    try {
      const res = await api.toggleBookmark(data.id);
      setData((prev) => (prev ? { ...prev, bookmarked: res.bookmarked } : prev));
      push(res.bookmarked ? "已放进收藏夹" : "已从收藏夹移除", "info");
    } catch (err) {
      setData((prev) => (prev ? { ...prev, bookmarked: was } : prev));
      notifyError(push, err);
    }
  };

  const submitReply = async () => {
    if (!data) return;
    if (reply.trim().length < 2) {
      push("写点什么再发", "info");
      return;
    }
    setSending(true);
    try {
      await api.reply(data.id, reply.trim(), quote?.id);
      setReply("");
      setQuote(null);
      try {
        localStorage.removeItem(draftKey);
      } catch {
        /* ignore */
      }
      const nextPage = Math.ceil((data.postCount + 1) / 12);
      if (nextPage !== (data.page ?? 1)) {
        const p = new URLSearchParams(params);
        p.set("page", String(nextPage));
        setParams(p);
      } else {
        setTick((t) => t + 1);
      }
      push("回复已发布 +8 XP", "success");
      void refresh();
    } catch (err) {
      notifyError(push, err);
    } finally {
      setSending(false);
    }
  };

  const submitEdit = async () => {
    if (!editing) return;
    setEditBusy(true);
    try {
      if (editing.kind === "thread") {
        if (!data) return;
        await api.updateThread(data.id, { title: editing.title.trim(), body: editing.body.trim() });
        push("帖子已更新");
      } else {
        await api.updatePost(editing.id, editing.body.trim());
        push("回复已更新");
      }
      setEditing(null);
      setTick((t) => t + 1);
    } catch (err) {
      notifyError(push, err);
    } finally {
      setEditBusy(false);
    }
  };

  const doDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      if (deleting.kind === "thread") {
        await api.deleteThread(threadId);
        push("帖子已删除", "info");
        window.location.href = data ? `/c/${data.category.slug}` : "/";
        return;
      }
      await api.deletePost(deleting.id);
      push("回复已删除", "info");
      setDeleting(null);
      setTick((t) => t + 1);
    } catch (err) {
      notifyError(push, err);
    } finally {
      setDeleteBusy(false);
    }
  };

  const moderate = async (patch: { pinned?: boolean; locked?: boolean }) => {
    if (!data) return;
    try {
      await api.updateThread(data.id, patch);
      push(patch.pinned !== undefined ? (patch.pinned ? "已置顶" : "已取消置顶") : patch.locked ? "已锁定" : "已解锁", "info");
      setTick((t) => t + 1);
    } catch (err) {
      notifyError(push, err);
    }
  };

  const submitReport = async () => {
    if (!reporting) return;
    if (reportReason.trim().length < 4) {
      push("写清楚一点，至少 4 个字", "info");
      return;
    }
    try {
      await api.report(reporting.type, reporting.id, reportReason.trim());
      push("已提交举报，版主会看到");
      setReporting(null);
      setReportReason("");
    } catch (err) {
      notifyError(push, err);
    }
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      push("链接已复制", "info");
    } catch {
      push("复制失败，手动复制地址栏吧", "error");
    }
  };

  const mdToolbar = useMemo(
    () => [
      { label: "粗体", wrap: ["**", "**"] },
      { label: "斜体", wrap: ["*", "*"] },
      { label: "代码", wrap: ["`", "`"] },
      { label: "引用", wrap: ["> ", ""] },
    ],
    [],
  );

  const applyWrap = (wrap: [string, string]) => {
    const el = editorRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = reply.slice(start, end) || "文字";
    setReply(reply.slice(0, start) + wrap[0] + selected + wrap[1] + reply.slice(end));
    window.setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + wrap[0].length, start + wrap[0].length + selected.length);
    }, 0);
  };

  if (loading && !data) {
    return (
      <div className="container page-top">
        <Skeleton rows={3} />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container page-top">
        <ErrorState
          icon="book"
          message={error ?? "帖子不存在"}
          detail={retriable ? "网络好像抖了一下，再试一次通常就好了。" : "可能被作者删掉了，或者链接写错了。"}
          onRetry={retriable ? retry : undefined}
          backTo="/"
        />
      </div>
    );
  }

  return (
    <div className="container page-top">
      <nav className="crumb" aria-label="路径">
        <Link to="/">首页</Link>
        <span className="sep">/</span>
        <Link to={`/c/${data.category.slug}`} className="crumb-cat">
          <BlockIcon slug={data.category.slug} size={18} />
          {data.category.name}
        </Link>
        <span className="sep">/</span>
        <span>{data.title.slice(0, 24)}</span>
      </nav>

      <article className="panel op-panel">
        <div className="op-head">
          <span className="op-avatar"><Avatar name={data.author.username} avatar={data.author.avatar} size={44} /></span>
          <div className="op-meta">
            <div className="op-name">
              <Link to={`/u/${data.author.username}`}>{data.author.username}</Link>
              {(data.author.role === "admin" || data.author.role === "mod") && (
                <Tag color="var(--gold)">{roleName(data.author.role)}</Tag>
              )}
              {isOwner && <Tag>楼主</Tag>}
            </div>
            <div className="op-sub">
              <span>Lv.{data.author.level} {data.author.rank}</span>
              <span>发布于 {formatDate(data.createdAt)}</span>
              <span>{data.views} 次浏览</span>
            </div>
          </div>
          <div className="op-xp">
            <LevelBar level={data.author.level} percent={data.author.levelPercent ?? 0} compact />
            <span className="op-xp-note">
              Lv.{data.author.level} · 距 Lv.{data.author.level + 1} 还差 {100 - Math.round(data.author.levelPercent ?? 0)}%
            </span>
          </div>
        </div>

        <div className="op-body">
          <h1 className="op-title">
            {data.pinned && <Tag color="var(--gold)" style={{ verticalAlign: "middle", marginRight: 8 }}>置顶</Tag>}
            {data.locked && <Tag color="var(--ink-faint)" style={{ verticalAlign: "middle", marginRight: 8 }}>已锁定</Tag>}
            {data.title}
          </h1>
          <Markdown text={data.body} />
        </div>

        <div className="op-actions">
          <button
            className={`like-btn ${data.liked ? "is-on" : ""}`}
            onClick={() => like("thread", data.id)}
            aria-pressed={!!data.liked}
            disabled={isOwner}
            title={isOwner ? "不能给自己点赞" : data.liked ? "取消点赞" : "点赞"}
          >
            <PixelIcon name={data.liked ? "heart" : "heart-empty"} size={14} />
            {data.likeCount}
          </button>
          <button
            className={`btn btn-ghost btn-sm ${data.bookmarked ? "is-bookmarked" : ""}`}
            onClick={bookmark}
            aria-pressed={!!data.bookmarked}
          >
            <PixelIcon name={data.bookmarked ? "book-done" : "book"} size={13} />
            {data.bookmarked ? "已收藏" : "收藏"}
          </button>
          <button className="btn btn-ghost btn-sm" onClick={share}>
            <PixelIcon name="arrow" size={13} />
            复制链接
          </button>
          {user && (
            <button className="btn btn-ghost btn-sm" onClick={() => setReporting({ type: "thread", id: data.id })}>
              <PixelIcon name="flag" size={13} />
              举报
            </button>
          )}
          <span className="action-spacer" />
          {canMod && (
            <>
              <Btn size="sm" variant={data.pinned ? "primary" : "stone"} onClick={() => moderate({ pinned: !data.pinned })}>
                <PixelIcon name="pin" size={13} />
                {data.pinned ? "取消置顶" : "置顶"}
              </Btn>
              <Btn size="sm" variant={data.locked ? "primary" : "stone"} onClick={() => moderate({ locked: !data.locked })}>
                <PixelIcon name="lock" size={13} />
                {data.locked ? "解锁" : "锁定"}
              </Btn>
            </>
          )}
          {(isOwner || canMod) && (
            <>
              <Btn size="sm" onClick={() => setEditing({ kind: "thread", title: data.title, body: data.body })}>
                编辑
              </Btn>
              <Btn size="sm" variant="danger" onClick={() => setDeleting({ kind: "thread" })}>删除</Btn>
            </>
          )}
        </div>
      </article>

      <div className="posts-head">
        <p className="posts-title">全部回复 <span style={{ color: "var(--ink-faint)", fontSize: 13 }}>{data.postCount}</span></p>
        {data.locked && <Tag color="var(--redstone)">已锁定，暂时不能回复</Tag>}
      </div>

      {data.posts.length === 0 && (
        <Panel className="rail-panel">
          <Empty icon="chat" title="还没有人回复" detail="抢个沙发，说点有用的。" />
        </Panel>
      )}

      {data.posts.map((post, i) => (
        <article key={post.id} className="panel post">
          <div className="post-side">
            <Link to={`/u/${post.author.username}`}>
              <Avatar name={post.author.username} avatar={post.author.avatar} size={40} />
            </Link>
            <span className="post-floor">{floorStart + i + 2} 楼</span>
          </div>
          <div className="post-main">
            <div className="post-head">
              <Link to={`/u/${post.author.username}`} className="post-author">{post.author.username}</Link>
              {(post.author.role === "admin" || post.author.role === "mod") && (
                <Tag color="var(--gold)">{roleName(post.author.role)}</Tag>
              )}
              <span className="post-level">Lv.{post.author.level}</span>
              <span className="post-time">{timeAgo(post.createdAt)}</span>
            </div>
            {post.quote && (
              <div className="quote">
                <p className="quote-head">
                  <PixelIcon name="chat" size={11} />
                  {post.quote.author.username} 的回复
                </p>
                <p className="quote-body">{post.quote.body}</p>
              </div>
            )}
            <div className="post-body">
              <Markdown text={post.body} />
            </div>
            {(post.author.signature || (post.author.role !== "user")) && post.author.signature ? (
              <p className="post-sign">— {post.author.signature}</p>
            ) : null}
            <div className="post-foot">
              <button
                className={`like-btn ${post.liked ? "is-on" : ""}`}
                onClick={() => like("post", post.id)}
                aria-pressed={!!post.liked}
                disabled={!!user && post.author.id === user.id}
                title={user && post.author.id === user.id ? "不能给自己点赞" : post.liked ? "取消点赞" : "点赞"}
              >
                <PixelIcon name="heart" size={13} />
                {post.likeCount}
              </button>
              <Btn size="sm" variant="ghost" onClick={() => replyTo(post)} disabled={data.locked}>
                <PixelIcon name="arrow" size={12} />
                引用回复
              </Btn>
              {user && (
                <Btn size="sm" variant="ghost" onClick={() => setReporting({ type: "post", id: post.id })}>
                  举报
                </Btn>
              )}
              {(post.canEdit || canMod) && (
                <>
                  <Btn size="sm" variant="ghost" onClick={() => setEditing({ kind: "post", id: post.id, body: post.body })}>
                    编辑
                  </Btn>
                  <Btn size="sm" variant="ghost" onClick={() => setDeleting({ kind: "post", id: post.id })}>
                    删除
                  </Btn>
                </>
              )}
            </div>
          </div>
        </article>
      ))}

      <Pagination page={data.page} pageCount={data.pageCount} onChange={(p) => {
        const next = new URLSearchParams(params);
        next.set("page", String(p));
        setParams(next);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }} />

      {user ? (
        <Panel className="reply-panel">
          <div className="reply-head">
            <p className="reply-title"><PixelIcon name="chat" size={16} />写一条回复</p>
            <span className="reply-hint">支持 Markdown · 别吵架</span>
          </div>
          {quote && (
            <div className="quote" style={{ marginBottom: 10 }}>
              <p className="quote-head">
                正在引用 {quote.author}
                <button className="btn btn-ghost btn-sm" style={{ marginLeft: "auto", minHeight: 26 }} onClick={() => setQuote(null)}>取消</button>
              </p>
              <p className="quote-body">{quote.body}</p>
            </div>
          )}
          <div className="compose-tools">
            {mdToolbar.map((tool) => (
              <button key={tool.label} className="tool-btn" onClick={() => applyWrap(tool.wrap as [string, string])}>
                {tool.label}
              </button>
            ))}
          </div>
          <textarea
            ref={editorRef}
            className="editor"
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                if (!sending && !data.locked && reply.trim().length >= 2) void submitReply();
              }
            }}
            placeholder={data.locked ? "帖子已锁定" : "说点有用的…… 支持 **粗体**、`代码` 和 > 引用（Ctrl/⌘ + Enter 发送）"}
            disabled={data.locked}
            maxLength={8000}
          />
          <div className="editor-bar">
            <span className="editor-count">
              {draftSaved ? "草稿已存到本地 · " : ""}
              {reply.length} / 8000
            </span>
            <div style={{ display: "flex", gap: 8 }}>
              <Btn
                variant="stone"
                size="sm"
                onClick={() => {
                  setReply("");
                  setQuote(null);
                  try {
                    localStorage.removeItem(draftKey);
                  } catch {
                    /* ignore */
                  }
                }}
              >
                清空
              </Btn>
              <Btn variant="primary" size="sm" onClick={submitReply} loading={sending} disabled={data.locked || reply.trim().length < 2}>
                发布回复
              </Btn>
            </div>
          </div>
        </Panel>
      ) : (
        <Panel className="reply-panel reply-gate">
          <PixelIcon name="user" size={28} />
          <div className="gate-copy">
            <p className="gate-title">登录后就能回复</p>
            <p className="gate-detail">用同一个用户名，走到哪都是你的皮肤。</p>
          </div>
          <BtnLink to={`/login?next=${encodeURIComponent(`/t/${threadId}`)}`} variant="primary" size="sm">
            去登录
          </BtnLink>
        </Panel>
      )}

      <Modal
        open={!!editing}
        title={editing?.kind === "thread" ? "编辑帖子" : "编辑回复"}
        onClose={() => setEditing(null)}
        width={640}
        footer={
          <>
            <Btn size="sm" onClick={() => setEditing(null)}>取消</Btn>
            <Btn size="sm" variant="primary" loading={editBusy} onClick={submitEdit}>保存</Btn>
          </>
        }
      >
        {editing?.kind === "thread" && (
          <div className="field">
            <label htmlFor="edit-title">标题</label>
            <input id="edit-title" className="input" value={editing.title} maxLength={60}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
          </div>
        )}
        <div className="field">
          <label htmlFor="edit-body">正文</label>
          <textarea id="edit-body" className="textarea" style={{ minHeight: 220 }} value={editing?.body ?? ""}
            onChange={(e) => editing && setEditing({ ...editing, body: e.target.value })} />
        </div>
      </Modal>

      <Confirm
        open={!!deleting}
        title="确定删除？"
        detail={deleting?.kind === "thread" ? "帖子会被隐藏，回复也会一起消失。这个操作不能撤销。" : "这条回复会被隐藏，不能撤销。"}
        confirmText="删除"
        danger
        busy={deleteBusy}
        onCancel={() => setDeleting(null)}
        onConfirm={doDelete}
      />

      <Modal
        open={!!reporting}
        title="举报内容"
        onClose={() => setReporting(null)}
        footer={
          <>
            <Btn size="sm" onClick={() => setReporting(null)}>取消</Btn>
            <Btn size="sm" variant="danger" onClick={submitReport}>提交举报</Btn>
          </>
        }
      >
        <div className="field">
          <label htmlFor="report-reason">发生了什么</label>
          <textarea id="report-reason" className="textarea" value={reportReason} maxLength={200}
            onChange={(e) => setReportReason(e.target.value)} placeholder="广告、引战、侵权…… 写清楚方便版主处理" />
        </div>
      </Modal>
    </div>
  );
}
