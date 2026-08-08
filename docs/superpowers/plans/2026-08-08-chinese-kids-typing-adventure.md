# 儿童中文打字冒险 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在现有 GitHub Pages 地址上交付一个适合一年级升二年级儿童的全中文动物冒险打字游戏，包含拼音字母关、汉字输入法关、逐字拼音、三十关和本地进度。

**Architecture:** 使用 Vite + TypeScript 构建无后端单页应用。把关卡数据、拼音规范化、输入判定、评分、进度存储和界面渲染分开；纯逻辑由 Vitest 覆盖，关键用户流程由 Playwright 覆盖，构建产物写入现有 `docs/` 发布目录。

**Tech Stack:** TypeScript, Vite, Vitest, Playwright, 原生 DOM/CSS, localStorage

---

## 文件结构

- `package.json`：脚本和开发依赖。
- `tsconfig.json`：浏览器 TypeScript 配置。
- `vite.config.ts`：`/fangzi/` 基础路径和 `docs/` 构建目录。
- `index.html`：应用入口和中文元数据。
- `src/types.ts`：关卡、任务、进度和结果类型。
- `src/data/levels.ts`：五个世界、三十关和逐字拼音数据。
- `src/core/pinyin.ts`：声调拼音规范化与逐字展示模型。
- `src/core/input.ts`：拼音按键和中文输入法组合判定。
- `src/core/scoring.ts`：准确率、星级和通关计算。
- `src/core/progress.ts`：本地进度校验、迁移和更新。
- `src/app.ts`：页面状态和游戏流程。
- `src/style.css`：儿童视觉、动画、键盘和响应式布局。
- `tests/*.test.ts`：纯逻辑和数据测试。
- `e2e/adventure.spec.ts`：真实浏览器关键流程。

### Task 1: 建立可测试的项目骨架与拼音规则

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/types.ts`
- Create: `src/core/pinyin.ts`
- Test: `tests/pinyin.test.ts`

- [ ] **Step 1: 写拼音规范化失败测试**

```ts
import { describe, expect, it } from "vitest";
import { normalizePinyin, pairHanziWithPinyin } from "../src/core/pinyin";

describe("拼音", () => {
  it("去除声调和空格并把 ü 转为 v", () => {
    expect(normalizePinyin("lǜ sè")).toBe("lvse");
  });

  it("逐字配对汉字和拼音", () => {
    expect(pairHanziWithPinyin("苹果", ["píng", "guǒ"])).toEqual([
      { hanzi: "苹", pinyin: "píng" },
      { hanzi: "果", pinyin: "guǒ" },
    ]);
  });
});
```

- [ ] **Step 2: 运行测试并确认因为模块不存在而失败**

Run: `npm test -- tests/pinyin.test.ts`
Expected: FAIL，提示无法找到 `src/core/pinyin.ts` 或导出函数。

- [ ] **Step 3: 实现最小拼音逻辑**

```ts
const toneMap: Record<string, string> = {
  ā: "a", á: "a", ǎ: "a", à: "a",
  ē: "e", é: "e", ě: "e", è: "e",
  ī: "i", í: "i", ǐ: "i", ì: "i",
  ō: "o", ó: "o", ǒ: "o", ò: "o",
  ū: "u", ú: "u", ǔ: "u", ù: "u",
  ǖ: "v", ǘ: "v", ǚ: "v", ǜ: "v", ü: "v",
};

export function normalizePinyin(value: string): string {
  return [...value.toLowerCase()].map((char) => toneMap[char] ?? char)
    .join("").replace(/[^a-z]/g, "");
}

