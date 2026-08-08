# Zhuque Pet Evolution Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a persistent, visible six-stage pet journey that begins as an egg and becomes a Zhuque after all 30 unique levels are passed.

**Architecture:** Derive pet growth from the existing validated `Progress.levels` records instead of storing a second counter. Keep stage data and pure growth calculations outside the renderer, add a reusable pet-view helper, and let `app.ts` place the same state on the home, map, play, and result screens. Ship one local 3×2 illustrated sprite sheet so every stage works offline and shares one visual identity.

**Tech Stack:** TypeScript, Vite, Vitest, Playwright, HTML/CSS, local WebP artwork, browser LocalStorage.

---

## File map

- Create `src/data/pets.ts`: six immutable pet-stage definitions and sprite coordinates.
- Create `src/core/pet.ts`: pure progress-to-pet-state calculations.
- Create `src/ui/pet-view.ts`: reusable accessible pet markup for large, compact, and avatar displays.
- Create `tests/pet.test.ts`: stage boundary, deduplication, invalid-key, and final-stage tests.
- Create `tests/pet-view.test.ts`: rendering contract for stage name, progress, and final message.
- Create `public/pets/zhuque-evolution.webp`: local 3-column × 2-row pet evolution artwork.
- Modify `src/app.ts`: place pet views on all screens and detect stage changes after a passed level.
- Modify `src/style.css`: pet den, sprite cropping, progress bar, evolution animation, mobile layout, and reduced-motion behavior.
- Modify `tests/app.test.ts`: visible pet and evolution-result integration tests.
- Modify `e2e/adventure.spec.ts`: live user flows for pet visibility and a threshold evolution.
- Modify `README.md`: explain the pet growth mechanic.

### Task 1: Pure pet growth model

**Files:**
- Create: `src/data/pets.ts`
- Create: `src/core/pet.ts`
- Create: `tests/pet.test.ts`

- [ ] **Step 1: Write the failing growth tests**

Create `tests/pet.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { getPetState } from "../src/core/pet";
import { defaultProgress } from "../src/core/progress";
import type { Progress } from "../src/types";

function progressWithLevels(ids: number[]): Progress {
  const progress = defaultProgress();
  progress.levels = Object.fromEntries(ids.map((id) => [String(id), { stars: 1, accuracy: 88 }]));
  return progress;
}

describe("朱雀宠物成长", () => {
  it.each([
    [0, "egg"], [2, "egg"], [3, "cracked-egg"], [5, "cracked-egg"],
    [6, "hatchling"], [11, "hatchling"], [12, "young-bird"], [19, "young-bird"],
    [20, "teen-zhuque"], [29, "teen-zhuque"], [30, "zhuque"],
  ])("通关 %i 关得到 %s 阶段", (count, stageId) => {
    expect(getPetState(progressWithLevels(Array.from({ length: count }, (_, index) => index + 1))).stage.id).toBe(stageId);
  });

  it("只计算 1 到 30 的唯一合法通关记录", () => {
    const progress = progressWithLevels([1, 2]);
    progress.levels["01"] = { stars: 1, accuracy: 90 };
    progress.levels["4"] = { stars: 0, accuracy: 70 };
    progress.levels["31"] = { stars: 3, accuracy: 100 };
    progress.levels["坏数据"] = { stars: 3, accuracy: 100 };
    expect(getPetState(progress).completedLevels).toBe(2);
  });

  it("最终朱雀没有下一阶段", () => {
    const state = getPetState(progressWithLevels(Array.from({ length: 30 }, (_, index) => index + 1)));
    expect(state.nextStage).toBeUndefined();
    expect(state.remaining).toBe(0);
    expect(state.message).toBe("朱雀已经完全觉醒");
  });
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `npm test -- --run tests/pet.test.ts`

Expected: FAIL because `src/core/pet.ts` does not exist.

- [ ] **Step 3: Add the six stage definitions**

Create `src/data/pets.ts`:

```ts
export interface PetStage {
  id: "egg" | "cracked-egg" | "hatchling" | "young-bird" | "teen-zhuque" | "zhuque";
  name: string;
  threshold: number;
  alt: string;
  spriteColumn: 0 | 1 | 2;
  spriteRow: 0 | 1;
}

