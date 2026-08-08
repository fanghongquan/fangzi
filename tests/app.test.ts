import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { levels } from "../src/data/levels";
import { createTypingApp, type TypingApp } from "../src/app";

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

  it("新进度只显示朱雀篇三十关，青龙篇尚未解锁", () => {
    app.renderMap();
    expect(document.querySelectorAll("[data-world]")).toHaveLength(5);
    expect(document.querySelectorAll("[data-level]")).toHaveLength(30);
    expect(document.querySelector<HTMLButtonElement>("[data-chapter='zhuque']")?.getAttribute("aria-pressed")).toBe("true");
    expect(document.querySelector<HTMLButtonElement>("[data-chapter='qinglong']")?.disabled).toBe(true);
    expect(document.querySelector<HTMLButtonElement>("[data-level='1']")?.disabled).toBe(false);
    expect(document.querySelector<HTMLButtonElement>("[data-level='2']")?.disabled).toBe(true);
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

  it("新进度在游戏标题展示当前灵蛋头像", () => {
    app.startLevel(1);
    expect(document.querySelector(".play-screen .level-heading [role='img'][aria-label='当前宠物：灵蛋']")).not.toBeNull();
  });

  it("朱雀关卡显示朱雀，青龙关卡显示青龙", () => {
    app.startLevel(1);
    expect(document.querySelector(".play-screen [data-pet-species='zhuque']")).not.toBeNull();

    app.startLevel(31);
    expect(document.querySelector(".play-screen [data-pet-species='qinglong'][data-pet-stage='dragon-orb']")).not.toBeNull();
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
    expect(document.querySelector<HTMLButtonElement>("[data-action='next']")).not.toBeNull();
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
