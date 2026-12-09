import { AVATAR_LIB } from "../lib/avatar-lib";
import { pngEdgeSize } from "../lib/avatar";

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * 没设头像的账号按用户名固定分配一张原版脸：同一个名字永远同一张，
 * 换设备、换浏览器也一样。只在 9 张默认皮肤里挑——把某人默认成一头猪
 * 或者一只苦力怕，谁看了都想换掉。
 */
const PLAYER_FACES = AVATAR_LIB.filter((item) => item.tag === "默认皮肤");

/** 库里的图是 1080 的原图，展示尺寸只有几十像素，得走平滑缩放才不会缩出噪点。 */
const LIB_SRCS = new Set(AVATAR_LIB.map((item) => item.src));
const smoothCache = new Map<string, boolean>();
function isSmooth(src: string): boolean {
  const cached = smoothCache.get(src);
  if (cached !== undefined) return cached;
  const smooth = LIB_SRCS.has(src) || pngEdgeSize(src) >= 24;
  if (smoothCache.size > 400) smoothCache.clear();
  smoothCache.set(src, smooth);
  return smooth;
}

function defaultAvatar(name: string): string {
  const seed = hash(name.toLowerCase() || "steve");
  return (PLAYER_FACES[seed % PLAYER_FACES.length] ?? AVATAR_LIB[0]).src;
}

interface Props {
  name: string;
  /** Stored PNG data URL. Missing means "not picked yet" and gets a default face. */
  avatar?: string;
  size?: number;
  className?: string;
  title?: string;
}

/**
 * A player head. Every head is a picture: either the one the account picked,
 * or a default face assigned from the username.
 */
export function Avatar({ name, avatar, size = 32, className, title }: Props) {
  const src = avatar || defaultAvatar(name);
  // 库图（1080 原图）和用户传的清晰图平滑缩放；像素图保留硬边。
  const smooth = isSmooth(src);
  return (
    <img
      className={`avatar ${smooth ? "avatar-smooth" : ""} ${className ?? ""}`}
      src={src}
      width={size}
      height={size}
      alt={title ?? `${name} 的头像`}
      draggable={false}
      decoding="async"
    />
  );
}
