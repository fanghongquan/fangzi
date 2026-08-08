import { describe, expect, it } from "vitest";
import {
  CHAPTERS,
  chapterForLevel,
  getChapter,
  latestUnlockedChapter,
} from "../src/data/chapters";

describe("篇章配置", () => {
  it("按顺序定义四个冻结且连续的三十关篇章", () => {
    expect(Object.isFrozen(CHAPTERS)).toBe(true);
    expect(CHAPTERS.map(({ id, levelStart, levelEnd }) => ({
      id,
      levelStart,
      levelEnd,
    }))).toEqual([
      { id: "zhuque", levelStart: 1, levelEnd: 30 },
      { id: "qinglong", levelStart: 31, levelEnd: 60 },
      { id: "baihu", levelStart: 61, levelEnd: 90 },
      { id: "xuanwu", levelStart: 91, levelEnd: 120 },
    ]);

    for (const [index, chapter] of CHAPTERS.entries()) {
      expect(Object.isFrozen(chapter)).toBe(true);
      expect(chapter.levelEnd - chapter.levelStart + 1).toBe(30);
      if (index > 0) {
        expect(chapter.levelStart).toBe(CHAPTERS[index - 1]!.levelEnd + 1);
      }
    }
  });

  it("每篇的解锁关卡与起始关卡一致", () => {
    expect(CHAPTERS.map((chapter) => chapter.unlockLevel)).toEqual([1, 31, 61, 91]);
  });

  it("保留神兽主题并提供面向儿童的篇章文案", () => {
    expect(getChapter("zhuque").name).toContain("朱雀");
    expect(getChapter("qinglong").name).toContain("青龙");
    expect(getChapter("baihu").name).toBe("白虎·啸风雪岭");
    expect(getChapter("xuanwu").name).toBe("玄武·镇海玄境");
    expect(getChapter("baihu").unlockPetHint).toBe(
      "下一关会遇见白虎印，陪它勇敢长大吧！",
    );
    expect(getChapter("xuanwu").unlockPetHint).toBe(
      "下一关会遇见玄武灵甲，陪它探索大海吧！",
    );

    for (const chapter of CHAPTERS) {
      expect(chapter.subtitle.length).toBeGreaterThan(0);
      expect(chapter.homeEyebrow.length).toBeGreaterThan(0);
      expect(chapter.unlockTitle.length).toBeGreaterThan(0);
      expect(chapter.unlockPetHint.length).toBeGreaterThan(0);
    }
  });

  it.each([
    [1, "zhuque"],
    [30, "zhuque"],
    [31, "qinglong"],
    [60, "qinglong"],
    [61, "baihu"],
    [90, "baihu"],
    [91, "xuanwu"],
    [120, "xuanwu"],
  ] as const)("第 %i 关属于 %s 篇", (level, chapterId) => {
    expect(chapterForLevel(level).id).toBe(chapterId);
  });

  it.each([0, -1, 1.5, 121, Number.NaN, Number.POSITIVE_INFINITY])(
    "拒绝无效关卡 %s",
    (level) => {
      expect(() => chapterForLevel(level)).toThrow(/关卡/);
    },
  );

  it("按已解锁关卡返回最新篇章，并钳制超出总范围的值", () => {
    expect(latestUnlockedChapter(-5).id).toBe("zhuque");
    expect(latestUnlockedChapter(1).id).toBe("zhuque");
    expect(latestUnlockedChapter(30).id).toBe("zhuque");
    expect(latestUnlockedChapter(31).id).toBe("qinglong");
    expect(latestUnlockedChapter(60).id).toBe("qinglong");
    expect(latestUnlockedChapter(61).id).toBe("baihu");
    expect(latestUnlockedChapter(90).id).toBe("baihu");
    expect(latestUnlockedChapter(91).id).toBe("xuanwu");
    expect(latestUnlockedChapter(999).id).toBe("xuanwu");
  });

  it("拒绝未知篇章标识和非有限解锁关卡", () => {
    expect(() => getChapter("qilin" as never)).toThrow(/篇章/);
    expect(() => latestUnlockedChapter(Number.NaN)).toThrow(/关卡/);
    expect(() => latestUnlockedChapter(Number.POSITIVE_INFINITY)).toThrow(/关卡/);
  });
});
