# Typing Sound Feedback Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add one soft synthesized click for each meaningful typing action and one ascending three-note chime for every successful level completion, while preserving current scoring, progress, pet, and IME behavior.

**Architecture:** Put all Web Audio lifecycle and synthesis details in a focused `src/core/sound.ts` controller with an injectable context factory. Inject that controller into `createTypingApp`, so app tests assert semantic calls without depending on browser audio, while engine tests use structural fakes to verify timing and reuse.

**Tech Stack:** TypeScript 5.9, browser Web Audio API, Vitest/JSDOM, Playwright, Vite.

---

## File map

- Create `src/core/sound.ts`: typed sound-controller API, lazy/reused audio context, short key envelopes, completion arpeggio, mute and cleanup.
- Create `tests/sound.test.ts`: deterministic fake-audio tests for lifecycle, frequencies, timing, mute and failure fallback.
- Modify `src/app.ts`: inject and synchronize the controller; classify physical keys; emit exactly one semantic sound per action.
- Modify `tests/app.test.ts`: app-level sound routing assertions for pinyin, on-screen keys, IME, repeat keys, pass/fail and mute.
- Modify `e2e/adventure.spec.ts`: real-browser AudioContext spy proving rapid keys, one completion cue and mute behavior.
- Modify `README.md`: document the local synthesized feedback and existing sound switch.

### Task 1: Reusable Web Audio controller

**Files:**
- Create: `src/core/sound.ts`
- Create: `tests/sound.test.ts`

- [ ] **Step 1: Write failing lifecycle and timing tests**

Create a structural fake with recorded oscillator start/stop times, frequencies, gain envelope calls, resume calls and close calls. Assert this public contract:

```ts
import { describe, expect, it } from "vitest";
import { createSoundController } from "../src/core/sound";

it("lazy-creates one context and reuses it for rapid key sounds", () => {
  const fake = createFakeAudioContext();
  let created = 0;
  const sound = createSoundController(true, () => {
    created += 1;
    return fake.context;
  });

  expect(created).toBe(0);
  sound.playKey("neutral");
  sound.playKey("correct");

  expect(created).toBe(1);
  expect(fake.oscillators).toHaveLength(2);
  expect(fake.oscillators.map((tone) => tone.stopTime - tone.startTime)).toEqual([0.04, 0.04]);
});

it("uses a lower pitch for wrong keys and schedules one ascending three-note cue", () => {
  const fake = createFakeAudioContext();
  const sound = createSoundController(true, () => fake.context);

  sound.playKey("wrong");
  sound.playLevelComplete();

  expect(fake.oscillators[0]!.frequency).toBe(260);
  expect(fake.oscillators.slice(1).map((tone) => tone.frequency)).toEqual([523.25, 659.25, 783.99]);
  expect(fake.oscillators.slice(1).map((tone) => tone.startTime)).toEqual([0, 0.07, 0.14]);
});

it("does not allocate or play while muted and closes one reused context on destroy", () => {
  const fake = createFakeAudioContext();
  let created = 0;
  const sound = createSoundController(false, () => {
    created += 1;
    return fake.context;
  });

  sound.playKey("neutral");
  expect(created).toBe(0);
  sound.setEnabled(true);
  sound.playKey("neutral");
  sound.setEnabled(false);
  sound.playLevelComplete();
  sound.destroy();

  expect(created).toBe(1);
  expect(fake.oscillators).toHaveLength(1);
  expect(fake.closeCalls).toBe(1);
});
```

Also cover a suspended context being resumed and a factory or node method throwing without propagating an exception.

- [ ] **Step 2: Run the new test and verify red state**

Run: `npm test -- tests/sound.test.ts`

Expected: FAIL because `src/core/sound.ts` does not exist.

- [ ] **Step 3: Implement the minimal sound controller**

Expose the exact API below and keep browser types behind small structural interfaces so tests do not need a real `AudioContext`:

