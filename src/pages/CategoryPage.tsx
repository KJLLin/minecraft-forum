import { Link, useParams, useSearchParams } from "react-router-dom";
import { api } from "../api";
import { useApi, usePageTitle } from "../lib/hooks";
import { PixelIcon } from "../components/PixelIcon";
import { BlockIcon } from "../components/BlockIcon";
import { Btn, BtnLink, Empty, ErrorState, Pagination, Panel, Skeleton, Tag } from "../components/Bits";
import { timeAgo, num } from "../lib/format";

const SORTS = [
  { key: "latest", label: "最新回复" },
  { key: "hot", label: "本周热门" },
  { key: "top", label: "最多点赞" },
];

export function CategoryPage() {
  const { slug = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const sort = params.get("sort") ?? "latest";
  const page = Math.max(1, Number(params.get("page") ?? 1));
  const { data, loading, error, retriable, retry } = useApi(() => api.category(slug, sort, page), [slug, sort, page]);
  usePageTitle(data?.category.name);

  const go = (next: Record<string, string | number>) => {
    const p = new URLSearchParams(params);
    Object.entries(next).forEach(([k, v]) => p.set(k, String(v)));
    setParams(p);
    // New page or sort: start reading from the top instead of mid-list.
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="container page-top">
      <nav className="crumb" aria-label="面包屑">
        <Link to="/">首页</Link>
        <span className="sep">/</span>
        <Link to="/categories">版块</Link>
        <span className="sep">/</span>
        <span className="crumb-cat" aria-current="page">
          {data && <BlockIcon slug={data.category.slug} size={18} />}
          {data?.category.name ?? "版块"}
        </span>
      </nav>
      {error && !data && (
        <ErrorState
          message={error}
          detail={retriable ? "网络不太稳定，再试一次。" : "这个版块可能被改名或删掉了。"}
          onRetry={retriable ? retry : undefined}
          backTo="/categories"
        />
      )}
      <div className="section-head" style={{ marginTop: 0 }}>
        <div>
          <h1 className="section-title" style={{ fontSize: 30 }}>
            {data && <span className="server-icon" style={{ display: "inline-grid", marginRight: 10, verticalAlign: "middle" }}>
              <BlockIcon slug={data.category.slug} size={32} tip />
            </span>}
            {data?.category.name ?? "版块"}
          </h1>
          <p className="section-note" style={{ marginTop: 6 }}>
            {data?.category.tagline}
            {data && ` · ${num(data.category.threadCount)} 主题 / ${num(data.category.postCount)} 回复`}
          </p>
        </div>
        <BtnLink to={`/new?category=${slug}`} variant="primary">发新帖</BtnLink>
      </div>

      <div style={{ display: "flex", gap: 6, margin: "18px 0 14px", flexWrap: "wrap" }}>
        {SORTS.map((s) => (
          <Btn
            key={s.key}
            size="sm"
            variant={sort === s.key ? "primary" : "stone"}
            onClick={() => go({ sort: s.key, page: 1 })}
            aria-pressed={sort === s.key}
          >
            {s.label}
          </Btn>
        ))}
      </div>

      <Panel className="rail-panel">
        {loading ? (
          <Skeleton rows={6} />
        ) : (data?.items ?? []).length === 0 ? (
          <Empty
            title="这个版块还很安静"
            detail="第一铲土由你来挖。发个帖子，把话题带起来。"
            action={<BtnLink to={`/new?category=${slug}`} variant="primary" size="sm">发第一帖</BtnLink>}
          />
        ) : (
          data!.items.map((t) => (
            <Link key={t.id} to={`/t/${t.id}`} className="thread-row" style={{ gridTemplateColumns: "40px minmax(0,1fr) auto" }}>
              <span className="thread-icon">
                <BlockIcon slug={t.category.slug} size={22} />
              </span>
              <span>
                <span className="thread-title">
                  {t.pinned && <Tag color="var(--gold)">置顶</Tag>}
                  {t.locked && <Tag color="var(--ink-faint)">已锁</Tag>}
                  {t.title}
                </span>
                <span className="thread-sub">
                  <span>{t.author.username}</span>
                  <span>Lv.{t.author.level}</span>
                  <span>{timeAgo(t.createdAt)}</span>
                  {t.excerpt && <span style={{ color: "var(--ink-faint)" }}>{String(t.excerpt).slice(0, 40)}</span>}
                </span>
              </span>
              <span className="thread-stats">
                <span><PixelIcon name="chat" size={13} />{t.replyCount}</span>
                <span><PixelIcon name="heart" size={13} />{t.likeCount}</span>
                <span><PixelIcon name="eye" size={13} />{t.views}</span>
              </span>
            </Link>
          ))
        )}
      </Panel>

      {data && <Pagination page={data.page} pageCount={data.pageCount} onChange={(p) => go({ page: p })} />}
    </div>
  );
}
