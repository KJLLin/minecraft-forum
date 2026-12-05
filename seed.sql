-- Demo content for CraftForum. Apply with:
--   npx wrangler d1 execute DB --remote --file=./seed.sql
-- All demo accounts use the password "craftforum". Remove them before a public launch.

INSERT INTO users (id, username, username_lower, password_hash, salt, role, xp, bio, signature, created_at, last_seen_at) VALUES (1, 'Mayor', 'mayor', 'pbkdf2$100000$eS2qzzoklMb/IA1SjgNlHEfPv7eSqbC6h6odEMNaW8Y=', 'p5VhLI9po3PhrOYxnWpw4A==', 'admin', 4200, '主城管理员。白天写代码，晚上挖矿。', '有问题请在这里 @Mayor。', '2026-08-07T02:28:20.113Z', '2026-12-05T01:28:20.113Z');
INSERT INTO users (id, username, username_lower, password_hash, salt, role, xp, bio, signature, created_at, last_seen_at) VALUES (2, 'RedstoneFox', 'redstonefox', 'pbkdf2$100000$w4kBcf8qiS67xgVg7+lVD9l63Hu5W3LN4sXFScBsLSc=', 'yX/lLxTavZDItyjx9yWpJQ==', 'user', 2650, '红石电路爱好者，喜欢把农场做成流水线。', '红石是方块世界的电。', '2026-08-31T02:28:20.126Z', '2026-12-05T01:28:20.126Z');
INSERT INTO users (id, username, username_lower, password_hash, salt, role, xp, bio, signature, created_at, last_seen_at) VALUES (3, 'EnderLily', 'enderlily', 'pbkdf2$100000$j7Kld3lB0tWJ0N6Mjq+gA0WdrCQ1C7a2H8ksNJ33m6w=', '8wS21lS1hGbNmWzX0XHWzQ==', 'user', 1880, '建筑党，偏爱中世纪小镇和末地配色。', '先搭框架，再谈细节。', '2026-09-16T02:28:20.139Z', '2026-12-05T01:28:20.139Z');
INSERT INTO users (id, username, username_lower, password_hash, salt, role, xp, bio, signature, created_at, last_seen_at) VALUES (4, 'PistonMaster', 'pistonmaster', 'pbkdf2$100000$2YmZHz/jnoQI12LU+26kwgg2STr860hhzedp4T3Zf28=', 'Ue2nUjM/bllg5NFAgqIP1g==', 'user', 1240, '活塞、观察者、粘液块，三件套走天下。', '能推的都能动。', '2026-10-02T02:28:20.153Z', '2026-12-05T01:28:20.153Z');
INSERT INTO users (id, username, username_lower, password_hash, salt, role, xp, bio, signature, created_at, last_seen_at) VALUES (5, 'ObsidianCat', 'obsidiancat', 'pbkdf2$100000$qwCCUt2Nqlq5bb88brYhgWTON37k4Jdt2s5NqK50Vnw=', '3XItbj+aIw+pbsNziFNE2g==', 'mod', 890, '只玩硬核生存，死了就重开。', '床是用来炸的。', '2026-10-21T02:28:20.167Z', '2026-12-05T01:28:20.167Z');
INSERT INTO users (id, username, username_lower, password_hash, salt, role, xp, bio, signature, created_at, last_seen_at) VALUES (6, 'GlowSquid', 'glowsquid', 'pbkdf2$100000$qANi9ZCqS0tSKG1YilCbFLR7e2Ug8p7j5yExN1mZog4=', 'jdxae2TRkdqbhQjiYu4gJA==', 'user', 640, '光影截图收集者，偶尔做点材质包。', '今天的日落不错。', '2026-11-05T02:28:20.180Z', '2026-12-05T01:28:20.181Z');
INSERT INTO users (id, username, username_lower, password_hash, salt, role, xp, bio, signature, created_at, last_seen_at) VALUES (7, 'CobbleKid', 'cobblekid', 'pbkdf2$100000$lpooV/6qPjK+nueRpxhsXhK/IAnCNBUeilqOrsMpKas=', 'ysG+1/Rg6kAb/syGpSLuYw==', 'user', 320, '刚入坑三个月，正在学红石。', '圆石万岁。', '2026-11-23T02:28:20.194Z', '2026-12-05T01:28:20.194Z');
INSERT INTO users (id, username, username_lower, password_hash, salt, role, xp, bio, signature, created_at, last_seen_at) VALUES (8, 'NetherBee', 'netherbee', 'pbkdf2$100000$Som6Yh3CKatB98Yp/z0P6A2BN7nY51OQLScop0xmTaM=', '3bb4MwcRnqHlcH/IvIiOIw==', 'user', 150, '下界旅行家，主世界恐惧症。', '带够方块再进门。', '2026-11-30T02:28:20.207Z', '2026-12-05T01:28:20.207Z');

