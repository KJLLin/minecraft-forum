# 图标贴图来源

界面图标统一改用 Minecraft 原版贴图，不再手绘像素网格。

来源一：[Astro Minecraft Theme](https://minecraft-theme.netlify.app)（仓库
`BryceRussell/astro-minecraft-theme`，未声明许可证）的 `public/imgs/icons/` 与
`public/imgs/items/`、`public/imgs/blocks/`：

| 文件 | 原图 | 用途 |
| --- | --- | --- |
| `chat.png` | `icons/bubble.png` | 回复 / 讨论 |
| `heart-full.png` / `heart-empty.png` | `icons/heart-full.png` / `heart-empty.png` | 点赞（实心 / 空心） |
| `check.png` | `icons/checkmark.png` | 成功提示 |
| `close.png` | `icons/red-x.png` | 关闭 |
| `arrow.png` | `icons/next-page.png` | 复制链接 |
| `pin.png` | `icons/large-arrow-up.png` | 置顶 |
| `shield.png` | `icons/hammer-anvil.png` | 管理台 |
| `book.png` / `book-done.png` | `items/book-normal.png` / `book-written.png` | 收藏（未收藏 / 已收藏）、版块列表标题 |
| `compass.png` | `items/compass-up.png` | 首页（导航首格，指向主城出生点） |
| `sun.png` / `moon.png` | `items/clock-day.png` / `clock-night.png` | 白天 / 夜间主题 |
| `eye.png` | `items/ender-eye.png` | 浏览数 |
| `diamond.png` / `emerald.png` / `star.png` | `items/diamond.png` 等 | 经验 / 成就 |
| `crown.png` | `items/gold-helmet.png` | 排行榜 |
| `lock.png` | `items/barrier.png` | 已锁定 |
| `user.png` | `items/wooden-armorstand.png` | 玩家 |
| `alert.png` | `blocks/redstone-lamp-on.png` | 举报 |
| `torch.png` / `planks.png` / `grass.png` | `blocks/` 同名平面贴图 | 版面点缀 |

导航里 `/c/*` 版块用的不是上表物品图，而是 `public/blocks/` 的等轴测方块；所以首页、版块标题这类
非版块位置要避开草方块、书架这些已属某个版块的图形，否则会出现两个格子贴同一张图。

来源二：原版资源包镜像 [mcasset.cloud](https://mcasset.cloud)（1.21.4）——
`item/bell.png`、`item/spyglass.png`、`entity/shield_base_nopattern.png` 在本主题里没有对应文件。

`public/blocks/*.png` 的等轴测方块图标由 `tools/gen-block-icons.py` 从同一批方块贴图渲染，
见 `public/textures/mc/SOURCE.md`。

Minecraft 贴图版权属 Mojang / Microsoft，本项目为非商业的玩家作品；商用请自行替换素材。