export const PET_STAGES: readonly PetStage[] = [
  { id: "egg", name: "灵蛋", threshold: 0, alt: "带火焰纹样的朱雀灵蛋", spriteColumn: 0, spriteRow: 0 },
  { id: "cracked-egg", name: "裂纹灵蛋", threshold: 3, alt: "出现亮光裂纹的朱雀灵蛋", spriteColumn: 1, spriteRow: 0 },
  { id: "hatchling", name: "赤羽幼鸟", threshold: 6, alt: "刚刚破壳的赤羽幼鸟", spriteColumn: 2, spriteRow: 0 },
  { id: "young-bird", name: "火羽雏鸟", threshold: 12, alt: "长出火焰尾羽的朱雀雏鸟", spriteColumn: 0, spriteRow: 1 },
  { id: "teen-zhuque", name: "朱雀少年", threshold: 20, alt: "展开红金羽翼的少年朱雀", spriteColumn: 1, spriteRow: 1 },
  { id: "zhuque", name: "神兽朱雀", threshold: 30, alt: "展开红金羽翼的神兽朱雀", spriteColumn: 2, spriteRow: 1 },
];
```

- [ ] **Step 4: Implement the pure calculation**

Create `src/core/pet.ts`:

```ts
import { PET_STAGES, type PetStage } from "../data/pets";
import type { Progress } from "../types";

export interface PetState {
  completedLevels: number;
  stage: PetStage;
  nextStage?: PetStage;
  remaining: number;
  progressPercent: number;
  message: string;
}

function completedLevelCount(progress: Progress): number {
  return new Set(
    Object.entries(progress.levels)
      .filter(([key, record]) => /^(?:[1-9]|[12]\d|30)$/.test(key) && record.stars > 0)
      .map(([key]) => Number(key)),
  ).size;
}

export function getPetState(progress: Progress): PetState {
  const completedLevels = completedLevelCount(progress);
  const stageIndex = PET_STAGES.findLastIndex((stage) => completedLevels >= stage.threshold);
  const stage = PET_STAGES[Math.max(0, stageIndex)]!;
  const nextStage = PET_STAGES[stageIndex + 1];
  const remaining = nextStage ? nextStage.threshold - completedLevels : 0;
  return {
    completedLevels,
    stage,
    nextStage,
    remaining,
    progressPercent: Math.round((completedLevels / 30) * 100),
    message: nextStage ? `再过 ${remaining} 关，成长为${nextStage.name}` : "朱雀已经完全觉醒",
  };
}
```

- [ ] **Step 5: Run tests and commit**

Run: `npm test -- --run tests/pet.test.ts`

Expected: 3 tests plus all table cases PASS.

Commit:

```bash
git add src/data/pets.ts src/core/pet.ts tests/pet.test.ts
git commit -m "feat: add Zhuque pet growth model"
```

### Task 2: Reusable pet view and local artwork

**Files:**
- Create: `src/ui/pet-view.ts`
- Create: `tests/pet-view.test.ts`
- Create: `public/pets/zhuque-evolution.webp`

- [ ] **Step 1: Write failing view tests**

Create `tests/pet-view.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { renderPetView } from "../src/ui/pet-view";
import { getPetState } from "../src/core/pet";
import { defaultProgress } from "../src/core/progress";

