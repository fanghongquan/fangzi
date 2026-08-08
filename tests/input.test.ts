import { describe, expect, it } from "vitest";
import { applyPinyinKey, evaluateHanziInput } from "../src/core/input";

describe("输入控制", () => {
  it("只接受当前正确的拼音字母", () => {
    expect(applyPinyinKey("ping", 0, "p")).toEqual({ index: 1, correct: true, ignored: false });
    expect(applyPinyinKey("ping", 1, "x")).toEqual({ index: 1, correct: false, ignored: false });
  });

  it("忽略功能键和中文输入法生成的非字母键", () => {
    expect(applyPinyinKey("ping", 1, "Shift")).toEqual({
      index: 1,
      correct: false,
      ignored: true,
    });
    expect(applyPinyinKey("ping", 1, "苹").ignored).toBe(true);
  });

  it("输入法组合期间不判错，上屏后再判断", () => {
    expect(evaluateHanziInput("苹", "苹果", true).status).toBe("composing");
    expect(evaluateHanziInput("苹", "苹果", false).status).toBe("pending");
    expect(evaluateHanziInput("苹果", "苹果", false).status).toBe("complete");
    expect(evaluateHanziInput("平", "苹果", false).status).toBe("incorrect");
  });
});
