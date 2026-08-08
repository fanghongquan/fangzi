import { normalizePinyin } from "../core/pinyin";
import type { InputMode, Level, TypingTask, World } from "../types";

type WordSeed = readonly [hanzi: string, pinyin: readonly string[]];

const word = (hanzi: string, ...pinyin: string[]): WordSeed => [hanzi, pinyin];

function makeTasks(words: readonly WordSeed[], mode: InputMode): TypingTask[] {
  return words.map(([hanzi, pinyin]) => ({
    hanzi,
    pinyin: [...pinyin],
    mode,
    answer: mode === "pinyin" ? normalizePinyin(pinyin.join("")) : hanzi,
  }));
}

function challenge(words: readonly WordSeed[]): TypingTask[] {
  return [...makeTasks(words, "pinyin"), ...makeTasks(words, "hanzi")];
}

export const worlds: World[] = [
  {
    id: "forest",
    name: "森林",
    animal: "🐼",
    color: "#4e9a64",
    description: "和熊猫一起认识身边的字",
  },
  {
    id: "ocean",
    name: "海洋",
    animal: "🐬",
    color: "#3d91c8",
    description: "跟着海豚发现蓝色世界",
  },
  {
    id: "sky",
    name: "天空",
    animal: "🦜",
    color: "#7085dc",
    description: "乘着云朵飞向彩虹",
  },
  {
    id: "snow",
    name: "雪山",
    animal: "🐧",
    color: "#6d9eaf",
    description: "陪企鹅走过冰雪小路",
  },
  {
    id: "space",
    name: "太空",
    animal: "🐰",
    color: "#8068c7",
    description: "和兔子一起飞向星星",
  },
];

const forest1 = [word("猫", "māo"), word("狗", "gǒu"), word("鸟", "niǎo"), word("鱼", "yú")];
const forest2 = [
  word("小猫", "xiǎo", "māo"),
  word("小狗", "xiǎo", "gǒu"),
  word("小鸟", "xiǎo", "niǎo"),
  word("小鱼", "xiǎo", "yú"),
];
const forest3 = [
  word("白兔", "bái", "tù"),
  word("熊猫", "xióng", "māo"),
  word("松鼠", "sōng", "shǔ"),
  word("花鹿", "huā", "lù"),
];
const forest4 = [word("大", "dà"), word("小", "xiǎo"), word("上", "shàng"), word("下", "xià")];
const forest6 = [word("山", "shān"), word("林", "lín"), word("竹", "zhú"), word("叶", "yè")];

const ocean1 = [word("水", "shuǐ"), word("云", "yún"), word("雨", "yǔ"), word("风", "fēng")];
const ocean2 = [
  word("海马", "hǎi", "mǎ"),
  word("海星", "hǎi", "xīng"),
  word("白鲸", "bái", "jīng"),
  word("海豚", "hǎi", "tún"),
];
const ocean3 = [
  word("蓝天", "lán", "tiān"),
  word("白云", "bái", "yún"),
  word("大海", "dà", "hǎi"),
  word("浪花", "làng", "huā"),
];

const sky1 = [word("日", "rì"), word("月", "yuè"), word("星", "xīng"), word("空", "kōng")];
const sky2 = [
  word("小鸟", "xiǎo", "niǎo"),
  word("白鹤", "bái", "hè"),
  word("燕子", "yàn", "zi"),
  word("老鹰", "lǎo", "yīng"),
];
const sky3 = [
  word("太阳", "tài", "yáng"),
  word("月亮", "yuè", "liàng"),
  word("星星", "xīng", "xīng"),
  word("彩虹", "cǎi", "hóng"),
];
const sky6 = [
  word("蓝天", "lán", "tiān"),
  word("白云", "bái", "yún"),
  word("春风", "chūn", "fēng"),
  word("细雨", "xì", "yǔ"),
];

const snow1 = [word("冰", "bīng"), word("雪", "xuě"), word("山", "shān"), word("石", "shí")];
const snow2 = [
  word("企鹅", "qǐ", "é"),
  word("雪人", "xuě", "rén"),
  word("火炉", "huǒ", "lú"),
  word("手套", "shǒu", "tào"),
];
const snow3 = [
  word("大雪", "dà", "xuě"),
  word("冰山", "bīng", "shān"),
  word("雪花", "xuě", "huā"),
  word("寒风", "hán", "fēng"),
];

