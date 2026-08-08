import "./style.css";
import { applyPinyinKey, evaluateHanziInput } from "./core/input";
import { getPetState } from "./core/pet";
import { pairHanziWithPinyin } from "./core/pinyin";
import {
  defaultProgress,
  parseProgress,
  recordLevelResult,
  serializeProgress,
  updateSound,
} from "./core/progress";
import { calculateAccuracy, canPass, starsForAccuracy } from "./core/scoring";
import { createSoundController, type SoundController } from "./core/sound";
import {
  CHAPTERS,
  chapterForLevel,
  latestUnlockedChapter,
} from "./data/chapters";
import { getLevel, getWorld, levels, worlds } from "./data/levels";
import type { ChapterId, Level, Progress, TypingTask } from "./types";
import { renderPetView } from "./ui/pet-view";

const STORAGE_KEY = "hanzi-adventure-progress";
const KEYBOARD_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const PUNCTUATION = /^[，。！？、；：]$/;
const MAX_LEVEL = CHAPTERS[CHAPTERS.length - 1]!.levelEnd;

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export interface TypingApp {
  renderHome(): void;
  renderMap(): void;
  startLevel(levelId: number): void;
  destroy(): void;
}

export function createTypingApp(
  root: HTMLElement,
  storage: Storage = window.localStorage,
  providedSound?: SoundController,
): TypingApp {
  let progress: Progress;
  let storageAvailable = true;
  let currentLevel: Level | undefined;
  let taskIndex = 0;
  let letterIndex = 0;
  let correctInputs = 0;
  let totalInputs = 0;
  let isComposing = false;
  let levelStartedAt = 0;
  let lastMode: TypingTask["mode"] | undefined;
  let destroyed = false;

  try {
    progress = parseProgress(storage.getItem(STORAGE_KEY));
  } catch {
    progress = defaultProgress();
    storageAvailable = false;
  }

  const sound = providedSound ?? createSoundController(progress.sound);
  sound.setEnabled(progress.sound);

  let selectedChapter: ChapterId = latestUnlockedChapter(progress.unlockedLevel).id;

  function isChapterUnlocked(chapterId: ChapterId): boolean {
    const chapter = CHAPTERS.find((candidate) => candidate.id === chapterId);
    return chapter !== undefined && progress.unlockedLevel >= chapter.unlockLevel;
  }

  function speciesForLevel(levelId: number): ChapterId {
    return chapterForLevel(levelId).id;
  }

  function saveProgress(): void {
    try {
      storage.setItem(STORAGE_KEY, serializeProgress(progress));
    } catch {
      storageAvailable = false;
    }
  }

  function totalStars(): number {
    return Object.values(progress.levels).reduce((sum, record) => sum + record.stars, 0);
  }

  function resetPageScroll(): void {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }

  function renderHome(): void {
    resetPageScroll();
    currentLevel = undefined;
    const hasProgress = progress.unlockedLevel > 1 || Object.keys(progress.levels).length > 0;
    const homeChapter = latestUnlockedChapter(progress.unlockedLevel);
    const homeSpecies = homeChapter.id;
    const pet = getPetState(progress, homeSpecies);
    const completedChapterBadges = CHAPTERS.filter(
      (chapter) =>
        chapter.levelEnd < homeChapter.levelStart
        && (progress.levels[String(chapter.levelEnd)]?.stars ?? 0) > 0,
    )
      .map(
        (chapter) => `
          <span class="chapter-legacy-badge" data-completed-chapter="${chapter.id}" aria-label="${escapeHtml(chapter.name)}已经完成">
            ${escapeHtml(getPetState(progress, chapter.id).species.name)}已觉醒 <b aria-hidden="true">✓</b>
          </span>
        `,
      )
      .join("");
    const homeMarks = worlds
      .filter((world) => world.chapter === homeSpecies)
      .map((world) => `<span title="${escapeHtml(world.name)}">${world.animal}</span>`)
      .join("");
    root.innerHTML = `
      <section class="screen home-screen">
        <div class="leaf leaf-a" aria-hidden="true">🍃</div>
        <div class="leaf leaf-b" aria-hidden="true">🌿</div>
        <header class="home-hero">
          <div class="brand-stamp" aria-hidden="true"><span>🐼</span></div>
          <p class="eyebrow">${escapeHtml(homeChapter.homeEyebrow)}</p>
          <h1>中文打字<br><em>大冒险</em></h1>
          <p class="home-copy">和动物伙伴一起认识汉字、找到拼音字母</p>
        </header>
        <aside class="pet-den">
          ${renderPetView(pet, "large")}
          ${completedChapterBadges ? `<div class="chapter-legacy-badges">${completedChapterBadges}</div>` : ""}
          <div class="pet-world-marks" aria-label="五个冒险世界">
            ${homeMarks}
          </div>
        </aside>
        <div class="home-actions">
          <button class="primary-button" data-action="start">
            <span>${hasProgress ? "继续冒险" : "开始冒险"}</span><b aria-hidden="true">→</b>
          </button>
          <button class="sound-button" data-action="sound" aria-label="${progress.sound ? "关闭声音" : "打开声音"}">
            ${progress.sound ? "🔊 声音已开" : "🔇 声音已关"}
          </button>
        </div>
        <footer class="home-footer">
          <span>⭐ 已收集 ${totalStars()} 颗星</span>
          <span>进度只保存在这台设备</span>
        </footer>
      </section>
    `;
  }

  function renderMap(): void {
    resetPageScroll();
    currentLevel = undefined;
    const current = getPetState(progress, selectedChapter);
    const chapterWorlds = worlds.filter((world) => world.chapter === selectedChapter);
    const chapterButtons = CHAPTERS.map((chapter, chapterIndex) => {
      const unlocked = isChapterUnlocked(chapter.id);
      const label = unlocked
        ? chapter.name
        : `🔒 完成第${chapter.unlockLevel - 1}关后开启`;
      return `
        <button class="chapter-button" data-chapter="${chapter.id}" aria-pressed="${selectedChapter === chapter.id}" ${unlocked ? "" : "disabled"}>
          <span>第${chapterIndex + 1}篇章</span><strong>${escapeHtml(label)}</strong>
        </button>
      `;
    }).join("");
    const worldMarkup = chapterWorlds
      .map((world, worldIndex) => {
        const worldLevels = levels.filter((level) => level.worldId === world.id);
        const unlocked = worldLevels.some((level) => level.id <= progress.unlockedLevel);
        return `
          <article class="world-card ${unlocked ? "" : "world-card--locked"}" data-world="${world.id}" style="--world-color:${world.color}">
            <div class="world-heading">
              <span class="world-number">第${worldIndex + 1}站</span>
              <span class="world-animal" aria-hidden="true">${world.animal}</span>
              <div><h2>${world.name}</h2><p>${world.description}</p></div>
            </div>
            <div class="level-path">
              ${worldLevels
                .map((level) => {
                  const record = progress.levels[String(level.id)];
                  const locked = level.id > progress.unlockedLevel;
                  const mode = level.id % 6 === 0 ? "伙伴挑战" : level.tasks[0]?.mode === "pinyin" ? "拼音" : "汉字";
                  return `
                    <button class="level-node ${record ? "level-node--done" : ""}" data-level="${level.id}" ${locked ? "disabled" : ""} aria-label="第${level.id}关 ${level.title}${locked ? "，尚未解锁" : ""}">
                      <span class="level-icon">${locked ? "🔒" : level.id % 6 === 0 ? "🏆" : level.id}</span>
                      <span class="level-name">${escapeHtml(level.title)}</span>
                      <span class="level-mode">${mode}</span>
                      <span class="level-stars" aria-label="${record?.stars ?? 0}颗星">${"★".repeat(record?.stars ?? 0)}${"☆".repeat(3 - (record?.stars ?? 0))}</span>
                    </button>
                  `;
                })
                .join("")}
            </div>
          </article>
        `;
      })
      .join("");

    root.innerHTML = `
      <section class="screen map-screen">
        <header class="map-header">
          <button class="icon-button" data-action="home" aria-label="返回首页">←</button>
          <div><p class="eyebrow">我的探险路线</p><h1>选择一关</h1></div>
          <div class="star-counter" aria-label="已经收集${totalStars()}颗星">⭐ ${totalStars()}</div>
        </header>
        <nav class="chapter-switcher" aria-label="选择冒险篇章">
          ${chapterButtons}
        </nav>
        ${renderPetView(current, "compact")}
        <div class="world-list">${worldMarkup}</div>
      </section>
    `;
  }

  function startLevel(levelId: number): void {
    const level = getLevel(levelId);
    if (!level) return;
    currentLevel = level;
    taskIndex = 0;
    letterIndex = 0;
    correctInputs = 0;
    totalInputs = 0;
    isComposing = false;
    lastMode = undefined;
    levelStartedAt = performance.now();
    resetPageScroll();
    renderPlay();
  }

  function currentTask(): TypingTask | undefined {
    return currentLevel?.tasks[taskIndex];
  }

  function renderTarget(task: TypingTask): string {
    const units = pairHanziWithPinyin(task.hanzi, task.pinyin).map((pair) => {
      const punctuation = pair.pinyin === "" && PUNCTUATION.test(pair.hanzi);
      return {
        punctuation,
        markup: `
          <span class="target-unit${punctuation ? " target-unit--punctuation" : ""}">
            ${pair.pinyin ? `<span class="target-pinyin">${escapeHtml(pair.pinyin)}</span>` : ""}
            <span class="target-hanzi">${escapeHtml(pair.hanzi)}</span>
          </span>
        `,
      };
    });
    const clusters: string[] = [];
    for (let index = 0; index < units.length; index += 1) {
      const unit = units[index]!;
      const punctuation = units[index + 1];
      if (!unit.punctuation && punctuation?.punctuation) {
        clusters.push(`<span class="target-cluster">${unit.markup}${punctuation.markup}</span>`);
        index += 1;
      } else {
        clusters.push(unit.markup);
      }
    }
    return clusters.join("");
  }

  function renderKeyboard(answer: string): string {
    const nextKey = answer[letterIndex]?.toLowerCase();
    return KEYBOARD_ROWS.map(
      (row) => `
        <div class="keyboard-row">
          ${[...row]
            .map(
              (key) => `<button type="button" class="key ${key === nextKey ? "key--next" : ""}" data-key="${key}" aria-label="字母 ${key.toUpperCase()}">${key.toUpperCase()}</button>`,
            )
            .join("")}
        </div>
      `,
    ).join("");
  }

  function renderPlay(): void {
    const level = currentLevel;
    const task = currentTask();
    if (!level || !task) return;
    const world = getWorld(level.worldId);
    const modeChanged = lastMode !== undefined && lastMode !== task.mode;
    lastMode = task.mode;
    const modeLabel = task.mode === "pinyin" ? "直接敲拼音字母" : "切换拼音输入法，打出汉字";
    const typed = task.mode === "pinyin" ? task.answer.slice(0, letterIndex) : "";
    const remaining = task.mode === "pinyin" ? task.answer.slice(letterIndex) : "";
    const accuracy = calculateAccuracy(correctInputs, totalInputs);
    const pet = getPetState(progress, speciesForLevel(level.id));
    const targetLength = [...task.hanzi].length;
    const targetClass = [
      "target-word",
      targetLength > 6 ? "target-word--long" : "",
      targetLength > 10 ? "target-word--passage" : "",
    ].filter(Boolean).join(" ");

    root.innerHTML = `
      <section class="screen play-screen" style="--world-color:${world?.color ?? "#4e9a64"}">
        <header class="play-header">
          <button class="icon-button" data-action="map" aria-label="返回地图">←</button>
          <div class="level-heading">${renderPetView(pet, "avatar")}<div><small>第 ${level.id} 关</small><strong>${escapeHtml(level.title)}</strong></div></div>
          <button class="icon-button" data-action="sound" aria-label="${progress.sound ? "关闭声音" : "打开声音"}">${progress.sound ? "🔊" : "🔇"}</button>
        </header>
        <div class="journey-bar" aria-label="本关进度">
          <span class="journey-fill" style="width:${Math.round((taskIndex / level.tasks.length) * 100)}%"></span>
          <span class="journey-animal" style="left:clamp(8px, ${Math.round((taskIndex / level.tasks.length) * 100)}%, calc(100% - 34px))">${world?.animal ?? "🐼"}</span>
        </div>
        ${modeChanged ? `<div class="mode-change">新的回合！${modeLabel}</div>` : ""}
        <div class="play-stats">
          <span data-task-progress>${taskIndex + 1} / ${level.tasks.length}</span>
          <span>正确率 ${accuracy}%</span>
        </div>
        <article class="target-card" data-answer="${escapeHtml(task.answer)}">
          <p class="mode-label">${modeLabel}</p>
          <div class="${targetClass}" aria-label="目标词语 ${escapeHtml(task.hanzi)}">${renderTarget(task)}</div>
          ${task.answer.includes("v") && task.mode === "pinyin" ? '<p class="v-tip">看到 ü 时，请按键盘上的 V</p>' : ""}
          ${
            task.mode === "pinyin"
              ? `<div class="answer-track" aria-label="拼音输入进度"><b>${escapeHtml(typed)}</b><span>${escapeHtml(remaining)}</span></div>`
              : `<label class="hanzi-input-wrap"><span>在这里输入汉字</span><input data-hanzi-input type="text" inputmode="text" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="输入目标汉字" /></label>`
          }
          <p class="feedback" data-feedback>${task.mode === "pinyin" ? "看清拼音，从高亮字母开始" : "选好汉字并上屏后，才会进行判断"}</p>
        </article>
        ${task.mode === "pinyin" ? `<div class="screen-keyboard" aria-label="拼音字母键盘">${renderKeyboard(task.answer)}</div>` : '<div class="ime-helper"><span aria-hidden="true">⌨️</span><p><b>先切换到中文输入法</b><br>输入拼音，再选择正确汉字</p></div>'}
      </section>
    `;

    const hanziInput = root.querySelector<HTMLInputElement>("[data-hanzi-input]");
    if (hanziInput) {
      hanziInput.addEventListener("compositionstart", () => {
        isComposing = true;
      });
      hanziInput.addEventListener("compositionend", () => {
        isComposing = false;
        handleHanziInput(hanziInput);
      });
      hanziInput.addEventListener("input", () => handleHanziInput(hanziInput));
      hanziInput.focus();
    }
  }

  function showError(message: string): void {
    const card = root.querySelector(".target-card");
    const feedback = root.querySelector<HTMLElement>("[data-feedback]");
    card?.classList.remove("is-error");
    void (card as HTMLElement | null)?.offsetWidth;
    card?.classList.add("is-error");
    if (feedback) feedback.textContent = message;
  }

  function handlePinyinKey(key: string): boolean {
    const task = currentTask();
    if (!currentLevel || !task || task.mode !== "pinyin") return false;
    const result = applyPinyinKey(task.answer, letterIndex, key);
    if (result.ignored) return false;
    totalInputs += 1;
    if (!result.correct) {
      showError(`再找一找，下一个字母是 ${task.answer[letterIndex]?.toUpperCase() ?? ""}`);
      sound.playKey("wrong");
      return true;
    }
    correctInputs += 1;
    letterIndex = result.index;
    sound.playKey("correct");
    if (letterIndex >= task.answer.length) completeTask();
    else renderPlay();
    return true;
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      renderMap();
      return;
    }
    if (
      event.target instanceof Element
      && event.target.closest("button")
      && (event.key === "Enter" || event.key === " ")
    ) {
      if (event.repeat) event.preventDefault();
      return;
    }
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
    const task = currentTask();
    if (!currentLevel || !task) return;
    if (handlePinyinKey(event.key)) {
      event.preventDefault();
      return;
    }
    if (event.key.length === 1 || event.key === "Backspace" || event.key === "Enter") {
      sound.playKey("neutral");
    }
  }

  function handleHanziInput(input: HTMLInputElement): void {
    if (!root.contains(input)) return;
    const task = currentTask();
    if (!currentLevel || !task || task.mode !== "hanzi") return;
    const result = evaluateHanziInput(input.value.trim(), task.hanzi, isComposing);
    if (result.status === "composing" || result.status === "pending") return;
    if (result.status === "incorrect") {
      totalInputs += 1;
      showError("这个字还不对，看看上面的目标再试一次");
      input.value = "";
      input.focus();
      return;
    }
    correctInputs += [...task.hanzi].length;
    totalInputs += [...task.hanzi].length;
    completeTask();
  }

  function completeTask(): void {
    taskIndex += 1;
    letterIndex = 0;
    isComposing = false;
    if (!currentLevel || taskIndex >= currentLevel.tasks.length) {
      finishLevel();
      return;
    }
    renderPlay();
  }

  function finishLevel(): void {
    const level = currentLevel;
    if (!level) return;
    const accuracy = calculateAccuracy(correctInputs, totalInputs);
    const stars = starsForAccuracy(accuracy);
    const passed = canPass(accuracy);
    const elapsedSeconds = Math.max(1, Math.round((performance.now() - levelStartedAt) / 1000));
    const petSpecies = speciesForLevel(level.id);
    const chapter = chapterForLevel(level.id);
    const chapterIndex = CHAPTERS.findIndex((candidate) => candidate.id === chapter.id);
    const nextChapter = CHAPTERS[chapterIndex + 1];
    const beforePet = getPetState(progress, petSpecies);
    const unlockedBefore = progress.unlockedLevel;
    if (passed) {
      progress = recordLevelResult(progress, level.id, stars, accuracy);
      saveProgress();
      sound.playLevelComplete();
    }
    const afterPet = getPetState(progress, petSpecies);
    const evolved = passed && beforePet.stage.id !== afterPet.stage.id;
    const gainedGrowth = passed && afterPet.completedLevels > beforePet.completedLevels;
    const newChapterUnlocked =
      passed
      && nextChapter !== undefined
      && level.id === chapter.levelEnd
      && unlockedBefore < nextChapter.unlockLevel
      && progress.unlockedLevel >= nextChapter.unlockLevel;
    if (newChapterUnlocked && nextChapter) selectedChapter = nextChapter.id;
    const petName = escapeHtml(afterPet.species.name);
    const petResultMessage = evolved
      ? petSpecies === "zhuque"
        ? "宠物进化！"
        : `${petName}进化！`
      : gainedGrowth
        ? petSpecies === "zhuque"
          ? "成长值 +1"
          : `${petName}成长值 +1`
        : passed
          ? "本关已经通关过"
          : `${petSpecies === "zhuque" ? "宠物" : petName}等待你再次挑战`;
    const finalAwakening = passed && level.id === MAX_LEVEL;
    resetPageScroll();
    const world = getWorld(level.worldId);
    root.innerHTML = `
      <section class="screen result-screen">
        <div class="result-burst" aria-hidden="true">${passed ? "🎉" : "🌱"}</div>
        <p class="eyebrow">第 ${level.id} 关 · ${escapeHtml(level.title)}</p>
        <h1>${passed ? "闯关成功" : "再试一次"}</h1>
        <div class="result-animal" aria-hidden="true">${world?.animal ?? "🐼"}</div>
        <div class="result-stars" aria-label="获得${stars}颗星">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</div>
        <p class="result-message">${passed ? "你认真地完成了这一段旅程！" : "慢一点、看清拼音，就会越来越熟练。"}</p>
        ${newChapterUnlocked && nextChapter ? `<p class="chapter-unlock" data-chapter="${nextChapter.id}"><span aria-hidden="true">✦</span><strong>${escapeHtml(nextChapter.unlockTitle)}</strong><small>${escapeHtml(nextChapter.unlockPetHint)}</small></p>` : ""}
        ${finalAwakening ? `<p class="final-awakening"><span aria-hidden="true">✦</span><strong>四象守护全部觉醒</strong><small>你完成了全部${MAX_LEVEL}关，真了不起！</small></p>` : ""}
        <div class="pet-result ${evolved ? "pet-evolution" : ""}">
          <strong>${petResultMessage}</strong>
          ${renderPetView(afterPet, "compact")}
        </div>
        <div class="result-data">
          <div><b>${accuracy}%</b><span>正确率</span></div>
          <div><b>${level.tasks.length}</b><span>完成词语</span></div>
          <div><b>${elapsedSeconds}秒</b><span>本次用时</span></div>
        </div>
        ${!storageAvailable ? '<p class="save-warning">浏览器未能保存进度，本次仍可继续游玩。</p>' : ""}
        <div class="result-actions">
          ${passed && level.id < MAX_LEVEL ? '<button class="primary-button" data-action="next">下一关 <b>→</b></button>' : ""}
          <button class="secondary-button" data-action="replay">再玩一次</button>
          <button class="text-button" data-action="map">返回地图</button>
        </div>
      </section>
    `;
  }

  function handleClick(event: MouseEvent): void {
    const target = (event.target as HTMLElement).closest<HTMLElement>("button");
    if (!target || target.hasAttribute("disabled")) return;
    if (target.dataset.key) {
      handlePinyinKey(target.dataset.key);
      return;
    }
    const chapter = target.dataset.chapter as ChapterId | undefined;
    if (chapter) {
      if (!isChapterUnlocked(chapter)) return;
      selectedChapter = chapter;
      renderMap();
      return;
    }
    const levelId = Number(target.dataset.level);
    if (Number.isInteger(levelId) && levelId > 0) {
      startLevel(levelId);
      return;
    }

    switch (target.dataset.action) {
      case "start":
      case "map":
        renderMap();
        break;
      case "home":
        renderHome();
        break;
      case "replay":
        if (currentLevel) startLevel(currentLevel.id);
        break;
      case "next":
        if (currentLevel) startLevel(Math.min(MAX_LEVEL, currentLevel.id + 1));
        break;
      case "sound":
        progress = updateSound(progress, !progress.sound);
        sound.setEnabled(progress.sound);
        saveProgress();
        if (currentLevel) renderPlay();
        else renderHome();
        break;
    }
  }

  root.addEventListener("click", handleClick);
  window.addEventListener("keydown", handleKeydown);
  renderHome();

  return {
    renderHome,
    renderMap,
    startLevel,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      root.removeEventListener("click", handleClick);
      window.removeEventListener("keydown", handleKeydown);
      sound.destroy();
    },
  };
}

const root = document.querySelector<HTMLElement>("#app");
if (root) createTypingApp(root);
