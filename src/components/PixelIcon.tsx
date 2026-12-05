import type { CSSProperties } from "react";

export type IconName =
  | "grass" | "planks" | "torch" | "chest" | "compass" | "book" | "chat" | "bell"
  | "heart" | "diamond" | "star" | "crown" | "search" | "arrow" | "pin" | "lock"
  | "sun" | "moon" | "user" | "check" | "close" | "plus" | "eye" | "flag" | "shield" | "menu";

interface IconDef {
  palette: Record<string, string>;
  grid: string[];
}

const INK = "var(--icon-ink)";

const ICONS: Record<IconName, IconDef> = {
  grass: {
    palette: { g: "#7CBF4A", G: "#5E9B32", j: "#A6D96A", d: "#7B5233", D: "#5E3D24" },
    grid: [
      "gggggggggggg", "ggGgggggGggg", "gjgggggggjgg", "ggggGggggggg",
      "dddddddddddd", "dDddddDddddd", "dddDdddddddd", "dddddddDdddd",
      "dddDddddddDd", "dddddDdddddd", "dDdddddddddd", "ddddddDddddd",
    ],
  },
  planks: {
    palette: { w: "#B98A55", W: "#D7A76C", d: "#7A5636" },
    grid: [
      "wwwwwwwwwwww", "wWwwwwWwwwww", "wwwwwwwwwwww", "dddddddddddd",
      "wwwwwwwwwwww", "wwWwwwwwWwww", "wwwwwwwwwwww", "dddddddddddd",
      "wwwwwwwwwwww", "wwwWwwwwwWww", "wwwwwwwwwwww", "dddddddddddd",
    ],
  },
  torch: {
    palette: { R: "#E0503C", Y: "#FFC84A", O: "#F08A2E", S: "#8B5A34" },
    grid: [
      "....RR......", "...RYYR.....", "...RYYR.....", "....RR......",
      ".....S......", ".....S......", ".....SS.....", ".....S......",
      ".....SS.....", ".....S......", ".....SS.....", ".....S......",
    ],
  },
  chest: {
    palette: { O: "#5E3D24", Y: "#C98A4B", K: "#F2C94C", D: "#9C6B38" },
    grid: [
      "..OOOOOOOO..", "..OYYYYYYO..", "..OYYYYYYO..", "..OODDDDOO..",
      "..OYYYYYYO..", "..OYYKKYYO..", "..OYYKKYYO..", "..OYYYYYYO..",
      "..OYYYYYYO..", "..OYYYYYYO..", "..OOOOOOOO..", "............",
    ],
  },
  compass: {
    palette: { D: "#B9B9B9", S: "#7E7E7E", R: "#C7443A" },
    grid: [
      "....DDDD....", "..DDDDDDDD..", ".DDDSSSSDDD.", "DDD.SSSS.DDD",
      "DD..SRRS..DD", "DD..RRRR..DD", "DD..RRRR..DD", "DD..SRRS..DD",
      "DDD.SSSS.DDD", ".DDDSSSSDDD.", "..DDDDDDDD..", "....DDDD....",
    ],
  },
  book: {
    palette: { C: "#B03A3A", P: "#F0E6C8", S: "#7E2727", B: "#3E8ED0" },
    grid: [
      "..CCCCCCCC..", "..CPPPPPPC..", "..CPPPPPPC..", "..CPPPPPPBC.",
      "..CPPPPPPC..", "..CPPPPPPC..", "..CPPPPPPC..", "..CPPPPPPC..",
      "..CPPPPPPC..", "..CPPPPPPC..", "..CCCCCCCC..", "..SSSSSSSS..",
    ],
  },
  chat: {
    palette: { B: "#4AA3DF", K: "#16344A", W: "#EAF6FF" },
    grid: [
      "..BBBBBBBB..", ".BBBBBBBBBB.", "BBBBBBBBBBBB", "BBWWBBBBWWBB",
      "BBBBBBBBBBBB", "BBBBBBBBBBBB", "BBBBBBBBBBBB", ".BBBBBBBBBB.",
      "..BBBBBBBB..", "...BB..BB...", "...B....B...", "....BBBB....",
    ],
  },
  bell: {
    palette: { Y: "#E9B23F", D: "#5E430B", W: "#FFE9A8" },
    grid: [
      ".....YY.....", "....DYYD....", "...DYYYYD...", "..DYYYYYYD..",
      "..DYWYYYYD..", "..DYYYYYYD..", "..DYYYYYYD..", ".DYYYYYYYYD.",
      ".DYYYYYYYYD.", "..DDDDDDDD..", ".....DD.....", "............",
    ],
  },
  heart: {
    palette: { R: "#E0503C", H: "#FF9A8C", D: "#7E2016" },
    grid: [
      "..DD..DD....", ".DRRDDRRD...", "DRRHRRRRRD..", "DRRRRRRRRD..",
      "DRRRRRRRRD..", "DRRRRRRRRD..", ".DRRRRRRD...", "..DRRRRD....",
      "...DRRD.....", "....DD......", "............", "............",
    ],
  },
  diamond: {
    palette: { D: "#2FB9B0", W: "#7FF5EA", S: "#14756F" },
    grid: [
      "....DDDD....", "...DWWWWD...", "..DWWWWWWD..", ".DWWWWWWWWD.",
      ".DWWSWWWWWD.", ".DWWWWWWWWD.", "..DWWWWWWD..", "...DWWWWD...",
      "....DDDD....", "............", "............", "............",
    ],
  },
  star: {
    palette: { Y: "#F6C945", W: "#FFF0B8" },
    grid: [
      ".....YY.....", ".....YY.....", "....YYYY....", "....YWYY....",
      "YYYYYYYYYYYY", ".YYY....YYY.", "..YY....YY..", "..YY....YY..",
      "...Y....Y...", "............", "............", "............",
    ],
  },
  crown: {
    palette: { Y: "#F6C945", O: "#C99A22", R: "#E0503C", B: "#4AA3DF" },
    grid: [
      "..Y..Y..Y...", "..Y..Y..Y...", "..YY.Y.YY...", "..YYYYYYY...",
      ".YYYYYYYYY..", ".YRYBYRYYY..", "YYYYYYYYYYY.", "YYYYYYYYYYY.",
      "OOOOOOOOOOO.", "............", "............", "............",
    ],
  },
  search: {
    palette: { C: INK },
    grid: [
      "..CCCCCC....", ".CC....CC...", "CC......CC..", "C........C..",
      "C........C..", "CC......CC..", ".CC....CC...", "..CCCCCC....",
      "......CC....", ".......CC...", "........CC..", ".........CC.",
    ],
  },
  arrow: {
    palette: { C: INK },
    grid: [
      "..........CC", ".........CCC", "........CCCC", ".......CCCCC",
      "......CCCCCC", ".....CCCCCCC", "......CCCCCC", ".......CCCCC",
      "........CCCC", ".........CCC", "..........CC", "............",
    ],
  },
  pin: {
    palette: { R: "#E0503C", D: "#9E2A1E", W: "#FFF0B8" },
    grid: [
      "....RRRR....", "...RRWWRR...", "..RRRRRRRR..", "..RRRRRRRR..",
      "..RRRRRRRR..", "...RRRRRR...", "....RRRR....", ".....DD.....",
      ".....DD.....", ".....DD.....", "............", "............",
    ],
  },
  lock: {
    palette: { Y: "#F2C94C", D: "#C99A22", K: "#6B4A2B" },
    grid: [
      "...YYYY....", "..YY..YY...", "..YY..YY...", "..YY..YY...",
      "..YYYYYY...", ".YYYYYYYY..", ".YYKYYKYY..", ".YYKYYKYY..",
      ".YYYYYYYY..", ".YYYYYYYY..", ".YYYYYYYY..", "..YYYYYY...",
    ],
  },
  sun: {
    palette: { Y: "#D98A2B", W: "#FFD98A", D: "#6E3F05" },
    grid: [
      ".....YY.....", ".....YY.....", "...DYYYYD...", "..DYYWWYYD..",
      ".DYYWWWWYYD.", ".DYYWWWWYYD.", "..DYYWWYYD..", "...DYYYYD...",
      ".....YY.....", ".....YY.....", "............", "............",
    ],
  },
  moon: {
    palette: { W: "#DCE4F4", D: "#93A2C2" },
    grid: [
      "...WWWW.....", "..WWWWD.....", ".WWWWD......", ".WWWDD......",
      ".WWWDD......", ".WWWDD......", ".WWWDD......", ".WWWWD......",
      "..WWWWD.....", "...WWWW.....", "............", "............",
    ],
  },
  user: {
    palette: { S: "#E8B48C", H: "#4A2C1A", E: "#2B2B2B" },
    grid: [
      "....HHHH....", "...HHHHHH...", "..HHHHHHHH..", "..HSSSSSSH..",
      "..SSSSSSSS..", "..SEESSEES..", "..SSSSSSSS..", "..SSSSSSSS..",
      "...SSSSSS...", "...SSSSSS...", "....SSSS....", "............",
    ],
  },
  check: {
    palette: { C: "#5FD35F" },
    grid: [
      "..........CC", ".........CCC", "........CCC.", ".......CCC..",
      "..CC..CCC...", ".CCCCCCC....", "CCC..CC.....", "............",
      "............", "............", "............", "............",
    ],
  },
  close: {
    palette: { C: INK },
    grid: [
      "..CC......CC", "...CC....CC.", "....CC..CC..", ".....CCCC...",
      "....CC..CC..", "...CC....CC.", "..CC......CC", "............",
      "............", "............", "............", "............",
    ],
  },
  plus: {
    palette: { C: INK },
    grid: [
      "....CCCC....", "....CCCC....", "....CCCC....", "....CCCC....",
      "..CCCCCCCC..", "..CCCCCCCC..", "..CCCCCCCC..", "..CCCCCCCC..",
      "....CCCC....", "....CCCC....", "....CCCC....", "....CCCC....",
    ],
  },
  eye: {
    palette: { C: "#AEB6C9", B: "#6C93C9" },
    grid: [
      "....CCCC....", "..CC....CC..", ".C...BB...C.", ".C..BBBB..C.",
      ".C..BBBB..C.", ".C...BB...C.", "..CC....CC..", "....CCCC....",
      "............", "............", "............", "............",
    ],
  },
  flag: {
    palette: { P: "#C9A06A", R: "#E0503C" },
    grid: [
      "..PP........", "..PP........", "..PPPPPPPP..", "..PPPPPPPP..",
      "..PPPPPPPP..", "..PP........", "..PP........", "..PP........",
      "..PP........", "..PP........", "..PP........", "..PP........",
    ],
  },
  shield: {
    palette: { C: "#5C7FA6", D: "#2C3F57", W: "#E4C36A" },
    grid: [
      "..DDDDDDDD..", ".DCCCCCCCCD.", "DCCCCCCCCCCD", "DCCCWWWWCCCD",
      "DCCCWWWWCCCD", "DCCCCCCCCCCD", ".DCCCCCCCCD.", "..DCCCCCCD..",
      "...DCCCCD...", "....DCCD....", ".....DD.....", "............",
    ],
  },
  menu: {
    palette: { C: INK },
    grid: [
      "..CCCCCCCC..", "..CCCCCCCC..", "............", "..CCCCCCCC..",
      "..CCCCCCCC..", "............", "..CCCCCCCC..", "..CCCCCCCC..",
      "............", "............", "............", "............",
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

/** 12×12 hand-drawn pixel icon, rendered from horizontal runs so it stays light. */
export function PixelIcon({ name, size = 18, className, style, title }: Props) {
  const def = ICONS[name] ?? ICONS.grass;
  const parts: { fill: string; runs: { x: number; y: number; w: number }[] }[] = [];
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
  for (const [fill, runs] of byColor) parts.push({ fill, runs });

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
      {parts.map((p) =>
        p.runs.map((r, i) => (
          <rect key={`${p.fill}-${i}`} x={r.x} y={r.y} width={r.w} height={1} fill={p.fill} />
        )),
      )}
    </svg>
  );
}