describe("宠物视图", () => {
  it("大卡片显示形象、名称和下一阶段进度", () => {
    document.body.innerHTML = renderPetView(getPetState(defaultProgress()), "large");
    expect(document.querySelector("[data-pet-stage='egg']")).not.toBeNull();
    expect(document.body.textContent).toContain("灵蛋");
    expect(document.body.textContent).toContain("再过 3 关，成长为裂纹灵蛋");
    expect(document.querySelector("[role='progressbar']")?.getAttribute("aria-valuenow")).toBe("0");
  });

  it("头像模式保留可读的宠物名称", () => {
    document.body.innerHTML = renderPetView(getPetState(defaultProgress()), "avatar");
    expect(document.querySelector("[aria-label='当前宠物：灵蛋']")).not.toBeNull();
  });
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `npm test -- --run tests/pet-view.test.ts`

Expected: FAIL because `src/ui/pet-view.ts` does not exist.

- [ ] **Step 3: Create the illustrated sprite sheet**

Generate one 3×2 image with exactly six equal cells and no text. Stage order is left-to-right on the first row, then left-to-right on the second row: 灵蛋、裂纹灵蛋、赤羽幼鸟、火羽雏鸟、朱雀少年、神兽朱雀. Keep the same eyes, flame-shaped forehead mark, red-gold palette, dark-green outline, warm paper background, and children’s picture-book rendering in every cell.

Save the result as `public/pets/zhuque-evolution.webp`. Verify it is a valid WebP image, remains 1536×1024, is smaller than 500 KB, and keeps each character centered inside its cell.

Run:

```bash
file public/pets/zhuque-evolution.webp
sips -g pixelWidth -g pixelHeight -g format public/pets/zhuque-evolution.webp
test "$(stat -f '%z' public/pets/zhuque-evolution.webp)" -lt 500000
```

Expected: WebP format, 1536×1024 pixels, and a byte size below 500,000.

- [ ] **Step 4: Implement accessible reusable markup**

Create `src/ui/pet-view.ts`:

```ts
import type { PetState } from "../core/pet";

export type PetViewVariant = "large" | "compact" | "avatar";

export function renderPetView(state: PetState, variant: PetViewVariant): string {
  const style = `--pet-column:${state.stage.spriteColumn};--pet-row:${state.stage.spriteRow};--pet-progress:${state.progressPercent}%`;
  if (variant === "avatar") {
    return `<span class="pet-view pet-view--avatar" data-pet-stage="${state.stage.id}" style="${style}" aria-label="当前宠物：${state.stage.name}"><span class="pet-art" aria-hidden="true"></span></span>`;
  }
  return `<section class="pet-view pet-view--${variant}" data-pet-stage="${state.stage.id}" style="${style}" aria-label="宠物成长">
    <div class="pet-art" role="img" aria-label="${state.stage.alt}"></div>
    <div class="pet-copy"><p>我的灵宠</p><h2>${state.stage.name}</h2><strong>已通关 ${state.completedLevels} / 30 关</strong><span>${state.message}</span>
      <div class="pet-progress" role="progressbar" aria-label="宠物成长进度" aria-valuemin="0" aria-valuemax="30" aria-valuenow="${state.completedLevels}"><i></i></div>
    </div>
  </section>`;
}
```

- [ ] **Step 5: Run tests and commit**

Run: `npm test -- --run tests/pet.test.ts tests/pet-view.test.ts`

Expected: both files PASS.

Commit:

```bash
git add public/pets/zhuque-evolution.webp src/ui/pet-view.ts tests/pet-view.test.ts
git commit -m "feat: add illustrated Zhuque pet view"
```

### Task 3: Show the current pet throughout the adventure

**Files:**
- Modify: `src/app.ts`
- Modify: `src/style.css`
- Modify: `tests/app.test.ts`

- [ ] **Step 1: Write failing integration tests**

Add to `tests/app.test.ts`:

```ts
it("首页、地图和游戏页持续显示当前宠物", () => {
  app.renderHome();
  expect(document.querySelector(".home-screen [data-pet-stage='egg']")).not.toBeNull();
  app.renderMap();
  expect(document.querySelector(".map-screen [data-pet-stage='egg']")).not.toBeNull();
  app.startLevel(1);
  expect(document.querySelector(".play-screen [aria-label='当前宠物：灵蛋']")).not.toBeNull();
});
```

- [ ] **Step 2: Run the app test and verify RED**

Run: `npm test -- --run tests/app.test.ts`

Expected: FAIL because none of the screens contains a pet view.

- [ ] **Step 3: Integrate the renderer**

In `src/app.ts` import:

```ts
import { getPetState } from "./core/pet";
import { renderPetView } from "./ui/pet-view";
```

In `renderHome()`, calculate `const pet = getPetState(progress)` and replace the large route illustration with:

```ts
<div class="pet-den">
  ${renderPetView(pet, "large")}
  <div class="pet-world-marks" aria-hidden="true"><span>🌲</span><span>🌊</span><span>☁️</span><span>❄️</span><span>🚀</span></div>
</div>
```

In `renderMap()`, put `${renderPetView(getPetState(progress), "compact")}` below the map header.

In `renderPlay()`, put `${renderPetView(getPetState(progress), "avatar")}` inside `.level-heading` before the world title.

- [ ] **Step 4: Add sprite and layout styles**

Add CSS using the local file path `${import.meta.env.BASE_URL}` through an inline `--pet-image` style on the rendered root, or use `background-image: url('/fangzi/pets/zhuque-evolution.webp')` for this repository deployment. The sprite must use:

```css
.pet-art {
  background-image: url('/fangzi/pets/zhuque-evolution.webp');
  background-size: 300% 200%;
  background-position: calc(var(--pet-column) * 50%) calc(var(--pet-row) * 100%);
  background-repeat: no-repeat;
}
.pet-progress i { width: var(--pet-progress); }
```

Build the large pet den as the homepage signature element. Keep `.pet-view--compact` below the map heading on mobile, and keep `.pet-view--avatar` at 52×52 pixels so the play controls remain visible at 320 pixels.

- [ ] **Step 5: Run tests and commit**

Run: `npm test -- --run tests/app.test.ts tests/pet-view.test.ts`

Expected: PASS.

Commit:

```bash
git add src/app.ts src/style.css tests/app.test.ts
git commit -m "feat: show pet across adventure screens"
```

### Task 4: Celebrate growth after threshold levels

**Files:**
- Modify: `src/app.ts`
- Modify: `src/style.css`
- Modify: `tests/app.test.ts`

- [ ] **Step 1: Write failing result tests**

Add one test that preloads two passed levels, completes level 3, and expects a stage change:

```ts
it("跨过成长门槛时在结算页庆祝宠物进化", () => {
  localStorage.setItem("hanzi-adventure-progress", JSON.stringify({
    version: 1, unlockedLevel: 3, recentLevel: 2, sound: false,
    levels: { "1": { stars: 1, accuracy: 88 }, "2": { stars: 1, accuracy: 88 } },
  }));
  app.destroy();
  app = createTypingApp(document.querySelector<HTMLElement>("#app")!);
  app.startLevel(3);
  for (const task of levels[2]!.tasks) for (const key of task.answer) window.dispatchEvent(new KeyboardEvent("keydown", { key }));
  expect(document.body.textContent).toContain("宠物进化");
  expect(document.body.textContent).toContain("裂纹灵蛋");
  expect(document.querySelector(".pet-evolution")).not.toBeNull();
});
```

Add a second test with zero prior completions finishing level 1 and assert it shows `成长值 +1` without `宠物进化`.

- [ ] **Step 2: Run the app test and verify RED**

Run: `npm test -- --run tests/app.test.ts`

Expected: FAIL because the result view has no pet result card.

- [ ] **Step 3: Detect old and new pet states**

In `finishLevel()` calculate `beforePet` before recording the result and `afterPet` after recording it. A stage change is:

```ts
const evolved = passed && beforePet.stage.id !== afterPet.stage.id;
const gainedGrowth = passed && afterPet.completedLevels > beforePet.completedLevels;
```

Render `renderPetView(afterPet, "compact")` in the result screen and add:

```ts
<div class="pet-result ${evolved ? "pet-evolution" : ""}">
  <strong>${evolved ? "宠物进化！" : gainedGrowth ? "成长值 +1" : "本关已经通关过"}</strong>
  ${renderPetView(afterPet, "compact")}
</div>
```

- [ ] **Step 4: Add meaningful animation and reduced-motion fallback**

Animate only `.pet-evolution .pet-art` with a short glow-and-rise sequence. Under `@media (prefers-reduced-motion: reduce)`, retain the final state but set animation duration to `.01ms` through the existing global rule.

- [ ] **Step 5: Run tests and commit**

Run: `npm test -- --run tests/app.test.ts`

Expected: all app tests PASS.

Commit:

```bash
git add src/app.ts src/style.css tests/app.test.ts
git commit -m "feat: celebrate Zhuque pet evolution"
```

### Task 5: Browser verification, documentation, and production build

**Files:**
- Modify: `e2e/adventure.spec.ts`
- Modify: `README.md`
- Modify: `docs/index.html`
- Create/update: `docs/pets/zhuque-evolution.webp`
- Create/update: `docs/assets/index-*.css`
- Create/update: `docs/assets/index-*.js`

- [ ] **Step 1: Add browser assertions**

On the normal first-level flow, assert the home pet is visible and the result says `成长值 +1`. Add a threshold flow with preloaded level 1 and 2 records, play level 3 by clicking `.key--next`, and assert `宠物进化！` plus `裂纹灵蛋`. In the phone project also assert `.pet-view--avatar`, `.target-card`, and `.key--next` are all within the viewport and that there is no horizontal overflow.

- [ ] **Step 2: Run the new browser acceptance tests**

Run: `npm run test:e2e -- --reporter=list`

Expected after Tasks 1–4: 5 or more effective tests PASS and the desktop-only skip remains intentional. If a new acceptance assertion fails, fix the corresponding implementation before continuing.

- [ ] **Step 3: Update README**

Add bullets explaining that the visible pet starts as an egg, grows from unique passed levels, and becomes Zhuque at 30. State that replaying a passed level improves stars without farming growth.

- [ ] **Step 4: Run the complete verification suite**

Run:

```bash
npm test
npm run typecheck
npm run build
file docs/pets/zhuque-evolution.webp
test -z "$(find docs/pets -maxdepth 1 -name '*.png' -print -quit)"
npm run test:e2e -- --reporter=list
git diff --check
```

Expected: all unit tests PASS, typecheck exits 0, Vite writes a successful `docs/` build containing the WebP sprite and no PNG fallback, effective desktop/mobile flows PASS, and `git diff --check` is silent.

- [ ] **Step 5: Inspect desktop and phone screenshots**

Verify the live hierarchy: the current pet is the homepage focal point; map and play pet displays remain compact; result evolution is celebratory without hiding accuracy or next actions; 320-pixel layout has no clipping.

- [ ] **Step 6: Commit the verified production output**

```bash
git add README.md e2e/adventure.spec.ts docs/index.html docs/assets docs/pets
git commit -m "feat: publish Zhuque pet adventure"
```

- [ ] **Step 7: Publish and verify GitHub Pages**

Push the feature branch, fast-forward `main` only after confirming remote `main` still equals the known base, then verify:

- `https://fanghongquan.github.io/fangzi/` returns HTTP 200.
- The current production HTML references the new hashed assets.
- The pet sprite returns HTTP 200.
- A real browser shows `灵蛋` on fresh storage and can click into level 1.
