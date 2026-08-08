import { describe, expect, it } from "vitest";
import { getPetState } from "../src/core/pet";
import { defaultProgress } from "../src/core/progress";
import { PET_STAGES } from "../src/data/pets";
import type { Progress } from "../src/types";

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
        alt: "刚刚破壳的赤羽幼鸟",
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
        alt: "在火焰光环中完全觉醒的神兽朱雀",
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
});
