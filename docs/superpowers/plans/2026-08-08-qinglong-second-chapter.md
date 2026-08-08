# Qinglong Second Chapter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extend the typing adventure from 30 to 60 levels with an unlockable Qinglong chapter, a separate six-stage Qinglong pet journey, and seamless migration for children who already completed the Zhuque chapter.

**Architecture:** Keep one validated `Progress` record while deriving chapter state from level ranges. Add chapter metadata to worlds, parameterize pet state by Zhuque/Qinglong species, and let the app hold only the currently selected map chapter. Reuse the existing pet markup with a species-specific sprite image and theme variables.

**Tech Stack:** TypeScript, Vite, Vitest, Playwright, HTML/CSS, LocalStorage, local WebP sprites.

---

## File map

- Modify `src/types.ts`: add chapter identity to worlds.
- Modify `src/data/levels.ts`: add five Qinglong worlds and levels 31–60.
- Modify `tests/levels.test.ts`: assert 60-level structure and learning-mode pattern.
- Modify `src/core/progress.ts`: validate 60 levels and migrate completed level 30 to unlocked level 31.
- Modify `tests/progress.test.ts`: cover old-save migration and level-60 boundary.
- Modify `src/data/pets.ts`: add species metadata and six Qinglong stages.
- Modify `src/core/pet.ts`: derive pet state for a requested species/range.
- Modify `src/ui/pet-view.ts`: render species-specific labels, limits, sprite and theme hooks.
- Modify `tests/pet.test.ts` and `tests/pet-view.test.ts`: cover both growth lines and cross-range isolation.
- Modify `src/app.ts`: add chapter switcher, chapter-aware pets, unlock notice and navigation.
- Modify `src/style.css`: add Qinglong palette, chapter controls, completion badge and responsive layout.
- Modify `tests/app.test.ts`: cover lock, migration, switching and Qinglong result messages.
- Create `public/pets/qinglong-evolution.webp`: local 3×2 six-stage sprite.
- Modify `e2e/adventure.spec.ts`: test a migrated level-30 save, level 31 and mobile layout.
- Modify `README.md`: document 60 levels and two pet chapters.

### Task 1: Sixty-level curriculum and chapter metadata

**Files:**
- Modify: `src/types.ts`
- Modify: `src/data/levels.ts`
- Test: `tests/levels.test.ts`

- [ ] **Step 1: Write failing curriculum tests**

Change `tests/levels.test.ts` to require 10 worlds, 60 consecutive levels, six levels per world, and two groups of five worlds:

```ts
expect(worlds).toHaveLength(10);
expect(levels).toHaveLength(60);
expect(levels.map((level) => level.id)).toEqual(
  Array.from({ length: 60 }, (_, index) => index + 1),
);
expect(worlds.filter((world) => world.chapter === "zhuque")).toHaveLength(5);
expect(worlds.filter((world) => world.chapter === "qinglong")).toHaveLength(5);
for (const world of worlds) {
  expect(levels.filter((level) => level.worldId === world.id)).toHaveLength(6);
}
```

Keep the existing per-task pinyin/hanzi integrity assertions and the 3-pinyin, 2-hanzi, 1-mixed pattern for every world.

- [ ] **Step 2: Run the focused test and verify RED**

Run: `npm test -- --run tests/levels.test.ts`

Expected: FAIL because `World` has no `chapter` and only 30 levels exist.

- [ ] **Step 3: Add chapter metadata and the new curriculum**

Add to `World`:

```ts
chapter: "zhuque" | "qinglong";
```

Mark the five existing worlds as `zhuque`. Add the Qinglong worlds `stone-valley`, `water-town`, `spring-fields`, `city-life`, and `cloud-sea` with six levels each. Use four real child-appropriate entries per base set, keep pinyin arrays aligned one-to-one with Hanzi characters, and construct levels 31–60 with the existing `makeTasks` and `challenge` helpers.

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `npm test -- --run tests/levels.test.ts`

Expected: all curriculum tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/types.ts src/data/levels.ts tests/levels.test.ts
git commit -m "feat: add thirty Qinglong typing levels"
```

### Task 2: Safe progress migration from level 30 to 31

**Files:**
- Modify: `src/core/progress.ts`
- Test: `tests/progress.test.ts`

- [ ] **Step 1: Write failing migration and boundary tests**

Add these behaviors to `tests/progress.test.ts`:

```ts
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
});
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `npm test -- --run tests/progress.test.ts`

