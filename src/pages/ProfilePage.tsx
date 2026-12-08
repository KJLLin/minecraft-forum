import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import { api } from "../api";
import { useApi, usePageTitle } from "../lib/hooks";
import { useAuth, useToast, notifyError } from "../state";
import { Avatar } from "../components/Avatar";
import { AvatarPicker } from "../components/AvatarPicker";
import { PixelIcon } from "../components/PixelIcon";
import { BlockIcon } from "../components/BlockIcon";
import { Btn, BtnLink, ErrorState, LevelBar, Modal, Panel, Skeleton, Tag } from "../components/Bits";
import { timeAgo, shortDate, num } from "../lib/format";

export function ProfilePage() {
  const { username = "" } = useParams();
  const { data, loading, error, retriable, retry } = useApi(() => api.profile(username), [username]);
  usePageTitle(data?.user.username);
  const { user, refresh } = useAuth();
  const { push } = useToast();
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState("");
  const [signature, setSignature] = useState("");
  const [avatar, setAvatar] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);
  const [pwOpen, setPwOpen] = useState(false);
  const [curPw, setCurPw] = useState("");
  const [nextPw, setNextPw] = useState("");
  const [pwBusy, setPwBusy] = useState(false);

  const savePw = async () => {
    setPwBusy(true);
    try {
      await api.changePassword({ current: curPw, next: nextPw });
      push("密码已更新，下次登录用新密码");
      setPwOpen(false);
      setCurPw("");
      setNextPw("");
    } catch (err) {
      notifyError(push, err);
    } finally {
      setPwBusy(false);
    }
  };

  if (loading) {
    return <div className="container page-top"><Skeleton rows={3} /></div>;
  }
  if (!data) {
    return (
      <div className="container page-top">
        <ErrorState
          icon="user"
          message={error ?? "找不到这位玩家"}
          detail={retriable ? "网络波动了，重试一下。" : "用户名可能拼错了，也可能这个号已经注销。"}
          onRetry={retriable ? retry : undefined}
          backTo="/leaderboard"
        />
      </div>
    );
  }
  const u = data.user;

  const openEdit = () => {
    setBio(u.bio ?? "");
    setSignature(u.signature ?? "");
    setAvatar(u.avatar ?? "");
    setEmail("");
    setEditing(true);
  };

  const save = async () => {
    setBusy(true);
    try {
      await api.updateMe({
        bio: bio.trim(),
        signature: signature.trim(),
        avatar,
        ...(u.email || !email.trim() ? {} : { email: email.trim() }),
      });
      push("资料已保存");
      setEditing(false);
      window.location.reload();
    } catch (err) {
      notifyError(push, err);
    } finally {
      setBusy(false);
    }
  };

  const doCheckin = async () => {
    setChecking(true);
    try {
      const r = await api.checkin();
      push(`签到 +${r.gain} XP`, "xp", `连续 ${r.streak} 天`);
      await refresh();
      window.location.reload();
    } catch (err) {
      notifyError(push, err);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="container page-top">
      <Panel>
        <div className="profile-head">
          <div className="profile-avatar">
            <Avatar name={u.username} avatar={u.avatar} size={72} />
          </div>
          <div className="profile-main">
            <div className="profile-name">
              <h1>{u.username}</h1>
              {u.role !== "user" && <Tag color="var(--gold)">{u.role === "admin" ? "管理员" : "版主"}</Tag>}
              <Tag>{u.rank}</Tag>
            </div>
            <p className="profile-bio">{u.bio || "这位玩家还没有写简介，可能正在地下挖矿。"}</p>
            <div className="profile-xp">
              <LevelBar level={u.level} percent={u.levelPercent ?? 0} />
              <p className="field-hint" style={{ marginTop: 5 }}>
                Lv.{u.level} · {num(u.xp)} XP · 距离下一级还差 {Math.max(0, (data.progress?.needed ?? 0) - (data.progress?.intoLevel ?? 0))} XP
              </p>
            </div>
            <div className="profile-stats">
              <span><b>{u.threadCount}</b> 主题</span>
              <span><b>{u.postCount}</b> 回复</span>
              <span><b>{u.likesReceived}</b> 获赞</span>
              <span><b>{u.streak ?? 0}</b> 连续签到</span>
              <span style={{ alignSelf: "center" }}>加入于 {shortDate(u.joinedAt)}</span>
            </div>
            {data.isSelf && u.email && (
              <p className="profile-mail">
                <span className="profile-mail-tag">邮箱</span>
                {u.email}
                <span className="profile-mail-note">只有你自己看得到</span>
              </p>
            )}
          </div>
          {data.isSelf && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Btn size="sm" onClick={openEdit}>编辑资料</Btn>
              <Btn size="sm" variant="primary" onClick={doCheckin} loading={checking} disabled={u.checkedInToday}>
                {u.checkedInToday ? "今日已签到" : "每日签到"}
              </Btn>
              <BtnLink to="/new" size="sm">发新帖</BtnLink>
              {u.role !== "user" && <BtnLink to="/admin" size="sm" variant="stone">管理台</BtnLink>}
              <Btn size="sm" variant="ghost" onClick={() => setPwOpen(true)}>修改密码</Btn>
            </div>
          )}
        </div>
      </Panel>

      <div className="profile-grid">
        <div>
          <section className="section" style={{ marginTop: 0 }}>
            <div className="section-head">
              <h2 className="section-title" style={{ fontSize: 18 }}>最近的主题</h2>
            </div>
            <Panel className="rail-panel">
              {data.recentThreads.length === 0 && <p className="stats-row" style={{ padding: 14 }}>还没有发过主题。</p>}
              {data.recentThreads.map((t) => (
                <Link key={t.id} to={`/t/${t.id}`} className="thread-row" style={{ gridTemplateColumns: "36px minmax(0,1fr) auto" }}>
                  <span className="thread-icon"><BlockIcon slug={t.category.slug} size={22} /></span>
                  <span>
                    <span className="thread-title" style={{ fontSize: 14 }}>{t.title}</span>
                    <span className="thread-sub">
                      <span className="cat-accent" style={{ color: t.category.accent }}>{t.category.name}</span>
                      <span>{timeAgo(t.createdAt)}</span>
                    </span>
                  </span>
                  <span className="thread-stats">
                    <span><PixelIcon name="chat" size={12} />{t.replyCount}</span>
                    <span><PixelIcon name="heart" size={12} />{t.likeCount}</span>
                  </span>
                </Link>
              ))}
            </Panel>
          </section>

          {data.isSelf && (
            <section className="section">
              <div className="section-head">
                <h2 className="section-title" style={{ fontSize: 18 }}>收藏夹</h2>
                <span className="section-hint">{data.bookmarks.length} 个主题</span>
              </div>
              <Panel className="rail-panel">
                {data.bookmarks.length === 0 && (
                  <p className="stats-row" style={{ padding: 14 }}>还没有收藏。在帖子右上角点「收藏」，回头好找。</p>
                )}
                {data.bookmarks.map((t) => (
                  <Link key={t.id} to={`/t/${t.id}`} className="thread-row" style={{ gridTemplateColumns: "36px minmax(0,1fr) auto" }}>
                    <span className="thread-icon"><BlockIcon slug={t.category.slug} size={22} /></span>
                    <span>
                      <span className="thread-title" style={{ fontSize: 14 }}>{t.title}</span>
                      <span className="thread-sub">
                        <span className="cat-accent" style={{ color: t.category.accent }}>{t.category.name}</span>
                        <span>{timeAgo(t.createdAt)}</span>
                      </span>
                    </span>
                    <span className="thread-stats">
                      <span><PixelIcon name="chat" size={12} />{t.replyCount}</span>
                    </span>
                  </Link>
                ))}
              </Panel>
            </section>
          )}

          <section className="section">
            <div className="section-head">
              <h2 className="section-title" style={{ fontSize: 18 }}>最近的回复</h2>
            </div>
            <Panel className="rail-panel">
              {data.recentPosts.length === 0 && <p className="stats-row" style={{ padding: 14 }}>还没有回复过。</p>}
              {data.recentPosts.map((p) => (
                <Link key={p.id} to={`/t/${p.threadId}`} className="hot-row" style={{ gridTemplateColumns: "minmax(0,1fr) auto" }}>
                  <span>
                    <span className="thread-title" style={{ fontSize: 13.5 }}>{p.threadTitle}</span>
                    <span className="thread-sub" style={{ marginTop: 3 }}>
                      <span>{p.body.slice(0, 60)}</span>
                    </span>
                  </span>
                  <span className="hot-like">{timeAgo(p.createdAt)}</span>
                </Link>
              ))}
            </Panel>
          </section>
        </div>

        <aside className="rail">
          <Panel className="stats-box">
            <p className="rail-title"><PixelIcon name="book" size={18} />签名档</p>
            <p style={{ fontSize: 13, color: "var(--ink-dim)" }}>
              {u.signature || "还没有签名档。在「编辑资料」里写一句吧。"}
            </p>
          </Panel>
          <Panel className="stats-box">
            <p className="rail-title"><PixelIcon name="user" size={18} />档案</p>
            <div className="stats-row"><span>用户名</span><b>{u.username}</b></div>
            <div className="stats-row"><span>等级</span><b>Lv.{u.level}</b></div>
            <div className="stats-row"><span>称号</span><b>{u.rank}</b></div>
            <div className="stats-row"><span>状态</span><b>{u.status === "active" ? "正常" : u.status === "muted" ? "禁言中" : "已封禁"}</b></div>
            <div className="stats-row"><span>注册</span><b>{shortDate(u.joinedAt)}</b></div>
          </Panel>
          <Panel className="stats-box">
            <p className="rail-title"><PixelIcon name="crown" size={18} />升级路线</p>
            <div className="stats-row"><span>下一等级</span><b>Lv.{(u.level ?? 1) + 1}</b></div>
            <div className="stats-row"><span>所需 XP</span><b>{num(data.progress?.nextAt ?? 0)}</b></div>
            <BtnLink to="/leaderboard" size="sm" className="mt">看全站排行</BtnLink>
          </Panel>
        </aside>
      </div>

      <Modal
        open={editing}
        title="编辑资料"
        onClose={() => setEditing(false)}
        footer={
          <>
            <Btn size="sm" onClick={() => setEditing(false)}>取消</Btn>
            <Btn size="sm" variant="primary" onClick={save} loading={busy}>保存</Btn>
          </>
        }
      >
        <div className="field">
          <label htmlFor="email">邮箱</label>
          {u.email ? (
            <p className="profile-mail" style={{ marginTop: 0 }}>
              {u.email}
              <span className="profile-mail-note">已绑定，不可修改</span>
            </p>
          ) : (
            <>
              <input
                id="email"
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                inputMode="email"
                autoComplete="email"
                placeholder="补一个邮箱"
                maxLength={120}
              />
              <p className="field-hint">老账号可以补填一次，绑上就不能改。</p>
            </>
          )}
        </div>
        <div className="field">
          <label>头像</label>
          <AvatarPicker name={u.username} value={avatar} onChange={setAvatar} />
        </div>
        <div className="field">
          <label htmlFor="bio">简介（200 字以内）</label>
          <textarea id="bio" className="textarea" value={bio} maxLength={200} onChange={(e) => setBio(e.target.value)}
            placeholder="比如：只会盖火柴盒，红石十级残废。" />
        </div>
        <div className="field">
          <label htmlFor="sig">签名档（120 字以内）</label>
          <input id="sig" className="input" value={signature} maxLength={120} onChange={(e) => setSignature(e.target.value)}
            placeholder="显示在每条回复下面" />
        </div>
      </Modal>

      <Modal
        open={pwOpen}
        title="修改密码"
        onClose={() => setPwOpen(false)}
        footer={
          <>
            <Btn size="sm" onClick={() => setPwOpen(false)}>取消</Btn>
            <Btn size="sm" variant="primary" onClick={savePw} loading={pwBusy} disabled={!curPw || nextPw.length < 6}>保存</Btn>
          </>
        }
      >
        <div className="field">
          <label htmlFor="cur-pw">当前密码</label>
          <input id="cur-pw" className="input" type="password" autoComplete="current-password" value={curPw}
            onChange={(e) => setCurPw(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="next-pw">新密码（8-64 位）</label>
          <input id="next-pw" className="input" type="password" autoComplete="new-password" value={nextPw}
            minLength={8} maxLength={64} placeholder="至少 8 位"
            onChange={(e) => setNextPw(e.target.value)} />
        </div>
        <p className="field-hint">密码用 PBKDF2 加盐哈希保存，站里看不到明文。</p>
      </Modal>
    </div>
  );
}
