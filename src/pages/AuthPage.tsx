import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth, errorText } from "../state";
import { Avatar } from "../components/Avatar";
import { PixelIcon } from "../components/PixelIcon";
import { Btn, Panel } from "../components/Bits";

export function AuthPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, login, register } = useAuth();
  const mode = params.get("mode") === "register" ? "register" : "login";
  const [tab, setTab] = useState<"login" | "register">(mode);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setTab(mode), [mode]);

  // Send people back where they came from (e.g. a reply box they could not use yet).
  const next = params.get("next");
  const afterAuth = next && next.startsWith("/") ? next : "/";
  useEffect(() => {
    if (user) navigate(afterAuth, { replace: true });
  }, [user, navigate, afterAuth]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (username.trim().length < 3) return setError("用户名至少 3 个字符");
    if (username.trim().length > 16) return setError("用户名最多 16 个字符");
    if (password.length < 8 && tab === "register") return setError("密码至少 8 位");
    if (tab === "register" && !email.trim()) return setError("注册要填一个邮箱");
    if (tab === "register" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      return setError("邮箱格式不对，检查一下 @ 和后缀");
    if (tab === "register" && password !== confirm) return setError("两次输入的密码不一样");
    setBusy(true);
    try {
      if (tab === "login") await login(username.trim(), password);
      else await register(username.trim(), password, email.trim());
      // The effect above handles the redirect once auth state lands.
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container">
      <div className="auth-wrap">
        <div className="auth-hero">
          <h1 className="auth-title">
            一个用户名，<br />一身自己的皮肤。
          </h1>
          <p className="auth-sub">
            取个 3-16 位的名字，再留一个邮箱——它只用来认领这个号，不验证、不发广告、也不出现在帖子里。注册完先按名字给你画个方块头，进站后还能换头像库里的脸，或传自己的图。
          </p>
          <div className="auth-points">
            <p className="auth-point"><PixelIcon name="diamond" size={16} />发帖、回复、被点赞都能涨经验</p>
            <p className="auth-point"><PixelIcon name="book" size={16} />八个版块，从红石电路聊到今晚吃什么</p>
            <p className="auth-point"><PixelIcon name="shield" size={16} />数据存在你自己的 D1 里，随时能搬走</p>
          </div>
        </div>

        <Panel className="auth-card">
          <div className="auth-tabs" role="tablist">
            <button className={`auth-tab ${tab === "login" ? "is-on" : ""}`} onClick={() => setTab("login")} role="tab" aria-selected={tab === "login"}>
              登录
            </button>
            <button className={`auth-tab ${tab === "register" ? "is-on" : ""}`} onClick={() => setTab("register")} role="tab" aria-selected={tab === "register"}>
              注册
            </button>
          </div>

          <div className="auth-preview">
            <Avatar name={username || "steve"} size={44} />
            <div>
              <p className="name">{username || "你的方块头"}</p>
              <p className="hint">输入用户名，皮肤会实时预览</p>
            </div>
          </div>

          {error && <div className="form-error">{error}</div>}

          {/* noValidate：错误一律走下面那行中文提示，不弹浏览器自带的英文气泡 */}
          <form onSubmit={submit} noValidate>
            <div className="field">
              <label htmlFor="username">用户名</label>
              <input
                id="username"
                className="input"
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/\s/g, ""))}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                maxLength={16}
                autoComplete="username"
                placeholder="3-16 位字母、数字或下划线"
                required
              />
            </div>
            {tab === "register" && (
              <div className="field">
                <label htmlFor="email">邮箱</label>
                <input
                  id="email"
                  className="input"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={120}
                  placeholder="you@example.com"
                  required
                />
                <p className="field-hint">一个邮箱只能注册一个号，别人看不到它。</p>
              </div>
            )}
            <div className="field">
              <label htmlFor="password">密码</label>
              <div className="input-wrap">
                <input
                  id="password"
                  className="input"
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={tab === "register" ? "至少 8 位" : "输入密码"}
                  minLength={8}
                  maxLength={64}
                  autoComplete={tab === "login" ? "current-password" : "new-password"}
                  required
                />
                <button
                  type="button"
                  className="pw-toggle"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label={showPw ? "隐藏密码" : "显示密码"}
                  aria-pressed={showPw}
                >
                  {showPw ? "隐藏" : "显示"}
                </button>
              </div>
              {tab === "register" && <p className="field-hint">8–64 位，尽量带上数字或符号。</p>}
            </div>
            {tab === "register" && (
              <div className="field">
                <label htmlFor="confirm">确认密码</label>
                <input
                  id="confirm"
                  className="input"
                  type={showPw ? "text" : "password"}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="再输一次"
                  required
                />
              </div>
            )}
            <Btn type="submit" variant="primary" loading={busy} style={{ width: "100%" }}>
              {tab === "login" ? "进入主城" : "创建账号"}
            </Btn>
          </form>

          <p className="field-hint" style={{ marginTop: 12, textAlign: "center" }}>
            {tab === "login" ? (
              <>还没有号？<Link to="/login?mode=register">注册一个</Link></>
            ) : (
              <>已经有号了？<Link to="/login">直接登录</Link></>
            )}
          </p>
        </Panel>
      </div>
    </div>
  );
}