Expected: FAIL because validation clamps values to 30 and drops level 60.

- [ ] **Step 3: Implement the minimal migration**

Change `MAX_LEVEL` to 60. After validating records, calculate:

```ts
const completedZhuque = (levels["30"]?.stars ?? 0) > 0;
const migratedUnlocked = completedZhuque
  ? Math.max(candidate.unlockedLevel ?? 1, 31)
  : candidate.unlockedLevel ?? 1;
```

Clamp `migratedUnlocked` and `recentLevel` to 1–60. Keep storage version 1 and all existing validation rules.

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `npm test -- --run tests/progress.test.ts`

Expected: all progress tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/core/progress.ts tests/progress.test.ts
git commit -m "feat: migrate completed adventures to level 31"
```

### Task 3: Two independent pet growth lines

**Files:**
- Modify: `src/data/pets.ts`
- Modify: `src/core/pet.ts`
- Modify: `src/ui/pet-view.ts`
- Test: `tests/pet.test.ts`
- Test: `tests/pet-view.test.ts`

- [ ] **Step 1: Write failing dual-pet tests**

Require the API `getPetState(progress, "zhuque" | "qinglong")`. Add table tests for Qinglong counts 0, 3, 6, 12, 20 and 30. Assert that levels 1–30 never grow Qinglong and levels 31–60 never alter Zhuque. Require Qinglong’s final message to be `青龙已经完全觉醒` and its progress to remain 0–30.

In view tests require:

```ts
expect(view.dataset.petSpecies).toBe("qinglong");
expect(view.style.getPropertyValue("--pet-image")).toContain("qinglong-evolution.webp");
expect(view.textContent).toContain("已通关 0 / 30 关");
expect(view.querySelector("[role='progressbar']")?.getAttribute("aria-label"))
  .toBe("青龙成长进度");
