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

  it("旧存档已完成第60关时自动解锁第61关且不伪造成绩", () => {
    const stored = JSON.stringify({
      version: 1,
      unlockedLevel: 60,
      recentLevel: 60,
      sound: true,
      levels: { "60": { stars: 2, accuracy: 92 } },
    });

    const migrated = parseProgress(stored);
    expect(migrated.unlockedLevel).toBe(61);
    expect(migrated.levels["60"]).toEqual({ stars: 2, accuracy: 92 });
    expect(migrated.levels["61"]).toBeUndefined();
  });

  it("旧存档已完成第90关时自动解锁第91关且不伪造成绩", () => {
    const stored = JSON.stringify({
      version: 1,
      unlockedLevel: 90,
      recentLevel: 90,
      sound: true,
      levels: { "90": { stars: 3, accuracy: 98 } },
    });

    const migrated = parseProgress(stored);
    expect(migrated.unlockedLevel).toBe(91);
    expect(migrated.levels["90"]).toEqual({ stars: 3, accuracy: 98 });
    expect(migrated.levels["91"]).toBeUndefined();
  });

  it("里程碑关卡为0星时不触发迁移解锁", () => {
    const stored = JSON.stringify({
      version: 1,
      unlockedLevel: 90,
      recentLevel: 90,
      sound: true,
      levels: {
        "30": { stars: 0, accuracy: 0 },
        "60": { stars: 0, accuracy: 81 },
        "90": { stars: 0, accuracy: 100 },
      },
    });

    expect(parseProgress(stored).unlockedLevel).toBe(90);
  });

  it("记录并解析第120关，但通过后不会解锁第121关", () => {
    const before = { ...defaultProgress(), unlockedLevel: 120, recentLevel: 120 };
    const after = recordLevelResult(before, 120, 3, 100);

    expect(after.unlockedLevel).toBe(120);
    expect(after.recentLevel).toBe(120);
    expect(after.levels["120"]).toEqual({ stars: 3, accuracy: 100 });
    expect(parseProgress(serializeProgress(after))).toEqual(after);
  });

  it("解析时钳制异常关卡进度并过滤无效成绩键和值", () => {
    const stored = JSON.stringify({
      version: 1,
      unlockedLevel: 999,
      recentLevel: -8,
      sound: false,
      levels: {
        "0": { stars: 3, accuracy: 100 },
        "1": { stars: 4, accuracy: 100 },
        "2.5": { stars: 2, accuracy: 90 },
        "60": { stars: 2, accuracy: 88 },
        "120": { stars: 1, accuracy: 75 },
        "121": { stars: 3, accuracy: 100 },
      },
    });

    expect(parseProgress(stored)).toEqual({
      version: 1,
      unlockedLevel: 120,
      recentLevel: 1,
      sound: false,
      levels: {
        "60": { stars: 2, accuracy: 88 },
        "120": { stars: 1, accuracy: 75 },
      },
    });
  });
});
