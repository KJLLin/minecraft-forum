/**
 * Generates seed.sql: demo players, threads and replies for a fresh database.
 * Usage: node tools/make-seed.mjs
 *
 * Demo accounts all share the password "craftforum". Seed data is for previewing
 * the UI only — skip it (or delete the users) before opening a real forum.
 */
import { pbkdf2Sync, randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";

const ITER = 100_000;
const b64 = (buf) => Buffer.from(buf).toString("base64");
const hashPassword = (password, salt) =>
  `pbkdf2$${ITER}$${b64(pbkdf2Sync(password, Buffer.from(salt, "utf8"), ITER, 32, "sha256"))}`;
const salt = () => b64(randomBytes(16));
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const iso = (daysAgo, hours = 0) =>
  new Date(Date.now() - daysAgo * 86400_000 - hours * 3600_000).toISOString();

const users = [
  { id: 1, name: "Mayor", xp: 4200, bio: "主城管理员。白天写代码，晚上挖矿。", sig: "有问题请在这里 @Mayor。", days: 120 },
  { id: 2, name: "RedstoneFox", xp: 2650, bio: "红石电路爱好者，喜欢把农场做成流水线。", sig: "红石是方块世界的电。", days: 96 },
  { id: 3, name: "EnderLily", xp: 1880, bio: "建筑党，偏爱中世纪小镇和末地配色。", sig: "先搭框架，再谈细节。", days: 80 },
  { id: 4, name: "PistonMaster", xp: 1240, bio: "活塞、观察者、粘液块，三件套走天下。", sig: "能推的都能动。", days: 64 },
  { id: 5, name: "ObsidianCat", xp: 890, bio: "只玩硬核生存，死了就重开。", sig: "床是用来炸的。", days: 45 },
  { id: 6, name: "GlowSquid", xp: 640, bio: "光影截图收集者，偶尔做点材质包。", sig: "今天的日落不错。", days: 30 },
  { id: 7, name: "CobbleKid", xp: 320, bio: "刚入坑三个月，正在学红石。", sig: "圆石万岁。", days: 12 },
  { id: 8, name: "NetherBee", xp: 150, bio: "下界旅行家，主世界恐惧症。", sig: "带够方块再进门。", days: 5 },
];

const threads = [
  {
    id: 1, cat: "announcements", author: 1, pinned: 1, days: 6, hours: 2,
    title: "方块论坛开站：规则、版块与经验值说明",
    body: `欢迎来到方块论坛。这里只有一条硬规则：**好好说话**。

## 版块
- 公告板：更新与活动
- 综合讨论：什么都聊
- 建筑与创造：存档、蓝图、光影
- 红石与命令：电路、农场、命令方块
- 模组与整合包：Fabric、NeoForge、资源包
- 生存与服务器：找服、开服、组队
- 求助答疑：卡住了就发这里
- 灌水闲聊：方块以外的事

## 经验值
发主题 +20 XP，回复 +8 XP，被点赞 +3 XP，每日签到 +12 XP。等级只影响称号，不影响发言权限。

## 请不要
1. 发广告或引流到私人群
2. 人身攻击、地域黑、引战
3. 转载不标出处`,
  },
  {
    id: 2, cat: "general", author: 2, days: 1, hours: 3,
    title: "1.21 更新后你们最先去干嘛？",
    body: `我第一时间去试了试新的**试炼刷怪笼**，说实话比想象中难。

- 普通难度下三只旋风人一起上，没带盾直接躺
- 重锤的击退手感很好，但耐久掉得飞快
- 新的铜块装饰很适合做屋顶

你们呢？先去挖铜还是先去打试炼？`,
  },
  {
    id: 3, cat: "builds", author: 3, days: 3, hours: 5,
    title: "我的第一个中世纪小镇存档，欢迎来参观（附截图）",
    body: `肝了大概四十个小时，终于把小镇的骨架搭完了。

## 布局
- 中央广场：用石砖和圆石做地基，四周是云杉木小屋
- 东侧河岸：水车 + 磨坊，靠水流驱动
- 北侧山坡：教堂，还没封顶

![小镇广场](https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=900)

目前最满意的是屋顶的坡度，云杉楼梯配石砖台阶，远看有点像真的欧洲小镇。

下一步想加一个集市，大家有什么建议？`,
  },
  {
    id: 4, cat: "redstone", author: 4, days: 2, hours: 1,
    title: "1.21 全自动甘蔗农场，32k/h，附原理图",
    body: `做了一个比较大的甘蔗农场，实测每小时 32k 左右。

\`\`\`
观察者 -> 活塞 -> 漏斗矿车 -> 分类
\`\`\`

关键点：
1. 观察者要贴着甘蔗的第二格，不然会漏掉生长
2. 活塞用粘性活塞，推出去之后要留一格空间
3. 收集用漏斗矿车循环，比水流方案省很多粘液球

> 注意：区块边界一定要对齐，不然区块卸载后农场会停。

需要存档的可以留言，我传到网盘。`,
  },
  {
    id: 5, cat: "mods", author: 6, days: 4, hours: 6,
    title: "Fabric 1.21 轻量生存整合包推荐：40 个模组，核显也能跑",
    body: `给自己配了一套偏原版的整合包，重点是不卡。

## 必装
- **Sodium** + **Iris**：帧数直接翻倍
- **Lithium**：逻辑优化，服务器也能用
- **JEI**：查配方
- **Xaero's Minimap**：小地图

## 提升体验
- AppleSkin：显示饱食度
- Mouse Tweaks：整理背包
- Falling Leaves：落叶效果
- Continuity：连接玻璃

整包大概 40 个模组，8G 内存足够。需要清单我再发一份。`,
  },
  {
    id: 6, cat: "servers", author: 5, days: 2, hours: 9,
    title: "周末开荒服招人：Java 1.21，正版验证，缺一个红石工",
    body: `开了一个小服，10 人左右，长期玩。

- 版本：Java 1.21.4，Fabric + 少量优化模组
- 正版验证：开
- 难度：困难，死亡掉落
- 时间：晚上 8 点后人多

目前缺一个会红石的，负责刷铁机和村民交易所。有意向的直接回帖，我私信你地址。`,
  },
  {
    id: 7, cat: "help", author: 7, days: 0, hours: 5,
    title: "区块加载器不工作，是权限问题吗？",
    body: `照着教程做了一个区块加载器，漏斗矿车循环，但是人一走远区块就卸载了。

版本 1.21.4，服务器是自己开的 Paper 端。

已经确认：
- 漏斗矿车在动
- 区块是对齐的
- 没有装清理插件

是不是 Paper 默认禁用了？需要改什么配置吗？`,
  },
  {
    id: 8, cat: "offtopic", author: 8, days: 5, hours: 2,
    title: "你们玩 MC 的时候会听什么歌？",
    body: `挖矿的时候不听歌总觉得少了点什么。

我最近在循环 C418 的 **Sweden**，配合洞穴里的滴水声，效果很好。

有没有别的推荐？不要那种太吵的，会听不清苦力怕的脚步。`,
  },
  {
    id: 9, cat: "builds", author: 3, days: 8, hours: 4,
    title: "用 2000 个方块盖了一座末地城，附材料清单",
    body: `末地石、紫珀块、品红色玻璃，三种材料就能做出很像末地城的东西。

材料清单：
| 方块 | 数量 |
| --- | --- |
| 末地石砖 | 900 |
| 紫珀柱 | 320 |
| 品红色玻璃 | 180 |
| 海晶灯 | 60 |

结构上用「高低错落 + 悬空走廊」就能骗过眼睛。`,
  },
  {
    id: 10, cat: "redstone", author: 4, days: 9, hours: 8,
    title: "命令方块做传送门，附完整指令",
    body: `用一个很小的装置实现定点传送：

\`\`\`mcfunction
execute as @p at @s run tp @s 120 64 -300
\`\`\`

配合压力板 + 红石灯做触发器，进门自动传送，出门回原位。

注意多人服要加 tag 区分，不然会把别人一起传走。`,
  },
];

const posts = [
  { id: 1, thread: 2, author: 3, days: 1, hours: 2, body: "先跑去挖铜了，新的铜灯真的好看，晚上挂在屋檐下很有氛围。" },
  { id: 2, thread: 2, author: 5, days: 1, hours: 1, body: "试炼刷怪笼建议带盾和力量药水，我一个人硬刚死了三次。" },
  { id: 3, thread: 3, author: 6, days: 2, hours: 20, body: "屋顶的坡度做得很好，建议集市用深色橡木，和石砖对比更明显。" },
  { id: 4, thread: 3, author: 2, quote: 3, days: 2, hours: 18, body: "同意深色橡木。另外集市可以加一圈灯笼，晚上很好看。" },
  { id: 5, thread: 4, author: 7, days: 1, hours: 12, body: "请问观察者那一步能不能给个图？我总是漏掉生长。" },
  { id: 6, thread: 4, author: 4, days: 1, hours: 10, body: "@CobbleKid 观察者贴着甘蔗第二格，输出端朝活塞。晚上我补一张图。" },
  { id: 7, thread: 5, author: 3, days: 4, hours: 3, body: "Sodium 确实必装，我核显从 40 帧涨到 90 帧。" },
  { id: 8, thread: 6, author: 7, days: 2, hours: 6, body: "我会一点点红石，刷铁机和村民交易所都做过，可以试试。" },
  { id: 9, thread: 6, author: 5, days: 2, hours: 4, body: "@CobbleKid 好，晚上发你地址。记得带够木头。" },
  { id: 10, thread: 7, author: 2, days: 0, hours: 3, body: "Paper 默认没禁，先看 `spigot.yml` 里的 `entity-activation-range`，还有模拟距离是不是调太小了。" },
  { id: 11, thread: 7, author: 7, days: 0, hours: 2, body: "模拟距离是 4，我改成 6 试试。" },
  { id: 12, thread: 8, author: 6, days: 5, hours: 1, body: "推荐 Lena Raine 的 **Pigstep**，下界跑图的时候循环很带感。" },
  { id: 13, thread: 8, author: 2, days: 4, hours: 22, body: "我一般直接关音乐，只听环境音，洞穴里更有压迫感。" },
  { id: 14, thread: 9, author: 6, days: 7, hours: 20, body: "紫珀柱做悬空走廊这个思路很好，学到了。" },
  { id: 15, thread: 9, author: 1, days: 7, hours: 18, body: "材料清单很实用，建议再加一张俯视图。" },
  { id: 16, thread: 10, author: 7, days: 9, hours: 6, body: "多人服那段提醒很重要，我之前就被传走过一次。" },
  { id: 17, thread: 1, author: 2, days: 5, hours: 20, body: "规则很清楚。经验值系统挺有意思，签到还有连续奖励。" },
  { id: 18, thread: 1, author: 3, days: 5, hours: 18, body: "建议建筑版块加一个「存档分享」的标签，方便检索。" },
];

const likes = [
  { user: 2, type: "thread", target: 1 }, { user: 3, type: "thread", target: 1 },
  { user: 4, type: "thread", target: 1 }, { user: 5, type: "thread", target: 1 },
  { user: 6, type: "thread", target: 1 }, { user: 7, type: "thread", target: 1 },
  { user: 5, type: "thread", target: 2 }, { user: 6, type: "thread", target: 2 },
  { user: 8, type: "thread", target: 2 }, { user: 2, type: "thread", target: 2 },
  { user: 2, type: "thread", target: 3 }, { user: 4, type: "thread", target: 3 },
  { user: 5, type: "thread", target: 3 }, { user: 6, type: "thread", target: 3 },
  { user: 7, type: "thread", target: 3 }, { user: 1, type: "thread", target: 3 },
  { user: 3, type: "thread", target: 4 }, { user: 5, type: "thread", target: 4 },
  { user: 6, type: "thread", target: 4 }, { user: 7, type: "thread", target: 4 },
  { user: 3, type: "thread", target: 5 }, { user: 4, type: "thread", target: 5 },
  { user: 6, type: "thread", target: 6 }, { user: 7, type: "thread", target: 6 },
  { user: 3, type: "thread", target: 9 },
  { user: 5, type: "thread", target: 10 },
  { user: 2, type: "post", target: 1 }, { user: 5, type: "post", target: 1 },
  { user: 3, type: "post", target: 12 }, { user: 4, type: "post", target: 10 },
];

const replyCount = new Map();
const likeCount = new Map();
for (const p of posts) replyCount.set(p.thread, (replyCount.get(p.thread) ?? 0) + 1);
for (const l of likes) {
  if (l.type === "thread") likeCount.set(l.target, (likeCount.get(l.target) ?? 0) + 1);
}

const lastActivity = new Map();
for (const t of threads) lastActivity.set(t.id, iso(t.days, t.hours));
for (const p of posts) {
  const current = lastActivity.get(p.thread);
  const when = iso(p.days, p.hours);
  if (!current || when > current) lastActivity.set(p.thread, when);
}

const lines = [];
lines.push("-- Demo content for CraftForum. Apply with:");
lines.push("--   npx wrangler d1 execute DB --remote --file=./seed.sql");
lines.push("-- All demo accounts use the password \"craftforum\". Remove them before a public launch.");
lines.push("");

for (const u of users) {
  const s = salt();
  lines.push(
    `INSERT INTO users (id, username, username_lower, password_hash, salt, role, xp, bio, signature, created_at, last_seen_at) VALUES (${u.id}, ${q(u.name)}, ${q(u.name.toLowerCase())}, ${q(hashPassword("craftforum", s))}, ${q(s)}, ${q(u.id === 1 ? "admin" : u.id === 5 ? "mod" : "user")}, ${u.xp}, ${q(u.bio)}, ${q(u.sig)}, ${q(iso(u.days))}, ${q(iso(0, 1))});`,
  );
}
lines.push("");

for (const t of threads) {
  lines.push(
    `INSERT INTO threads (id, category_id, author_id, title, body, pinned, locked, views, reply_count, like_count, created_at, updated_at, last_activity_at) VALUES (${t.id}, (SELECT id FROM categories WHERE slug = ${q(t.cat)}), ${t.author}, ${q(t.title)}, ${q(t.body)}, ${t.pinned ?? 0}, 0, ${120 + t.id * 37}, ${replyCount.get(t.id) ?? 0}, ${likeCount.get(t.id) ?? 0}, ${q(iso(t.days, t.hours))}, ${q(iso(t.days, t.hours))}, ${q(lastActivity.get(t.id))});`,
  );
}
lines.push("");

for (const p of posts) {
  lines.push(
    `INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (${p.id}, ${p.thread}, ${p.author}, ${q(p.body)}, ${p.quote ?? "NULL"}, ${likes.filter((l) => l.type === "post" && l.target === p.id).length}, ${q(iso(p.days, p.hours))}, ${q(iso(p.days, p.hours))});`,
  );
}
lines.push("");

for (const l of likes) {
  lines.push(
    `INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (${l.user}, ${q(l.type)}, ${l.target}, ${q(iso(1))});`,
  );
}

const bookmarks = [
  { user: 1, thread: 3, days: 4 },
  { user: 1, thread: 7, days: 3 },
  { user: 1, thread: 9, days: 2 },
  { user: 3, thread: 2, days: 3 },
  { user: 4, thread: 6, days: 2 },
  { user: 6, thread: 1, days: 5 },
];
for (const b of bookmarks) {
  lines.push(
    `INSERT INTO bookmarks (user_id, thread_id, created_at) VALUES (${b.user}, ${b.thread}, ${q(iso(b.days))});`,
  );
}

writeFileSync("seed.sql", lines.join("\n") + "\n");
console.log(`seed.sql written — ${users.length} users, ${threads.length} threads, ${posts.length} posts, ${likes.length} likes, ${bookmarks.length} bookmarks`);
