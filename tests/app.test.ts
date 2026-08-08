import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHAPTERS } from "../src/data/chapters";
import { levels } from "../src/data/levels";
import { createTypingApp, type TypingApp } from "../src/app";
import type { SoundController } from "../src/core/sound";

const APP_SOURCE = readFileSync("src/app.ts", "utf8");

function completePinyinLevel(levelId: number): void {
  for (const task of levels[levelId - 1]?.tasks ?? []) {
    for (const key of task.answer) {
      window.dispatchEvent(new KeyboardEvent("keydown", { key }));
    }
  }
}

function completeLevel(levelId: number): void {
  for (const task of levels[levelId - 1]?.tasks ?? []) {
    if (task.mode === "pinyin") {
      for (const key of task.answer) {
        window.dispatchEvent(new KeyboardEvent("keydown", { key }));
      }
      continue;
    }

    const input = document.querySelector<HTMLInputElement>("[data-hanzi-input]")!;
    input.value = task.hanzi;
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

function seedProgress(
  unlockedLevel: number,
  completedLevels: readonly number[] = [],
): void {
  window.localStorage.setItem(
    "hanzi-adventure-progress",
    JSON.stringify({
      version: 1,
      unlockedLevel,
      levels: Object.fromEntries(
        completedLevels.map((levelId) => [String(levelId), { stars: 3, accuracy: 100 }]),
      ),
      sound: true,
      recentLevel: completedLevels.at(-1) ?? unlockedLevel,
    }),
  );
}

describe("中文打字大冒险页面", () => {
  let app: TypingApp;

  beforeEach(() => {
    document.body.innerHTML = '<main id="app"></main>';
    window.localStorage.clear();
    app = createTypingApp(document.querySelector<HTMLElement>("#app")!);
  });

  afterEach(() => app.destroy());

  it("显示全中文首页和明确的开始按钮", () => {
    app.renderHome();
    expect(document.body.textContent).toContain("中文打字大冒险");
    expect(document.body.textContent).toContain("和动物伙伴一起认识汉字、找到拼音字母");
    expect(document.querySelector<HTMLButtonElement>("[data-action='start']")?.textContent).toContain(
      "开始冒险",
    );
  });

  it("新进度在首页展示灵蛋宠物卡", () => {
    app.renderHome();
    expect(document.querySelector(".home-screen [data-pet-stage='egg']")).not.toBeNull();
  });

  it("从篇章配置显示四个按钮，新进度只开放朱雀篇三十关", () => {
    app.renderMap();
    expect(document.querySelectorAll("[data-world]")).toHaveLength(5);
    expect(document.querySelectorAll("[data-level]")).toHaveLength(30);
    expect(
      [...document.querySelectorAll<HTMLButtonElement>("[data-chapter]")].map((button) => ({
        chapter: button.dataset.chapter,
        pressed: button.getAttribute("aria-pressed"),
        disabled: button.disabled,
      })),
    ).toEqual([
      { chapter: "zhuque", pressed: "true", disabled: false },
      { chapter: "qinglong", pressed: "false", disabled: true },
      { chapter: "baihu", pressed: "false", disabled: true },
      { chapter: "xuanwu", pressed: "false", disabled: true },
    ]);
    expect(document.querySelector<HTMLButtonElement>("[data-chapter='zhuque']")?.getAttribute("aria-pressed")).toBe("true");
    expect(document.querySelector<HTMLButtonElement>("[data-chapter='qinglong']")?.disabled).toBe(true);
    for (const chapter of CHAPTERS.slice(1)) {
      expect(document.querySelector(`[data-chapter='${chapter.id}']`)?.textContent).toContain(
        `完成第${chapter.unlockLevel - 1}关后开启`,
      );
    }
    expect(document.querySelector<HTMLButtonElement>("[data-level='1']")?.disabled).toBe(false);
    expect(document.querySelector<HTMLButtonElement>("[data-level='2']")?.disabled).toBe(true);
  });

  it("第61关前禁用白虎篇，第91关前禁用玄武篇", () => {
    app.destroy();
    seedProgress(60);
    app = createTypingApp(document.querySelector<HTMLElement>("#app")!);
    app.renderMap();

    expect(document.querySelector<HTMLButtonElement>("[data-chapter='baihu']")?.disabled).toBe(true);
    expect(document.querySelector<HTMLButtonElement>("[data-chapter='xuanwu']")?.disabled).toBe(true);

    app.destroy();
    seedProgress(90);
    app = createTypingApp(document.querySelector<HTMLElement>("#app")!);
    app.renderMap();

    expect(document.querySelector<HTMLButtonElement>("[data-chapter='baihu']")?.disabled).toBe(false);
    expect(document.querySelector<HTMLButtonElement>("[data-chapter='xuanwu']")?.disabled).toBe(true);
  });

  it("完成朱雀篇的旧存档直接打开青龙篇和第31关", () => {
    app.destroy();
    window.localStorage.setItem(
      "hanzi-adventure-progress",
      JSON.stringify({
        version: 1,
        unlockedLevel: 30,
        levels: { "30": { stars: 2, accuracy: 92 } },
        sound: true,
        recentLevel: 30,
      }),
    );
    app = createTypingApp(document.querySelector<HTMLElement>("#app")!);
    app.renderMap();

    expect(document.querySelector<HTMLButtonElement>("[data-chapter='qinglong']")?.disabled).toBe(false);
    expect(document.querySelector<HTMLButtonElement>("[data-chapter='qinglong']")?.getAttribute("aria-pressed")).toBe("true");
    expect(document.querySelector("[data-pet-species='qinglong'][data-pet-stage='dragon-orb']")).not.toBeNull();
    expect(document.querySelectorAll("[data-level]")).toHaveLength(30);
    expect(document.querySelector<HTMLButtonElement>("[data-level='31']")?.disabled).toBe(false);
    expect(document.querySelector("[data-level='30']")).toBeNull();
  });

  it("完成第60关的旧存档默认打开白虎篇和第61关", () => {
    app.destroy();
    seedProgress(60, [60]);
    app = createTypingApp(document.querySelector<HTMLElement>("#app")!);
    app.renderMap();

    expect(document.querySelector<HTMLButtonElement>("[data-chapter='baihu']")?.disabled).toBe(false);
    expect(document.querySelector<HTMLButtonElement>("[data-chapter='baihu']")?.getAttribute("aria-pressed")).toBe("true");
    expect(document.querySelector("[data-pet-species='baihu'][data-pet-stage='tiger-seal']")).not.toBeNull();
    expect(document.querySelectorAll("[data-level]")).toHaveLength(30);
    expect(document.querySelector<HTMLButtonElement>("[data-level='61']")?.disabled).toBe(false);
    expect(document.querySelector("[data-level='60']")).toBeNull();
  });

  it("完成第90关的旧存档默认打开玄武篇和第91关", () => {
    app.destroy();
    seedProgress(90, [90]);
    app = createTypingApp(document.querySelector<HTMLElement>("#app")!);
    app.renderMap();

    expect(document.querySelector<HTMLButtonElement>("[data-chapter='xuanwu']")?.disabled).toBe(false);
    expect(document.querySelector<HTMLButtonElement>("[data-chapter='xuanwu']")?.getAttribute("aria-pressed")).toBe("true");
    expect(document.querySelector("[data-pet-species='xuanwu'][data-pet-stage='xuanwu-shell']")).not.toBeNull();
    expect(document.querySelectorAll("[data-level]")).toHaveLength(30);
    expect(document.querySelector<HTMLButtonElement>("[data-level='91']")?.disabled).toBe(false);
    expect(document.querySelector("[data-level='90']")).toBeNull();
  });

  it("已解锁时可以在青龙篇和朱雀篇之间切换", () => {
    app.destroy();
    window.localStorage.setItem(
      "hanzi-adventure-progress",
      JSON.stringify({
        version: 1,
        unlockedLevel: 31,
        levels: { "30": { stars: 2, accuracy: 92 } },
        sound: true,
        recentLevel: 31,
      }),
    );
    app = createTypingApp(document.querySelector<HTMLElement>("#app")!);
    app.renderMap();

    document.querySelector<HTMLButtonElement>("[data-chapter='zhuque']")?.click();

    expect(document.querySelector("[data-level='1']")).not.toBeNull();
    expect(document.querySelector("[data-level='31']")).toBeNull();
    expect(document.querySelector("[data-pet-species='zhuque']")).not.toBeNull();
  });

  it("切换白虎篇时只显示本篇第61至90关", () => {
    app.destroy();
    seedProgress(91, [30, 60, 90]);
    app = createTypingApp(document.querySelector<HTMLElement>("#app")!);
    app.renderMap();

    document.querySelector<HTMLButtonElement>("[data-chapter='baihu']")?.click();

    expect(document.querySelectorAll("[data-level]")).toHaveLength(30);
    expect(document.querySelector("[data-level='61']")).not.toBeNull();
    expect(document.querySelector("[data-level='90']")).not.toBeNull();
    expect(document.querySelector("[data-level='60']")).toBeNull();
    expect(document.querySelector("[data-level='91']")).toBeNull();
    expect(document.querySelector("[data-pet-species='baihu']")).not.toBeNull();
    expect(document.querySelector("[data-chapter='baihu']")?.getAttribute("aria-pressed")).toBe("true");
  });

  it("首页展示最新解锁的宠物和此前完整篇章的图鉴徽章", () => {
    app.destroy();
    seedProgress(91, [30, 60, 90]);
    app = createTypingApp(document.querySelector<HTMLElement>("#app")!);
    app.renderHome();

    expect(document.querySelector(".home-screen [data-pet-species='xuanwu']")).not.toBeNull();
    expect(
      [...document.querySelectorAll<HTMLElement>("[data-completed-chapter]")].map(
        (badge) => badge.dataset.completedChapter,
      ),
    ).toEqual(["zhuque", "qinglong", "baihu"]);
    expect(document.body.textContent).toContain("第四篇章 · 玄武镇海");
  });

  it("首页不把只完成部分关卡的篇章当成已完成", () => {
    app.destroy();
    seedProgress(61, [30, 31, 32]);
    app = createTypingApp(document.querySelector<HTMLElement>("#app")!);
    app.renderHome();

    expect(document.querySelector("[data-completed-chapter='zhuque']")).not.toBeNull();
    expect(document.querySelector("[data-completed-chapter='qinglong']")).toBeNull();
    expect(document.querySelector("[data-completed-chapter='baihu']")).toBeNull();
  });

  it("新进度在地图展示灵蛋紧凑卡", () => {
    app.renderMap();
    expect(document.querySelector(".map-screen .pet-view--compact[data-pet-stage='egg']")).not.toBeNull();
  });

  it("首关逐字显示带声调拼音并高亮下一个字母", () => {
    app.startLevel(1);
    expect(document.querySelector(".target-pinyin")?.textContent).toBe("māo");
    expect(document.querySelector(".target-hanzi")?.textContent).toBe("猫");
    expect(document.querySelector(".key--next")?.textContent).toBe("M");
    expect(document.querySelector(".key--next")?.tagName).toBe("BUTTON");
    expect(document.body.textContent).toContain("直接敲拼音字母");
  });

  it("长目标与标点使用精确DOM类，空拼音不渲染占位内容", () => {
    app.startLevel(64);

    const target = document.querySelector(".target-word");
    const punctuationUnits = [
      ...document.querySelectorAll<HTMLElement>(".target-unit--punctuation"),
    ];
    expect(target?.classList.contains("target-word--long")).toBe(true);
    expect(target?.classList.contains("target-word--passage")).toBe(false);
    expect(punctuationUnits.map((unit) => unit.textContent?.trim())).toEqual(["，", "。"]);
    expect(punctuationUnits.every((unit) => unit.querySelector(".target-pinyin") === null)).toBe(true);
    expect(document.querySelectorAll(".target-unit")).toHaveLength(10);
  });

  it("超过十个字符的目标使用可换行段落类", () => {
    app.startLevel(92);

    const target = document.querySelector(".target-word");
    expect(target?.classList.contains("target-word--long")).toBe(true);
    expect(target?.classList.contains("target-word--passage")).toBe(true);
    expect(document.querySelectorAll(".target-unit")).toHaveLength(11);
    expect(document.querySelector(".target-unit--punctuation .target-hanzi")?.textContent).toBe("。");
  });

  it("新进度在游戏标题展示当前灵蛋头像", () => {
    app.startLevel(1);
    expect(document.querySelector(".play-screen .level-heading [role='img'][aria-label='当前宠物：灵蛋']")).not.toBeNull();
  });

  it("游戏头像按关卡分别显示朱雀、青龙、白虎和玄武", () => {
    app.startLevel(1);
    expect(document.querySelector(".play-screen [data-pet-species='zhuque']")).not.toBeNull();

    app.startLevel(31);
    expect(document.querySelector(".play-screen [data-pet-species='qinglong'][data-pet-stage='dragon-orb']")).not.toBeNull();

    app.startLevel(61);
    expect(document.querySelector(".play-screen [data-pet-species='baihu'][data-pet-stage='tiger-seal']")).not.toBeNull();

    app.startLevel(91);
    expect(document.querySelector(".play-screen [data-pet-species='xuanwu'][data-pet-stage='xuanwu-shell']")).not.toBeNull();
  });

  it("手机和平板可以点按屏幕键盘完成拼音输入", () => {
    app.startLevel(1);
    document.querySelector<HTMLButtonElement>(".key--next")?.click();
    expect(document.querySelector(".answer-track b")?.textContent).toBe("m");
    expect(document.querySelector(".key--next")?.textContent).toBe("A");
  });

  it("页面切换时回到顶部，避免标题栏被上一页滚动位置裁掉", () => {
    document.documentElement.scrollTop = 160;
    document.body.scrollTop = 160;
    app.startLevel(1);
    expect(document.documentElement.scrollTop).toBe(0);
    expect(document.body.scrollTop).toBe(0);
  });

  it("拼音输入完成整关后显示结算并保存进度", () => {
    app.startLevel(1);
    completePinyinLevel(1);
    expect(document.body.textContent).toContain("闯关成功");
    expect(JSON.parse(window.localStorage.getItem("hanzi-adventure-progress") ?? "{}").unlockedLevel).toBe(
      2,
    );
  });

  it("完成第3关跨过成长门槛时庆祝宠物进化并展示新阶段", () => {
    app.destroy();
    window.localStorage.setItem(
      "hanzi-adventure-progress",
      JSON.stringify({
        version: 1,
        unlockedLevel: 3,
        levels: {
          "1": { stars: 2, accuracy: 90 },
          "2": { stars: 2, accuracy: 90 },
        },
        sound: true,
        recentLevel: 2,
      }),
    );
    app = createTypingApp(document.querySelector<HTMLElement>("#app")!);

    app.startLevel(3);
    completePinyinLevel(3);

    const petResult = document.querySelector(".pet-result");
    expect(petResult).not.toBeNull();
    expect(document.querySelector(".pet-result.pet-evolution")).not.toBeNull();
    expect(document.querySelector(".pet-result [data-pet-stage='cracked-egg']")).not.toBeNull();
    expect(petResult!.textContent).toContain("宠物进化！");
    expect(petResult!.textContent).toContain("裂纹灵蛋");
  });

  it("首次通关只提示成长值增加，不显示进化庆祝", () => {
    app.startLevel(1);
    completePinyinLevel(1);

    const petResult = document.querySelector(".pet-result");
    expect(petResult).not.toBeNull();
    expect(petResult!.textContent).toContain("成长值 +1");
    expect(petResult!.textContent).not.toContain("宠物进化！");
    expect(document.querySelector(".pet-evolution")).toBeNull();
  });

  it("重玩已通关关卡提示不会重复增长", () => {
    app.startLevel(1);
    completePinyinLevel(1);
    document.querySelector<HTMLButtonElement>("[data-action='replay']")?.click();
    completePinyinLevel(1);

    const petResult = document.querySelector(".pet-result");
    expect(petResult).not.toBeNull();
    expect(petResult!.textContent).toContain("本关已经通关过");
    expect(petResult!.textContent).not.toContain("成长值 +1");
    expect(
      Object.keys(
        JSON.parse(window.localStorage.getItem("hanzi-adventure-progress") ?? "{}").levels ?? {},
      ),
    ).toHaveLength(1);
  });

  it("首次通关第31关增加青龙成长值", () => {
    app.startLevel(31);
    completePinyinLevel(31);

    expect(document.querySelector(".pet-result [data-pet-species='qinglong']")).not.toBeNull();
    expect(document.querySelector(".pet-result")?.textContent).toContain("青龙成长值 +1");
    expect(
      JSON.parse(window.localStorage.getItem("hanzi-adventure-progress") ?? "{}").levels?.["31"],
    ).toEqual({ stars: 3, accuracy: 100 });
  });

  it("完成第33关时青龙珠进化为裂纹龙珠", () => {
    app.destroy();
    window.localStorage.setItem(
      "hanzi-adventure-progress",
      JSON.stringify({
        version: 1,
        unlockedLevel: 33,
        levels: {
          "30": { stars: 3, accuracy: 100 },
          "31": { stars: 3, accuracy: 100 },
          "32": { stars: 3, accuracy: 100 },
        },
        sound: false,
        recentLevel: 32,
      }),
    );
    app = createTypingApp(document.querySelector<HTMLElement>("#app")!);

    app.startLevel(33);
    completePinyinLevel(33);

    expect(document.querySelector(".pet-result.pet-evolution")?.textContent).toContain(
      "青龙进化！",
    );
    expect(
      document.querySelector(
        ".pet-result [data-pet-species='qinglong'][data-pet-stage='cracked-dragon-orb']",
      ),
    ).not.toBeNull();
  });

  it("完成第30关时提示青龙篇开启并可进入下一关", () => {
    app.destroy();
    window.localStorage.setItem(
      "hanzi-adventure-progress",
      JSON.stringify({
        version: 1,
        unlockedLevel: 30,
        levels: {},
        sound: true,
        recentLevel: 29,
      }),
    );
    app = createTypingApp(document.querySelector<HTMLElement>("#app")!);

    app.startLevel(30);
    completeLevel(30);

    expect(document.body.textContent).toContain("新的篇章已开启：青龙云海");
    expect(document.body.textContent).toContain("下一关会遇见青龙珠，一起照顾它吧！");
    expect(document.querySelector(".chapter-unlock")?.getAttribute("data-chapter")).toBe("qinglong");
    expect(document.querySelector<HTMLButtonElement>("[data-action='next']")).not.toBeNull();
  });

  it.each([
    [60, "baihu", "新的篇章已开启：白虎雪岭", "下一关会遇见白虎印，陪它勇敢长大吧！"],
    [90, "xuanwu", "新的篇章已开启：玄武海境", "下一关会遇见玄武灵甲，陪它探索大海吧！"],
  ] as const)("首次通关第%i关时显示%s解锁信息和下一关", (levelId, chapter, title, hint) => {
    app.destroy();
    seedProgress(levelId);
    app = createTypingApp(document.querySelector<HTMLElement>("#app")!);

    app.startLevel(levelId);
    completeLevel(levelId);

    const unlock = document.querySelector<HTMLElement>(`.chapter-unlock[data-chapter='${chapter}']`);
    expect(unlock?.textContent).toContain(title);
    expect(unlock?.textContent).toContain(hint);
    expect(document.querySelector<HTMLButtonElement>("[data-action='next']")).not.toBeNull();
  });

  it("重玩已通关的篇章末关不会重复显示解锁信息", () => {
    app.destroy();
    seedProgress(61, [60]);
    app = createTypingApp(document.querySelector<HTMLElement>("#app")!);

    app.startLevel(60);
    completeLevel(60);

    expect(document.querySelector(".chapter-unlock")).toBeNull();
    expect(document.querySelector<HTMLButtonElement>("[data-action='next']")).not.toBeNull();
  });

  it("最终关完成后显示派生的总关数且不再显示下一关", () => {
    const finalLevel = CHAPTERS[CHAPTERS.length - 1]!.levelEnd;
    app.destroy();
    seedProgress(finalLevel);
    app = createTypingApp(document.querySelector<HTMLElement>("#app")!);

    app.startLevel(finalLevel);
    completeLevel(finalLevel);

    expect(document.body.textContent).toContain("四象守护全部觉醒");
    expect(document.body.textContent).toContain(`你完成了全部${finalLevel}关`);
    expect(document.querySelector<HTMLButtonElement>("[data-action='next']")).toBeNull();
  });

  it("中文输入法组合期间不误判，候选字上屏后完成任务", () => {
    app.startLevel(4);
    const input = document.querySelector<HTMLInputElement>("[data-hanzi-input]")!;
    input.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
    input.value = "大";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(document.querySelector("[data-task-progress]")?.textContent).toContain("1 / 4");
    input.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true }));
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(document.querySelector("[data-task-progress]")?.textContent).toContain("2 / 4");
    expect(document.querySelector("[data-feedback]")?.textContent).not.toContain("还不对");
  });
});

