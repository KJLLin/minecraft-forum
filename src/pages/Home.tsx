import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useApi } from "../lib/hooks";
import { useAuth, useToast, notifyError } from "../state";
import { PixelIcon } from "../components/PixelIcon";
import { BlockIcon } from "../components/BlockIcon";
import { Avatar } from "../components/Avatar";
import { Btn, BtnLink, Empty, ErrorState, LevelBar, Panel, Skeleton, Tag } from "../components/Bits";
import { timeAgo, num } from "../lib/format";

function HeroLand() {
  const steps = [24, 17, 24, 12, 20, 28, 16, 22, 14, 26, 18, 24, 11, 20, 16, 24];
  const unit = 20;
  let d = `M0 ${steps[0]}`;
  for (let i = 1; i < steps.length; i++) d += ` H${i * unit} V${steps[i]}`;
  d += ` H${steps.length * unit} V72 H0 Z`;
  return (
    <svg className="hero-land" viewBox={`0 0 ${steps.length * unit} 72`} preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="grassGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5c9a36" />
          <stop offset="100%" stopColor="#2c4d1c" />
        </linearGradient>
      </defs>
      <path d={d} fill="url(#grassGrad)" stroke="#79c94f" strokeWidth="2" shapeRendering="crispEdges" />
      <rect x="0" y="46" width={steps.length * unit} height="26" fill="var(--hero-dirt)" opacity="0.94" />
    </svg>
  );
}

