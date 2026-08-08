import { describe, expect, it } from "vitest";
import { calculateAccuracy, canPass, starsForAccuracy } from "../src/core/scoring";

describe("评分", () => {
  it("按正确次数计算准确率", () => {
    expect(calculateAccuracy(8, 10)).toBe(80);
    expect(calculateAccuracy(0, 0)).toBe(100);
  });

  it("按准确率获得星星", () => {
    expect(starsForAccuracy(79)).toBe(0);
    expect(starsForAccuracy(80)).toBe(1);
    expect(starsForAccuracy(90)).toBe(2);
    expect(starsForAccuracy(97)).toBe(3);
  });

  it("达到八成准确率即可通关", () => {
    expect(canPass(79)).toBe(false);
    expect(canPass(80)).toBe(true);
  });
});
