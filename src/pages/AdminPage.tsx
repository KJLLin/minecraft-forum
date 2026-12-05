import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useApi, useDebounced } from "../lib/hooks";
import { useAuth, useToast, notifyError } from "../state";
import { PixelIcon } from "../components/PixelIcon";
import { Btn, Empty, ErrorState, Panel, Skeleton, Tag } from "../components/Bits";
import { timeAgo, shortDate, statusName } from "../lib/format";

export function AdminPage() {
  const { user } = useAuth();
  const { push } = useToast();
  const isMod = user?.role === "mod" || user?.role === "admin";
  const isAdmin = user?.role === "admin";
  const [tab, setTab] = useState<"reports" | "users">("reports");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);

  const reports = useApi(() => api.adminReports(), []);
  const query = useDebounced(q, 300);
  const users = useApi(() => api.adminUsers(query), [query]);

  if (!isMod) {
    return (
      <div className="container page-top">
        <Empty icon="shield" title="这里只对版主开放" detail="如果你觉得有内容需要处理，可以在帖子里点「举报」。" />
      </div>
    );
  }

  // Refresh the list in place instead of a full page reload: faster and keeps the tab state.
  const run = async (fn: () => Promise<unknown>, msg: string, refresh?: () => void) => {
    setBusy(true);
    try {
      await fn();
      push(msg);
      refresh?.();
    } catch (err) {
      notifyError(push, err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container page-top">
      <div className="section-head" style={{ marginTop: 0 }}>
        <h1 className="section-title"><PixelIcon name="shield" size={24} />管理台</h1>
        <span className="section-note">{isAdmin ? "管理员权限" : "版主权限"}</span>
      </div>

      <div className="admin-tabs">
        <Btn size="sm" variant={tab === "reports" ? "primary" : "stone"} onClick={() => setTab("reports")}>
          举报 {reports.data ? `(${reports.data.open})` : ""}
        </Btn>
        <Btn size="sm" variant={tab === "users" ? "primary" : "stone"} onClick={() => setTab("users")}>
          玩家
        </Btn>
      </div>

      {tab === "reports" && (
        <Panel className="table-wrap">
          {reports.loading && <Skeleton rows={4} />}
          {reports.error && (
            <div style={{ padding: 12 }}>
              <ErrorState
                message={reports.error}
                detail="举报列表没加载出来。"
                onRetry={reports.retry}
                icon="shield"
              />
            </div>
          )}
          <table className="data-table">
            <thead>
              <tr><th>ID</th><th>举报人</th><th>对象</th><th>理由</th><th>时间</th><th>状态</th><th>操作</th></tr>
            </thead>
            <tbody>
              {(reports.data?.items ?? []).map((r) => (
                <tr key={r.id}>
                  <td>#{r.id}</td>
                  <td className="name">{r.reporter}</td>
                  <td>
                    <Link to={r.targetType === "thread" ? `/t/${r.targetId}` : `/t/${r.targetId}`}>
                      {r.targetType === "thread" ? "主题" : "回复"} #{r.targetId}
                    </Link>
                  </td>
                  <td style={{ maxWidth: 320 }}>{r.reason}</td>
                  <td>{timeAgo(r.createdAt)}</td>
                  <td>{r.status === "open" ? <Tag color="var(--redstone)">待处理</Tag> : <Tag>已处理</Tag>}</td>
                  <td>
                    {r.status === "open" && (
                      <Btn size="sm" disabled={busy} onClick={() => run(() => api.resolveReport(r.id), "已标记处理", reports.retry)}>
                        标记处理
                      </Btn>
                    )}
                  </td>
                </tr>
              ))}
              {(reports.data?.items ?? []).length === 0 && !reports.loading && (
                <tr><td colSpan={7} style={{ textAlign: "center", padding: 26 }}>没有举报，社区很安静。</td></tr>
              )}
            </tbody>
          </table>
        </Panel>
      )}

      {tab === "users" && (
        <>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="按用户名搜索" aria-label="搜索玩家" />
          </div>
          {users.error && (
            <ErrorState message={users.error} detail="玩家列表没加载出来。" onRetry={users.retry} icon="user" />
          )}
          <Panel className="table-wrap">
            {users.loading && <Skeleton rows={4} />}
            <table className="data-table">
              <thead>
                <tr><th>玩家</th><th>角色</th><th>状态</th><th>XP</th><th>主题/回复</th><th>注册</th><th>操作</th></tr>
              </thead>
              <tbody>
                {(users.data?.items ?? []).map((u) => (
                  <tr key={u.id}>
                    <td className="name"><Link to={`/u/${u.username}`}>{u.username}</Link></td>
                    <td>{u.role === "admin" ? "管理员" : u.role === "mod" ? "版主" : "玩家"}</td>
                    <td>{u.status === "active" ? "正常" : <Tag color={u.status === "banned" ? "var(--redstone)" : "var(--gold)"}>{statusName(u.status)}</Tag>}</td>
                    <td>{u.xp}</td>
                    <td>{u.threads} / {u.posts}</td>
                    <td>{shortDate(u.joinedAt)}</td>
                    <td>
                      <div className="row-actions">
                        {isAdmin && u.role !== "admin" && u.id !== user?.id && (
                          <>
                            {u.role === "user"
                              ? <Btn size="sm" onClick={() => run(() => api.adminUpdateUser(u.id, { role: "mod" }), "已设为版主", users.retry)}>设为版主</Btn>
                              : <Btn size="sm" onClick={() => run(() => api.adminUpdateUser(u.id, { role: "user" }), "已取消版主", users.retry)}>取消版主</Btn>}
                            {u.status === "banned"
                              ? <Btn size="sm" onClick={() => run(() => api.adminUpdateUser(u.id, { status: "active" }), "已解封", users.retry)}>解封</Btn>
                              : <Btn size="sm" variant="danger" onClick={() => run(() => api.adminUpdateUser(u.id, { status: "banned" }), "已封禁", users.retry)}>封禁</Btn>}
                            {u.status === "muted"
                              ? <Btn size="sm" onClick={() => run(() => api.adminUpdateUser(u.id, { status: "active" }), "已解除禁言")}>解除禁言</Btn>
                              : <Btn size="sm" onClick={() => run(() => api.adminUpdateUser(u.id, { status: "muted" }), "已禁言", users.retry)}>禁言</Btn>}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        </>
      )}
    </div>
  );
}
