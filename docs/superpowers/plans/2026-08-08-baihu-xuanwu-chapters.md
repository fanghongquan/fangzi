# Baihu and Xuanwu Chapters Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extend the Chinese typing adventure to 120 levels with a grade-three Baihu chapter, a grade-four Xuanwu chapter, two independent six-stage pets, punctuation-aware tasks, and safe migration for completed 60/90-level saves.

**Architecture:** Replace hard-coded two-chapter branching with one immutable chapter configuration shared by map navigation, pet selection, unlock messages, and migration milestones. Keep one local progress record, derive each pet from its 30-level range, and represent punctuation as empty pinyin slots so Hanzi/punctuation targets stay character-aligned. Ship two local 3×2 WebP sprite sheets.

**Tech Stack:** TypeScript, Vite, Vitest, Playwright, HTML/CSS, LocalStorage, local WebP artwork.

---

## File map

- Create `src/data/chapters.ts`: four immutable chapter definitions and range lookup helpers.
- Modify `src/types.ts`: four-value `ChapterId`, punctuation-ready tasks and chapter-aware worlds.
- Modify `src/data/levels.ts`: levels 61–120 and grade-specific mode patterns.
- Modify `src/core/pinyin.ts`: punctuation-safe character/pinyin pairing.
- Modify `src/core/progress.ts`: 120-level validation and 60→61 / 90→91 migration.
- Modify `src/data/pets.ts`: Baihu and Xuanwu species/stages.
- Modify `src/core/pet.ts`: continue range-derived pet state for four species.
- Modify `src/app.ts`: config-driven tabs, pets, badges, unlock notices and final completion.
- Modify `src/ui/pet-view.ts`: no API change; render two new species using configuration.
- Modify `src/style.css`: four-tab layout, Baihu/Xuanwu themes, long targets and punctuation.
- Modify unit tests under `tests/`: structural, migration, pet, rendering and app behavior.
- Create `public/pets/baihu-evolution.webp` and `public/pets/xuanwu-evolution.webp`.
- Modify `e2e/adventure.spec.ts`: level-60 and level-90 migration plus mobile long-target flows.
- Modify `README.md` and generated `docs/` publication files.

### Task 1: Config-driven four-chapter model

**Files:**
- Create: `src/data/chapters.ts`
- Modify: `src/types.ts`
- Test: `tests/chapters.test.ts`

- [ ] **Step 1: Write failing chapter tests**

Create `tests/chapters.test.ts` requiring four ordered chapters with exact ranges and unlock levels:

```ts
import { describe, expect, it } from "vitest";
import { CHAPTERS, chapterForLevel } from "../src/data/chapters";

describe("四象篇章配置", () => {
  it("四篇章连续覆盖1到120关", () => {
    expect(CHAPTERS.map(({ id, levelStart, levelEnd }) => [id, levelStart, levelEnd])).toEqual([
      ["zhuque", 1, 30],
      ["qinglong", 31, 60],
      ["baihu", 61, 90],
      ["xuanwu", 91, 120],
    ]);
    expect(CHAPTERS.map((chapter) => chapter.unlockLevel)).toEqual([1, 31, 61, 91]);
  });

  it.each([[1, "zhuque"], [30, "zhuque"], [31, "qinglong"], [60, "qinglong"], [61, "baihu"], [90, "baihu"], [91, "xuanwu"], [120, "xuanwu"]])(
    "第%i关属于%s篇", (level, chapter) => expect(chapterForLevel(level).id).toBe(chapter),
  );
});
```

- [ ] **Step 2: Verify RED**

Run: `npm test -- --run tests/chapters.test.ts`

Expected: FAIL because `src/data/chapters.ts` does not exist.

- [ ] **Step 3: Add types and immutable configuration**

Export `ChapterId = "zhuque" | "qinglong" | "baihu" | "xuanwu"` from `src/types.ts` and use it in `World.chapter`. Create `ChapterDefinition` with `id`, `name`, `subtitle`, `levelStart`, `levelEnd`, `unlockLevel`, `homeEyebrow`, `unlockTitle`, and `unlockPetHint`. Export frozen `CHAPTERS`, `getChapter(id)`, `chapterForLevel(level)`, and `latestUnlockedChapter(unlockedLevel)`.

- [ ] **Step 4: Verify GREEN and commit**

Run: `npm test -- --run tests/chapters.test.ts`

Expected: all chapter tests PASS.

```bash
git add src/types.ts src/data/chapters.ts tests/chapters.test.ts
git commit -m "refactor: configure four typing chapters"
```

### Task 2: 120-level progress and migration

**Files:**
- Modify: `src/core/progress.ts`
- Test: `tests/progress.test.ts`

- [ ] **Step 1: Write failing migration tests**

Require completed level 60 to unlock 61, completed level 90 to unlock 91, records through 120 to survive parsing, and level 120 not to unlock 121. Include the canonical old-save shape with `version: 1`.

