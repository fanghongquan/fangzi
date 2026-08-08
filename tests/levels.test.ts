import { describe, expect, it } from "vitest";
import { levels, worlds } from "../src/data/levels";
import { normalizePinyin } from "../src/core/pinyin";

describe("关卡数据", () => {
  it("两个篇章共十个世界、六十关且编号连续", () => {
    expect(worlds).toHaveLength(10);
    expect(levels).toHaveLength(60);
    expect(levels.map((level) => level.id)).toEqual(
      Array.from({ length: 60 }, (_, index) => index + 1),
    );
    expect(worlds.filter((world) => world.chapter === "zhuque")).toHaveLength(5);
    expect(worlds.filter((world) => world.chapter === "qinglong")).toHaveLength(5);

    for (const world of worlds) {
      expect(levels.filter((level) => level.worldId === world.id)).toHaveLength(6);
    }
  });

  it("每个词条都能逐字显示并生成合法答案", () => {
    for (const level of levels) {
      expect(level.tasks.length).toBeGreaterThanOrEqual(4);
      for (const task of level.tasks) {
        expect([...task.hanzi]).toHaveLength(task.pinyin.length);
        expect(normalizePinyin(task.pinyin.join(""))).toMatch(/^[a-z]+$/);
        expect(task.answer).toBe(
          task.mode === "pinyin" ? normalizePinyin(task.pinyin.join("")) : task.hanzi,
        );
      }
    }
  });

  it("每个世界前三关练拼音、随后两关练汉字、末关双模式挑战", () => {
    for (const world of worlds) {
      const worldLevels = levels.filter((level) => level.worldId === world.id);
      for (const level of worldLevels.slice(0, 3)) {
        expect(new Set(level.tasks.map((task) => task.mode))).toEqual(new Set(["pinyin"]));
      }
      for (const level of worldLevels.slice(3, 5)) {
        expect(new Set(level.tasks.map((task) => task.mode))).toEqual(new Set(["hanzi"]));
      }
      expect(new Set(worldLevels[5]?.tasks.map((task) => task.mode))).toEqual(
        new Set(["pinyin", "hanzi"]),
      );
    }
  });

  it("低年级词条不把儿化音机械拆成独立er音节", () => {
    const syllables = levels.flatMap((level) =>
      level.tasks.flatMap((task) => task.pinyin),
    );

    expect(syllables).not.toContain("er");
  });
});