INSERT INTO threads (id, category_id, author_id, title, body, pinned, locked, views, reply_count, like_count, created_at, updated_at, last_activity_at) VALUES (1, (SELECT id FROM categories WHERE slug = 'announcements'), 1, '方块论坛开站：规则、版块与经验值说明', '欢迎来到方块论坛。这里只有一条硬规则：**好好说话**。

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
3. 转载不标出处', 1, 0, 157, 2, 6, '2026-11-29T00:28:20.207Z', '2026-11-29T00:28:20.207Z', '2026-11-29T08:28:20.100Z');
INSERT INTO threads (id, category_id, author_id, title, body, pinned, locked, views, reply_count, like_count, created_at, updated_at, last_activity_at) VALUES (2, (SELECT id FROM categories WHERE slug = 'general'), 2, '1.21 更新后你们最先去干嘛？', '我第一时间去试了试新的**试炼刷怪笼**，说实话比想象中难。

- 普通难度下三只旋风人一起上，没带盾直接躺
- 重锤的击退手感很好，但耐久掉得飞快
- 新的铜块装饰很适合做屋顶

你们呢？先去挖铜还是先去打试炼？', 0, 0, 194, 2, 4, '2026-12-03T23:28:20.207Z', '2026-12-03T23:28:20.207Z', '2026-12-04T01:28:20.100Z');
INSERT INTO threads (id, category_id, author_id, title, body, pinned, locked, views, reply_count, like_count, created_at, updated_at, last_activity_at) VALUES (3, (SELECT id FROM categories WHERE slug = 'builds'), 3, '我的第一个中世纪小镇存档，欢迎来参观（附截图）', '肝了大概四十个小时，终于把小镇的骨架搭完了。

## 布局
- 中央广场：用石砖和圆石做地基，四周是云杉木小屋
- 东侧河岸：水车 + 磨坊，靠水流驱动
- 北侧山坡：教堂，还没封顶

![小镇广场](https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=900)

目前最满意的是屋顶的坡度，云杉楼梯配石砖台阶，远看有点像真的欧洲小镇。

下一步想加一个集市，大家有什么建议？', 0, 0, 231, 2, 6, '2026-12-01T21:28:20.207Z', '2026-12-01T21:28:20.207Z', '2026-12-02T08:28:20.100Z');
INSERT INTO threads (id, category_id, author_id, title, body, pinned, locked, views, reply_count, like_count, created_at, updated_at, last_activity_at) VALUES (4, (SELECT id FROM categories WHERE slug = 'redstone'), 4, '1.21 全自动甘蔗农场，32k/h，附原理图', '做了一个比较大的甘蔗农场，实测每小时 32k 左右。

```
观察者 -> 活塞 -> 漏斗矿车 -> 分类
```

关键点：
1. 观察者要贴着甘蔗的第二格，不然会漏掉生长
2. 活塞用粘性活塞，推出去之后要留一格空间
3. 收集用漏斗矿车循环，比水流方案省很多粘液球

> 注意：区块边界一定要对齐，不然区块卸载后农场会停。

需要存档的可以留言，我传到网盘。', 0, 0, 268, 2, 4, '2026-12-03T01:28:20.207Z', '2026-12-03T01:28:20.207Z', '2026-12-03T16:28:20.100Z');
INSERT INTO threads (id, category_id, author_id, title, body, pinned, locked, views, reply_count, like_count, created_at, updated_at, last_activity_at) VALUES (5, (SELECT id FROM categories WHERE slug = 'mods'), 6, 'Fabric 1.21 轻量生存整合包推荐：40 个模组，核显也能跑', '给自己配了一套偏原版的整合包，重点是不卡。

## 必装
- **Sodium** + **Iris**：帧数直接翻倍
- **Lithium**：逻辑优化，服务器也能用
- **JEI**：查配方
- **Xaero''s Minimap**：小地图

## 提升体验
- AppleSkin：显示饱食度
- Mouse Tweaks：整理背包
- Falling Leaves：落叶效果
- Continuity：连接玻璃

整包大概 40 个模组，8G 内存足够。需要清单我再发一份。', 0, 0, 305, 1, 2, '2026-11-30T20:28:20.207Z', '2026-11-30T20:28:20.207Z', '2026-11-30T23:28:20.100Z');
INSERT INTO threads (id, category_id, author_id, title, body, pinned, locked, views, reply_count, like_count, created_at, updated_at, last_activity_at) VALUES (6, (SELECT id FROM categories WHERE slug = 'servers'), 5, '周末开荒服招人：Java 1.21，正版验证，缺一个红石工', '开了一个小服，10 人左右，长期玩。

- 版本：Java 1.21.4，Fabric + 少量优化模组
- 正版验证：开
- 难度：困难，死亡掉落
- 时间：晚上 8 点后人多

目前缺一个会红石的，负责刷铁机和村民交易所。有意向的直接回帖，我私信你地址。', 0, 0, 342, 2, 2, '2026-12-02T17:28:20.207Z', '2026-12-02T17:28:20.207Z', '2026-12-02T22:28:20.100Z');
INSERT INTO threads (id, category_id, author_id, title, body, pinned, locked, views, reply_count, like_count, created_at, updated_at, last_activity_at) VALUES (7, (SELECT id FROM categories WHERE slug = 'help'), 7, '区块加载器不工作，是权限问题吗？', '照着教程做了一个区块加载器，漏斗矿车循环，但是人一走远区块就卸载了。

版本 1.21.4，服务器是自己开的 Paper 端。

已经确认：
- 漏斗矿车在动
- 区块是对齐的
- 没有装清理插件

是不是 Paper 默认禁用了？需要改什么配置吗？', 0, 0, 379, 2, 0, '2026-12-04T21:28:20.207Z', '2026-12-04T21:28:20.207Z', '2026-12-05T00:28:20.100Z');
INSERT INTO threads (id, category_id, author_id, title, body, pinned, locked, views, reply_count, like_count, created_at, updated_at, last_activity_at) VALUES (8, (SELECT id FROM categories WHERE slug = 'offtopic'), 8, '你们玩 MC 的时候会听什么歌？', '挖矿的时候不听歌总觉得少了点什么。

我最近在循环 C418 的 **Sweden**，配合洞穴里的滴水声，效果很好。

有没有别的推荐？不要那种太吵的，会听不清苦力怕的脚步。', 0, 0, 416, 2, 0, '2026-11-30T00:28:20.207Z', '2026-11-30T00:28:20.207Z', '2026-11-30T04:28:20.100Z');
INSERT INTO threads (id, category_id, author_id, title, body, pinned, locked, views, reply_count, like_count, created_at, updated_at, last_activity_at) VALUES (9, (SELECT id FROM categories WHERE slug = 'builds'), 3, '用 2000 个方块盖了一座末地城，附材料清单', '末地石、紫珀块、品红色玻璃，三种材料就能做出很像末地城的东西。

材料清单：
| 方块 | 数量 |
| --- | --- |
| 末地石砖 | 900 |
| 紫珀柱 | 320 |
| 品红色玻璃 | 180 |
| 海晶灯 | 60 |

结构上用「高低错落 + 悬空走廊」就能骗过眼睛。', 0, 0, 453, 2, 1, '2026-11-26T22:28:20.207Z', '2026-11-26T22:28:20.207Z', '2026-11-27T08:28:20.100Z');
INSERT INTO threads (id, category_id, author_id, title, body, pinned, locked, views, reply_count, like_count, created_at, updated_at, last_activity_at) VALUES (10, (SELECT id FROM categories WHERE slug = 'redstone'), 4, '命令方块做传送门，附完整指令', '用一个很小的装置实现定点传送：

```mcfunction
execute as @p at @s run tp @s 120 64 -300
```

配合压力板 + 红石灯做触发器，进门自动传送，出门回原位。

注意多人服要加 tag 区分，不然会把别人一起传走。', 0, 0, 490, 1, 1, '2026-11-25T18:28:20.207Z', '2026-11-25T18:28:20.207Z', '2026-11-25T20:28:20.100Z');

INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (1, 2, 3, '先跑去挖铜了，新的铜灯真的好看，晚上挂在屋檐下很有氛围。', NULL, 2, '2026-12-04T00:28:20.207Z', '2026-12-04T00:28:20.207Z');
INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (2, 2, 5, '试炼刷怪笼建议带盾和力量药水，我一个人硬刚死了三次。', NULL, 0, '2026-12-04T01:28:20.207Z', '2026-12-04T01:28:20.207Z');
INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (3, 3, 6, '屋顶的坡度做得很好，建议集市用深色橡木，和石砖对比更明显。', NULL, 0, '2026-12-02T06:28:20.207Z', '2026-12-02T06:28:20.207Z');
INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (4, 3, 2, '同意深色橡木。另外集市可以加一圈灯笼，晚上很好看。', 3, 0, '2026-12-02T08:28:20.207Z', '2026-12-02T08:28:20.207Z');
INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (5, 4, 7, '请问观察者那一步能不能给个图？我总是漏掉生长。', NULL, 0, '2026-12-03T14:28:20.207Z', '2026-12-03T14:28:20.207Z');
INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (6, 4, 4, '@CobbleKid 观察者贴着甘蔗第二格，输出端朝活塞。晚上我补一张图。', NULL, 0, '2026-12-03T16:28:20.207Z', '2026-12-03T16:28:20.207Z');
INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (7, 5, 3, 'Sodium 确实必装，我核显从 40 帧涨到 90 帧。', NULL, 0, '2026-11-30T23:28:20.207Z', '2026-11-30T23:28:20.207Z');
INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (8, 6, 7, '我会一点点红石，刷铁机和村民交易所都做过，可以试试。', NULL, 0, '2026-12-02T20:28:20.207Z', '2026-12-02T20:28:20.207Z');
INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (9, 6, 5, '@CobbleKid 好，晚上发你地址。记得带够木头。', NULL, 0, '2026-12-02T22:28:20.207Z', '2026-12-02T22:28:20.207Z');
INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (10, 7, 2, 'Paper 默认没禁，先看 `spigot.yml` 里的 `entity-activation-range`，还有模拟距离是不是调太小了。', NULL, 1, '2026-12-04T23:28:20.207Z', '2026-12-04T23:28:20.207Z');
INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (11, 7, 7, '模拟距离是 4，我改成 6 试试。', NULL, 0, '2026-12-05T00:28:20.207Z', '2026-12-05T00:28:20.207Z');
INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (12, 8, 6, '推荐 Lena Raine 的 **Pigstep**，下界跑图的时候循环很带感。', NULL, 1, '2026-11-30T01:28:20.207Z', '2026-11-30T01:28:20.207Z');
INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (13, 8, 2, '我一般直接关音乐，只听环境音，洞穴里更有压迫感。', NULL, 0, '2026-11-30T04:28:20.207Z', '2026-11-30T04:28:20.207Z');
INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (14, 9, 6, '紫珀柱做悬空走廊这个思路很好，学到了。', NULL, 0, '2026-11-27T06:28:20.207Z', '2026-11-27T06:28:20.207Z');
INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (15, 9, 1, '材料清单很实用，建议再加一张俯视图。', NULL, 0, '2026-11-27T08:28:20.207Z', '2026-11-27T08:28:20.207Z');
INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (16, 10, 7, '多人服那段提醒很重要，我之前就被传走过一次。', NULL, 0, '2026-11-25T20:28:20.207Z', '2026-11-25T20:28:20.207Z');
INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (17, 1, 2, '规则很清楚。经验值系统挺有意思，签到还有连续奖励。', NULL, 0, '2026-11-29T06:28:20.207Z', '2026-11-29T06:28:20.207Z');
INSERT INTO posts (id, thread_id, author_id, body, quote_post_id, like_count, created_at, updated_at) VALUES (18, 1, 3, '建议建筑版块加一个「存档分享」的标签，方便检索。', NULL, 0, '2026-11-29T08:28:20.207Z', '2026-11-29T08:28:20.207Z');

INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (2, 'thread', 1, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (3, 'thread', 1, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (4, 'thread', 1, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (5, 'thread', 1, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (6, 'thread', 1, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (7, 'thread', 1, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (5, 'thread', 2, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (6, 'thread', 2, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (8, 'thread', 2, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (2, 'thread', 2, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (2, 'thread', 3, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (4, 'thread', 3, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (5, 'thread', 3, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (6, 'thread', 3, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (7, 'thread', 3, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (1, 'thread', 3, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (3, 'thread', 4, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (5, 'thread', 4, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (6, 'thread', 4, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (7, 'thread', 4, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (3, 'thread', 5, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (4, 'thread', 5, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (6, 'thread', 6, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (7, 'thread', 6, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (3, 'thread', 9, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (5, 'thread', 10, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (2, 'post', 1, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (5, 'post', 1, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (3, 'post', 12, '2026-12-04T02:28:20.207Z');
INSERT INTO likes (user_id, target_type, target_id, created_at) VALUES (4, 'post', 10, '2026-12-04T02:28:20.207Z');

INSERT INTO bookmarks (user_id, thread_id, created_at) VALUES (1, 3, '2026-12-01T09:12:00.000Z');
INSERT INTO bookmarks (user_id, thread_id, created_at) VALUES (1, 7, '2026-12-02T11:40:00.000Z');
INSERT INTO bookmarks (user_id, thread_id, created_at) VALUES (1, 9, '2026-12-03T08:05:00.000Z');
INSERT INTO bookmarks (user_id, thread_id, created_at) VALUES (3, 2, '2026-12-02T15:20:00.000Z');
INSERT INTO bookmarks (user_id, thread_id, created_at) VALUES (4, 6, '2026-12-03T12:30:00.000Z');
INSERT INTO bookmarks (user_id, thread_id, created_at) VALUES (6, 1, '2026-12-01T07:00:00.000Z');