export function pairHanziWithPinyin(hanzi: string, pinyin: string[]) {
  if ([...hanzi].length !== pinyin.length) throw new Error("汉字与拼音数量不一致");
  return [...hanzi].map((char, index) => ({ hanzi: char, pinyin: pinyin[index] }));
}
```

- [ ] **Step 4: 运行测试并确认通过**

Run: `npm test -- tests/pinyin.test.ts`
Expected: 2 tests passed。

- [ ] **Step 5: 提交骨架和拼音逻辑**

```bash
git add package.json tsconfig.json vite.config.ts index.html src/types.ts src/core/pinyin.ts tests/pinyin.test.ts
git commit -m "feat: add tested pinyin foundation"
```

### Task 2: 建立三十关适龄词库并验证数据

**Files:**
- Create: `src/data/levels.ts`
- Test: `tests/levels.test.ts`

- [ ] **Step 1: 写关卡合同失败测试**

```ts
import { expect, test } from "vitest";
import { levels, worlds } from "../src/data/levels";
import { normalizePinyin } from "../src/core/pinyin";

test("五个世界各六关且编号连续", () => {
  expect(worlds).toHaveLength(5);
  expect(levels).toHaveLength(30);
  expect(levels.map((level) => level.id)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
  for (const world of worlds) expect(levels.filter((level) => level.worldId === world.id)).toHaveLength(6);
});

test("每个词条都能逐字显示并生成合法键盘答案", () => {
  for (const level of levels) for (const task of level.tasks) {
    expect([...task.hanzi]).toHaveLength(task.pinyin.length);
    expect(normalizePinyin(task.pinyin.join(""))).toMatch(/^[a-z]+$/);
  }
});
```

- [ ] **Step 2: 运行测试并确认关卡模块不存在**

Run: `npm test -- tests/levels.test.ts`
Expected: FAIL，提示无法找到 `src/data/levels.ts`。

- [ ] **Step 3: 实现五世界与三十关数据**

每关使用显式 `tasks` 数组：

```ts
export const worlds = [
  { id: "forest", name: "森林", animal: "🐼", color: "#58a66a" },
  { id: "ocean", name: "海洋", animal: "🐬", color: "#4a9bd8" },
  { id: "sky", name: "天空", animal: "🦜", color: "#7a8fe8" },
  { id: "snow", name: "雪山", animal: "🐧", color: "#79a9bb" },
  { id: "space", name: "太空", animal: "🐰", color: "#8b72d9" },
] as const;

const task = (hanzi: string, pinyin: string[], mode: "pinyin" | "hanzi") => ({
  hanzi, pinyin, mode, answer: mode === "pinyin" ? normalizePinyin(pinyin.join("")) : hanzi,
});

export const levels: Level[] = [
  { id: 1, worldId: "forest", title: "认识小动物", tasks: [
    task("猫", ["māo"], "pinyin"), task("狗", ["gǒu"], "pinyin"),
    task("鸟", ["niǎo"], "pinyin"), task("鱼", ["yú"], "pinyin"),
  ] },
];
```

按以下固定矩阵完整写入 30 关；每项同时写出逐字带调拼音，挑战关前半任务使用 `pinyin`、后半使用 `hanzi`：

| 关卡 | 标题 | 词目 |
|---|---|---|
| 1 | 认识小动物 | 猫、狗、鸟、鱼 |
| 2 | 森林朋友 | 小猫、小狗、小鸟、小鱼 |
| 3 | 快乐森林 | 白兔、熊猫、松鼠、花鹿 |
| 4 | 汉字小路 | 大、小、上、下 |
| 5 | 动物之家 | 小猫、小狗、白兔、熊猫 |
| 6 | 熊猫挑战 | 山、林、竹、叶、小鸟、白兔 |
| 7 | 海边发现 | 水、云、雨、风 |
| 8 | 海洋朋友 | 海马、海星、白鲸、海豚 |
| 9 | 蓝色海洋 | 蓝天、白云、大海、浪花 |
| 10 | 汉字小船 | 水、雨、风、云 |
| 11 | 海洋汉字 | 海马、海星、白鲸、海豚 |
| 12 | 海豚挑战 | 蓝天、白云、大海、浪花 |
| 13 | 天空起飞 | 日、月、星、空 |
| 14 | 飞行朋友 | 小鸟、白鹤、燕子、老鹰 |
| 15 | 天空景色 | 太阳、月亮、星星、彩虹 |
| 16 | 汉字云梯 | 日、月、星、空 |
| 17 | 天空汉字 | 太阳、月亮、星星、彩虹 |
| 18 | 小鸟挑战 | 蓝天、白云、春风、细雨 |
| 19 | 雪山脚下 | 冰、雪、山、石 |
| 20 | 温暖伙伴 | 企鹅、雪人、火炉、手套 |
| 21 | 冬天来了 | 大雪、冰山、雪花、寒风 |
| 22 | 汉字雪道 | 冰、雪、山、石 |
| 23 | 雪山汉字 | 企鹅、雪人、火炉、手套 |
| 24 | 企鹅挑战 | 大雪、冰山、雪花、寒风 |
| 25 | 太空出发 | 天、地、光、球 |
| 26 | 太空朋友 | 地球、月球、星球、飞船 |
| 27 | 宇宙旅行 | 星空、火箭、太空、宇宙 |
| 28 | 汉字星路 | 天、地、光、球 |
| 29 | 太空汉字 | 地球、月球、星球、飞船 |
| 30 | 兔子挑战 | 星空、火箭、太空、宇宙 |

- [ ] **Step 4: 运行数据测试并修正所有不一致词条**

Run: `npm test -- tests/levels.test.ts`
Expected: 2 tests passed，30 关全部通过合同。

- [ ] **Step 5: 提交关卡数据**

```bash
git add src/data/levels.ts tests/levels.test.ts
git commit -m "feat: add thirty child-friendly levels"
```

### Task 3: 评分、解锁和本地进度

**Files:**
- Create: `src/core/scoring.ts`
- Create: `src/core/progress.ts`
- Test: `tests/scoring.test.ts`
- Test: `tests/progress.test.ts`

- [ ] **Step 1: 写评分与损坏存档失败测试**

```ts
expect(calculateAccuracy(8, 10)).toBe(80);
expect(starsForAccuracy(80)).toBe(1);
expect(starsForAccuracy(90)).toBe(2);
expect(starsForAccuracy(97)).toBe(3);
expect(parseProgress("not-json")).toEqual(defaultProgress());
expect(recordLevelResult(defaultProgress(), 1, 3, 97).unlockedLevel).toBe(2);
```

- [ ] **Step 2: 运行测试并确认缺少实现**

Run: `npm test -- tests/scoring.test.ts tests/progress.test.ts`
Expected: FAIL，提示评分和进度函数不存在。

- [ ] **Step 3: 实现评分与版本化进度**

```ts
export const calculateAccuracy = (correct: number, total: number) =>
  total === 0 ? 100 : Math.round((correct / total) * 100);
export const starsForAccuracy = (accuracy: number) => accuracy >= 97 ? 3 : accuracy >= 90 ? 2 : accuracy >= 80 ? 1 : 0;
export const canPass = (accuracy: number) => accuracy >= 80;

export const defaultProgress = (): Progress => ({ version: 1, unlockedLevel: 1, levels: {}, sound: true, recentLevel: 1 });
export function parseProgress(raw: string | null): Progress {
  try { return validateProgress(JSON.parse(raw ?? "null")); } catch { return defaultProgress(); }
}
```

- [ ] **Step 4: 运行评分和进度测试**

Run: `npm test -- tests/scoring.test.ts tests/progress.test.ts`
Expected: all tests passed。

- [ ] **Step 5: 提交评分和进度模块**

```bash
git add src/core/scoring.ts src/core/progress.ts tests/scoring.test.ts tests/progress.test.ts
git commit -m "feat: add scoring and safe local progress"
```

### Task 4: 输入法与拼音按键控制

**Files:**
- Create: `src/core/input.ts`
- Test: `tests/input.test.ts`

- [ ] **Step 1: 写拼音按键和组合输入失败测试**

```ts
expect(applyPinyinKey("ping", 0, "p")).toEqual({ index: 1, correct: true, ignored: false });
expect(applyPinyinKey("ping", 1, "x")).toEqual({ index: 1, correct: false, ignored: false });
expect(applyPinyinKey("ping", 1, "Shift").ignored).toBe(true);
expect(evaluateHanziInput("苹", "苹果", true).status).toBe("composing");
expect(evaluateHanziInput("苹果", "苹果", false).status).toBe("complete");
expect(evaluateHanziInput("平", "苹果", false).status).toBe("incorrect");
```

- [ ] **Step 2: 运行测试并确认失败原因是缺少输入模块**

Run: `npm test -- tests/input.test.ts`
Expected: FAIL，提示无法找到导出函数。

- [ ] **Step 3: 实现纯输入判定函数**

```ts
export function applyPinyinKey(answer: string, index: number, key: string) {
  if (!/^[a-z]$/i.test(key)) return { index, correct: false, ignored: true };
  const correct = answer[index] === key.toLowerCase();
  return { index: correct ? index + 1 : index, correct, ignored: false };
}

export function evaluateHanziInput(value: string, target: string, composing: boolean) {
  if (composing) return { status: "composing" as const };
  if (value === target) return { status: "complete" as const };
  if (target.startsWith(value)) return { status: "pending" as const };
  return { status: "incorrect" as const };
}
```

- [ ] **Step 4: 运行输入测试**

Run: `npm test -- tests/input.test.ts`
Expected: all tests passed。

- [ ] **Step 5: 提交输入控制**

```bash
git add src/core/input.ts tests/input.test.ts
git commit -m "feat: support pinyin keys and Chinese IME"
```

### Task 5: 首页、地图和练习流程

**Files:**
- Create: `src/app.ts`
- Create: `src/style.css`
- Modify: `index.html`
- Test: `tests/app.test.ts`

- [ ] **Step 1: 写首屏中文与关卡进入失败测试**

```ts
document.body.innerHTML = '<main id="app"></main>';
const app = createApp(document.querySelector("#app")!);
app.renderHome();
expect(document.body.textContent).toContain("中文打字大冒险");
app.renderMap();
expect(document.querySelectorAll("[data-level]")).toHaveLength(30);
```

- [ ] **Step 2: 运行页面测试并确认缺少应用实现**

Run: `npm test -- tests/app.test.ts`
Expected: FAIL，提示 `createApp` 不存在。

- [ ] **Step 3: 实现首页、地图、练习与结算状态机**

`createApp` 暴露 `renderHome`、`renderMap`、`startLevel`、`renderPlay` 和 `renderResult`。练习页使用 `pairHanziWithPinyin` 渲染 `<ruby>` 等价结构；拼音关绑定 `keydown`，汉字关绑定 `compositionstart`、`compositionend` 和 `input`；每完成任务推进动物并更新进度条。

- [ ] **Step 4: 运行页面和全部单元测试**

Run: `npm test`
Expected: all tests passed。

- [ ] **Step 5: 提交核心页面流程**

```bash
git add src/app.ts src/style.css index.html tests/app.test.ts
git commit -m "feat: build adventure map and typing flow"
```

### Task 6: 儿童反馈、屏幕键盘和响应式样式

**Files:**
- Modify: `src/app.ts`
- Modify: `src/style.css`
- Test: `tests/app.test.ts`

- [ ] **Step 1: 添加失败测试验证下一字母高亮与中文提示**

```ts
expect(document.querySelector(".key--next")?.textContent).toBe("P");
expect(document.body.textContent).not.toMatch(/Start|Level|Score|Game Over/i);
```

- [ ] **Step 2: 运行测试并确认高亮与全中文约束失败**

Run: `npm test -- tests/app.test.ts`
Expected: FAIL，缺少 `.key--next` 或发现英文界面文字。

- [ ] **Step 3: 实现键盘、高亮、动物移动、星星和静音设置**

屏幕键盘按 QWERTY 三行渲染；当前答案的下一个字母添加 `.key--next`；正确、错误和通关使用 CSS 动画；音效使用 Web Audio 短音，不加载远程文件；所有按钮、状态和无障碍标签使用中文。

- [ ] **Step 4: 运行完整测试与窄屏样式检查**

Run: `npm test && npm run build`
Expected: tests passed，TypeScript 和 Vite build exit 0。

- [ ] **Step 5: 提交儿童交互与样式**

```bash
git add src/app.ts src/style.css tests/app.test.ts
git commit -m "feat: add child-friendly feedback and keyboard"
```

### Task 7: 真实浏览器验收与 Bug 修复

**Files:**
- Create: `playwright.config.ts`
- Create: `e2e/adventure.spec.ts`
- Modify: only files required by reproduced failures

- [ ] **Step 1: 写关键流程浏览器测试**

```ts
test("完成首关并保存星级", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "开始冒险" }).click();
  await page.locator("[data-level='1']").click();
  for (const answer of await page.locator("[data-answer]").all()) {
    await page.keyboard.type((await answer.getAttribute("data-answer"))!);
  }
  await expect(page.getByText("闯关成功")).toBeVisible();
});
```

- [ ] **Step 2: 运行浏览器测试并记录每个真实失败**

Run: `npm run test:e2e`
Expected: 首次运行暴露选择器、输入法或布局问题；逐项记录根因。

- [ ] **Step 3: 每个 Bug 先补最小回归测试，再修复根因**

对组合输入重复计分、刷新存档损坏、软键盘遮挡、关卡越界和挑战模式切换分别使用最小测试复现；一次只修一个根因。

- [ ] **Step 4: 运行全部验证**

Run: `npm test && npm run test:e2e && npm run build`
Expected: unit、e2e、typecheck、build 全部 exit 0，无控制台错误。

- [ ] **Step 5: 提交浏览器测试与 Bug 修复**

```bash
git add playwright.config.ts e2e src tests
git commit -m "test: verify adventure flows in browser"
```

### Task 8: 文档、发布与线上回读

**Files:**
- Modify: `README.md`
- Generated: `docs/index.html`
- Generated: `docs/assets/*`

- [ ] **Step 1: 更新 README**

写明在线地址、两种输入模式、三十关、适龄范围、本地运行、测试、构建、隐私和 MIT 许可证。

- [ ] **Step 2: 最终构建并检查产物只引用 `/fangzi/` 下资源**

Run: `npm run build && rg -n 'src=|href=' docs/index.html`
Expected: build exit 0，入口引用 `./assets/` 或 `/fangzi/assets/`，没有远程脚本、字体和音效依赖。

- [ ] **Step 3: 检查变更范围并提交构建产物**

```bash
git status -sb
git diff --check
git add README.md docs package.json package-lock.json src tests e2e index.html tsconfig.json vite.config.ts playwright.config.ts
git commit -m "feat: publish Chinese typing adventure"
```

- [ ] **Step 4: 推送分支并合并到 main**

先推送 `agent/chinese-kids-adventure`，通过 GitHub 创建 PR；检查差异和验证证据后合并，使 `main/docs` 触发 GitHub Pages 构建。

- [ ] **Step 5: 验证线上完整链路**

Run:

```bash
gh api repos/fanghongquan/fangzi/pages
gh api repos/fanghongquan/fangzi/pages/builds/latest
curl -L -I https://fanghongquan.github.io/fangzi/
```

Expected: Pages `status=built`，最新构建对应新提交，最终页面 HTTP 200；浏览器中验证中文首页、第一关拼音、高亮键盘和本地进度。
