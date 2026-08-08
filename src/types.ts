export type InputMode = "pinyin" | "hanzi";

export type ChapterId = "zhuque" | "qinglong" | "baihu" | "xuanwu";

export interface TypingTask {
  hanzi: string;
  pinyin: string[];
  mode: InputMode;
  answer: string;
}

export interface World {
  id: string;
  chapter: ChapterId;
  name: string;
  animal: string;
  color: string;
  description: string;
}

export interface Level {
  id: number;
  worldId: string;
  title: string;
  tasks: TypingTask[];
}

export interface LevelRecord {
  stars: number;
  accuracy: number;
}

export interface Progress {
  version: 1;
  unlockedLevel: number;
  levels: Record<string, LevelRecord>;
  sound: boolean;
  recentLevel: number;
}