```

- [ ] **Step 2: Run the focused tests and verify RED**

Run: `npm test -- --run tests/pet.test.ts tests/pet-view.test.ts`

Expected: FAIL because the model only contains Zhuque and `getPetState` has one argument.

- [ ] **Step 3: Add species and stage data**

Represent `PET_SPECIES` as immutable Zhuque/Qinglong definitions. Each definition contains `id`, `name`, `levelStart`, `levelEnd`, `image`, `completeMessage`, `theme`, and six immutable stages. Qinglong stages are `dragon-orb`, `cracked-dragon-orb`, `dragon-hatchling`, `wind-dragon`, `sky-dragon`, `qinglong` at thresholds 0, 3, 6, 12, 20 and 30.

- [ ] **Step 4: Parameterize the calculation and renderer**

Filter records using the requested species’ inclusive level range, calculate a local completed count, and render the matching image with an inline custom property:

```ts
`--pet-image: url('${species.image}')`
```

Add `data-pet-species`, species-specific accessible labels and species-specific completion text. Keep existing large, compact and avatar variants.

- [ ] **Step 5: Run tests and commit**

Run: `npm test -- --run tests/pet.test.ts tests/pet-view.test.ts`

Expected: both pet test files PASS.

```bash
git add src/data/pets.ts src/core/pet.ts src/ui/pet-view.ts tests/pet.test.ts tests/pet-view.test.ts
git commit -m "feat: add independent Qinglong pet growth"
```

### Task 4: Chapter-aware interface and unlock celebration

**Files:**
- Modify: `src/app.ts`
- Modify: `src/style.css`
- Test: `tests/app.test.ts`

- [ ] **Step 1: Write failing interface tests**

Add tests that assert:

- a new save sees a disabled Qinglong chapter button and 30 Zhuque map nodes;
- a save with a passed level 30 opens Qinglong, shows Qinglong orb, and displays levels 31–60;
- selecting the Zhuque button switches back and shows Zhuque;
- level 1 play uses Zhuque while level 31 play uses Qinglong;
- first completion of level 31 says `青龙成长值 +1`;
- passing level 30 displays `新的篇章已开启：青龙云海` and a next button.

- [ ] **Step 2: Run the focused test and verify RED**

Run: `npm test -- --run tests/app.test.ts`

Expected: FAIL because chapter buttons and Qinglong-aware rendering do not exist.

- [ ] **Step 3: Implement chapter state and filtered map**

Inside `createTypingApp`, keep `let selectedChapter: "zhuque" | "qinglong"` initialized from progress. In `renderMap`, render two buttons with `data-chapter`, `aria-pressed`, and a disabled Qinglong state until `unlockedLevel >= 31`. Filter `worlds` by `chapter` before building cards, while keeping real global level ids.

Choose the pet species from the current level while playing/resulting, and from the selected chapter on the map. The home uses Qinglong once unlocked and adds a `朱雀已觉醒` badge.

- [ ] **Step 4: Implement chapter events and result copy**

Handle `data-chapter` before level clicks. After level 30 passes, show the chapter-unlock notice and make the existing next action start level 31. Prefix Qinglong growth/evolution messages with `青龙` and keep existing Zhuque wording unchanged.

- [ ] **Step 5: Add responsive Qinglong styling**

Use the existing paper-card structure. Add styles for `.chapter-switcher`, `.chapter-button`, `.chapter-button[aria-pressed='true']`, `.chapter-button:disabled`, `.zhuque-legacy-badge`, and `[data-pet-species='qinglong']`. Change `.pet-art` to use `background-image: var(--pet-image)`. Add one restrained cloud-ring pseudo-element to the large Qinglong pet card and disable it under `prefers-reduced-motion`.

- [ ] **Step 6: Run tests and commit**

Run: `npm test -- --run tests/app.test.ts`

Expected: all app tests PASS.

```bash
git add src/app.ts src/style.css tests/app.test.ts
git commit -m "feat: add Qinglong chapter navigation"
```

### Task 5: Qinglong artwork, browser coverage and release build

**Files:**
- Create: `public/pets/qinglong-evolution.webp`
- Modify: `e2e/adventure.spec.ts`
- Modify: `README.md`
- Generated: `docs/`

- [ ] **Step 1: Generate and validate the sprite**

Use the built-in image generation tool to create one text-free 3×2 children’s picture-book sprite. Cell order is 青龙珠、裂纹龙珠、青龙幼崽、乘风小龙、苍穹青龙、神兽青龙. Every cell must keep the same teal scales, gold horns/mane, friendly eyes, dark blue-green outline and warm paper background. Save a project copy at `public/pets/qinglong-evolution.webp` without replacing the Zhuque asset.

Validate:

```bash
file public/pets/qinglong-evolution.webp
sips -g pixelWidth -g pixelHeight -g format public/pets/qinglong-evolution.webp
test "$(stat -f '%z' public/pets/qinglong-evolution.webp)" -lt 600000
```

Expected: valid WebP, 1536×1024, below 600 KB.

- [ ] **Step 2: Write browser tests before relying on the UI**

Add a Playwright test that seeds a version-1 save containing a passed level 30, opens the map, asserts the Qinglong tab and Qinglong orb, starts level 31, types all pinyin answers, and checks `青龙成长值 +1` plus persisted level 31. Extend the mobile test to open Qinglong and assert no horizontal overflow and minimum key width 28 pixels.

- [ ] **Step 3: Update documentation**

Change README’s feature and progression descriptions from 30 levels/one Zhuque journey to two 30-level chapters, 60 total levels, and separate Zhuque/Qinglong growth.

- [ ] **Step 4: Run the full verification suite**

Run:

```bash
npm test
npm run typecheck
npm run build
npm run test:e2e
git diff --check
```

Expected: zero failed unit tests, zero TypeScript errors, successful Vite build, all applicable Playwright projects passing, and no whitespace errors.

- [ ] **Step 5: Visually inspect desktop and 320px mobile**

Use the browser to inspect the migrated Qinglong home, Qinglong map, level 31 typing screen and first Qinglong result. Confirm chapter controls, sprite crop, text wrapping, keyboard sizing, focus indicators and no horizontal overflow. Fix every visible defect with a failing regression test when behavior is affected.

- [ ] **Step 6: Build the GitHub Pages bundle and commit**

After the verification suite passes, regenerate `docs/`, confirm `docs/pets/qinglong-evolution.webp` exists, then commit source, artwork, tests, README and generated deployment files:

```bash
git add README.md public/pets/qinglong-evolution.webp e2e/adventure.spec.ts docs src tests
git commit -m "feat: publish Qinglong second chapter"
```

- [ ] **Step 7: Publish and verify online**

Merge or fast-forward the feature commit to `main`, push `main`, wait for GitHub Pages deployment, and verify HTTP 200 for the site root and `/pets/qinglong-evolution.webp`. In a real browser, seed the migrated level-30 save and confirm the live site can start level 31 with the Qinglong orb visible.
