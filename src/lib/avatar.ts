import type { AvatarStyle } from "./avatar-lib";

/**
 * Avatars are stored as a PNG data URL, so this module is the only place that
 * knows how pixels become pictures. Library faces come straight from the game's
 * own textures (already 8×8, already PNG); uploads are squared down to 16×16.
 */

/** Pixelated upload target. Minecraft's own skin head is 8×8, 16×16 keeps a photo readable. */
export const UPLOAD_EDGE = 16;
/** 清晰模式的目标边长，压不进上限时依次退到更小。 */
export const CLEAR_EDGE = 48;
const CLEAR_FALLBACK = [48, 40, 32];
export const AVATAR_MAX_CHARS = 12000;

/** 库里的脸本身就是 8×8 PNG，直接拿来用，不再画一遍。 */
export function libAvatarToPng(item: AvatarStyle): string {
  return item.png;
}

function canvasOf(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  return canvas;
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

export interface UploadOptions {
  /** true = 16×16 硬边像素头；false = 48×48 保留照片细节。 */
  pixelate: boolean;
}

function drawAvatar(source: ImageBitmap | HTMLImageElement, edge: number, smooth: boolean): string {
  const w = source.width;
  const h = source.height;
  const side = Math.min(w, h);
  const sx = (w - side) / 2;
  const sy = (h - side) / 2;
  const canvas = canvasOf(edge);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("这个浏览器不支持图片处理");
  ctx.imageSmoothingEnabled = smooth;
  ctx.imageSmoothingQuality = "high";
  ctx.clearRect(0, 0, edge, edge);
  ctx.drawImage(source, sx, sy, side, side, 0, 0, edge, edge);
  return canvas.toDataURL("image/png");
}

/**
 * Squash an uploaded picture into a square head, centre-cropped so a portrait
 * keeps the face instead of the shoulders. Pixel mode throws away detail on
 * purpose; clear mode keeps enough of it to look like a photo, and steps down
 * to 40 or 32 only if the PNG does not fit the limit.
 */
export async function fileToAvatar(file: File, options: UploadOptions = { pixelate: true }): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("只能选图片文件");
  if (file.size > 8 * 1024 * 1024) throw new Error("图片超过 8 MB，先压缩一下再传");

  const source = await loadImage(file);
  if (!source.width || !source.height) throw new Error("这张图打不开，换一张试试");

  let png = "";
  if (options.pixelate) {
    png = drawAvatar(source, UPLOAD_EDGE, true);
  } else {
    for (const edge of CLEAR_FALLBACK) {
      png = drawAvatar(source, edge, true);
      if (png.length <= AVATAR_MAX_CHARS) break;
    }
  }
  if ("close" in source && typeof source.close === "function") source.close();

  if (!png || png.length > AVATAR_MAX_CHARS) throw new Error("这张图细节太多，换一张试试");
  return png;
}

/** PNG 的边长，用来区分像素头和清晰头（清晰头 ≥ 32）。 */
const edgeCache = new Map<string, number>();

export function pngEdgeSize(png: string): number {
  const hit = edgeCache.get(png);
  if (hit !== undefined) return hit;
  let edge = 0;
  try {
    const head = atob(png.slice(png.indexOf(",") + 1, png.indexOf(",") + 45));
    const bytes = Array.from(head, (ch) => ch.charCodeAt(0));
    edge = ((bytes[16] << 24) | (bytes[17] << 16) | (bytes[18] << 8) | bytes[19]) >>> 0;
  } catch {
    edge = 0;
  }
  edgeCache.set(png, edge);
  return edge;
}

/** Which library id does this stored avatar correspond to, if any? */
export function matchLibrary(avatar: string, library: AvatarStyle[]): string | null {
  if (!avatar) return null;
  const hit = library.find((item) => libAvatarToPng(item) === avatar);
  return hit ? hit.id : null;
}
