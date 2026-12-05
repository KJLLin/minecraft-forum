import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { useApi } from "../lib/hooks";
import { useAuth, useToast, notifyError } from "../state";
import { PixelIcon } from "../components/PixelIcon";
import { BlockIcon } from "../components/BlockIcon";
import { Markdown } from "../components/Markdown";
import { Btn, BtnLink, Panel } from "../components/Bits";
import type { CategoryDTO } from "../../shared/types";

const DRAFT_KEY = "craft:draft:thread";

export function NewThreadPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, refresh } = useAuth();
  const { push } = useToast();
  const { data, loading } = useApi(() => api.categories(), []);
  const [category, setCategory] = useState(params.get("category") ?? "general");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d.title) setTitle(d.title);
        if (d.body) setBody(d.body);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const [savedAt, setSavedAt] = useState(0);
  const hasContent = title.trim().length > 0 || body.trim().length > 0;

  useEffect(() => {
    if (!hasContent) return;
    const t = window.setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ title, body }));
        setSavedAt(Date.now());
      } catch {
        /* storage full or blocked: publishing still works */
      }
    }, 400);
    return () => window.clearTimeout(t);
  }, [title, body, hasContent]);

  // Warn before leaving with unpublished text.
  useEffect(() => {
    if (!hasContent) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasContent]);

  const cats = data?.items ?? [];
  const current = useMemo(() => cats.find((c) => c.slug === category), [cats, category]);

  const blocked =
    current &&
    ((current.postRole === "admin" && user?.role !== "admin") ||
      (current.postRole === "mod" && user?.role !== "mod" && user?.role !== "admin"));

  const submit = async () => {
    if (title.trim().length < 4) return push("标题至少 4 个字", "info");
    if (body.trim().length < 10) return push("正文至少 10 个字，说清楚一点", "info");
    setBusy(true);
    try {
      const res = await api.createThread(category, title.trim(), body.trim());
      localStorage.removeItem(DRAFT_KEY);
      setSavedAt(0);
      await refresh();
      push("帖子已发布 +20 XP", "success");
      navigate(`/t/${res.id}`);
    } catch (err) {
      notifyError(push, err);
    } finally {
      setBusy(false);
    }
  };

  if (!user) {
    return (
      <div className="container page-top" style={{ maxWidth: 620 }}>
        <Panel style={{ padding: 24 }}>
          <h1 className="section-title">先登录，再动笔</h1>
          <p style={{ marginTop: 8, color: "var(--ink-dim)" }}>
            发帖需要一个账号。用户名就是你的皮肤，取个像样的。
          </p>
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <BtnLink to={`/login?next=${encodeURIComponent(`/new?category=${category}`)}`} variant="primary">登录</BtnLink>
            <BtnLink to="/login?mode=register">注册</BtnLink>
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <div className="container page-top">
      <div className="section-head" style={{ marginTop: 0 }}>
        <h1 className="section-title"><PixelIcon name="planks" size={22} />发新帖</h1>
        <span className="section-note">
          发帖 +20 XP · {savedAt ? "草稿已存到本地" : "草稿会自动存在本地"}
        </span>
      </div>

      <div className="compose-grid">
        <Panel style={{ padding: 12 }}>
          <p className="reply-title" style={{ marginBottom: 10 }}>选择版块</p>
          <div className="cat-pick">
            {loading && <p className="field-hint">正在加载版块…</p>}
            {cats.map((c: CategoryDTO & { postRole: string }) => {
              const locked =
                (c.postRole === "admin" && user.role !== "admin") ||
                (c.postRole === "mod" && user.role === "user");
              return (
                <button
                  key={c.slug}
                  className={`cat-option ${category === c.slug ? "is-on" : ""}`}
                  onClick={() => setCategory(c.slug)}
                  disabled={locked}
                  aria-pressed={category === c.slug}
                >
                  <BlockIcon slug={c.slug} size={22} />
                  <span>
                    <span className="cat-name cat-accent" style={{ color: c.accent }}>{c.name}</span>
                    <span className="cat-tag" style={{ display: "block" }}>
                      {locked ? "仅版主可发" : c.tagline}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </Panel>

        <Panel className="compose-main">
          <div className="field">
            <label htmlFor="thread-title">标题</label>
            <input
              id="thread-title"
              className="input"
              value={title}
              maxLength={60}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="比如：1.21 生存服招人，缺一个会红石的"
            />
            <span className="field-hint">{title.length} / 60</span>
          </div>

          <div className="field">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <label htmlFor="thread-body">正文</label>
              <button className="tool-btn" onClick={() => setPreview((p) => !p)} aria-pressed={preview}>
                {preview ? "继续编辑" : "预览效果"}
              </button>
            </div>
            {preview ? (
              <div className="panel-inset" style={{ padding: 14, minHeight: 220 }}>
                {body.trim() ? <Markdown text={body} /> : <p className="field-hint">还没有内容</p>}
              </div>
            ) : (
              <textarea
                id="thread-body"
                className="editor"
                style={{ minHeight: 280 }}
                value={body}
                maxLength={20000}
                onChange={(e) => setBody(e.target.value)}
                placeholder={"支持 Markdown：\n\n## 小标题\n**粗体**、`代码`、[链接](https://example.com)\n> 引用一段话"}
              />
            )}
            <span className="field-hint">{body.length} / 20000 · 图片可以用 Markdown 外链</span>
          </div>

          {blocked && <div className="form-error">这个版块只有版主能发帖，换一个吧。</div>}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <Btn onClick={() => { setTitle(""); setBody(""); localStorage.removeItem(DRAFT_KEY); }}>清空草稿</Btn>
            <Btn variant="primary" onClick={submit} loading={busy} disabled={!!blocked}>
              发布帖子
            </Btn>
          </div>
        </Panel>
      </div>
    </div>
  );
}
