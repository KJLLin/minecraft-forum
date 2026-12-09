import { useRef, useState } from "react";
import { Avatar } from "./Avatar";
import { Btn } from "./Bits";
import { PixelIcon } from "./PixelIcon";
import { AVATAR_LIB } from "../lib/avatar-lib";
import { fileToAvatar, pngEdgeSize, CLEAR_EDGE, UPLOAD_EDGE } from "../lib/avatar";

interface Props {
  name: string;
  /** Current value: a PNG data URL, or "" for the generated head. */
  value: string;
  onChange: (next: string) => void;
}

/**
 * Pick a head from the built-in library or drop in a photo.
 * Everything becomes a small PNG, so the rest of the app only deals with <img>.
 */
export function AvatarPicker({ name, value, onChange }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** 像素化开关：开着是 16×16 硬边，关掉是 48×48 保留细节。 */
  const [pixelate, setPixelate] = useState(() => !(value && pngEdgeSize(value) >= 24));
  /** 留着原文件，切换开关时不用再让用户选一次。 */
  const lastFile = useRef<File | null>(null);

  const apply = async (file: File, asPixel: boolean) => {
    setError(null);
    setBusy(true);
    try {
      onChange(await fileToAvatar(file, { pixelate: asPixel }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "这张图处理不了，换一张试试");
    } finally {
      setBusy(false);
    }
  };

  const pickFile = async (file: File | undefined) => {
    if (!file) return;
    lastFile.current = file;
    await apply(file, pixelate);
    if (fileRef.current) fileRef.current.value = "";
  };

  const switchMode = (next: boolean) => {
    setPixelate(next);
    if (lastFile.current) void apply(lastFile.current, next);
  };

  const onDefault = !value;
  const libItem = AVATAR_LIB.find((item) => item.src === value);
  const edge = value && !libItem ? pngEdgeSize(value) : 0;
  /** 像素/清晰两档只对「自己传的图」有意义，库里的图是死的，不用给开关。 */
  const isCustom = !!value && !libItem;

  return (
    <div className="avatar-picker">
      <div className="avatar-current">
        <Avatar name={name} avatar={value || undefined} size={64} />
        <div className="avatar-current-meta">
          <p className="avatar-current-title">
            {onDefault
              ? "按用户名分配"
              : libItem
                ? `${libItem.name} · ${libItem.tag}`
                : `自定义头像 · ${edge >= 24 ? "清晰" : "像素"} ${edge}×${edge}`}
          </p>
          <p className="field-hint">
            {onDefault
              ? "同一个名字永远分到同一张脸"
              : libItem
                ? "原图直接放着，1080×1080 没重编码"
                : edge >= 24
                  ? "保留照片细节，显示时平滑缩放"
                  : `已压成 ${edge}×${edge} 的 PNG，存在你的账号里`}
          </p>
        </div>
      </div>

      <div className="avatar-lib" role="group" aria-label="头像库">
        {AVATAR_LIB.map((item) => {
          const src = item.src;
          const active = src === value;
          return (
            <button
              key={item.id}
              type="button"
              className={`avatar-slot ${active ? "is-on" : ""}`}
              onClick={() => onChange(src)}
              aria-pressed={active}
              aria-label={item.name}
              title={item.name}
            >
              <img src={src} width={32} height={32} alt="" draggable={false} />
            </button>
          );
        })}
      </div>

      <div className="avatar-actions">
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          className="file-hidden"
          onChange={(e) => void pickFile(e.target.files?.[0])}
        />
        <Btn type="button" size="sm" loading={busy} onClick={() => fileRef.current?.click()}>
          <PixelIcon name="planks" size={14} />上传图片
        </Btn>
        <Btn type="button" size="sm" variant="ghost" disabled={onDefault} onClick={() => onChange("")}>
          恢复默认
        </Btn>
      </div>

      {isCustom && (
      <div className="avatar-mode" role="group" aria-label="上传后的清晰度">
        <button
          type="button"
          className={`avatar-mode-btn ${pixelate ? "is-on" : ""}`}
          aria-pressed={pixelate}
          onClick={() => switchMode(true)}
        >
          像素 {UPLOAD_EDGE}×{UPLOAD_EDGE}
        </button>
        <button
          type="button"
          className={`avatar-mode-btn ${!pixelate ? "is-on" : ""}`}
          aria-pressed={!pixelate}
          onClick={() => switchMode(false)}
        >
          清晰 {CLEAR_EDGE}×{CLEAR_EDGE}
        </button>
      </div>
      )}

      {error && <p className="field-error">{error}</p>}
      {isCustom && (
        <p className="field-hint">
          {pixelate
            ? "像素模式会砍掉细节，只留色块——和游戏里的皮肤一个味道。"
            : "清晰模式保留照片细节，缩到 48×48；细节太多时会自动降到 40 或 32。"}
        </p>
      )}
    </div>
  );
}
