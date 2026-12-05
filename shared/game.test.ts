import { describe, it, expect } from "vitest";
import { xpForLevel, levelFromXp, rankOf, progressOf, XP_THREAD, XP_REPLY } from "./game";

describe("经验与等级", () => {
  it("等级阈值是平方曲线", () => {
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(2)).toBe(100);
    expect(xpForLevel(3)).toBe(400);
    expect(xpForLevel(7)).toBe(3600);
  });

  it("XP 换算等级", () => {
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(99)).toBe(1);
    expect(levelFromXp(100)).toBe(2);
    expect(levelFromXp(399)).toBe(2);
    expect(levelFromXp(400)).toBe(3);
    expect(levelFromXp(-5)).toBe(1);
    expect(levelFromXp(4200)).toBe(7);
  });

  it("等级对应称号", () => {
    expect(rankOf(1).title).toBe("新兵");
    expect(rankOf(2).title).toBe("新兵");
    expect(rankOf(3).title).toBe("矿工");
    expect(rankOf(5).title).toBe("建筑师");
    expect(rankOf(8).title).toBe("红石师");
    expect(rankOf(11).title).toBe("附魔师");
    expect(rankOf(15).title).toBe("末地旅人");
    expect(rankOf(20).title).toBe("传说");
    expect(rankOf(99).title).toBe("传说");
  });

  it("进度条不会越界", () => {
    const p = progressOf(4200);
    expect(p.level).toBe(7);
    expect(p.intoLevel).toBe(600);
    expect(p.needed).toBe(1300);
    expect(p.percent).toBe(46);
    expect(p.nextAt).toBe(4900);
    expect(progressOf(0).percent).toBe(0);
    expect(progressOf(0).nextAt).toBe(100);
    expect(progressOf(1e9).percent).toBeLessThanOrEqual(100);
  });

  it("奖励常量是正数", () => {
    expect(XP_THREAD).toBe(20);
    expect(XP_REPLY).toBe(8);
  });
});