```ts
export type KeySoundKind = "correct" | "wrong" | "neutral";

export interface SoundController {
  playKey(kind: KeySoundKind): void;
  playLevelComplete(): void;
  setEnabled(enabled: boolean): void;
  destroy(): void;
}

export type AudioContextFactory = () => AudioContext | undefined;

export function createSoundController(
  initiallyEnabled: boolean,
  createContext: AudioContextFactory = defaultAudioContextFactory,
): SoundController {
  let enabled = initiallyEnabled;
  let context: AudioContext | undefined;
  let destroyed = false;

  function getContext(): AudioContext | undefined {
    if (!enabled || destroyed) return undefined;
    try {
      context ??= createContext();
      if (context?.state === "suspended") void context.resume().catch(() => undefined);
      return context;
    } catch {
      return undefined;
    }
  }

  return {
    playKey(kind) {
      const audio = getContext();
      if (!audio) return;
      playNote(audio, KEY_FREQUENCIES[kind], audio.currentTime, 0.04, kind === "wrong" ? "triangle" : "sine", 0.025);
    },
    playLevelComplete() {
      const audio = getContext();
      if (!audio) return;
      [523.25, 659.25, 783.99].forEach((frequency, index) => {
        playNote(audio, frequency, audio.currentTime + index * 0.07, 0.12, "sine", 0.035);
      });
    },
    setEnabled(next) { enabled = next; },
    destroy() {
      destroyed = true;
      const active = context;
      context = undefined;
      if (active && active.state !== "closed") void active.close().catch(() => undefined);
    },
  };
}
```

`playNote` must create one oscillator and one gain, set the frequency and oscillator type, use `setValueAtTime` plus `exponentialRampToValueAtTime(0.001, stopAt)`, connect to `context.destination`, and start/stop at the supplied times. Wrap each playback operation in `try/catch` so unsupported audio never interrupts gameplay.

- [ ] **Step 4: Run focused tests and typecheck**

Run: `npm test -- tests/sound.test.ts && npm run typecheck`

Expected: all sound tests PASS and TypeScript exits 0.

- [ ] **Step 5: Commit the engine**

```bash
git add src/core/sound.ts tests/sound.test.ts
git commit -m "feat: add reusable typing sound controller"
```

### Task 2: Route app input to exactly one sound

**Files:**
- Modify: `src/app.ts`
- Modify: `tests/app.test.ts`

- [ ] **Step 1: Add failing app-routing tests**

Add a `SoundController` spy and inject it into a recreated app:

```ts
const sound = {
  playKey: vi.fn(),
  playLevelComplete: vi.fn(),
  setEnabled: vi.fn(),
  destroy: vi.fn(),
};
app.destroy();
app = createTypingApp(document.querySelector<HTMLElement>("#app")!, window.localStorage, sound);
```

Assert all of the following as separate tests:

```ts
window.dispatchEvent(new KeyboardEvent("keydown", { key: "m" }));
expect(sound.playKey).toHaveBeenCalledOnce();
expect(sound.playKey).toHaveBeenLastCalledWith("correct");

window.dispatchEvent(new KeyboardEvent("keydown", { key: "x" }));
expect(sound.playKey).toHaveBeenCalledOnce();
expect(sound.playKey).toHaveBeenLastCalledWith("wrong");

window.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" }));
window.dispatchEvent(new KeyboardEvent("keydown", { key: "m", repeat: true }));
expect(sound.playKey).not.toHaveBeenCalled();

document.querySelector<HTMLButtonElement>("[data-key='m']")!.click();
expect(sound.playKey).toHaveBeenCalledTimes(1);
expect(sound.playKey).toHaveBeenCalledWith("correct");
```

For a Hanzi task, dispatch `keydown` for `n`, ` `, `1`, `Backspace`, and `Enter`; expect five `neutral` calls. Dispatch `Shift`, `Tab`, `Escape`, a repeated key and a Ctrl-modified key; expect no additional calls. Then dispatch composition/input completion and prove no extra click is emitted.

Finish a passing level and assert `playLevelComplete` once. Create an under-80%-accuracy run and assert zero completion calls. Toggle sound and assert `setEnabled(false)` plus saved progress. Destroy the app and assert `destroy()` once.

- [ ] **Step 2: Run the app test and verify red state**

Run: `npm test -- tests/app.test.ts`

Expected: FAIL because the third app argument and semantic sound calls are not implemented.

- [ ] **Step 3: Inject the controller and classify physical keys**

Change the factory signature and initialize the controller after progress is parsed:

```ts
export function createTypingApp(
  root: HTMLElement,
  storage: Storage = window.localStorage,
  providedSound?: SoundController,
): TypingApp {
  // parse progress first
  const sound = providedSound ?? createSoundController(progress.sound);
```

Add one focused classifier:

```ts
function isTypingFeedbackKey(event: KeyboardEvent): boolean {
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return false;
  return event.key.length === 1 || event.key === "Backspace" || event.key === "Enter";
}
```

Route events with these exact rules:

```ts
function handleKeydown(event: KeyboardEvent): void {
  if (event.key === "Escape") {
    renderMap();
    return;
  }
  if (event.repeat) return;
  const task = currentTask();
  if (task?.mode === "hanzi" && isTypingFeedbackKey(event)) sound.playKey("neutral");
  if (handlePinyinKey(event.key)) event.preventDefault();
}
```