export function Home() {
  const { data, loading, error, retriable, retry } = useApi(() => api.overview(), []);
  const { user, checkin } = useAuth();
  const { push } = useToast();
  const [busy, setBusy] = useState(false);

  const stats = data?.stats;
  // While the first request is in flight show "…", but a failed load should read as "—", not as endless loading.
  const unknown = loading ? "…" : "—";
  const categories = data?.categories ?? [];

  const onCheckin = async () => {
    setBusy(true);
    try {
      await checkin();
    } catch (err) {
      notifyError(push, err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <section className="hero">
        <div className="hero-stars" aria-hidden="true" />
        <div className="hero-clouds" aria-hidden="true">
          <span className="cloud cloud-1" />
          <span className="cloud cloud-2" />
          <span className="cloud cloud-3" />
        </div>
        <div className="hero-scene" aria-hidden="true">
          <div className="float-block block-a">
            <span className="f-top" style={{ backgroundImage: "url(/textures/grass_top.png)" }} />
            <span className="f-left" style={{ backgroundImage: "url(/textures/grass_side.png)" }} />
            <span className="f-right" style={{ backgroundImage: "url(/textures/grass_side.png)" }} />
          </div>
          <div className="float-block block-b">
            <span className="f-top" style={{ backgroundImage: "url(/textures/stone.png)" }} />
            <span className="f-left" style={{ backgroundImage: "url(/textures/stone.png)" }} />
            <span className="f-right" style={{ backgroundImage: "url(/textures/stone.png)" }} />
          </div>
          <div className="float-block block-c">
            <span className="f-top" style={{ backgroundImage: "url(/textures/planks.png)" }} />
            <span className="f-left" style={{ backgroundImage: "url(/textures/planks.png)" }} />
            <span className="f-right" style={{ backgroundImage: "url(/textures/planks.png)" }} />
          </div>
        </div>
        <HeroLand />

        <div className="container hero-inner">
          <div className="hero-copy">
            <h1 className="hero-title">方块论坛</h1>
            <p className="hero-sub">
              挖矿、建造、红石、开服——玩家自己搭的中文据点。
              没有广告，只有一群还在熬夜搬砖的人。
            </p>
            <div className="hero-cta">
              {user ? (
                <BtnLink to="/new" variant="primary" size="lg">发个新帖</BtnLink>
              ) : (
                <BtnLink to="/login?mode=register" variant="primary" size="lg">加入方块论坛</BtnLink>
              )}
              <BtnLink to="/categories" variant="stone" size="lg">逛逛版块</BtnLink>
            </div>
            {stats && (
              <p className="hero-stats">
                <span>{num(stats.users)} 位玩家</span>
                <span>{num(stats.threads)} 个主题</span>
                <span>{num(stats.posts)} 条回复</span>
                <span>今日新增 {stats.threadsToday} 帖</span>
              </p>
            )}
          </div>

          <div className="server-card">
            <div className="server-card-head">
              <span className="server-dot" aria-hidden="true" />
              <span className="server-name">CRAFTFORUM · 主城</span>
              <span className="server-ping" aria-label="延迟良好">
                <i /><i /><i /><i /><i />
              </span>
            </div>
            <p className="server-motd">
              欢迎回家，矿工。<br />
              这里的规则只有一条：好好说话。
            </p>
            <div className="server-rows">
              <div className="server-row">
                <span>在线 / 玩家总数</span>
                <b>{stats ? `${num(stats.online)} / ${num(stats.users)}` : unknown}</b>
              </div>
              <div className="server-row">
                <span>主题 / 发言</span>
                <b>{stats ? `${num(stats.threads)} / ${num(stats.posts)}` : unknown}</b>
              </div>
              <div className="server-row">
                <span>今日新帖</span>
                <b>{stats ? stats.threadsToday : unknown}</b>
              </div>
            </div>
            <div className="server-card-foot">
              {user ? (
                <Btn size="sm" onClick={onCheckin} loading={busy} disabled={user.checkedInToday} variant="primary">
                  {user.checkedInToday ? "今日已签到" : `签到 +${12 + Math.min(user.streak ?? 0, 7)} XP`}
                </Btn>
              ) : (
                <BtnLink to="/login?mode=register" size="sm" variant="primary">注册一个号</BtnLink>
              )}
              <BtnLink to="/leaderboard" size="sm">看排行</BtnLink>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        {error && (
          <div style={{ marginTop: 20 }}>
            <ErrorState
              message={error}
              detail={retriable ? "大概是网络抖了一下，点一下重试。" : "数据库可能还没初始化，稍后再来看看。"}
              onRetry={retriable ? retry : undefined}
            />
          </div>
        )}
        <div className="home-grid" style={{ marginTop: 34 }}>
          <div>
            <section className="section" style={{ marginTop: 0 }}>
              <div className="section-head">
                <h2 className="section-title">
                  <PixelIcon name="book" size={22} />
                  版块
                </h2>
                <span className="section-note">像选服务器一样，挑一个进去</span>
              </div>
              <Panel className="server-list">
                {loading
                  ? <Skeleton rows={5} />
                  : categories.map((cat) => (
                    <Link key={cat.slug} to={`/c/${cat.slug}`} className="server-item cat-accent" style={{ ["--accent" as string]: cat.accent }}>
                      <span className="server-icon">
                        <BlockIcon slug={cat.slug} size={32} tip />
                      </span>
                      <span className="server-main">
                        <span className="server-title">
                          {cat.name}
                          {cat.lastThread?.pinned && <Tag>置顶</Tag>}
                        </span>
                        <span className="server-tagline">{cat.tagline}</span>
                        {cat.lastThread && (
                          <span className="server-last">
                            <span>最新：</span>
                            {cat.lastThread.title}
                          </span>
                        )}
                      </span>
                      <span className="server-meta">
                        <span><b>{cat.threadCount}</b> 主题</span>
                        <span className="meta-dot" aria-hidden="true">·</span>
                        <span><b>{cat.postCount}</b> 回复</span>
                      </span>
                    </Link>
                  ))}
              </Panel>
            </section>

            <section className="section">
              <div className="section-head">
                <h2 className="section-title">
                  <PixelIcon name="chat" size={22} />
                  最新帖子
                </h2>
                <Link to="/categories" className="section-note">全部版块 →</Link>
              </div>
              <Panel className="rail-panel">
                {loading
                  ? <Skeleton rows={5} />
                  : (data?.latest ?? []).map((t) => (
                    <Link key={t.id} to={`/t/${t.id}`} className="thread-row">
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
                          <span className="cat cat-accent" style={{ color: t.category.accent }}>{t.category.name}</span>
                          <span>{t.author.username}</span>
                          <span>{timeAgo(t.lastActivityAt)}</span>
                        </span>
                      </span>
                      <span className="thread-stats">
                        <span><PixelIcon name="chat" size={13} />{t.replyCount}</span>
                        <span><PixelIcon name="heart" size={13} />{t.likeCount}</span>
                      </span>
                    </Link>
                  ))}
                {!loading && (data?.latest ?? []).length === 0 && (
                  <Empty
                    icon="grass"
                    title="服务器刚开门，还没有人发帖"
                    detail="第一块石头由你来放，发帖还能拿 20 点经验。"
                    action={<BtnLink to="/new" variant="primary" size="sm">发第一帖</BtnLink>}
                  />
                )}
              </Panel>
            </section>

            <section className="join-band">
              <div>
                <h3>还没有自己的方块？</h3>
                <p>注册只要十秒，用户名就是你的皮肤。发第一帖，拿 20 点经验。</p>
              </div>
              {user ? (
                <BtnLink to="/new" variant="primary" size="md">去发帖</BtnLink>
              ) : (
                <BtnLink to="/login?mode=register" variant="primary" size="md">注册账号</BtnLink>
              )}
            </section>
          </div>

          <aside className="rail">
            <Panel className="rail-panel">
              <div className="rail-head">
                <p className="rail-title"><PixelIcon name="torch" size={18} />本周热门</p>
                <Link to="/c/general?sort=hot" className="rail-more">更多</Link>
              </div>
              {(data?.hot ?? []).map((t, i) => (
                <Link key={t.id} to={`/t/${t.id}`} className="hot-row">
                  <span className="hot-rank">{String(i + 1).padStart(2, "0")}</span>
                  <span className="hot-title">{t.title}</span>
                  <span className="hot-like"><PixelIcon name="heart" size={12} />{t.likeCount}</span>
                </Link>
              ))}
              {!loading && (data?.hot ?? []).length === 0 && (
                <p className="stats-row" style={{ padding: "16px 14px" }}>这周还没有热帖，去点一把火。</p>
              )}
            </Panel>

            <Panel className="rail-panel">
              <div className="rail-head">
                <p className="rail-title"><PixelIcon name="crown" size={18} />活跃玩家</p>
                <Link to="/leaderboard" className="rail-more">榜</Link>
              </div>
              {(data?.players ?? []).map((p) => (
                <Link key={p.id} to={`/u/${p.username}`} className="player-row">
                  <Avatar name={p.username} avatar={p.avatar} size={28} />
                  <span>
                    <span className="player-name">{p.username}</span>
                    <span className="player-rank">Lv.{p.level} {p.rank}</span>
                  </span>
                  <span className="player-xp">{num(p.xp)} XP</span>
                </Link>
              ))}
              {!loading && (data?.players ?? []).length === 0 && (
                <p className="empty-note">还没有人上榜，签个到就领先了。</p>
              )}
            </Panel>

            <Panel className="stats-box">
              <p className="rail-title" style={{ marginBottom: 4 }}>
                <PixelIcon name="diamond" size={18} />
                今日矿脉
              </p>
              <div className="stats-row"><span>新主题</span><b>{stats?.threadsToday ?? 0}</b></div>
              <div className="stats-row"><span>新回复</span><b>{stats?.postsToday ?? 0}</b></div>
              <div className="stats-row"><span>注册玩家</span><b>{num(stats?.users ?? 0)}</b></div>
              {stats?.newest && (
                <div className="stats-row"><span>最新加入</span><b>{stats.newest.username}</b></div>
              )}
              <div style={{ marginTop: 6 }}>
                <LevelBar level={user?.level ?? 1} percent={user?.levelPercent ?? 0} />
              </div>
            </Panel>
          </aside>
        </div>
      </div>
    </div>
  );
}