const space1 = [word("天", "tiān"), word("地", "dì"), word("光", "guāng"), word("球", "qiú")];
const space2 = [
  word("地球", "dì", "qiú"),
  word("月球", "yuè", "qiú"),
  word("星球", "xīng", "qiú"),
  word("飞船", "fēi", "chuán"),
];
const space3 = [
  word("星空", "xīng", "kōng"),
  word("火箭", "huǒ", "jiàn"),
  word("太空", "tài", "kōng"),
  word("宇宙", "yǔ", "zhòu"),
];

export const levels: Level[] = [
  { id: 1, worldId: "forest", title: "认识小动物", tasks: makeTasks(forest1, "pinyin") },
  { id: 2, worldId: "forest", title: "森林朋友", tasks: makeTasks(forest2, "pinyin") },
  { id: 3, worldId: "forest", title: "快乐森林", tasks: makeTasks(forest3, "pinyin") },
  { id: 4, worldId: "forest", title: "汉字小路", tasks: makeTasks(forest4, "hanzi") },
  { id: 5, worldId: "forest", title: "动物之家", tasks: makeTasks(forest2, "hanzi") },
  { id: 6, worldId: "forest", title: "熊猫挑战", tasks: challenge(forest6) },

  { id: 7, worldId: "ocean", title: "海边发现", tasks: makeTasks(ocean1, "pinyin") },
  { id: 8, worldId: "ocean", title: "海洋朋友", tasks: makeTasks(ocean2, "pinyin") },
  { id: 9, worldId: "ocean", title: "蓝色海洋", tasks: makeTasks(ocean3, "pinyin") },
  { id: 10, worldId: "ocean", title: "汉字小船", tasks: makeTasks(ocean1, "hanzi") },
  { id: 11, worldId: "ocean", title: "海洋汉字", tasks: makeTasks(ocean2, "hanzi") },
  { id: 12, worldId: "ocean", title: "海豚挑战", tasks: challenge(ocean3) },

  { id: 13, worldId: "sky", title: "天空起飞", tasks: makeTasks(sky1, "pinyin") },
  { id: 14, worldId: "sky", title: "飞行朋友", tasks: makeTasks(sky2, "pinyin") },
  { id: 15, worldId: "sky", title: "天空景色", tasks: makeTasks(sky3, "pinyin") },
  { id: 16, worldId: "sky", title: "汉字云梯", tasks: makeTasks(sky1, "hanzi") },
  { id: 17, worldId: "sky", title: "天空汉字", tasks: makeTasks(sky3, "hanzi") },
  { id: 18, worldId: "sky", title: "小鸟挑战", tasks: challenge(sky6) },

  { id: 19, worldId: "snow", title: "雪山脚下", tasks: makeTasks(snow1, "pinyin") },
  { id: 20, worldId: "snow", title: "温暖伙伴", tasks: makeTasks(snow2, "pinyin") },
  { id: 21, worldId: "snow", title: "冬天来了", tasks: makeTasks(snow3, "pinyin") },
  { id: 22, worldId: "snow", title: "汉字雪道", tasks: makeTasks(snow1, "hanzi") },
  { id: 23, worldId: "snow", title: "雪山汉字", tasks: makeTasks(snow2, "hanzi") },
  { id: 24, worldId: "snow", title: "企鹅挑战", tasks: challenge(snow3) },

  { id: 25, worldId: "space", title: "太空出发", tasks: makeTasks(space1, "pinyin") },
  { id: 26, worldId: "space", title: "太空朋友", tasks: makeTasks(space2, "pinyin") },
  { id: 27, worldId: "space", title: "宇宙旅行", tasks: makeTasks(space3, "pinyin") },
  { id: 28, worldId: "space", title: "汉字星路", tasks: makeTasks(space1, "hanzi") },
  { id: 29, worldId: "space", title: "太空汉字", tasks: makeTasks(space2, "hanzi") },
  { id: 30, worldId: "space", title: "兔子挑战", tasks: challenge(space3) },
];

export function getLevel(levelId: number): Level | undefined {
  return levels.find((level) => level.id === levelId);
}

export function getWorld(worldId: string): World | undefined {
  return worlds.find((world) => world.id === worldId);
}
