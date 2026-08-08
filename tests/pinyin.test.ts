import { describe, expect, it } from "vitest";
import { normalizePinyin, pairHanziWithPinyin } from "../src/core/pinyin";

describe("拼音处理", () => {
  it("去除声调和空格并把 ü 转为 v", () => {
    expect(normalizePinyin("lǜ sè")).toBe("lvse");
  });

  it("逐字配对汉字和拼音", () => {
    expect(pairHanziWithPinyin("苹果", ["píng", "guǒ"])).toEqual([
      { hanzi: "苹", pinyin: "píng" },
      { hanzi: "果", pinyin: "guǒ" },
    ]);
  });

  it("汉字和拼音数量不一致时拒绝渲染", () => {
    expect(() => pairHanziWithPinyin("苹果", ["píng"])).toThrow("汉字与拼音数量不一致");
  });
});
