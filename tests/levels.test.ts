import { describe, expect, it } from "vitest";
import { levels, worlds } from "../src/data/levels";
import { normalizePinyin } from "../src/core/pinyin";

describe("关卡数据", () => {
  it("四个篇章共二十个世界、一百二十关且编号连续", () => {
    expect(worlds).toHaveLength(20);
    expect(levels).toHaveLength(120);
    expect(levels.map((level) => level.id)).toEqual(
      Array.from({ length: 120 }, (_, index) => index + 1),
    );

    for (const chapter of ["zhuque", "qinglong", "baihu", "xuanwu"]) {
      expect(worlds.filter((world) => world.chapter === chapter)).toHaveLength(5);
    }

    for (const world of worlds) {
      expect(levels.filter((level) => level.worldId === world.id)).toHaveLength(6);
    }
  });

  it("每个词条都能逐字显示并生成合法答案", () => {
    const punctuation = new Set(["，", "。", "！", "？", "、", "；", "："]);

    for (const level of levels) {
      expect(level.tasks.length).toBeGreaterThanOrEqual(4);
      for (const task of level.tasks) {
        expect([...task.hanzi]).toHaveLength(task.pinyin.length);
        expect(normalizePinyin(task.pinyin.join(""))).toMatch(/^[a-z]+$/);
        expect(task.answer).toBe(
          task.mode === "pinyin" ? normalizePinyin(task.pinyin.join("")) : task.hanzi,
        );

        [...task.hanzi].forEach((character, index) => {
          if (/\p{Script=Han}/u.test(character)) {
            expect(task.pinyin[index]).not.toBe("");
          } else {
            expect(punctuation.has(character)).toBe(true);
            expect(task.pinyin[index]).toBe("");
          }
        });
      }
    }
  });

  it("每个世界前三关练拼音、随后两关练汉字、末关双模式挑战", () => {
    for (const world of worlds.filter((world) =>
      ["zhuque", "qinglong"].includes(world.chapter),
    )) {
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

  it("白虎与玄武各世界遵循对应的六关输入模式", () => {
    const levelMode = (level: (typeof levels)[number]) => {
      const modes = new Set(level.tasks.map((task) => task.mode));
      return modes.size === 1 ? [...modes][0] : "mixed";
    };

    for (const world of worlds.filter((world) => world.chapter === "baihu")) {
      const worldLevels = levels.filter((level) => level.worldId === world.id);
      expect(worldLevels.map(levelMode)).toEqual([
        "pinyin",
        "pinyin",
        "hanzi",
        "hanzi",
        "hanzi",
        "mixed",
      ]);
      expect(worldLevels[5]?.tasks.map((task) => task.mode)).toEqual([
        "pinyin",
        "hanzi",
        "pinyin",
        "hanzi",
      ]);
    }

    for (const world of worlds.filter((world) => world.chapter === "xuanwu")) {
      const worldLevels = levels.filter((level) => level.worldId === world.id);
      expect(worldLevels.map(levelMode)).toEqual([
        "pinyin",
        "hanzi",
        "hanzi",
        "hanzi",
        "hanzi",
        "mixed",
      ]);
      expect(worldLevels[5]?.tasks.map((task) => task.mode)).toEqual([
        "pinyin",
        "hanzi",
        "pinyin",
        "hanzi",
      ]);
    }
  });

  it("新增世界使用约定编号区间", () => {
    const expectedWorlds = [
      ["school-academy", 61],
      ["season-rivers", 67],
      ["science-discovery", 73],
      ["idiom-forest", 79],
      ["courage-peak", 85],
      ["history-gallery", 91],
      ["nature-mystery", 97],
      ["life-expression", 103],
      ["reading-island", 109],
      ["deep-sea-realm", 115],
    ] as const;

    for (const [worldId, firstLevelId] of expectedWorlds) {
      expect(
        levels.filter((level) => level.worldId === worldId).map((level) => level.id),
      ).toEqual(Array.from({ length: 6 }, (_, index) => firstLevelId + index));
    }
  });

  it("第七十八关准确描述升温后冰块开始融化", () => {
    const iceMeltingTask = levels
      .find((level) => level.id === 78)
      ?.tasks.find((task) => task.hanzi.includes("冰块"));

    expect(iceMeltingTask).toEqual({
      hanzi: "温度升高，冰块开始融化。",
      pinyin: [
        "wēn",
        "dù",
        "shēng",
        "gāo",
        "",
        "bīng",
        "kuài",
        "kāi",
        "shǐ",
        "róng",
        "huà",
        "",
      ],
      mode: "pinyin",
      answer: "wendushenggaobingkuaikaishironghua",
    });
  });

  it("白虎和玄武关卡各有四个独立且长度合适的目标", () => {
    for (const level of levels.slice(60)) {
      expect(level.tasks).toHaveLength(4);
      expect(new Set(level.tasks.map((task) => task.hanzi))).toHaveLength(4);
      for (const task of level.tasks) {
        const visibleLength = [...task.hanzi].length;
        expect(visibleLength).toBeLessThanOrEqual(16);
        expect(visibleLength >= 6 || (visibleLength === 4 && level.title.includes("成语"))).toBe(
          true,
        );
      }
    }
  });

  it("低年级词条不把儿化音机械拆成独立er音节", () => {
    const syllables = levels.flatMap((level) =>
      level.tasks.flatMap((task) => task.pinyin),
    );

    expect(syllables).not.toContain("er");
  });
});