```ts
expect(parseProgress(saveWithPassedLevel(60, 60)).unlockedLevel).toBe(61);
expect(parseProgress(saveWithPassedLevel(90, 90)).unlockedLevel).toBe(91);
expect(recordLevelResult({ ...defaultProgress(), unlockedLevel: 120 }, 120, 3, 100).unlockedLevel).toBe(120);
```

- [ ] **Step 2: Verify RED**

Run: `npm test -- --run tests/progress.test.ts`

Expected: FAIL because validation currently clamps to 60.

- [ ] **Step 3: Implement milestone migration**

Set `MAX_LEVEL = 120`. After record validation, derive unlocked level by applying all milestones in order: passed 30→at least31, passed60→at least61, passed90→at least91. Keep version 1 and never add synthetic level records.

- [ ] **Step 4: Verify GREEN and commit**

Run: `npm test -- --run tests/progress.test.ts`

Expected: all progress tests PASS.

```bash
git add src/core/progress.ts tests/progress.test.ts
git commit -m "feat: migrate progress through 120 levels"
```

### Task 3: Grade-three and grade-four curriculum

**Files:**
- Modify: `src/data/levels.ts`
- Modify: `src/core/pinyin.ts`
- Test: `tests/levels.test.ts`
- Test: `tests/pinyin.test.ts`

- [ ] **Step 1: Write failing 120-level and punctuation tests**

Require 20 worlds, 120 consecutive levels, five worlds per chapter, six levels per world, no independent `er`, and allowed punctuation only in empty pinyin slots. Require Baihu world modes `[pinyin,pinyin,hanzi,hanzi,hanzi,mixed]` and Xuanwu modes `[pinyin,hanzi,hanzi,hanzi,hanzi,mixed]`.

Add pairing coverage:

```ts
expect(pairHanziWithPinyin("认真观察，发现不同。", ["rèn","zhēn","guān","chá","","fā","xiàn","bù","tóng",""])).toEqual([
  { hanzi: "认", pinyin: "rèn" },
  // remaining aligned entries including punctuation with empty pinyin
]);
```

- [ ] **Step 2: Verify RED**

Run: `npm test -- --run tests/levels.test.ts tests/pinyin.test.ts`

Expected: FAIL because only 60 levels/10 worlds exist.

- [ ] **Step 3: Add ten worlds and sixty levels**

Add Baihu worlds `school-academy`, `season-rivers`, `science-discovery`, `idiom-forest`, `courage-peak` for levels61–90. Add Xuanwu worlds `history-gallery`, `nature-mystery`, `life-expression`, `reading-island`, `deep-sea-realm` for levels91–120. Each seed must contain four age-appropriate targets; sentence seeds include empty pinyin strings at `，。！？` positions.

Keep the existing `makeWorldLevels` construction pattern and make the mode sequence explicit per chapter:

```ts
const BAIHU_MODES: readonly InputMode[] = ["pinyin", "pinyin", "hanzi", "hanzi", "hanzi", "mixed"];
const XUANWU_MODES: readonly InputMode[] = ["pinyin", "hanzi", "hanzi", "hanzi", "hanzi", "mixed"];
```

Sentence seed shape:

```ts
{ hanzi: "认真观察，发现不同。", pinyin: ["rèn", "zhēn", "guān", "chá", "", "fā", "xiàn", "bù", "tóng", ""] }
```

Use explicit world builders or level declarations so every six-level pattern is visible and testable. Keep sentence tasks at 6–16 visible characters and split longer passages into separate tasks.

- [ ] **Step 4: Keep punctuation display aligned**

Ensure `pairHanziWithPinyin` accepts empty strings but still enforces one slot per visible character. Direct-pinyin answers continue to normalize the joined pinyin and therefore ignore punctuation slots; Hanzi answers retain punctuation.

- [ ] **Step 5: Verify GREEN and commit**

Run: `npm test -- --run tests/levels.test.ts tests/pinyin.test.ts`

Expected: all curriculum and pairing tests PASS.

```bash
git add src/data/levels.ts src/core/pinyin.ts tests/levels.test.ts tests/pinyin.test.ts
git commit -m "feat: add grade three and four curriculum"
```

### Task 4: Baihu and Xuanwu pet growth

**Files:**
- Modify: `src/data/pets.ts`
- Test: `tests/pet.test.ts`
- Test: `tests/pet-view.test.ts`

- [ ] **Step 1: Write failing dual-species tests**

Extend species expectations to four ids and assert Baihu/Xuanwu stages at 0,3,6,12,20,30 completed local levels. Assert cross-range isolation and final messages `白虎已经完全觉醒` / `玄武已经完全觉醒`. View tests require correct `data-pet-species`, image URL and species-specific progress label.

- [ ] **Step 2: Verify RED**

Run: `npm test -- --run tests/pet.test.ts tests/pet-view.test.ts`

Expected: FAIL because Baihu and Xuanwu species do not exist.

- [ ] **Step 3: Add species configuration**

