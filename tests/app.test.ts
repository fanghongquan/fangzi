import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { levels } from "../src/data/levels";
import { createTypingApp, type TypingApp } from "../src/app";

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

  it("地图包含五个世界和三十关，未解锁关卡不可点击", () => {
    app.renderMap();
    expect(document.querySelectorAll("[data-world]")).toHaveLength(5);
    expect(document.querySelectorAll("[data-level]")).toHaveLength(30);
    expect(document.querySelector<HTMLButtonElement>("[data-level='1']")?.disabled).toBe(false);
    expect(document.querySelector<HTMLButtonElement>("[data-level='2']")?.disabled).toBe(true);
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
    for (const task of levels[0]?.tasks ?? []) {
      for (const key of task.answer) {
        window.dispatchEvent(new KeyboardEvent("keydown", { key }));
      }
    }
    expect(document.body.textContent).toContain("闯关成功");
    expect(JSON.parse(window.localStorage.getItem("hanzi-adventure-progress") ?? "{}").unlockedLevel).toBe(
      2,
    );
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
