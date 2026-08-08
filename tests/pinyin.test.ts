import { describe, expect, it } from "vitest";
import { normalizePinyin, pairHanziWithPinyin } from "../src/core/pinyin";

describe("拼音处理", () => {
  it.each([
    ["āáǎà", "aaaa"],
    ["ēéěè", "eeee"],
    ["īíǐì", "iiii"],
    ["ōóǒò", "oooo"],
    ["ūúǔù", "uuuu"],
    ["ǖǘǚǜ", "vvvv"],
    ["lǜ sè", "lvse"],
  ])("独立标准化各声调：%s", (input, expected) => {
    expect(normalizePinyin(input)).toBe(expected);
  });

  it("逐字配对汉字和拼音", () => {
    expect(pairHanziWithPinyin("苹果", ["píng", "guǒ"])).toEqual([
      { hanzi: "苹", pinyin: "píng" },
      { hanzi: "果", pinyin: "guǒ" },
    ]);
  });

  it("保留中文标点的空拼音槽并逐字符配对", () => {
    expect(
      pairHanziWithPinyin("认真观察，发现不同。", [
        "rèn",
        "zhēn",
        "guān",
        "chá",
        "",
        "fā",
        "xiàn",
        "bù",
        "tóng",
        "",
      ]),
    ).toEqual([
      { hanzi: "认", pinyin: "rèn" },
      { hanzi: "真", pinyin: "zhēn" },
      { hanzi: "观", pinyin: "guān" },
      { hanzi: "察", pinyin: "chá" },
      { hanzi: "，", pinyin: "" },
      { hanzi: "发", pinyin: "fā" },
      { hanzi: "现", pinyin: "xiàn" },
      { hanzi: "不", pinyin: "bù" },
      { hanzi: "同", pinyin: "tóng" },
      { hanzi: "。", pinyin: "" },
    ]);
  });

  it("汉字和拼音数量不一致时拒绝渲染", () => {
    expect(() => pairHanziWithPinyin("苹果", ["píng"])).toThrow("汉字与拼音数量不一致");
  });
});
