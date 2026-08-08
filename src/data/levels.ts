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
    chapter: "zhuque",
    name: "森林",
    animal: "🐼",
    color: "#4e9a64",
    description: "和熊猫一起认识身边的字",
  },
  {
    id: "ocean",
    chapter: "zhuque",
    name: "海洋",
    animal: "🐬",
    color: "#3d91c8",
    description: "跟着海豚发现蓝色世界",
  },
  {
    id: "sky",
    chapter: "zhuque",
    name: "天空",
    animal: "🦜",
    color: "#7085dc",
    description: "乘着云朵飞向彩虹",
  },
  {
    id: "snow",
    chapter: "zhuque",
    name: "雪山",
    animal: "🐧",
    color: "#6d9eaf",
    description: "陪企鹅走过冰雪小路",
  },
  {
    id: "space",
    chapter: "zhuque",
    name: "太空",
    animal: "🐰",
    color: "#8068c7",
    description: "和兔子一起飞向星星",
  },
  {
    id: "stone-valley",
    chapter: "qinglong",
    name: "青石山谷",
    animal: "🦌",
    color: "#4f8b70",
    description: "沿着青石小路寻找龙珠",
  },
  {
    id: "water-town",
    chapter: "qinglong",
    name: "江河水乡",
    animal: "🦆",
    color: "#438fa7",
    description: "划过小桥流水认识新词",
  },
  {
    id: "spring-fields",
    chapter: "qinglong",
    name: "春日田野",
    animal: "🐝",
    color: "#6f9f55",
    description: "在春风和花田里练习短语",
  },
  {
    id: "city-life",
    chapter: "qinglong",
    name: "城市生活",
    animal: "🚌",
    color: "#557fa4",
    description: "从学校出发学会生活用语",
  },
  {
    id: "cloud-sea",
    chapter: "qinglong",
    name: "九天云海",
    animal: "🐉",
    color: "#367f83",
    description: "穿过云海唤醒神兽青龙",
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

const stoneValley1 = [
  word("清晨", "qīng", "chén"),
  word("山谷", "shān", "gǔ"),
  word("石桥", "shí", "qiáo"),
  word("小路", "xiǎo", "lù"),
];
const stoneValley2 = [
  word("东边", "dōng", "biān"),
  word("西边", "xī", "biān"),
  word("前方", "qián", "fāng"),
  word("后面", "hòu", "miàn"),
];
const stoneValley3 = [
  word("树林", "shù", "lín"),
  word("竹林", "zhú", "lín"),
  word("山坡", "shān", "pō"),
  word("溪水", "xī", "shuǐ"),
];
const stoneValley4 = [
  word("开始", "kāi", "shǐ"),
  word("走路", "zǒu", "lù"),
  word("回家", "huí", "jiā"),
  word("休息", "xiū", "xi"),
];

const waterTown1 = [
  word("河水", "hé", "shuǐ"),
  word("小船", "xiǎo", "chuán"),
  word("木桥", "mù", "qiáo"),
  word("水鸟", "shuǐ", "niǎo"),
];
const waterTown2 = [
  word("江面", "jiāng", "miàn"),
  word("河岸", "hé", "àn"),
  word("湖边", "hú", "biān"),
  word("渔网", "yú", "wǎng"),
];
const waterTown3 = [
  word("划船", "huá", "chuán"),
  word("过桥", "guò", "qiáo"),
  word("洗衣", "xǐ", "yī"),
  word("捉鱼", "zhuō", "yú"),
];
const waterTown4 = [
  word("春江", "chūn", "jiāng"),
  word("流水", "liú", "shuǐ"),
  word("青山", "qīng", "shān"),
  word("倒影", "dào", "yǐng"),
];
const waterTown5 = [
  word("小船来了", "xiǎo", "chuán", "lái", "le"),
  word("河水清清", "hé", "shuǐ", "qīng", "qīng"),
  word("小鱼游泳", "xiǎo", "yú", "yóu", "yǒng"),
  word("白鹭飞过", "bái", "lù", "fēi", "guò"),
];

const springFields1 = [
  word("春天", "chūn", "tiān"),
  word("花朵", "huā", "duǒ"),
  word("田野", "tián", "yě"),
  word("柳树", "liǔ", "shù"),
];
const springFields2 = [
  word("播种", "bō", "zhǒng"),
  word("浇水", "jiāo", "shuǐ"),
  word("除草", "chú", "cǎo"),
  word("收获", "shōu", "huò"),
];
const springFields3 = [
  word("蜜蜂", "mì", "fēng"),
  word("蝴蝶", "hú", "dié"),
  word("燕子", "yàn", "zi"),
  word("青蛙", "qīng", "wā"),
];
const springFields4 = [
  word("春风吹来", "chūn", "fēng", "chuī", "lái"),
  word("花朵开放", "huā", "duǒ", "kāi", "fàng"),
  word("小苗长高", "xiǎo", "miáo", "zhǎng", "gāo"),
  word("农民劳动", "nóng", "mín", "láo", "dòng"),
];

const cityLife1 = [
  word("学校", "xué", "xiào"),
  word("教室", "jiào", "shì"),
  word("图书", "tú", "shū"),
  word("操场", "cāo", "chǎng"),
];
const cityLife2 = [
  word("街道", "jiē", "dào"),
  word("公园", "gōng", "yuán"),
  word("商店", "shāng", "diàn"),
  word("车站", "chē", "zhàn"),
];
const cityLife3 = [
  word("红灯", "hóng", "dēng"),
  word("绿灯", "lǜ", "dēng"),
  word("安全", "ān", "quán"),
  word("排队", "pái", "duì"),
];
const cityLife4 = [
  word("上课", "shàng", "kè"),
  word("读书", "dú", "shū"),
  word("写字", "xiě", "zì"),
  word("放学", "fàng", "xué"),
];
const cityLife5 = [
  word("我爱学习", "wǒ", "ài", "xué", "xí"),
  word("大家排队", "dà", "jiā", "pái", "duì"),
  word("红灯停下", "hóng", "dēng", "tíng", "xià"),
  word("绿灯前行", "lǜ", "dēng", "qián", "xíng"),
];

const cloudSea1 = [
  word("天空", "tiān", "kōng"),
  word("云海", "yún", "hǎi"),
  word("微风", "wēi", "fēng"),
  word("闪电", "shǎn", "diàn"),
];
const cloudSea2 = [
  word("青龙", "qīng", "lóng"),
  word("龙珠", "lóng", "zhū"),
  word("龙角", "lóng", "jiǎo"),
  word("龙鳞", "lóng", "lín"),
];
const cloudSea3 = [
  word("飞翔", "fēi", "xiáng"),
  word("穿云", "chuān", "yún"),
  word("呼风", "hū", "fēng"),
  word("唤雨", "huàn", "yǔ"),
];
const cloudSea4 = [
  word("云朵飘动", "yún", "duǒ", "piāo", "dòng"),
  word("青龙飞翔", "qīng", "lóng", "fēi", "xiáng"),
  word("雷声响起", "léi", "shēng", "xiǎng", "qǐ"),
  word("雨过天晴", "yǔ", "guò", "tiān", "qíng"),
];
const cloudSea5 = [
  word("乘风破浪", "chéng", "fēng", "pò", "làng"),
  word("勇往直前", "yǒng", "wǎng", "zhí", "qián"),
  word("坚持到底", "jiān", "chí", "dào", "dǐ"),
  word("神兽青龙", "shén", "shòu", "qīng", "lóng"),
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

  { id: 31, worldId: "stone-valley", title: "清晨出发", tasks: makeTasks(stoneValley1, "pinyin") },
  { id: 32, worldId: "stone-valley", title: "认清方向", tasks: makeTasks(stoneValley2, "pinyin") },
  { id: 33, worldId: "stone-valley", title: "山谷风景", tasks: makeTasks(stoneValley3, "pinyin") },
  { id: 34, worldId: "stone-valley", title: "山路行动", tasks: makeTasks(stoneValley4, "hanzi") },
  { id: 35, worldId: "stone-valley", title: "青石汉字", tasks: makeTasks(stoneValley1, "hanzi") },
  { id: 36, worldId: "stone-valley", title: "山谷挑战", tasks: challenge(stoneValley3) },

  { id: 37, worldId: "water-town", title: "来到水乡", tasks: makeTasks(waterTown1, "pinyin") },
  { id: 38, worldId: "water-town", title: "水边发现", tasks: makeTasks(waterTown2, "pinyin") },
  { id: 39, worldId: "water-town", title: "水乡行动", tasks: makeTasks(waterTown3, "pinyin") },
  { id: 40, worldId: "water-town", title: "江上风景", tasks: makeTasks(waterTown4, "hanzi") },
  { id: 41, worldId: "water-town", title: "水乡短句", tasks: makeTasks(waterTown5, "hanzi") },
  { id: 42, worldId: "water-town", title: "小船挑战", tasks: challenge(waterTown1) },

  { id: 43, worldId: "spring-fields", title: "春天来了", tasks: makeTasks(springFields1, "pinyin") },
  { id: 44, worldId: "spring-fields", title: "田间劳动", tasks: makeTasks(springFields2, "pinyin") },
  { id: 45, worldId: "spring-fields", title: "春日朋友", tasks: makeTasks(springFields3, "pinyin") },
  { id: 46, worldId: "spring-fields", title: "田野短句", tasks: makeTasks(springFields4, "hanzi") },
  { id: 47, worldId: "spring-fields", title: "春日汉字", tasks: makeTasks(springFields2, "hanzi") },
  { id: 48, worldId: "spring-fields", title: "蜜蜂挑战", tasks: challenge(springFields3) },

  { id: 49, worldId: "city-life", title: "快乐校园", tasks: makeTasks(cityLife1, "pinyin") },
  { id: 50, worldId: "city-life", title: "城市发现", tasks: makeTasks(cityLife2, "pinyin") },
  { id: 51, worldId: "city-life", title: "交通安全", tasks: makeTasks(cityLife3, "pinyin") },
  { id: 52, worldId: "city-life", title: "校园生活", tasks: makeTasks(cityLife4, "hanzi") },
  { id: 53, worldId: "city-life", title: "生活短句", tasks: makeTasks(cityLife5, "hanzi") },
  { id: 54, worldId: "city-life", title: "城市挑战", tasks: challenge(cityLife3) },

  { id: 55, worldId: "cloud-sea", title: "飞上云海", tasks: makeTasks(cloudSea1, "pinyin") },
  { id: 56, worldId: "cloud-sea", title: "寻找青龙", tasks: makeTasks(cloudSea2, "pinyin") },
  { id: 57, worldId: "cloud-sea", title: "呼风唤雨", tasks: makeTasks(cloudSea3, "pinyin") },
  { id: 58, worldId: "cloud-sea", title: "云海短句", tasks: makeTasks(cloudSea4, "hanzi") },
  { id: 59, worldId: "cloud-sea", title: "勇敢前行", tasks: makeTasks(cloudSea5, "hanzi") },
  { id: 60, worldId: "cloud-sea", title: "青龙终极挑战", tasks: challenge(cloudSea5) },
];

export function getLevel(levelId: number): Level | undefined {
  return levels.find((level) => level.id === levelId);
}

export function getWorld(worldId: string): World | undefined {
  return worlds.find((world) => world.id === worldId);
}
