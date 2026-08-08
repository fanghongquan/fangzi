import type { ChapterId } from "../types";

export interface ChapterDefinition {
  readonly id: ChapterId;
  readonly name: string;
  readonly subtitle: string;
  readonly levelStart: number;
  readonly levelEnd: number;
  readonly unlockLevel: number;
  readonly homeEyebrow: string;
  readonly unlockTitle: string;
  readonly unlockPetHint: string;
}

export const CHAPTERS: readonly ChapterDefinition[] = Object.freeze([
  Object.freeze({
    id: "zhuque",
    name: "朱雀·百鸟朝阳",
    subtitle: "点亮拼音火种，和朱雀一起飞向朝阳！",
    levelStart: 1,
    levelEnd: 30,
    unlockLevel: 1,
    homeEyebrow: "第一篇章 · 朱雀启程",
    unlockTitle: "朱雀篇已经开启",
    unlockPetHint: "闯关收集火羽，让朱雀慢慢长大吧！",
  }),
  Object.freeze({
    id: "qinglong",
    name: "青龙·云海觉醒",
    subtitle: "穿过奇妙云海，唤醒勇敢的青龙伙伴！",
    levelStart: 31,
    levelEnd: 60,
    unlockLevel: 31,
    homeEyebrow: "第二篇章 · 青龙觉醒",
    unlockTitle: "新的篇章已开启：青龙云海",
    unlockPetHint: "下一关会遇见青龙珠，一起照顾它吧！",
  }),
  Object.freeze({
    id: "baihu",
    name: "白虎·啸风雪岭",
    subtitle: "踏上闪亮雪岭，和白虎一起迎风奔跑！",
    levelStart: 61,
    levelEnd: 90,
    unlockLevel: 61,
    homeEyebrow: "第三篇章 · 白虎踏雪",
    unlockTitle: "新的篇章已开启：白虎雪岭",
    unlockPetHint: "下一关会遇见白虎幼崽，陪它勇敢长大吧！",
  }),
  Object.freeze({
    id: "xuanwu",
    name: "玄武·镇海玄境",
    subtitle: "潜入神秘海境，和玄武一起守护蓝色家园！",
    levelStart: 91,
    levelEnd: 120,
    unlockLevel: 91,
    homeEyebrow: "第四篇章 · 玄武镇海",
    unlockTitle: "新的篇章已开启：玄武海境",
    unlockPetHint: "下一关会遇见玄武灵卵，陪它探索大海吧！",
  }),
]);

const FIRST_CHAPTER = CHAPTERS[0]!;
const LAST_CHAPTER = CHAPTERS[CHAPTERS.length - 1]!;

export function getChapter(id: ChapterId): ChapterDefinition {
  const chapter = CHAPTERS.find((candidate) => candidate.id === id);
  if (!chapter) {
    throw new Error(`未知篇章：${String(id)}`);
  }
  return chapter;
}

export function chapterForLevel(level: number): ChapterDefinition {
  if (
    !Number.isInteger(level)
    || level < FIRST_CHAPTER.levelStart
    || level > LAST_CHAPTER.levelEnd
  ) {
    throw new Error(`无效关卡：${String(level)}`);
  }

  const chapter = CHAPTERS.find(
    (candidate) => level >= candidate.levelStart && level <= candidate.levelEnd,
  );
  if (!chapter) {
    throw new Error(`找不到第 ${level} 关所属的篇章`);
  }
  return chapter;
}

export function latestUnlockedChapter(unlockedLevel: number): ChapterDefinition {
  if (!Number.isFinite(unlockedLevel)) {
    throw new Error(`无效的已解锁关卡：${String(unlockedLevel)}`);
  }

  const clampedLevel = Math.min(
    LAST_CHAPTER.levelEnd,
    Math.max(FIRST_CHAPTER.levelStart, Math.trunc(unlockedLevel)),
  );
  for (let index = CHAPTERS.length - 1; index >= 0; index -= 1) {
    const chapter = CHAPTERS[index]!;
    if (clampedLevel >= chapter.unlockLevel) return chapter;
  }
  return FIRST_CHAPTER;
}