describe("打字声音反馈", () => {
  let app: TypingApp | undefined;
  let sound: SoundController;

  beforeEach(() => {
    document.body.innerHTML = '<main id="app"></main>';
    window.localStorage.clear();
    sound = {
      playKey: vi.fn(),
      playLevelComplete: vi.fn(),
      setEnabled: vi.fn(),
      destroy: vi.fn(),
    };
    app = createTypingApp(
      document.querySelector<HTMLElement>("#app")!,
      window.localStorage,
      sound,
    );
  });

  afterEach(() => app?.destroy());

  it("拼音物理键对正确和错误输入各播放一次对应反馈", () => {
    app!.startLevel(1);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "m" }));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "x" }));

    expect(sound.playKey).toHaveBeenCalledTimes(2);
    expect(sound.playKey).toHaveBeenNthCalledWith(1, "correct");
    expect(sound.playKey).toHaveBeenNthCalledWith(2, "wrong");
  });

  it("拼音页只让可发声但未接受的物理键播放中性反馈", () => {
    app!.startLevel(1);

    for (const key of [" ", "1", "中", "，", "Backspace", "Enter"]) {
      window.dispatchEvent(new KeyboardEvent("keydown", { key }));
    }

    expect(sound.playKey).toHaveBeenCalledTimes(6);
    expect(sound.playKey).toHaveBeenCalledWith("neutral");
    expect(document.querySelector(".answer-track b")?.textContent).toBe("");
  });

  it("忽略长按、修饰键组合和非打字键，且长按不会推进拼音", () => {
    app!.startLevel(1);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "m", repeat: true }));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "m", ctrlKey: true }));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "m", altKey: true }));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "m", metaKey: true }));
    for (const key of ["Shift", "Tab"]) {
      window.dispatchEvent(new KeyboardEvent("keydown", { key }));
    }

    expect(sound.playKey).not.toHaveBeenCalled();
    expect(document.querySelector(".answer-track b")?.textContent).toBe("");

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(sound.playKey).not.toHaveBeenCalled();
    expect(document.querySelector(".map-screen")).not.toBeNull();
  });

  it("屏幕键复用拼音处理且只播放一次反馈", () => {
    app!.startLevel(1);

    document.querySelector<HTMLButtonElement>(".key--next")?.click();

    expect(sound.playKey).toHaveBeenCalledTimes(1);
    expect(sound.playKey).toHaveBeenCalledWith("correct");
  });

  it("按钮上的回车和空格冒泡不发声，按钮点击仍只走自身动作", () => {
    app!.startLevel(1);
    const mapButton = document.querySelector<HTMLButtonElement>("[data-action='map']")!;

    for (const key of ["Enter", " "]) {
      mapButton.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key }));
    }

    expect(sound.playKey).not.toHaveBeenCalled();
    expect(document.querySelector(".play-screen")).not.toBeNull();

    mapButton.click();
    expect(sound.playKey).not.toHaveBeenCalled();
    expect(document.querySelector(".map-screen")).not.toBeNull();
  });

  it("屏幕字母按钮及其子元素的回车和空格冒泡不会和点击反馈双响", () => {
    app!.startLevel(1);
    const keyButton = document.querySelector<HTMLButtonElement>(".key--next")!;
    const child = document.createElement("span");
    keyButton.append(child);

    for (const key of ["Enter", " "]) {
      keyButton.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key }));
      child.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key }));
    }

    expect(sound.playKey).not.toHaveBeenCalled();
    expect(document.querySelector(".answer-track b")?.textContent).toBe("");

    keyButton.click();
    expect(sound.playKey).toHaveBeenCalledTimes(1);
    expect(sound.playKey).toHaveBeenCalledWith("correct");
  });

  it.each([
    ["回车", "Enter"],
    ["空格", " "],
  ])("错误屏幕键的首个%s允许一次点击，repeat激活被取消", (_label, key) => {
    app!.startLevel(1);
    const wrongKeyButton = document.querySelector<HTMLButtonElement>("[data-key='a']")!;
    wrongKeyButton.focus();

    const initialKeydown = new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      key,
    });
    wrongKeyButton.dispatchEvent(initialKeydown);
    if (!initialKeydown.defaultPrevented) wrongKeyButton.click();

    const repeatedKeydown = new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      key,
      repeat: true,
    });
    wrongKeyButton.dispatchEvent(repeatedKeydown);
    if (!repeatedKeydown.defaultPrevented) wrongKeyButton.click();

    expect(initialKeydown.defaultPrevented).toBe(false);
    expect(sound.playKey).toHaveBeenCalledTimes(1);
    expect(sound.playKey).toHaveBeenCalledWith("wrong");
    expect(repeatedKeydown.defaultPrevented).toBe(true);
    expect(document.querySelector(".answer-track b")?.textContent).toBe("");
  });

  it("错误屏幕键获得焦点后，物理字母仍推进拼音并只发一次正确音", () => {
    app!.startLevel(1);
    const wrongKeyButton = document.querySelector<HTMLButtonElement>("[data-key='a']")!;
    wrongKeyButton.focus();

    wrongKeyButton.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "m" }));

    expect(document.querySelector(".answer-track b")?.textContent).toBe("m");
    expect(sound.playKey).toHaveBeenCalledTimes(1);
    expect(sound.playKey).toHaveBeenCalledWith("correct");
  });

  it("屏幕键获得焦点后 Backspace 仍走物理打字中性反馈", () => {
    app!.startLevel(1);
    const keyButton = document.querySelector<HTMLButtonElement>("[data-key='a']")!;
    keyButton.focus();

    keyButton.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "Backspace" }));

    expect(document.querySelector(".answer-track b")?.textContent).toBe("");
    expect(sound.playKey).toHaveBeenCalledTimes(1);
    expect(sound.playKey).toHaveBeenCalledWith("neutral");
  });

  it.each([
    ["返回", "[data-action='map']"],
    ["声音", "[data-action='sound']"],
  ])("%s按钮获得焦点后 Escape 仍返回地图且不发声", (_label, selector) => {
    app!.startLevel(1);
    const button = document.querySelector<HTMLButtonElement>(selector)!;
    button.focus();

    button.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key: "Escape" }));

    expect(document.querySelector(".map-screen")).not.toBeNull();
    expect(sound.playKey).not.toHaveBeenCalled();
  });

  it("汉字模式只给可发声物理键播放中性反馈", () => {
    app!.startLevel(4);

    for (const key of ["a", " ", "1", "中", "，", "Backspace", "Enter"]) {
      window.dispatchEvent(new KeyboardEvent("keydown", { key }));
    }
    for (const key of ["Shift", "Tab"]) {
      window.dispatchEvent(new KeyboardEvent("keydown", { key }));
    }

    expect(sound.playKey).toHaveBeenCalledTimes(7);
    expect(vi.mocked(sound.playKey).mock.calls).toEqual(
      Array.from({ length: 7 }, () => ["neutral"]),
    );
  });

  it("中文输入法物理键发声后，组合上屏不重复播放", () => {
    app!.startLevel(4);
    const input = document.querySelector<HTMLInputElement>("[data-hanzi-input]")!;

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "d" }));
    input.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
    input.value = "大";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true }));
    input.dispatchEvent(new Event("input", { bubbles: true }));

    expect(sound.playKey).toHaveBeenCalledTimes(1);
    expect(sound.playKey).toHaveBeenCalledWith("neutral");
    expect(document.querySelector("[data-task-progress]")?.textContent).toContain("2 / 4");
  });

  it("成功通关只播放一次通关反馈", () => {
    app!.startLevel(1);
    completePinyinLevel(1);

    expect(document.body.textContent).toContain("闯关成功");
    expect(sound.playLevelComplete).toHaveBeenCalledTimes(1);
  });

  it("未达到正确率门槛时不播放通关反馈", () => {
    app!.startLevel(1);
    for (let index = 0; index < 100; index += 1) {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "x" }));
    }
    completePinyinLevel(1);

    expect(document.body.textContent).toContain("再试一次");
    const accuracy = Number.parseInt(
      document.querySelector<HTMLElement>(".result-data div:first-child b")?.textContent ?? "100",
      10,
    );
    expect(accuracy).toBeLessThan(80);
    expect(document.querySelector(".result-stars")?.getAttribute("aria-label")).toBe("获得0颗星");
    expect(sound.playLevelComplete).not.toHaveBeenCalled();
    expect(window.localStorage.getItem("hanzi-adventure-progress")).toBeNull();

    document.querySelector<HTMLButtonElement>("[data-action='map']")?.click();
    expect(document.querySelector<HTMLButtonElement>("[data-level='2']")?.disabled).toBe(true);
  });

  it("注入声音控制器时立即同步静音存档且首键仍由应用路由", () => {
    app!.destroy();
    app = undefined;
    window.localStorage.setItem(
      "hanzi-adventure-progress",
      JSON.stringify({
        version: 1,
        unlockedLevel: 1,
        levels: {},
        sound: false,
        recentLevel: 1,
      }),
    );
    sound = {
      playKey: vi.fn(),
      playLevelComplete: vi.fn(),
      setEnabled: vi.fn(),
      destroy: vi.fn(),
    };

    app = createTypingApp(
      document.querySelector<HTMLElement>("#app")!,
      window.localStorage,
      sound,
    );
    app.startLevel(1);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "m" }));

    expect(sound.setEnabled).toHaveBeenCalledTimes(1);
    expect(sound.setEnabled).toHaveBeenCalledWith(false);
    expect(sound.playKey).toHaveBeenCalledWith("correct");
  });

  it("声音按钮同步控制器状态并立即保存", () => {
    document.querySelector<HTMLButtonElement>("[data-action='sound']")?.click();

    expect(sound.setEnabled).toHaveBeenLastCalledWith(false);
    expect(JSON.parse(window.localStorage.getItem("hanzi-adventure-progress") ?? "{}").sound).toBe(
      false,
    );

    document.querySelector<HTMLButtonElement>("[data-action='sound']")?.click();
    expect(sound.setEnabled).toHaveBeenLastCalledWith(true);
    expect(JSON.parse(window.localStorage.getItem("hanzi-adventure-progress") ?? "{}").sound).toBe(
      true,
    );
  });

  it("销毁应用时销毁声音控制器一次", () => {
    const currentSound = sound;

    app!.destroy();
    app!.destroy();
    app = undefined;

    expect(currentSound.destroy).toHaveBeenCalledTimes(1);
  });
});

describe("四篇章界面源码契约", () => {
  it("锁定提示只由篇章解锁关卡推导", () => {
    expect(APP_SOURCE).toContain("chapter.unlockLevel - 1");
    expect(APP_SOURCE).not.toContain("chapter.levelStart - 1");
  });

  it("终章总关数使用篇章配置派生的MAX_LEVEL", () => {
    expect(APP_SOURCE).toContain('const MAX_LEVEL = CHAPTERS[CHAPTERS.length - 1]!.levelEnd');
    expect(APP_SOURCE).toContain('你完成了全部${MAX_LEVEL}关');
    expect(APP_SOURCE).not.toContain("全部120关");
  });

  it("宠物名称进入结算HTML前会被转义", () => {
    expect(APP_SOURCE).toContain("const petName = escapeHtml(afterPet.species.name)");
  });
});