Inside `handlePinyinKey`, call only `sound.playKey("wrong")` after an accepted wrong key or `sound.playKey("correct")` after an accepted correct key. Remove audio from `showError()` and remove the post-commit Hanzi tone. In `finishLevel()`, call `sound.playLevelComplete()` exactly once inside the `if (passed)` branch. On the sound button call `sound.setEnabled(progress.sound)` immediately after `updateSound`. In `destroy()` call `sound.destroy()`.

- [ ] **Step 4: Run app and regression tests**

Run: `npm test -- tests/app.test.ts && npm test`

Expected: app tests PASS, then the complete Vitest suite PASS with no changed scoring or persistence assertions.

- [ ] **Step 5: Commit the app integration**

```bash
git add src/app.ts tests/app.test.ts
git commit -m "feat: add typing and level-complete sound feedback"
```

### Task 3: Browser contract and user documentation

**Files:**
- Modify: `e2e/adventure.spec.ts`
- Modify: `README.md`

- [ ] **Step 1: Add a failing browser sound contract**

Install an init-script spy before loading the app. The fake context should push oscillator start records into `window.__audioEvents` and implement the exact methods the controller uses:

```ts
await page.addInitScript(() => {
  const events: Array<{ frequency: number; start: number; stop: number }> = [];
  Object.defineProperty(window, "__audioEvents", { value: events });
  class FakeAudioContext {
    currentTime = 0;
    state = "running";
    destination = {};
    createOscillator() {
      const record = { frequency: 0, start: 0, stop: 0 };
      return {
        type: "sine",
        frequency: { set value(value: number) { record.frequency = value; } },
        connect() {},
        start(time = 0) { record.start = time; events.push(record); },
        stop(time = 0) { record.stop = time; },
      };
    }
    createGain() {
      return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} };
    }
    resume() { return Promise.resolve(); }
    close() { this.state = "closed"; return Promise.resolve(); }
  }
  Object.defineProperty(window, "AudioContext", { configurable: true, value: FakeAudioContext });
});
```

Type a whole first level rapidly, assert the number of 40ms key tones equals the exact number of answer letters, and assert exactly three 120ms completion tones. In a second test, start with `sound: false`, type one accepted key, and assert `window.__audioEvents` remains empty.

- [ ] **Step 2: Run the targeted browser test and verify red state if app integration is incomplete**

Run: `npm run test:e2e -- --grep "音效"`

Expected before Task 2 integration: FAIL on event counts. Expected after Task 2: PASS.

- [ ] **Step 3: Document the feature**

Add this concise README feature bullet without changing deployment instructions:

```md
- 柔和打字音效：关卡中每次有效按键都有本地合成的轻木质反馈，成功过关时播放三音阶提示；可用页面声音按钮随时关闭。
```

- [ ] **Step 4: Run the full quality gate**

Run: `npm test && npm run build && npm run test:e2e`

Expected: all Vitest tests PASS, TypeScript/Vite build exits 0, all Playwright desktop/mobile cases PASS except existing conditional project skips.

- [ ] **Step 5: Commit browser coverage and docs**

```bash
git add e2e/adventure.spec.ts README.md
git commit -m "test: cover typing sound feedback in browser"
```

### Task 4: Release and live verification

**Files:**
- Verify generated output: `dist/index.html`, `dist/assets/*`
- No source-file changes expected unless verification exposes a defect.

- [ ] **Step 1: Review branch scope**

Run: `git status --short && git diff --check && git log --oneline main..HEAD`

Expected: clean worktree, no whitespace errors, and only the design, plan, sound implementation, app integration, tests and README commits.

- [ ] **Step 2: Merge and push the approved branch**

```bash
git checkout main
git merge --ff-only agent/typing-sound-feedback
git push origin main
```

Expected: fast-forward merge and successful push to `origin/main`.

- [ ] **Step 3: Wait for GitHub Pages deployment**

Run: `gh run list --workflow pages-build-deployment --limit 1`

Expected: the run for the pushed commit reaches `completed success`.

- [ ] **Step 4: Verify the public site**

Open `https://fanghongquan.github.io/fangzi/` in a fresh browser page, clear the game progress, complete level 1 with sound on, and verify:

- every accepted on-screen or physical key produces one short click;
- one wrong pinyin key produces one lower click and no duplicate;
- the successful result produces one three-note ascending cue;
- turning sound off prevents both key and completion sounds;
- the page remains responsive and no console error is emitted.

- [ ] **Step 5: Record release evidence**

Run: `git status --short --branch && git rev-parse HEAD && git rev-parse origin/main`

Expected: local `main` is clean and both hashes are identical.
