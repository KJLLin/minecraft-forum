import type { AvatarStyle } from "./avatar-lib";

/**
 * Avatars are stored as a PNG data URL, so this module is the only place that
 * knows how pixels become pictures. Both paths end at 16×16 or smaller: big
 * enough to see a face, small enough that a whole leaderboard still costs a few KB.
 */

/** Upload target edge. Minecraft's own skin head is 8×8, but 16×16 keeps a photo readable. */
export const UPLOAD_EDGE = 16;
export const AVATAR_MAX_CHARS = 2400;

const libCache = new Map<string, string>();
/**
 * 头像库的脸是固定像素，编成 PNG 之后就不再变了。留一份在 localStorage 里，
 * 第二次打开省掉一次 canvas 栅格化，断网也能直接出图。
 */
const LOCAL_KEY = "craftforum.avatar.v1.";

function readLocal(id: string): string {
  try {
    const stored = localStorage.getItem(LOCAL_KEY + id);
    return stored && stored.startsWith("data:image/png;base64,") ? stored : "";
  } catch {
    return "";
  }
}

function writeLocal(id: string, png: string) {
  try {
    localStorage.setItem(LOCAL_KEY + id, png);
  } catch {
    // 隐私模式或配额满了：跳过缓存，下次照样能画出来。
  }
}

function canvasOf(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

/** Rasterise one library face into a PNG data URL (memoised per id). */
export function libAvatarToPng(item: AvatarStyle): string {
  const cached = libCache.get(item.id) || readLocal(item.id);
  if (cached) {
    libCache.set(item.id, cached);
    return cached;
  }
  const canvas = canvasOf(8);
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  item.rows.forEach((row, y) => {
    [...row].forEach((key, x) => {
      const color = item.palette[key];
      if (!color) return;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    });
  });
  const png = canvas.toDataURL("image/png");
  libCache.set(item.id, png);
  writeLocal(item.id, png);
  return png;
}

function loadImage(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(file).catch(() => loadWithImg(file));
  }
  return loadWithImg(file);
}

function loadWithImg(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("这张图打不开，换一张试试"));
    };
    img.src = url;
  });
}

/**
 * Squash an uploaded picture into a square pixel head.
 * Centre-cropped, so a portrait keeps the face instead of the shoulders.
 */
export async function fileToAvatar(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("只能选图片文件");
  if (file.size > 8 * 1024 * 1024) throw new Error("图片超过 8 MB，先压缩一下再传");

  const source = await loadImage(file);
  const w = "width" in source ? source.width : 0;
  const h = "height" in source ? source.height : 0;
  if (!w || !h) throw new Error("这张图打不开，换一张试试");

  const side = Math.min(w, h);
  const sx = (w - side) / 2;
  const sy = (h - side) / 2;

  const canvas = canvasOf(UPLOAD_EDGE);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("这个浏览器不支持图片处理");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = "#00000000";
  ctx.clearRect(0, 0, UPLOAD_EDGE, UPLOAD_EDGE);
  ctx.drawImage(source, sx, sy, side, side, 0, 0, UPLOAD_EDGE, UPLOAD_EDGE);
  if ("close" in source && typeof source.close === "function") source.close();

  // Hard edges keep it looking like a skin rather than a blurry thumbnail.
  const data = ctx.getImageData(0, 0, UPLOAD_EDGE, UPLOAD_EDGE);
  ctx.putImageData(data, 0, 0);

  const png = canvas.toDataURL("image/png");
  if (png.length > AVATAR_MAX_CHARS) throw new Error("这张图压不成小块，换一张试试");
  return png;
}

/** Which library id does this stored avatar correspond to, if any? */
export function matchLibrary(avatar: string, library: AvatarStyle[]): string | null {
  if (!avatar) return null;
  const hit = library.find((item) => libAvatarToPng(item) === avatar);
  return hit ? hit.id : null;
}
