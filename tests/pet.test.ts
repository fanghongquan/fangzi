import { describe, expect, expectTypeOf, it } from "vitest";
import { getPetState } from "../src/core/pet";
import {
  defaultProgress,
  parseProgress,
  recordLevelResult,
} from "../src/core/progress";
import {
  PET_SPECIES,
  PET_STAGES,
  type PetSpeciesId,
} from "../src/data/pets";
import type { ChapterId, Progress } from "../src/types";

function progressWithLevels(ids: number[]): Progress {
  const progress = defaultProgress();
  progress.levels = Object.fromEntries(
    ids.map((id) => [String(id), { stars: 1, accuracy: 88 }]),
  );
  return progress;
}

describe("朱雀宠物成长", () => {
  it("定义六个不可变的朱雀成长阶段", () => {
    expect(PET_STAGES).toEqual([
      {
        id: "egg",
        name: "灵蛋",
        threshold: 0,
        alt: "带火焰纹样的朱雀灵蛋",
        spriteColumn: 0,
        spriteRow: 0,
      },
      {
        id: "cracked-egg",
        name: "裂纹灵蛋",
        threshold: 3,
        alt: "出现亮光裂纹的朱雀灵蛋",
        spriteColumn: 1,
        spriteRow: 0,
      },
      {
        id: "hatchling",
        name: "赤羽幼鸟",
        threshold: 6,
        alt: "睁着大眼睛的赤羽幼鸟",
        spriteColumn: 2,
        spriteRow: 0,
      },
      {
        id: "young-bird",
        name: "火羽雏鸟",
        threshold: 12,
        alt: "长出火焰尾羽的朱雀雏鸟",
        spriteColumn: 0,
        spriteRow: 1,
      },
      {
        id: "teen-zhuque",
        name: "朱雀少年",
        threshold: 20,
        alt: "展开红金羽翼的少年朱雀",
        spriteColumn: 1,
        spriteRow: 1,
      },
      {
        id: "zhuque",
        name: "神兽朱雀",
        threshold: 30,
        alt: "展开红金羽翼的神兽朱雀",
        spriteColumn: 2,
        spriteRow: 1,
      },
    ]);
    expect(Object.isFrozen(PET_STAGES)).toBe(true);
    expect(PET_STAGES.every(Object.isFrozen)).toBe(true);
  });

  it.each([
    [0, "egg"],
    [2, "egg"],
    [3, "cracked-egg"],
    [5, "cracked-egg"],
    [6, "hatchling"],
    [11, "hatchling"],
    [12, "young-bird"],
    [19, "young-bird"],
    [20, "teen-zhuque"],
    [29, "teen-zhuque"],
    [30, "zhuque"],
  ])("通关 %i 关得到 %s 阶段", (count, stageId) => {
    const progress = progressWithLevels(
      Array.from({ length: count }, (_, index) => index + 1),
    );
    expect(getPetState(progress).stage.id).toBe(stageId);
  });

  it("返回下一阶段、剩余关数、总进度与成长文案", () => {
    const state = getPetState(progressWithLevels([1, 2]));

    expect(state.completedLevels).toBe(2);
    expect(state.nextStage?.id).toBe("cracked-egg");
    expect(state.remaining).toBe(1);
    expect(state.progressPercent).toBe(7);
    expect(state.message).toBe("再过 1 关，成长为裂纹灵蛋");
  });

  it.each([
    {
      count: 0,
      stageId: "egg",
      nextStageId: "cracked-egg",
      remaining: 3,
      progressPercent: 0,
      message: "再过 3 关，成长为裂纹灵蛋",
    },
    {
      count: 1,
      stageId: "egg",
      nextStageId: "cracked-egg",
      remaining: 2,
      progressPercent: 3,
      message: "再过 2 关，成长为裂纹灵蛋",
    },
    {
      count: 2,
      stageId: "egg",
      nextStageId: "cracked-egg",
      remaining: 1,
      progressPercent: 7,
      message: "再过 1 关，成长为裂纹灵蛋",
    },
    {
      count: 3,
      stageId: "cracked-egg",
      nextStageId: "hatchling",
      remaining: 3,
      progressPercent: 10,
      message: "再过 3 关，成长为赤羽幼鸟",
    },
    {
      count: 5,
      stageId: "cracked-egg",
      nextStageId: "hatchling",
      remaining: 1,
      progressPercent: 17,
      message: "再过 1 关，成长为赤羽幼鸟",
    },
    {
      count: 6,
      stageId: "hatchling",
      nextStageId: "young-bird",
      remaining: 6,
      progressPercent: 20,
      message: "再过 6 关，成长为火羽雏鸟",
    },
    {
      count: 11,
      stageId: "hatchling",
      nextStageId: "young-bird",
      remaining: 1,
      progressPercent: 37,
      message: "再过 1 关，成长为火羽雏鸟",
    },
    {
      count: 12,
      stageId: "young-bird",
      nextStageId: "teen-zhuque",
      remaining: 8,
      progressPercent: 40,
      message: "再过 8 关，成长为朱雀少年",
    },
    {
      count: 19,
      stageId: "young-bird",
      nextStageId: "teen-zhuque",
      remaining: 1,
      progressPercent: 63,
      message: "再过 1 关，成长为朱雀少年",
    },
    {
      count: 20,
      stageId: "teen-zhuque",
      nextStageId: "zhuque",
      remaining: 10,
      progressPercent: 67,
      message: "再过 10 关，成长为神兽朱雀",
    },
    {
      count: 29,
      stageId: "teen-zhuque",
      nextStageId: "zhuque",
      remaining: 1,
      progressPercent: 97,
      message: "再过 1 关，成长为神兽朱雀",
    },
    {
      count: 30,
      stageId: "zhuque",
      nextStageId: undefined,
      remaining: 0,
      progressPercent: 100,
      message: "朱雀已经完全觉醒",
    },
  ])(
    "通关 $count 关时返回完整的门槛状态",
    ({ count, stageId, nextStageId, remaining, progressPercent, message }) => {
      const state = getPetState(
        progressWithLevels(Array.from({ length: count }, (_, index) => index + 1)),
      );

      expect(state.stage.id).toBe(stageId);
      expect(state.nextStage?.id).toBe(nextStageId);
      expect(state.remaining).toBe(remaining);
      expect(state.progressPercent).toBe(progressPercent);
      expect(state.message).toBe(message);
    },
  );

  it("宠物功能上线前的序列化进度仍能推导成长阶段", () => {
    const storedProgress = JSON.stringify({
      version: 1,
      unlockedLevel: 7,
      levels: Object.fromEntries(
        Array.from({ length: 6 }, (_, index) => [
          String(index + 1),
          { stars: 2, accuracy: 90 },
        ]),
      ),
      sound: true,
      recentLevel: 6,
    });

    const state = getPetState(parseProgress(storedProgress));

    expect(state.completedLevels).toBe(6);
    expect(state.stage.id).toBe("hatchling");
    expect(state.nextStage?.id).toBe("young-bird");
  });

  it("同一关重复记录只计算一次通关", () => {
    const firstResult = recordLevelResult(defaultProgress(), 1, 1, 80);
    const improvedResult = recordLevelResult(firstResult, 1, 3, 98);

    expect(getPetState(improvedResult).completedLevels).toBe(1);
  });

  it("只计算 1 到 30 的规范十进制唯一合法通关记录", () => {
    const progress = progressWithLevels([1, 2]);
    progress.levels["01"] = { stars: 1, accuracy: 90 };
    progress.levels["4"] = { stars: 0, accuracy: 70 };
    progress.levels["31"] = { stars: 3, accuracy: 100 };
    progress.levels["坏数据"] = { stars: 3, accuracy: 100 };

    expect(getPetState(progress).completedLevels).toBe(2);
  });

  it("最终朱雀没有下一阶段", () => {
    const state = getPetState(
      progressWithLevels(Array.from({ length: 30 }, (_, index) => index + 1)),
    );

    expect(state.nextStage).toBeUndefined();
    expect(state.remaining).toBe(0);
    expect(state.progressPercent).toBe(100);
    expect(state.message).toBe("朱雀已经完全觉醒");
  });

  it("定义六个青龙成长阶段", () => {
    expect(PET_SPECIES.qinglong.stages.map((stage) => [stage.id, stage.threshold])).toEqual([
      ["dragon-orb", 0],
      ["cracked-dragon-orb", 3],
      ["dragon-hatchling", 6],
      ["wind-dragon", 12],
      ["sky-dragon", 20],
      ["qinglong", 30],
    ]);
  });

  it.each([
    [0, "dragon-orb"],
    [3, "cracked-dragon-orb"],
    [6, "dragon-hatchling"],
    [12, "wind-dragon"],
    [20, "sky-dragon"],
    [30, "qinglong"],
  ])("青龙篇通关 %i 关得到 %s 阶段", (count, stageId) => {
    const progress = progressWithLevels(
      Array.from({ length: count }, (_, index) => index + 31),
    );
    expect(getPetState(progress, "qinglong").stage.id).toBe(stageId);
  });

  it("朱雀和青龙只计算各自篇章的关卡", () => {
    const progress = progressWithLevels([1, 2, 3, 31, 32]);

    expect(getPetState(progress, "zhuque").completedLevels).toBe(3);
    expect(getPetState(progress, "qinglong").completedLevels).toBe(2);
  });

  it("最终青龙没有下一阶段", () => {
    const progress = progressWithLevels(
      Array.from({ length: 30 }, (_, index) => index + 31),
    );
    const state = getPetState(progress, "qinglong");

    expect(state.nextStage).toBeUndefined();
    expect(state.progressPercent).toBe(100);
    expect(state.message).toBe("青龙已经完全觉醒");
  });

  it("四个篇章 ID 都能直接作为灵宠物种 ID", () => {
    expect(Object.keys(PET_SPECIES)).toEqual([
      "zhuque",
      "qinglong",
      "baihu",
      "xuanwu",
    ]);
    expectTypeOf<PetSpeciesId>().toEqualTypeOf<ChapterId>();
  });

  it.each([
    {
      speciesId: "baihu" as const,
      name: "白虎",
      levelStart: 61,
      levelEnd: 90,
      image: "/fangzi/pets/baihu-evolution.webp",
      completeMessage: "白虎已经完全觉醒",
      theme: "silver-blue",
      stages: [
        ["tiger-seal", "白虎印", 0],
        ["cracked-tiger-seal", "裂纹虎印", 3],
        ["tiger-cub", "白虎幼崽", 6],
        ["wind-tiger", "追风小虎", 12],
        ["roaring-baihu", "啸林白虎", 20],
        ["baihu", "神兽白虎", 30],
      ],
    },
    {
      speciesId: "xuanwu" as const,
      name: "玄武",
      levelStart: 91,
      levelEnd: 120,
      image: "/fangzi/pets/xuanwu-evolution.webp",
      completeMessage: "玄武已经完全觉醒",
      theme: "deep-sea",
      stages: [
        ["xuanwu-shell", "玄武灵甲", 0],
        ["cracked-xuanwu-shell", "裂纹灵甲", 3],
        ["spirit-turtle", "灵龟幼崽", 6],
        ["turtle-snake", "玄蛇相伴", 12],
        ["sea-xuanwu", "镇海玄武", 20],
        ["xuanwu", "神兽玄武", 30],
      ],
    },
  ])("定义 $name 的独立六阶段成长配置", (expected) => {
    const species = PET_SPECIES[expected.speciesId];

    expect(species).toMatchObject({
      id: expected.speciesId,
      name: expected.name,
      levelStart: expected.levelStart,
      levelEnd: expected.levelEnd,
      image: expected.image,
      completeMessage: expected.completeMessage,
      theme: expected.theme,
    });
    expect(species.stages.map(({ id, name, threshold }) => [id, name, threshold])).toEqual(
      expected.stages,
    );
    expect(
      species.stages.map(({ spriteColumn, spriteRow }) => spriteRow * 3 + spriteColumn),
    ).toEqual([0, 1, 2, 3, 4, 5]);
    expect(Object.isFrozen(species)).toBe(true);
    expect(Object.isFrozen(species.stages)).toBe(true);
    expect(species.stages.every(Object.isFrozen)).toBe(true);
  });

  it.each([
    { speciesId: "baihu" as const, levelStart: 61, count: 0, stageId: "tiger-seal" },
    { speciesId: "baihu" as const, levelStart: 61, count: 3, stageId: "cracked-tiger-seal" },
    { speciesId: "baihu" as const, levelStart: 61, count: 6, stageId: "tiger-cub" },
    { speciesId: "baihu" as const, levelStart: 61, count: 12, stageId: "wind-tiger" },
    { speciesId: "baihu" as const, levelStart: 61, count: 20, stageId: "roaring-baihu" },
    { speciesId: "baihu" as const, levelStart: 61, count: 30, stageId: "baihu" },
    { speciesId: "xuanwu" as const, levelStart: 91, count: 0, stageId: "xuanwu-shell" },
    { speciesId: "xuanwu" as const, levelStart: 91, count: 3, stageId: "cracked-xuanwu-shell" },
    { speciesId: "xuanwu" as const, levelStart: 91, count: 6, stageId: "spirit-turtle" },
    { speciesId: "xuanwu" as const, levelStart: 91, count: 12, stageId: "turtle-snake" },
    { speciesId: "xuanwu" as const, levelStart: 91, count: 20, stageId: "sea-xuanwu" },
    { speciesId: "xuanwu" as const, levelStart: 91, count: 30, stageId: "xuanwu" },
  ])(
    "$speciesId 本篇通关 $count 关时进入 $stageId",
    ({ speciesId, levelStart, count, stageId }) => {
      const progress = progressWithLevels(
        Array.from({ length: count }, (_, index) => levelStart + index),
      );

      expect(getPetState(progress, speciesId).stage.id).toBe(stageId);
    },
  );

  it.each([
    ["baihu" as const, 61, 90],
    ["xuanwu" as const, 91, 120],
  ])("%s 只计算本物种范围内星数大于零的唯一关卡", (speciesId, start, end) => {
    const progress = progressWithLevels([start, start + 1]);
    progress.levels[String(start + 2)] = { stars: 0, accuracy: 100 };
    progress.levels[String(start - 1)] = { stars: 3, accuracy: 100 };
    progress.levels[String(end + 1)] = { stars: 3, accuracy: 100 };

    const firstResult = recordLevelResult(progress, start, 1, 80);
    const repeatedResult = recordLevelResult(firstResult, start, 3, 98);

    expect(getPetState(repeatedResult, speciesId).completedLevels).toBe(2);
  });

  it.each([
    ["baihu" as const, 61, "白虎已经完全觉醒"],
    ["xuanwu" as const, 91, "玄武已经完全觉醒"],
  ])("%s 完成 30 关后显示专属完全觉醒文案", (speciesId, start, message) => {
    const progress = progressWithLevels(
      Array.from({ length: 30 }, (_, index) => start + index),
    );
    const state = getPetState(progress, speciesId);

    expect(state.completedLevels).toBe(30);
    expect(state.nextStage).toBeUndefined();
    expect(state.remaining).toBe(0);
    expect(state.progressPercent).toBe(100);
    expect(state.message).toBe(message);
  });
});
