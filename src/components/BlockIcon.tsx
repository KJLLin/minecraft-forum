import type { CSSProperties } from "react";

/** One block texture set per forum category. */
const BLOCKS: Record<string, { icon: string; name: string }> = {
  announcements: { icon: "gold_block", name: "金块" },
  general: { icon: "grass", name: "草方块" },
  builds: { icon: "bricks", name: "红砖" },
  redstone: { icon: "redstone_block", name: "红石块" },
  mods: { icon: "crafting_table", name: "工作台" },
  servers: { icon: "lapis_block", name: "青金石块" },
  help: { icon: "bookshelf", name: "书架" },
  offtopic: { icon: "wool_blue", name: "蓝色羊毛" },
};

const FALLBACK = { icon: "stone", name: "石头" };

interface Props {
  slug: string;
  /** Length of one cube face in CSS pixels. */
  size?: number;
  /** Show the Minecraft item name on hover. */
  tip?: boolean;
  className?: string;
}

/**
 * Isometric block icon built from three textured faces.
 * Same geometry as the logo cube, so it stays crisp at small sizes.
 */
export function BlockIcon({ slug, size = 22, tip = false, className = "" }: Props) {
  const block = BLOCKS[slug] ?? FALLBACK;
  return (
    <span className={`block-tip ${className}`} data-tip={tip ? block.name : undefined} aria-hidden={tip ? undefined : true}>
      <img
        className="block-icon"
        src={`/blocks/${block.icon}.png`}
        width={size}
        height={size}
        style={{ width: size, height: size }}
        alt=""
        loading="lazy"
        draggable={false}
      />
    </span>
  );
}

export function blockName(slug: string): string {
  return (BLOCKS[slug] ?? FALLBACK).name;
}
