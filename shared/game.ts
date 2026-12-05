/** Shared progression rules — used by the Worker (writes) and the UI (reads). */

export const XP_THREAD = 20;
export const XP_REPLY = 8;
export const XP_LIKE_RECEIVED = 3;
export const XP_CHECKIN = 12;

export const RANKS = [
  { min: 1, title: "新兵", en: "NEWBIE" },
  { min: 3, title: "矿工", en: "MINER" },
  { min: 5, title: "建筑师", en: "BUILDER" },
  { min: 8, title: "红石师", en: "REDSTONER" },
  { min: 11, title: "附魔师", en: "ENCHANTER" },
  { min: 15, title: "末地旅人", en: "VOYAGER" },
  { min: 20, title: "传说", en: "LEGEND" },
] as const;

/** XP needed to reach level L (cumulative). */
export function xpForLevel(level: number): number {
  const l = Math.max(1, Math.floor(level));
  return (l - 1) * (l - 1) * 100;
}

export function levelFromXp(xp: number): number {
  return Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1;
}

export function rankOf(level: number) {
  let rank: (typeof RANKS)[number] = RANKS[0];
  for (const r of RANKS) if (level >= r.min) rank = r;
  return rank;
}

export function progressOf(xp: number) {
  const level = levelFromXp(xp);
  const floor = xpForLevel(level);
  const ceil = xpForLevel(level + 1);
  const span = ceil - floor || 1;
  return {
    level,
    rank: rankOf(level),
    intoLevel: xp - floor,
    needed: span,
    percent: Math.min(100, Math.max(0, Math.round(((xp - floor) / span) * 100))),
    nextAt: ceil,
  };
}
