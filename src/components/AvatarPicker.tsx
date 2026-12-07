import { useEffect, useRef, useState } from "react";
import { Avatar } from "./Avatar";
import { Btn } from "./Bits";
import { PixelIcon } from "./PixelIcon";
import { AVATAR_LIB } from "../lib/avatar-lib";
import { fileToAvatar, libAvatarToPng } from "../lib/avatar";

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
  const [pngs, setPngs] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Rasterising needs a canvas, so it waits for the browser rather than running during render.
  useEffect(() => {
    const map: Record<string, string> = {};
    for (const item of AVATAR_LIB) map[item.id] = libAvatarToPng(item);
    setPngs(map);
  }, []);

  const pickFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      onChange(await fileToAvatar(file));
    } catch (err) {
      setError(err instanceof Error ? err.message : "这张图处理不了，换一张试试");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const onDefault = !value;
  const libItem = AVATAR_LIB.find((item) => pngs[item.id] && pngs[item.id] === value);

  return (
    <div className="avatar-picker">
      <div className="avatar-current">
        <Avatar name={name} avatar={value || undefined} size={64} />
        <div className="avatar-current-meta">
          <p className="avatar-current-title">
            {onDefault ? "按用户名生成" : libItem ? `${libItem.name} · 8×8` : "自定义头像"}
          </p>
          <p className="field-hint">
            {onDefault
              ? "同一个名字永远画出同一张脸"
              : libItem
                ? "经典面孔，人人都能用"
                : "已压成 16×16 的 PNG，存在你的账号里"}
          </p>
        </div>
      </div>

      <div className="avatar-lib" role="group" aria-label="头像库">
        {AVATAR_LIB.map((item) => {
          const png = pngs[item.id];
          const active = !!png && png === value;
          return (
            <button
              key={item.id}
              type="button"
              className={`avatar-slot ${active ? "is-on" : ""}`}
              onClick={() => png && onChange(png)}
              aria-pressed={active}
              aria-label={item.name}
              title={item.name}
            >
              {png ? (
                <img src={png} width={32} height={32} alt="" draggable={false} />
              ) : (
                <span className="avatar-slot-skel" aria-hidden="true" />
              )}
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

      {error && <p className="field-error">{error}</p>}
      <p className="field-hint">上传的照片会被裁成正方形，压成 16×16 的取舍很狠——远看像块皮肤就行。</p>
    </div>
  );
}
