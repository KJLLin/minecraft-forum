# 方块论坛 · CraftForum

一个 Minecraft 风格的轻量中文论坛：深色石质面板、四边凹凸立体感、物品栏导航、服务器列表式版块、经验等级条、成就式提示，外加一套白天用的经典浅色 GUI 主题。

整套东西跑在 **Cloudflare Workers + D1 + Workers Assets** 上，免费额度足够一个小社区起步：不需要服务器、不需要对象存储、不需要第三方数据库。

> 非 Mojang 官方产品，与 Mojang / Microsoft 无关。
>
> GUI 贴图（面板 / 按钮 / 物品槽 / 滚动条）与方块贴图直接取自 Minecraft 原版资源，经由
> [Astro Minecraft Theme](https://minecraft-theme.netlify.app) 镜像取得；来源与版权说明见
> `public/ui/mc/SOURCE.md`、`public/textures/mc/SOURCE.md`。Minecraft 贴图版权属 Mojang / Microsoft，
> 本项目为非商业的玩家作品，商用请自行替换素材。

![首页 · 夜间](docs/home-night.png)

![首页 · 白天](docs/home-day.png)

## 功能

**账号**

- 注册时就能从头像库挑一张脸（9 张里的任意一张），不挑则按用户名分配
- 用户名 + 密码注册登录，**注册必须填邮箱**（大小写不敏感、一号一邮箱，只在个人页自己可见，不对外暴露、不发验证邮件；0004 之前的老账号可以在「编辑资料」里补填一次，绑上即锁定）；全新部署时**第一个注册的账号自动成为管理员**
- 头像：没设头像时按用户名哈希从 3 张人脸里固定分一张（同名同脸，换设备也一样）；也可以在个人页从 **9 张原图**里挑一个（绿眼、粉发、史蒂夫、苦力怕、末影人、羊、猪、工作台、钻石矿石，1080×1080 直接摆着），或者上传自己的图
- 库里的脸直接裁自游戏原版贴图（`assets/minecraft/textures/entity/`），每张头脸在皮肤里本来就是一比一的 8×8，切出来不做重绘，所以和游戏里一模一样；贴图版权归 Mojang，仅用于这个非商业粉丝站点
- 上传自己的图时可以选「像素 / 清晰」：像素模式压成 16×16 硬边（约 300 字节，和皮肤一个味道），清晰模式保留细节到 48×48（一张照片约 6–10 KB，细节过多会自动降到 40 或 32）；清晰头像显示时平滑缩放，像素头像保持 `pixelated`
- 头像以 PNG 存在数据库里（`users.avatar`），服务端校验 PNG 魔数与尺寸（4–64 正方形），字符串上限 12 000 字符
- 图片资源本地缓存：一旦访问过，贴图、方块图标、九宫格、字体和 JS 都会进浏览器的 Cache Storage，断网再打开外壳还是完整的（帖子数据不缓存，会老实提示「网络连不上」）；14 张库头像第一次用过就写进 localStorage，第二次渲染连 canvas 都不用建
- 30 天会话，HttpOnly Cookie，Session Token 只存哈希
- 个人资料：简介、签名档、修改密码、每日签到
- 在线状态：每次请求按 5 分钟节流写 `last_seen_at`，首页显示「在线 / 玩家总数」

**发帖与讨论**

- 八个版块：公告板（仅版主）、综合、建筑、红石、模组、服务器、求助、闲聊
- Markdown 正文 + 实时预览，DOMPurify 白名单清洗
- 引用回复、@提及、点赞、收藏、编辑、删除、举报
- 版主可置顶、锁定、删帖；公告板只允许版主发帖
- 草稿自动保存在 localStorage，刷新不丢；回复草稿按帖子分开存，`Ctrl/⌘ + Enter` 直接发送

**成长与通知**

- 发主题 +20 XP，回复 +8 XP，被赞 +3 XP，签到 +12 XP（连续签到最多再 +7）；签到以「成就达成」提示 + 绿宝石方块呈现
- 等级 `floor(sqrt(xp/100)) + 1`，称号从「新兵」到「传说」
- 被回复、被引用、被点赞、被 @ 都会收到站内通知，带未读角标

**发现与治理**

- 全站搜索（主题 + 玩家）
- 版块内三种排序：最新回复 / 本周热门 / 最多点赞
- 玩家排行榜、活跃玩家、今日矿脉
- 主题收藏夹：帖子页一键收藏，个人主页单独一栏，最多展示最近 8 个
- RSS 2.0（`/feed.xml`，最新 20 帖）与站点地图（`/sitemap.xml`），`robots.txt` 自动带上当前域名
- 举报队列、用户封禁 / 禁言 / 角色调整

**界面**

- 原版九宫格控件：面板 / 按钮 / 物品槽 / 输入框 / 滚动条直接用 Minecraft 的 3×3–7×7 小贴图 `border-image` 拉伸（`43% 43% fill`、`33.5% 33.5%`、`10% 3%`），1px 黑描边 + 左上高光 + 右下投影，任意尺寸都是硬边；夜间主题用 `tools/recolor-ui.py` 把同一套像素按亮度重映射成深色
- 物品栏式导航：8 个版块 + 发帖按钮，各自是一格带高光的物品槽
- 八个版块各配一枚等轴测方块图标（草方块、金块、红砖、红石块、工作台、青金石、书架、羊毛），由 `tools/gen-block-icons.py` 从 16×16 程序化贴图预渲染，悬停显示 Minecraft 式物品提示
- 界面图标全部换成 Minecraft 原版物品 / GUI 贴图：对话气泡、实心/空心心、书与成书、罗盘（首页）、钟表日夜盘、末影之眼、屏障……不再手绘像素网格
- 版块列表做成 Minecraft 服务器列表：图标、MOTD、主题/回复数
- 夜间 / 白天双主题，localStorage 持久化，同步 `theme-color`
- 像素字体：中文用 Fusion Pixel 12px，拉丁与代码用 Monocraft
- 移动端底部 dock、`viewport-fit=cover`、安全区适配
- 动效克制：只做一次 hero 入场 stagger、按钮按压、toast、modal，全部 `transform/opacity`，并尊重 `prefers-reduced-motion`
- 可访问性：跳转链接直达 `main`、表单错误行内提示、密码显隐按钮、modal 焦点陷阱与恢复、toast `aria-live`
- 路由级懒加载 + `ErrorBoundary`：Markdown 解析器只在帖子/发帖页加载，某个页面崩了也只显示「区块加载失败」，顶栏与 dock 仍可用

**稳定性与容错**

- 请求层统一 20 秒超时；只读接口在网络抖动时自动重试一次，写操作绝不重试（不会重复发帖）
- 5xx 返回的是 HTML 错误页时也能正常识别，不会因为 `JSON.parse` 崩掉整页
- 401 会触发全局会话失效处理：清掉本地身份、提示重新登录，且不重复弹两条错误
- 每个列表页都有区分「网络抖动」与「内容不存在」的错误态，可重试的给出「再试一次」按钮
- 断网 / 恢复时底部弹出一个像素风小条，网络恢复后自动消失
- 分页与排序翻页后回到顶部；输入框搜索做 300ms 防抖
- 点赞、收藏先本地生效再回滚，点下去立刻有反馈；自己的帖子不能给自己点赞
- modal 打开时锁定背景滚动，`Esc` 关闭、焦点陷阱与焦点恢复

![主题详情](docs/thread.png)

改头像时，9 张原版贴图和上传入口在同一个弹窗里：

![头像选择](docs/avatar-picker.png)

![移动端](docs/mobile.png)

## 技术栈

| 层 | 选型 |
| --- | --- |
| 前端 | Vite 6 + React 19 + TypeScript + React Router 7 |
| Markdown | marked + DOMPurify |
| 后端 | 单个 Cloudflare Worker（`worker/index.ts`） |
| 数据库 | Cloudflare D1（SQLite），9 张表（`users.avatar` 存库里头像的路径，或自己传的 PNG data URL，不另开对象存储） |
| 静态资源 | Workers Assets，SPA fallback，`/api/*` 先走 Worker |
| 测试 | Vitest（等级/经验规则 + 响应解析/错误分类单测，11 例） |
| CI | GitHub Actions（类型检查 + 单测 + 构建） |

前端按路由拆包：入口约 288 KB（gzip 92 KB），首页、帖子、发帖、个人页各自独立 chunk，Markdown 运行时（marked + DOMPurify，约 72 KB）只在需要渲染正文时加载。CSS 约 43 KB（gzip 9 KB），字体约 830 KB，全部走 Cloudflare 边缘缓存。

## 本地跑起来

需要 Node 20+。

```bash
npm install                 # 仓库自带 .npmrc，已设置 legacy-peer-deps
npm run db:migrate:local    # 建表 + 8 个版块
npm run db:seed:local       # 可选：导入演示数据

npm run dev:worker          # 终端 1：Worker + D1，监听 8787
npm run dev                 # 终端 2：Vite，监听 5173，/api 代理到 8787
```

打开 http://localhost:5173 。如果你只想跑一个端口，也可以：

```bash
npm run build && npm run dev:worker   # 直接访问 http://localhost:8787
```

演示账号（**上线前务必删掉**）：

| 用户名 | 角色 | 密码 |
| --- | --- | --- |
| Mayor | 管理员 | `craftforum` |
| ObsidianCat | 版主 | `craftforum` |
| 其余 6 个 | 普通玩家 | `craftforum` |

## 部署到 Cloudflare（免费）

### 1. 登录并建库

```bash
npx wrangler login
npx wrangler d1 create craftforum
```

命令会打印一段 `database_id`。

### 2. 填进 `wrangler.toml`

把 `database_id = "00000000-0000-0000-0000-000000000000"` 换成上一步的真实 ID。本地开发不需要改，远程部署必须改。

### 3. 迁移并部署

```bash
npm run db:migrate:remote
npm run deploy
```

`npm run deploy` = `tsc --noEmit` + `vite build` + `wrangler deploy`。部署完会得到一个 `https://craftforum.<你的子域>.workers.dev`。

### 4. 把自己设为管理员

先在前台注册一个账号，然后：

```bash
npx wrangler d1 execute DB --remote \
  --command "UPDATE users SET role='admin' WHERE username='你的用户名'"
```

管理员可以封禁 / 禁言 / 设置版主；版主可以处理举报、置顶、锁帖、在公告板发帖。

### 5. 可选：导入演示数据

```bash
npm run db:seed:remote
```

导入后 8 个账号共用密码 `craftforum`。正式开站前请删除演示账号，或至少改掉密码：

```bash
npx wrangler d1 execute DB --remote --command "DELETE FROM users WHERE username IN ('Mayor','ObsidianCat','RedstoneFox','EnderLily','PistonMaster','GlowSquid','CobbleKid','NetherBee')"
```

## GitHub Actions

- `.github/workflows/ci.yml`：每次 push / PR 跑类型检查、Worker 类型检查、Vitest、构建。
- `.github/workflows/deploy.yml`：手动触发。需要在仓库 Secrets 里配置：
  - `CLOUDFLARE_API_TOKEN`（Workers Deploy + D1 Edit 权限）
  - `CLOUDFLARE_ACCOUNT_ID`
  - `CLOUDFLARE_D1_ID`

工作流会先把 `wrangler.toml` 里的全 0 UUID 替换成 `CLOUDFLARE_D1_ID`，再执行远程迁移和 `wrangler deploy`。

## 配置在哪

- **版块**：`migrations/0001_init.sql` 末尾的 `INSERT INTO categories`，改完重新迁移；已有库可直接 `wrangler d1 execute` 改数据。
- **经验值 / 等级 / 称号**：`shared/game.ts`，前后端共用，改完两侧自动一致。
- **主题色与贴图**：`src/styles.css` 顶部 `:root` 与 `:root[data-theme="day"]`；方块贴图在 `public/textures/`，可用 `python3 tools/gen-textures.py` 重新生成。
- **GUI 贴图**：`public/ui/mc/`，切片值写在 `src/styles.css` 的 `--ui-*` 变量附近；夜间变体由 `python3 tools/recolor-ui.py` 生成（改 `GAIN` / `OFFSET` 即可整体调深浅）。
- **界面图标**：`public/icons/mc/` 里的原版物品贴图，映射表在 `src/components/PixelIcon.tsx` 的 `TEXTURES`；只有加号、汉堡菜单这两个纯字形仍是 12×12 矢量网格（要跟随主题黑白）。
- **密码迭代次数**：`worker/auth.ts` 的 `ITERATIONS`。

## 安全与免费额度

- 密码用 PBKDF2-SHA256 加盐哈希，常量时间比较；旧哈希里的迭代次数会被读取，改参数不会让老账号登不上。
- 默认 **10,000 次迭代**，是为 Workers 免费版 10 ms CPU 限额留的余量。升级到付费版可以改回 `100_000`，新注册自动用新参数。
- Cookie：`HttpOnly` + `SameSite=Lax` + HTTPS 下 `Secure`；Session Token 只存 SHA-256。
- 所有写接口校验 `Origin`，防 CSRF；HTML 走 DOMPurify；SQL 全部参数化。
- 响应头在 `public/_headers`：CSP（`default-src 'self'`，脚本只允许同源）、`X-Frame-Options: DENY`、`nosniff`、`Referrer-Policy`、`Permissions-Policy`、HSTS；字体与贴图长缓存。
- 注册、登录、发帖、回复、点赞、举报都有内存级频率限制。它是单 isolate 内的近似限流，不是分布式限流，别拿它当抗 DDoS。
- 注册要邮箱，但**没有**发信、验证、找回密码——邮箱只是一个认领凭证和去重用的唯一键。
- 正文图片请用外链 Markdown；想支持上传得接 R2 或图床。
- 免费版参考：Workers 每天 10 万请求、单次 10 ms CPU；D1 5 GB 存储、每天有读/写行数上限。具体额度以 Cloudflare 后台为准。

## 目录

```
migrations/0001_init.sql     表结构 + 版块种子
migrations/0002_bookmarks.sql 收藏夹表
seed.sql                     演示数据（8 人 / 10 帖 / 18 回复 / 30 赞 / 6 收藏）
shared/                      前后端共用的类型与经验规则（含单测）
worker/                      Worker 路由、认证、帖子、用户、管理 API、RSS/Sitemap
src/lib/avatar-lib.ts         9 张头像的路径表（/avatars/*.webp）
public/avatars/              9 张原图（1080×1080 WebP，一个字节没重编码）
public/sw.js                 Service Worker：静态资源 cache-first、页面 network-first
public/_headers              安全响应头与静态资源缓存策略
public/robots.txt            robots（实际由 Worker 动态补全 Sitemap 域名）
src/                         React 前端：页面、组件、样式
public/textures/             程序化生成的 16×16 方块贴图（29 张，背景纹理等场合仍在使用）
public/textures/mc/          原版 16×16 方块贴图（图标与背景取色用）
public/ui/mc/                原版 GUI 贴图（面板 / 按钮 / 槽位 / 滚动条，含夜间重映射版）
public/blocks/               预渲染的 64×64 等轴测方块物品图标
public/icons/mc/             界面图标用的 16×16 原版物品贴图（来源见目录内 SOURCE.md）
public/fonts/                Fusion Pixel + Monocraft（OFL 1.1）
tools/                       贴图 / 图标 / GUI 边框 / 种子数据生成脚本
docs/                        截图
```

## License

代码以 MIT 协议开源，见 [LICENSE](LICENSE)。

字体：Fusion Pixel Font 与 Monocraft 均为 SIL Open Font License 1.1，许可证全文在 `public/fonts/`。
