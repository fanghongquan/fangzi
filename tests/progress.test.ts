import { describe, expect, it } from "vitest";
import {
  defaultProgress,
  parseProgress,
  recordLevelResult,
  serializeProgress,
} from "../src/core/progress";

describe("本地进度", () => {
  it("损坏或旧版存档安全回到默认值", () => {
    expect(parseProgress("not-json")).toEqual(defaultProgress());
    expect(parseProgress(JSON.stringify({ version: 0 }))).toEqual(defaultProgress());
  });

  it("记录最佳结果并解锁下一关", () => {
    const first = recordLevelResult(defaultProgress(), 1, 2, 91);
    expect(first.unlockedLevel).toBe(2);
    expect(first.levels["1"]).toEqual({ stars: 2, accuracy: 91 });

    const worse = recordLevelResult(first, 1, 1, 82);
    expect(worse.levels["1"]).toEqual({ stars: 2, accuracy: 91 });
  });

  it("存档序列化后可以完整读取", () => {
    const progress = recordLevelResult(defaultProgress(), 1, 3, 99);
    expect(parseProgress(serializeProgress(progress))).toEqual(progress);
  });
});
