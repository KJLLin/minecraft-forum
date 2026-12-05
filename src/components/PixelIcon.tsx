import type { CSSProperties } from "react";

/**
 * 图标优先用 Minecraft 原版贴图（`public/icons/mc/`，来源见该目录 SOURCE.md）。
 * 只有原版里没有对应物品的极少数 UI 字形（菜单、箱子）保留内置像素网格兜底。
 */
export type IconName =
  | "grass" | "planks" | "torch" | "frame" | "compass" | "book" | "book-done" | "chat" | "bell"
  | "heart" | "heart-empty" | "shelves" | "diamond" | "star" | "crown" | "search" | "arrow" | "pin" | "lock"
  | "sun" | "moon" | "user" | "check" | "close" | "plus" | "eye" | "flag" | "shield" | "menu";

const MC = "/icons/mc/";

// 加号、菜单这类纯 UI 字形没有对应物品，保留矢量绘制：它们要跟随主题色（深底白、浅底黑）。

/** 有原版贴图的图标：直接用 16×16 物品图，按像素放大。 */
const TEXTURES: Partial<Record<IconName, string>> = {
  grass: "/blocks/grass.png", // 等轴测方块图标，空态里比平面草皮更像「一块方块」
  planks: MC + "planks.png",
  torch: MC + "torch.png",
  frame: MC + "frame.png",
  compass: MC + "compass.png",
  shelves: MC + "shelves.png",
  book: MC + "book.png",
  "book-done": MC + "book-done.png",
  chat: MC + "chat.png",
  bell: MC + "bell.png",
  heart: MC + "heart-full.png",
  "heart-empty": MC + "heart-empty.png",
  diamond: MC + "diamond.png",
  star: MC + "star.png",
  crown: MC + "crown.png",
  search: MC + "search.png",
  arrow: MC + "arrow.png",
  pin: MC + "pin.png",
  lock: MC + "lock.png",
  sun: MC + "sun.png",
  moon: MC + "moon.png",
  user: MC + "user.png",
  check: MC + "check.png",
  close: MC + "close.png",
  eye: MC + "eye.png",
  flag: MC + "alert.png",
  shield: MC + "shield.png",
};

interface IconDef {
  palette: Record<string, string>;
  grid: string[];
}

const INK = "var(--icon-ink)";

const ICONS: Partial<Record<IconName, IconDef>> = {
  plus: {
    palette: { i: INK },
    grid: [
      "............", "............", "....iiii....", "....iiii....",
      "....iiii....", "iiiiiiiiiiii", "iiiiiiiiiiii", "....iiii....",
      "....iiii....", "....iiii....", "............", "............",
    ],
  },
  menu: {
    palette: { i: INK },
    grid: [
      "............", "............", "iiiiiiiiiiii", "iiiiiiiiiiii",
      "............", "............", "iiiiiiiiiiii", "iiiiiiiiiiii",
      "............", "............", "iiiiiiiiiiii", "iiiiiiiiiiii",
    ],
  },
};

interface Props {
  name: IconName;
  size?: number;
  className?: string;
  style?: CSSProperties;
  title?: string;
}

/** 贴图按 16 的整数倍最清晰；版面里多是 13–24px，这里吸到 4px 网格减少锯齿。 */
function snap(size: number) {
  return Math.max(8, Math.round(size / 4) * 4);
}

export function PixelIcon({ name, size = 18, className, style, title }: Props) {
  const src = TEXTURES[name];
  if (src) {
    const px = snap(size);
    return (
      <img
        className={`pixel-icon ${className ?? ""}`}
        src={src}
        width={px}
        height={px}
        alt={title ?? ""}
        aria-hidden={title ? undefined : true}
        draggable={false}
        decoding="async"
        style={{ width: px, height: px, ...style }}
      />
    );
  }

  const def = ICONS[name] ?? ICONS.menu!;
  const byColor = new Map<string, { x: number; y: number; w: number }[]>();
  def.grid.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === ".") {
        x += 1;
        continue;
      }
      let w = 1;
      while (x + w < row.length && row[x + w] === ch) w += 1;
      const fill = def.palette[ch] ?? "transparent";
      if (!byColor.has(fill)) byColor.set(fill, []);
      byColor.get(fill)!.push({ x, y, w });
      x += w;
    }
  });

  return (
    <svg
      className={`pixel-icon ${className ?? ""}`}
      width={size}
      height={size}
      viewBox="0 0 12 12"
      shapeRendering="crispEdges"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={style}
    >
      {[...byColor].map(([fill, runs]) =>
        runs.map((r, i) => <rect key={`${fill}-${i}`} x={r.x} y={r.y} width={r.w} height={1} fill={fill} />),
      )}
    </svg>
  );
}
