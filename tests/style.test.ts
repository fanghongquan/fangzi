import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const CSS_SOURCE = readFileSync("src/style.css", "utf8");
const WHITE = [255, 255, 255] as const;

type Rgb = readonly [number, number, number];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function cssProperty(selector: string, property: string): string {
  const block = CSS_SOURCE.match(
    new RegExp(`${escapeRegExp(selector)}\\s*\\{([^}]*)\\}`),
  )?.[1];
  if (!block) throw new Error(`找不到CSS选择器：${selector}`);
  const value = block.match(new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`))?.[1];
  if (!value) throw new Error(`选择器“${selector}”缺少${property}`);
  return value.trim();
}

function cssPropertyValues(selector: string, property: string): string[] {
  const values: string[] = [];
  const blocks = CSS_SOURCE.matchAll(
    new RegExp(`${escapeRegExp(selector)}\\s*\\{([^}]*)\\}`, "g"),
  );
  for (const block of blocks) {
    const value = block[1]?.match(
      new RegExp(`(?:^|;)\\s*${property}\\s*:\\s*([^;]+)`),
    )?.[1];
    if (value) values.push(value.trim());
  }
  return values;
}

function parseHex(value: string): Rgb {
  const match = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(value);
  if (!match) throw new Error(`不是六位十六进制颜色：${value}`);
  return [
    Number.parseInt(match[1]!, 16),
    Number.parseInt(match[2]!, 16),
    Number.parseInt(match[3]!, 16),
  ];
}

function resolveCssColor(value: string): Rgb {
  const variable = /^var\((--[\w-]+)\)$/.exec(value)?.[1];
  return parseHex(variable ? cssProperty(":root", variable) : value);
}

function parseRgbaBackground(value: string): Rgb {
  const match = /^rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)$/.exec(
    value,
  );
  if (!match) throw new Error(`不是rgba颜色：${value}`);
  const alpha = Number(match[4]);
  if (alpha < 0 || alpha > 1) throw new Error(`rgba透明度超出范围：${value}`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function relativeLuminance(rgb: Rgb): number {
  const channels = rgb.map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.04045
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return channels[0]! * 0.2126 + channels[1]! * 0.7152 + channels[2]! * 0.0722;
}

function contrastRatio(foreground: Rgb, background: Rgb): number {
  const first = relativeLuminance(foreground);
  const second = relativeLuminance(background);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("白虎与玄武紧凑宠物卡主题", () => {
  it.each([
    ["baihu", ".pet-view--compact[data-pet-species=\"baihu\"]"],
    ["xuanwu", ".pet-view--compact[data-pet-species=\"xuanwu\"]"],
  ] as const)("%s标签小字在实际浅色背景和白底都保留充足对比", (species, cardSelector) => {
    const kickerSelector = `${cardSelector} .pet-kicker`;
    const foreground = parseHex(cssProperty(kickerSelector, "color"));
    const actualBackground = parseRgbaBackground(cssProperty(cardSelector, "background"));

    expect(contrastRatio(foreground, actualBackground), `${species}实际背景对比`).toBeGreaterThanOrEqual(5);
    expect(contrastRatio(foreground, WHITE), `${species}白底对比`).toBeGreaterThanOrEqual(5);
  });
});

describe("目标卡拼音教学文字", () => {
  const targetBackground = resolveCssColor(cssProperty(".target-card", "background"));
  const defaultPinyinColor = cssProperty(".target-pinyin", "color");

  it("默认拼音文字在纸张背景上保持充足对比", () => {
    const ratio = contrastRatio(resolveCssColor(defaultPinyinColor), targetBackground);
    expect(ratio).toBeGreaterThanOrEqual(5);
  });

  it("420px窄屏的长句拼音文字仍保持充足对比", () => {
    expect(CSS_SOURCE).toContain("@media (max-width: 430px)");
    const passageOverrides = cssPropertyValues(
      ".target-word--passage .target-pinyin",
      "color",
    );
    const effectiveColor = passageOverrides.at(-1) ?? defaultPinyinColor;
    const ratio = contrastRatio(resolveCssColor(effectiveColor), targetBackground);
    expect(ratio).toBeGreaterThanOrEqual(5);
  });
});
