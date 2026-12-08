import { useMemo } from "react";
import { pngEdgeSize } from "../lib/avatar";

const SKIN = ["#F2C6A0", "#E6B489", "#CE9468", "#A9714B", "#7C5134"];
const HAIR = ["#2A1B12", "#4A2C1A", "#7A4A24", "#C08A3E", "#D9D9D9", "#3A3A3A", "#8B2E2E", "#2E4C8B"];
const EYE = ["#2B2B2B", "#3B5BA5", "#3F7A3F"];
const SHIRT = ["#3E8ED0", "#4CAF50", "#C0392B", "#8E44AD", "#E67E22", "#16A085", "#34495E"];

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rnd(seed: number, n: number) {
  let t = seed + n * 0x9e3779b9;
  t = Math.imul(t ^ (t >>> 16), 0x85ebca6b);
  return ((t ^ (t >>> 13)) >>> 0) / 4294967296;
}

interface Props {
  name: string;
  /** Stored PNG data URL. Empty or missing falls back to the generated head. */
  avatar?: string;
  size?: number;
  className?: string;
  title?: string;
}

/**
 * A player head. When the account has its own picture we show it; otherwise we
 * draw a deterministic 8×8 face from the username, so older accounts keep the
 * head they signed up with.
 */
export function Avatar({ name, avatar, size = 32, className, title }: Props) {
  if (avatar) {
    // 8×8 / 16×16 的像素头放大要保留硬边；32 以上的清晰头改用平滑缩放。
    const smooth = pngEdgeSize(avatar) >= 24;
    return (
      <img
        className={`avatar ${smooth ? "avatar-smooth" : ""} ${className ?? ""}`}
        src={avatar}
        width={size}
        height={size}
        alt={title ?? `${name} 的头像`}
        draggable={false}
        decoding="async"
      />
    );
  }
  return <GeneratedHead name={name} size={size} className={className} title={title} />;
}

function GeneratedHead({ name, size = 32, className, title }: Props) {
  const pixels = useMemo(() => {
    const seed = hash(name.toLowerCase() || "steve");
    const skin = SKIN[Math.floor(rnd(seed, 1) * SKIN.length)];
    const hair = HAIR[Math.floor(rnd(seed, 2) * HAIR.length)];
    const eye = EYE[Math.floor(rnd(seed, 3) * EYE.length)];
    const shirt = SHIRT[Math.floor(rnd(seed, 4) * SHIRT.length)];
    const shade = (hex: string, amt: number) => {
      const n = parseInt(hex.slice(1), 16);
      const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amt));
      const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
      const b = Math.max(0, Math.min(255, (n & 255) + amt));
      return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
    };
    const grid: string[][] = Array.from({ length: 8 }, () => Array(8).fill(skin));
    // hair
    for (let x = 0; x < 8; x++) {
      const depth = 1 + Math.floor(rnd(seed, 10 + x) * 2.2);
      for (let y = 0; y < depth; y++) grid[y][x] = hair;
      grid[0][x] = shade(hair, 18);
    }
    // fringe
    if (rnd(seed, 20) > 0.5) {
      for (let x = 0; x < 8; x++) if (rnd(seed, 30 + x) > 0.6) grid[1][x] = hair;
    }
    // eyes + brows
    grid[3][2] = shade(skin, -14);
    grid[3][5] = shade(skin, -14);
    grid[4][2] = eye;
    grid[4][3] = eye;
    grid[4][5] = eye;
    grid[4][6] = eye;
    // nose + mouth
    grid[5][3] = shade(skin, -22);
    grid[5][4] = shade(skin, -22);
    grid[6][3] = shade(skin, -34);
    grid[6][4] = shade(skin, -34);
    // ears
    grid[4][0] = shade(skin, -10);
    grid[4][7] = shade(skin, -10);
    // beard / glasses / headband variants
    const variant = Math.floor(rnd(seed, 40) * 6);
    if (variant === 0) for (let x = 2; x < 6; x++) grid[6][x] = hair;
    if (variant === 1) {
      for (let x = 1; x < 7; x++) grid[3][x] = "#1E1E24";
      grid[3][2] = "#6FD3FF";
      grid[3][5] = "#6FD3FF";
      grid[3][3] = "#1E1E24";
      grid[3][6] = "#1E1E24";
    }
    if (variant === 2) for (let x = 0; x < 8; x++) grid[2][x] = shirt;
    if (variant === 3) {
      grid[7][0] = shirt;
      grid[7][1] = shirt;
      grid[7][6] = shirt;
      grid[7][7] = shirt;
    }
    return { grid, skin };
  }, [name]);

  const { grid } = pixels;
  const cell = 1;

  return (
    <svg
      className={`avatar ${className ?? ""}`}
      width={size}
      height={size}
      viewBox="0 0 8 8"
      shapeRendering="crispEdges"
      role="img"
      aria-label={title ?? `${name} 的头像`}
    >
      {grid.map((row, y) =>
        row.map((fill, x) => (
          <rect key={`${x}-${y}`} x={x} y={y} width={cell} height={cell} fill={fill} />
        )),
      )}
    </svg>
  );
}
