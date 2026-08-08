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

  it("旧存档已完成第30关时自动解锁第31关", () => {
    const stored = JSON.stringify({
      version: 1,
      unlockedLevel: 30,
      recentLevel: 30,
      sound: true,
      levels: { "30": { stars: 2, accuracy: 92 } },
    });

    expect(parseProgress(stored).unlockedLevel).toBe(31);
  });

  it("保留31到60关并且不会解锁第61关", () => {
    const before = { ...defaultProgress(), unlockedLevel: 60, recentLevel: 60 };
    const after = recordLevelResult(before, 60, 3, 100);

    expect(after.unlockedLevel).toBe(60);
    expect(after.levels["60"]).toEqual({ stars: 3, accuracy: 100 });
    expect(parseProgress(serializeProgress(after))).toEqual(after);
  });
});
