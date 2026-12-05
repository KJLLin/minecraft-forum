# GUI 贴图来源

这些是 Minecraft 原版 GUI 贴图（面板、按钮、物品槽、滚动条等），从
[Astro Minecraft Theme](https://minecraft-theme.netlify.app)（仓库
`BryceRussell/astro-minecraft-theme`）镜像的 `imgs/ui/` 目录取得；该仓库未声明许可证。

- `panel.png` / `panel-dark.png`：GUI 面板，`border-image-slice: 43% 43% fill`
- `slot.png` / `raised-slot*.png`：物品槽，`33.5% 33.5% fill`
- `button-border*.png` / `button-inside*.png`：按钮外框与底纹，`10% 3%`
- `achievement-panel.png`：成就/配方面板，`45.5% 45.5% fill`（本站用于代码块与引用）
- `scroll-thumb*.png`、`anvil-textbox*.png`、`enchanting-slot*.png`：其余控件

`*-night.png` 不是原版资源，由 `tools/recolor-ui.py` 按亮度重映射生成，用于夜间主题。

Minecraft 贴图的版权属于 Mojang / Microsoft。本项目是非商业的玩家作品，仅供学习交流；
如果要商用或再分发，请自行替换为有授权的贴图。
