import type { Env } from "./env";

type Row = Record<string, any>;

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

function xml(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ENTITIES[c]);
}

/** Turn a Markdown body into a short plain-text description. */
function plain(md: string, limit = 180): string {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/!?\[[^\]]*\]/g, " ")
    .replace(/[#>*_`~|-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, limit);
}

export async function feed(request: Request, env: Env): Promise<Response> {
  const origin = new URL(request.url).origin;
  const { results } = await env.DB.prepare(
    `SELECT t.id, t.title, t.body, t.created_at, t.last_activity_at, u.username, c.name AS category
     FROM threads t
     JOIN users u ON u.id = t.author_id
     JOIN categories c ON c.id = t.category_id
     WHERE t.deleted = 0
     ORDER BY t.created_at DESC LIMIT 20`,
  ).all<Row>();

  const items = results
    .map((r) => {
      const link = `${origin}/t/${Number(r.id)}`;
      return `    <item>
      <title>${xml(r.title)}</title>
      <link>${xml(link)}</link>
      <guid isPermaLink="true">${xml(link)}</guid>
      <dc:creator>${xml(r.username)}</dc:creator>
      <category>${xml(r.category)}</category>
      <pubDate>${new Date(String(r.created_at)).toUTCString()}</pubDate>
      <description>${xml(plain(String(r.body ?? "")))}</description>
    </item>`;
    })
    .join("\n");

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>方块论坛 · CraftForum</title>
    <link>${xml(origin)}</link>
    <description>一个 Minecraft 玩家自己搭的中文据点。建筑、红石、模组、服务器与闲聊。</description>
    <language>zh-CN</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${xml(`${origin}/feed.xml`)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;

  return new Response(body, {
    headers: {
      "content-type": "application/rss+xml; charset=utf-8",
      "cache-control": "public, max-age=300",
      "x-content-type-options": "nosniff",
    },
  });
}

export async function sitemap(request: Request, env: Env): Promise<Response> {
  const origin = new URL(request.url).origin;
  const [{ results: categories }, { results: threads }] = await Promise.all([
    env.DB.prepare("SELECT slug FROM categories ORDER BY sort_order").all<Row>(),
    env.DB.prepare(
      "SELECT id, created_at, last_activity_at FROM threads WHERE deleted = 0 ORDER BY last_activity_at DESC LIMIT 400",
    ).all<Row>(),
  ]);

  const fixed = ["/", "/categories", "/leaderboard", "/search"]
    .map(
      (path) =>
        `  <url><loc>${xml(origin + path)}</loc><changefreq>daily</changefreq></url>`,
    )
    .join("\n");
  const cats = categories
    .map(
      (c) =>
        `  <url><loc>${xml(`${origin}/c/${c.slug}`)}</loc><changefreq>daily</changefreq></url>`,
    )
    .join("\n");
  const posts = threads
    .map(
      (t) =>
        `  <url><loc>${xml(`${origin}/t/${Number(t.id)}`)}</loc><lastmod>${xml(
          new Date(String(t.last_activity_at ?? t.created_at)).toISOString(),
        )}</lastmod><changefreq>weekly</changefreq></url>`,
    )
    .join("\n");

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${fixed}
${cats}
${posts}
</urlset>`;

  return new Response(body, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=300",
      "x-content-type-options": "nosniff",
    },
  });
}

export function robots(request: Request): Response {
  const origin = new URL(request.url).origin;
  const body = `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\nDisallow: /notifications\n\nSitemap: ${origin}/sitemap.xml\n`;
  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