Extend `PetSpeciesId` to four values. Add Baihu ranges61–90 and stages `tiger-seal`, `cracked-tiger-seal`, `tiger-cub`, `wind-tiger`, `roaring-baihu`, `baihu`. Add Xuanwu ranges91–120 and stages `xuanwu-shell`, `cracked-xuanwu-shell`, `spirit-turtle`, `turtle-snake`, `sea-xuanwu`, `xuanwu`. Use `/fangzi/pets/baihu-evolution.webp` and `/fangzi/pets/xuanwu-evolution.webp`.

- [ ] **Step 4: Verify GREEN and commit**

Run: `npm test -- --run tests/pet.test.ts tests/pet-view.test.ts`

Expected: all pet tests PASS.

```bash
git add src/data/pets.ts tests/pet.test.ts tests/pet-view.test.ts
git commit -m "feat: add Baihu and Xuanwu pet growth"
```

### Task 5: Four-chapter interface and long-target layout

**Files:**
- Modify: `src/app.ts`
- Modify: `src/style.css`
- Test: `tests/app.test.ts`

- [ ] **Step 1: Write failing app tests**

Require four chapter buttons, Baihu locked before61 and Xuanwu locked before91, completed60 saves defaulting to Baihu, completed90 saves defaulting to Xuanwu, chapter-specific play avatars, level60/90 unlock notices, and level120 final copy with no next button.

Require punctuation units to carry `.target-unit--punctuation` and empty pinyin text. Require targets over6 characters to add `.target-word--long`, and over10 characters `.target-word--passage`.

- [ ] **Step 2: Verify RED**

Run: `npm test -- --run tests/app.test.ts`

Expected: FAIL because app logic is hard-coded to two chapters.

- [ ] **Step 3: Refactor app to chapter configuration**

Initialize `selectedChapter` with `latestUnlockedChapter`. Generate tab buttons from `CHAPTERS`. Use `chapterForLevel` for play/result pet selection. Generate unlock notices from the next chapter definition at levels30,60,90. Home badges are all fully completed earlier chapters. Use `四象守护全部觉醒` at level120.

Derive the next chapter without numeric branches:

```ts
const chapter = chapterForLevel(level.id);
const chapterIndex = CHAPTERS.findIndex(({ id }) => id === chapter.id);
const nextChapter = CHAPTERS[chapterIndex + 1];
const unlockedNextChapter = nextChapter && level.id === chapter.levelEnd && result.passed;
```

- [ ] **Step 4: Add punctuation and length classes**

In `renderTarget`, add punctuation class when pinyin is empty and the character matches `，。！？、；：`. Add long/passage classes based on visible character count. CSS reduces target unit and Hanzi size progressively, removes unused pinyin height for punctuation, and keeps punctuation close to the preceding character.

- [ ] **Step 5: Add four-tab and species themes**

Use a 2×2 chapter grid at widths below760px. Add Baihu silver/ice-blue and Xuanwu deep-sea/bronze variants for large and compact pet cards. Preserve focus styles and reduced motion.

- [ ] **Step 6: Verify GREEN and commit**

Run: `npm test -- --run tests/app.test.ts`

Expected: all app tests PASS.

```bash
git add src/app.ts src/style.css tests/app.test.ts
git commit -m "feat: add four-chapter adventure interface"
```

### Task 6: Artwork, browser coverage and publication

**Files:**
- Create: `public/pets/baihu-evolution.webp`
- Create: `public/pets/xuanwu-evolution.webp`
- Modify: `e2e/adventure.spec.ts`
- Modify: `README.md`
- Generated: `docs/`

- [ ] **Step 1: Generate Baihu and Xuanwu sprite sheets**

Use the built-in image generation tool twice, using the Zhuque/Qinglong sprites as style references. Each result must be a text-free 1536×1024 3×2 sheet with exactly six centered stages in configured order. Convert to WebP below600KB without overwriting earlier pets.

- [ ] **Step 2: Validate artwork**

Run `file`, `sips`, and byte-size checks for both assets. Inspect every sprite cell and confirm no cross-cell overlap, truncation, labels or Western-dragon traits.

- [ ] **Step 3: Add Playwright coverage**

Seed a passed60 save and verify Baihu home/map/level61; seed a passed90 save and verify Xuanwu home/map/level91. Add one Hanzi punctuation task test and one 320px long-target overflow/key-width test. Fetch both new pet assets and require HTTP200.

- [ ] **Step 4: Update README and build**

Document four chapters, 120 levels, grade progression and four pet journeys. Run the full unit suite, typecheck, Vite build, Playwright suite and `git diff --check`.

- [ ] **Step 5: Visual inspection**

Inspect Baihu home/map/level61 and Xuanwu home/map/level91 at desktop and320px mobile. Confirm text size, punctuation alignment, pet crop, chapter tabs, no horizontal overflow and minimum key width28px.

- [ ] **Step 6: Review, merge and publish**

Request independent code review against the approved spec, fix all Critical/Important findings, merge to `main`, rerun tests on merged main, push, wait for Pages success, and verify the new JS/CSS plus both pet assets return HTTP200. Live browser must start levels61 and91 from migrated saves.
