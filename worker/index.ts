import type { Env, SessionUser } from "./env";
import { HttpError, assertSameOrigin, json } from "./util";
import { sessionUser } from "./auth";
import * as forum from "./api-forum";
import * as users from "./api-users";
import * as site from "./site";

export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/robots.txt") return site.robots(request);
    if (url.pathname === "/feed.xml" || url.pathname === "/sitemap.xml") {
      // These read D1; keep a database hiccup from turning into a raw edge error page.
      try {
        return url.pathname === "/feed.xml" ? await site.feed(request, env) : await site.sitemap(request, env);
      } catch (err) {
        console.error("feed/sitemap error", err);
        return new Response("暂时无法生成，请稍后再试\n", {
          status: 503,
          headers: { "content-type": "text/plain; charset=utf-8", "retry-after": "60" },
        });
      }
    }
    if (!url.pathname.startsWith("/api/")) {
      return env.ASSETS.fetch(request);
    }
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: { allow: "GET,POST,PATCH,DELETE" } });
    }

    try {
      assertSameOrigin(request);
      const user = await sessionUser(request, env);
      const res = await route(request, env, user, url);
      if (!res) return json({ error: "接口不存在" }, 404);
      const headers = new Headers(res.headers);
      headers.set("x-content-type-options", "nosniff");
      headers.set("referrer-policy", "same-origin");
      return new Response(res.body, { status: res.status, headers });
    } catch (err) {
      if (err instanceof HttpError) return json({ error: err.message }, err.status);
      console.error("api error", err);
      return json({ error: "服务器打了个盹，稍后再试" }, 500);
    }
  },
} satisfies ExportedHandler<Env>;

async function route(req: Request, env: Env, user: SessionUser | null, url: URL) {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = req.method;

  if (path === "/api/health" && method === "GET") {
    // A shallow ping is enough for uptime checks, but it should notice a dead DB.
    let db = true;
    try {
      await env.DB.prepare("SELECT 1").first();
    } catch {
      db = false;
    }
    return json({ ok: db, service: "craftforum", db, time: new Date().toISOString() }, db ? 200 : 503);
  }

  if (path === "/api/auth/register" && method === "POST") return users.register(req, env);
  if (path === "/api/auth/login" && method === "POST") return users.login(req, env);
  if (path === "/api/auth/logout" && method === "POST") return users.logout(req, env);

  if (path === "/api/me" && method === "GET") return users.me(req, env, user);
  if (path === "/api/me" && method === "PATCH") return users.updateMe(req, env, user);
  if (path === "/api/me/checkin" && method === "POST") return users.checkin(req, env, user);
  if (path === "/api/me/password" && method === "POST") return users.changePassword(req, env, user);

  if (path === "/api/overview" && method === "GET") return forum.getOverview(req, env, user);

  if (path === "/api/categories" && method === "GET") return forum.getCategories(req, env);

  const category = path.match(/^\/api\/categories\/([a-z0-9-]+)$/);
  if (category && method === "GET") return forum.getCategory(req, env, user, category[1]);

  if (path === "/api/threads" && method === "POST") return forum.createThread(req, env, user);
  const thread = path.match(/^\/api\/threads\/(\d+)$/);
  if (thread) {
    const id = Number(thread[1]);
    if (method === "GET") return forum.getThread(req, env, user, id);
    if (method === "PATCH") return forum.updateThread(req, env, user, id);
    if (method === "DELETE") return forum.deleteThread(req, env, user, id);
  }
  const threadPosts = path.match(/^\/api\/threads\/(\d+)\/posts$/);
  if (threadPosts && method === "POST") return forum.createPost(req, env, user, Number(threadPosts[1]));

  const bookmark = path.match(/^\/api\/threads\/(\d+)\/bookmark$/);
  if (bookmark && method === "POST") return forum.toggleBookmark(req, env, user, Number(bookmark[1]));

  const post = path.match(/^\/api\/posts\/(\d+)$/);
  if (post) {
    const id = Number(post[1]);
    if (method === "PATCH") return forum.updatePost(req, env, user, id);
    if (method === "DELETE") return forum.deletePost(req, env, user, id);
  }

  if (path === "/api/likes" && method === "POST") return forum.toggleLike(req, env, user);
  if (path === "/api/search" && method === "GET") return forum.search(req, env, user);

  const profile = path.match(/^\/api\/users\/([A-Za-z0-9_]+)$/);
  if (profile && method === "GET") return users.profile(req, env, user, profile[1]);

  if (path === "/api/leaderboard" && method === "GET") return users.leaderboard(req, env);
  if (path === "/api/notifications" && method === "GET") return users.notifications(req, env, user);
  if (path === "/api/notifications/read" && method === "POST") return users.readNotifications(req, env, user);

  if (path === "/api/reports" && method === "POST") return users.report(req, env, user);

  if (path === "/api/admin/reports" && method === "GET") return users.adminReports(req, env, user);
  const resolve = path.match(/^\/api\/admin\/reports\/(\d+)\/resolve$/);
  if (resolve && method === "POST") return users.resolveReport(req, env, user, Number(resolve[1]));
  if (path === "/api/admin/users" && method === "GET") return users.adminUsers(req, env, user);
  const adminUser = path.match(/^\/api\/admin\/users\/(\d+)$/);
  if (adminUser && method === "PATCH") return users.adminUpdateUser(req, env, user, Number(adminUser[1]));

  return null;
}
