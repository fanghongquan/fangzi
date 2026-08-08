import { normalizePinyin } from "../core/pinyin";
import type { InputMode, Level, TypingTask, World } from "../types";

type WordSeed = readonly [hanzi: string, pinyin: readonly string[]];
type LevelMode = InputMode | "mixed";
type NewLevelSeed = Readonly<{
  title: string;
  words: readonly WordSeed[];
}>;

const word = (hanzi: string, ...pinyin: string[]): WordSeed => [hanzi, pinyin];

const phrase = (hanzi: string, syllables: string): WordSeed => {
  const pinyin = syllables.split(" ");
  let syllableIndex = 0;
  const alignedPinyin = [...hanzi].map((character) => {
    if (/\p{Script=Han}/u.test(character)) {
      const syllable = pinyin[syllableIndex];
      if (syllable === undefined) {
        throw new Error(`“${hanzi}”缺少拼音`);
      }
      syllableIndex += 1;
      return syllable;
    }
    if (/^[，。！？、；：]$/.test(character)) {
      return "";
    }
    throw new Error(`“${hanzi}”包含不支持的字符“${character}”`);
  });

  if (syllableIndex !== pinyin.length) {
    throw new Error(`“${hanzi}”的拼音数量不一致`);
  }
  return [hanzi, alignedPinyin];
};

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

function mixedTasks(words: readonly WordSeed[]): TypingTask[] {
  return words.flatMap((entry, index) =>
    makeTasks([entry], index % 2 === 0 ? "pinyin" : "hanzi"),
  );
}

function makeWorldLevels(
  firstLevelId: number,
  worldId: string,
  seeds: readonly NewLevelSeed[],
  modes: readonly LevelMode[],
): Level[] {
  if (seeds.length !== 6 || modes.length !== 6) {
    throw new Error(`世界“${worldId}”必须正好包含六关`);
  }

  return seeds.map(({ title, words }, index) => ({
    id: firstLevelId + index,
    worldId,
    title,
    tasks: (() => {
      const mode = modes[index];
      if (mode === undefined) {
        throw new Error(`世界“${worldId}”缺少第${index + 1}关的输入模式`);
      }
      return mode === "mixed" ? mixedTasks(words) : makeTasks(words, mode);
    })(),
  }));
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
  {
    id: "school-academy",
    chapter: "baihu",
    name: "校园书院",
    animal: "🐯",
    color: "#a66b45",
    description: "在书声与墨香中积累知识",
  },
  {
    id: "season-rivers",
    chapter: "baihu",
    name: "四季山河",
    animal: "🦢",
    color: "#4f8f86",
    description: "沿着河流描写四季风光",
  },
  {
    id: "science-discovery",
    chapter: "baihu",
    name: "科学发现",
    animal: "🦉",
    color: "#577da8",
    description: "认真观察并验证新的发现",
  },
  {
    id: "idiom-forest",
    chapter: "baihu",
    name: "成语森林",
    animal: "🦊",
    color: "#63854f",
    description: "在故事情境里理解成语",
  },
  {
    id: "courage-peak",
    chapter: "baihu",
    name: "勇气雪峰",
    animal: "🐯",
    color: "#71869b",
    description: "迎着风雪练习坚定表达",
  },
  {
    id: "history-gallery",
    chapter: "xuanwu",
    name: "历史长廊",
    animal: "🐢",
    color: "#6e6259",
    description: "依据文物与史料认识过去",
  },
  {
    id: "nature-mystery",
    chapter: "xuanwu",
    name: "自然奥秘",
    animal: "🦅",
    color: "#3f766d",
    description: "从自然现象中寻找科学规律",
  },
  {
    id: "life-expression",
    chapter: "xuanwu",
    name: "生活表达",
    animal: "🦦",
    color: "#9a704d",
    description: "用完整句子清楚表达生活",
  },
  {
    id: "reading-island",
    chapter: "xuanwu",
    name: "阅读海岛",
    animal: "🦜",
    color: "#55719a",
    description: "运用方法读懂不同文章",
  },
  {
    id: "deep-sea-realm",
    chapter: "xuanwu",
    name: "深海玄境",
    animal: "🐢",
    color: "#334f73",
    description: "潜入深海完成终极探索",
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

const schoolAcademy: readonly NewLevelSeed[] = [
  {
    title: "清晨校园",
    words: [
      phrase("清晨走进美丽校园", "qīng chén zǒu jìn měi lì xiào yuán"),
      phrase("朗朗书声传出窗外", "lǎng lǎng shū shēng chuán chū chuāng wài"),
      phrase("同学们在操场跑步", "tóng xué men zài cāo chǎng pǎo bù"),
      phrase("国旗迎着晨风飘扬", "guó qí yíng zhe chén fēng piāo yáng"),
    ],
  },
  {
    title: "学习习惯",
    words: [
      phrase("课前准备整齐有序", "kè qián zhǔn bèi zhěng qí yǒu xù"),
      phrase("上课发言声音响亮", "shàng kè fā yán shēng yīn xiǎng liàng"),
      phrase("遇到难题认真思考", "yù dào nán tí rèn zhēn sī kǎo"),
      phrase("每天阅读开阔眼界", "měi tiān yuè dú kāi kuò yǎn jiè"),
    ],
  },
  {
    title: "书院景色",
    words: [
      phrase("明亮宽敞的教室", "míng liàng kuān chǎng de jiào shì"),
      phrase("安静整洁的书院", "ān jìng zhěng jié de shū yuàn"),
      phrase("墨香淡淡的书房", "mò xiāng dàn dàn de shū fáng"),
      phrase("绿树成荫的校园", "lǜ shù chéng yīn de xiào yuán"),
    ],
  },
  {
    title: "友爱合作",
    words: [
      phrase("尊敬老师，友爱同学。", "zūn jìng lǎo shī yǒu ài tóng xué"),
      phrase("小组合作，共同进步。", "xiǎo zǔ hé zuò gòng tóng jìn bù"),
      phrase("轮流发言，耐心倾听。", "lún liú fā yán nài xīn qīng tīng"),
      phrase("爱护图书，轻轻翻页。", "ài hù tú shū qīng qīng fān yè"),
    ],
  },
  {
    title: "书香成语",
    words: [
      phrase("勤学好问", "qín xué hào wèn"),
      phrase("专心致志", "zhuān xīn zhì zhì"),
      phrase("书声琅琅", "shū shēng láng láng"),
      phrase("日积月累", "rì jī yuè lěi"),
    ],
  },
  {
    title: "书院挑战",
    words: [
      phrase("我们一起整理书架。", "wǒ men yì qǐ zhěng lǐ shū jià"),
      phrase("值日同学擦亮黑板。", "zhí rì tóng xué cā liàng hēi bǎn"),
      phrase("下课以后安全游戏。", "xià kè yǐ hòu ān quán yóu xì"),
      phrase("认真书写每个汉字。", "rèn zhēn shū xiě měi gè hàn zì"),
    ],
  },
];

const seasonRivers: readonly NewLevelSeed[] = [
  {
    title: "春夏河岸",
    words: [
      phrase("春风吹绿河边柳树", "chūn fēng chuī lǜ hé biān liǔ shù"),
      phrase("夏日荷花映着碧水", "xià rì hé huā yìng zhe bì shuǐ"),
      phrase("细雨轻轻落在田野", "xì yǔ qīng qīng luò zài tián yě"),
      phrase("蝉声响起夏天来了", "chán shēng xiǎng qǐ xià tiān lái le"),
    ],
  },
  {
    title: "秋冬山河",
    words: [
      phrase("秋风送来阵阵果香", "qiū fēng sòng lái zhèn zhèn guǒ xiāng"),
      phrase("金黄稻田翻起波浪", "jīn huáng dào tián fān qǐ bō làng"),
      phrase("冬雪盖住远方山峰", "dōng xuě gài zhù yuǎn fāng shān fēng"),
      phrase("梅花迎着寒风开放", "méi huā yíng zhe hán fēng kāi fàng"),
    ],
  },
  {
    title: "山水短语",
    words: [
      phrase("波光粼粼的湖面", "bō guāng lín lín de hú miàn"),
      phrase("连绵起伏的青山", "lián mián qǐ fú de qīng shān"),
      phrase("清澈见底的小溪", "qīng chè jiàn dǐ de xiǎo xī"),
      phrase("一望无际的田野", "yí wàng wú jì de tián yě"),
    ],
  },
  {
    title: "河流歌唱",
    words: [
      phrase("江水奔流，穿过峡谷。", "jiāng shuǐ bēn liú chuān guò xiá gǔ"),
      phrase("小溪欢唱，流向远方。", "xiǎo xī huān chàng liú xiàng yuǎn fāng"),
      phrase("白云悠悠，倒映湖中。", "bái yún yōu yōu dào yìng hú zhōng"),
      phrase("群山环绕，河谷宁静。", "qún shān huán rào hé gǔ níng jìng"),
    ],
  },
  {
    title: "四季成语",
    words: [
      phrase("山清水秀", "shān qīng shuǐ xiù"),
      phrase("层林尽染", "céng lín jìn rǎn"),
      phrase("秋高气爽", "qiū gāo qì shuǎng"),
      phrase("冰天雪地", "bīng tiān xuě dì"),
    ],
  },
  {
    title: "四季挑战",
    words: [
      phrase("春雨过后，山色更青。", "chūn yǔ guò hòu shān sè gèng qīng"),
      phrase("夏夜微风，送来荷香。", "xià yè wēi fēng sòng lái hé xiāng"),
      phrase("秋叶飘落，铺满小路。", "qiū yè piāo luò pū mǎn xiǎo lù"),
      phrase("冬日阳光，温暖明亮。", "dōng rì yáng guāng wēn nuǎn míng liàng"),
    ],
  },
];

const scienceDiscovery: readonly NewLevelSeed[] = [
  {
    title: "观察身边",
    words: [
      phrase("认真观察，发现不同。", "rèn zhēn guān chá fā xiàn bù tóng"),
      phrase("放大镜下叶脉清晰", "fàng dà jìng xià yè mài qīng xī"),
      phrase("磁铁能够吸引铁钉", "cí tiě néng gòu xī yǐn tiě dīng"),
      phrase("影子随着光线移动", "yǐng zi suí zhe guāng xiàn yí dòng"),
    ],
  },
  {
    title: "生命发现",
    words: [
      phrase("种子发芽需要水分", "zhǒng zi fā yá xū yào shuǐ fèn"),
      phrase("植物生长离不开光", "zhí wù shēng zhǎng lí bù kāi guāng"),
      phrase("水受热后变成水汽", "shuǐ shòu rè hòu biàn chéng shuǐ qì"),
      phrase("蚂蚁依靠触角交流", "mǎ yǐ yī kào chù jiǎo jiāo liú"),
    ],
  },
  {
    title: "自然规律",
    words: [
      phrase("彩虹出现在雨后天空", "cǎi hóng chū xiàn zài yǔ hòu tiān kōng"),
      phrase("月亮反射太阳的光", "yuè liàng fǎn shè tài yáng de guāng"),
      phrase("声音通过振动产生", "shēng yīn tōng guò zhèn dòng chǎn shēng"),
      phrase("地球围绕太阳运行", "dì qiú wéi rào tài yáng yùn xíng"),
    ],
  },
  {
    title: "实验方法",
    words: [
      phrase("提出问题，动手验证。", "tí chū wèn tí dòng shǒu yàn zhèng"),
      phrase("记录数据，比较结果。", "jì lù shù jù bǐ jiào jié guǒ"),
      phrase("仔细测量，减少误差。", "zǐ xì cè liáng jiǎn shǎo wù chā"),
      phrase("尊重事实，寻找答案。", "zūn zhòng shì shí xún zhǎo dá àn"),
    ],
  },
  {
    title: "探索品质",
    words: [
      phrase("认真细致地观察", "rèn zhēn xì zhì de guān chá"),
      phrase("大胆合理地猜想", "dà dǎn hé lǐ de cāi xiǎng"),
      phrase("反复耐心地实验", "fǎn fù nài xīn de shí yàn"),
      phrase("主动探索新奥秘", "zhǔ dòng tàn suǒ xīn ào mì"),
    ],
  },
  {
    title: "发现挑战",
    words: [
      phrase("小水滴在玻璃上滚动。", "xiǎo shuǐ dī zài bō li shàng gǔn dòng"),
      phrase("纸飞机迎着气流上升。", "zhǐ fēi jī yíng zhe qì liú shàng shēng"),
      phrase("温度升高，冰块开始融化。", "wēn dù shēng gāo bīng kuài kāi shǐ róng huà"),
      phrase("我们合作完成小实验。", "wǒ men hé zuò wán chéng xiǎo shí yàn"),
    ],
  },
];

const idiomForest: readonly NewLevelSeed[] = [
  {
    title: "森林成语",
    words: [
      phrase("鸟语花香", "niǎo yǔ huā xiāng"),
      phrase("百花齐放", "bǎi huā qí fàng"),
      phrase("枝繁叶茂", "zhī fán yè mào"),
      phrase("生机勃勃", "shēng jī bó bó"),
    ],
  },
  {
    title: "成语行动",
    words: [
      phrase("他做事情井井有条", "tā zuò shì qing jǐng jǐng yǒu tiáo"),
      phrase("大家学习取长补短", "dà jiā xué xí qǔ cháng bǔ duǎn"),
      phrase("遇到困难坚持不懈", "yù dào kùn nan jiān chí bú xiè"),
      phrase("同学之间互相帮助", "tóng xué zhī jiān hù xiāng bāng zhù"),
    ],
  },
  {
    title: "林中描写",
    words: [
      phrase("森林深处十分幽静", "sēn lín shēn chù shí fēn yōu jìng"),
      phrase("阳光穿过茂密树叶", "yáng guāng chuān guò mào mì shù yè"),
      phrase("松鼠灵活跳过树枝", "sōng shǔ líng huó tiào guò shù zhī"),
      phrase("清泉沿着石缝流淌", "qīng quán yán zhe shí fèng liú tǎng"),
    ],
  },
  {
    title: "情境理解",
    words: [
      phrase("春风拂面，心旷神怡。", "chūn fēng fú miàn xīn kuàng shén yí"),
      phrase("山路弯曲，若隐若现。", "shān lù wān qū ruò yǐn ruò xiàn"),
      phrase("百鸟齐鸣，悦耳动听。", "bǎi niǎo qí míng yuè ěr dòng tīng"),
      phrase("古树高大，郁郁葱葱。", "gǔ shù gāo dà yù yù cōng cōng"),
    ],
  },
  {
    title: "故事成语",
    words: [
      phrase("聚精会神", "jù jīng huì shén"),
      phrase("争先恐后", "zhēng xiān kǒng hòu"),
      phrase("守株待兔", "shǒu zhū dài tù"),
      phrase("亡羊补牢", "wáng yáng bǔ láo"),
    ],
  },
  {
    title: "成语挑战",
    words: [
      phrase("我们不能半途而废。", "wǒ men bù néng bàn tú ér fèi"),
      phrase("遇事需要随机应变。", "yù shì xū yào suí jī yìng biàn"),
      phrase("学习知识要循序渐进。", "xué xí zhī shi yào xún xù jiàn jìn"),
      phrase("团结合作能够事半功倍。", "tuán jié hé zuò néng gòu shì bàn gōng bèi"),
    ],
  },
];

const couragePeak: readonly NewLevelSeed[] = [
  {
    title: "攀登雪峰",
    words: [
      phrase("迎着寒风继续登山", "yíng zhe hán fēng jì xù dēng shān"),
      phrase("脚步坚定走向峰顶", "jiǎo bù jiān dìng zǒu xiàng fēng dǐng"),
      phrase("雪地留下整齐足迹", "xuě dì liú xià zhěng qí zú jì"),
      phrase("阳光照亮前方道路", "yáng guāng zhào liàng qián fāng dào lù"),
    ],
  },
  {
    title: "勇敢尝试",
    words: [
      phrase("面对困难不轻言败", "miàn duì kùn nan bù qīng yán bài"),
      phrase("失败以后重新出发", "shī bài yǐ hòu chóng xīn chū fā"),
      phrase("相信自己勇敢尝试", "xiāng xìn zì jǐ yǒng gǎn cháng shì"),
      phrase("互相鼓励共同前进", "hù xiāng gǔ lì gòng tóng qián jìn"),
    ],
  },
  {
    title: "雪峰短语",
    words: [
      phrase("坚定有力的脚步", "jiān dìng yǒu lì de jiǎo bù"),
      phrase("高耸入云的雪峰", "gāo sǒng rù yún de xuě fēng"),
      phrase("迎风飘扬的旗帜", "yíng fēng piāo yáng de qí zhì"),
      phrase("温暖可靠的伙伴", "wēn nuǎn kě kào de huǒ bàn"),
    ],
  },
  {
    title: "风雪路上",
    words: [
      phrase("山路陡峭，小心前行。", "shān lù dǒu qiào xiǎo xīn qián xíng"),
      phrase("风雪再大，也不退缩。", "fēng xuě zài dà yě bú tuì suō"),
      phrase("累了休息，再次出发。", "lèi le xiū xi zài cì chū fā"),
      phrase("到达峰顶，眺望远方。", "dào dá fēng dǐng tiào wàng yuǎn fāng"),
    ],
  },
  {
    title: "勇气成语",
    words: [
      phrase("坚持不懈", "jiān chí bú xiè"),
      phrase("勇往直前", "yǒng wǎng zhí qián"),
      phrase("齐心协力", "qí xīn xié lì"),
      phrase("迎难而上", "yíng nán ér shàng"),
    ],
  },
  {
    title: "白虎挑战",
    words: [
      phrase("我们一步一步向上攀登。", "wǒ men yí bù yí bù xiàng shàng pān dēng"),
      phrase("困难面前保持冷静。", "kùn nan miàn qián bǎo chí lěng jìng"),
      phrase("勇气来自不断练习。", "yǒng qì lái zì bú duàn liàn xí"),
      phrase("成功属于坚持的人。", "chéng gōng shǔ yú jiān chí de rén"),
    ],
  },
];

const historyGallery: readonly NewLevelSeed[] = [
  {
    title: "文明印记",
    words: [
      phrase("甲骨文记录古代生活。", "jiǎ gǔ wén jì lù gǔ dài shēng huó"),
      phrase("古人用竹简记录文字。", "gǔ rén yòng zhú jiǎn jì lù wén zì"),
      phrase("丝绸之路连接东西方。", "sī chóu zhī lù lián jiē dōng xī fāng"),
      phrase("长城凝聚古人的智慧。", "cháng chéng níng jù gǔ rén de zhì huì"),
    ],
  },
  {
    title: "史事求真",
    words: [
      phrase("秦朝统一文字和度量衡。", "qín cháo tǒng yī wén zì hé dù liàng héng"),
      phrase("张骞出使促进中外交流。", "zhāng qiān chū shǐ cù jìn zhōng wài jiāo liú"),
      phrase("司马迁撰写史记。", "sī mǎ qiān zhuàn xiě shǐ jì"),
      phrase("蔡伦改进造纸技术。", "cài lún gǎi jìn zào zhǐ jì shù"),
    ],
  },
  {
    title: "文物会说话",
    words: [
      phrase("敦煌壁画色彩绚丽。", "dūn huáng bì huà sè cǎi xuàn lì"),
      phrase("故宫保存众多古建筑。", "gù gōng bǎo cún zhòng duō gǔ jiàn zhù"),
      phrase("兵马俑展现秦代军阵。", "bīng mǎ yǒng zhǎn xiàn qín dài jūn zhèn"),
      phrase("都江堰至今仍在发挥作用。", "dū jiāng yàn zhì jīn réng zài fā huī zuò yòng"),
    ],
  },
  {
    title: "历史方法",
    words: [
      phrase("阅读史料，分辨事实与观点。", "yuè dú shǐ liào fēn biàn shì shí yǔ guān diǎn"),
      phrase("观察文物，了解古代生活。", "guān chá wén wù liǎo jiě gǔ dài shēng huó"),
      phrase("尊重证据，不随意下结论。", "zūn zhòng zhèng jù bù suí yì xià jié lùn"),
      phrase("了解历史，珍惜今日和平。", "liǎo jiě lì shǐ zhēn xī jīn rì hé píng"),
    ],
  },
  {
    title: "诗中风骨",
    words: [
      phrase("人生自古谁无死，留取丹心照汗青。", "rén shēng zì gǔ shuí wú sǐ liú qǔ dān xīn zhào hàn qīng"),
      phrase("王师北定中原日，家祭无忘告乃翁。", "wáng shī běi dìng zhōng yuán rì jiā jì wú wàng gào nǎi wēng"),
      phrase("但使龙城飞将在，不教胡马度阴山。", "dàn shǐ lóng chéng fēi jiàng zài bú jiào hú mǎ dù yīn shān"),
      phrase("秦时明月汉时关，万里长征人未还。", "qín shí míng yuè hàn shí guān wàn lǐ cháng zhēng rén wèi huán"),
    ],
  },
  {
    title: "长廊挑战",
    words: [
      phrase("古老驿道见证往来交流。", "gǔ lǎo yì dào jiàn zhèng wǎng lái jiāo liú"),
      phrase("一枚印章也能讲述历史。", "yì méi yìn zhāng yě néng jiǎng shù lì shǐ"),
      phrase("博物馆让文物走近公众。", "bó wù guǎn ràng wén wù zǒu jìn gōng zhòng"),
      phrase("历史学习需要多方求证。", "lì shǐ xué xí xū yào duō fāng qiú zhèng"),
    ],
  },
];

const natureMystery: readonly NewLevelSeed[] = [
  {
    title: "生命规律",
    words: [
      phrase("候鸟迁徙会寻找适宜环境。", "hòu niǎo qiān xǐ huì xún zhǎo shì yí huán jìng"),
      phrase("树木年轮记录生长变化。", "shù mù nián lún jì lù shēng zhǎng biàn huà"),
      phrase("昆虫蜕变经历不同阶段。", "kūn chóng tuì biàn jīng lì bù tóng jiē duàn"),
      phrase("食物链连接多种生物。", "shí wù liàn lián jiē duō zhǒng shēng wù"),
    ],
  },
  {
    title: "天地现象",
    words: [
      phrase("闪电使周围空气迅速升温。", "shǎn diàn shǐ zhōu wéi kōng qì xùn sù shēng wēn"),
      phrase("露珠常在清晨凝结出现。", "lù zhū cháng zài qīng chén níng jié chū xiàn"),
      phrase("潮汐主要受到月球引力影响。", "cháo xī zhǔ yào shòu dào yuè qiú yǐn lì yǐng xiǎng"),
      phrase("火山喷发来自地下能量释放。", "huǒ shān pēn fā lái zì dì xià néng liàng shì fàng"),
    ],
  },
  {
    title: "生态家园",
    words: [
      phrase("珊瑚礁为许多生物提供家园。", "shān hú jiāo wèi xǔ duō shēng wù tí gōng jiā yuán"),
      phrase("湿地能够调节水分和气候。", "shī dì néng gòu tiáo jié shuǐ fèn hé qì hòu"),
      phrase("森林土壤储存丰富的水分。", "sēn lín tǔ rǎng chǔ cún fēng fù de shuǐ fèn"),
      phrase("保护环境需要减少污染。", "bǎo hù huán jìng xū yào jiǎn shǎo wū rǎn"),
    ],
  },
  {
    title: "探究过程",
    words: [
      phrase("先作假设，再设计观察方案。", "xiān zuò jiǎ shè zài shè jì guān chá fāng àn"),
      phrase("记录天气，寻找变化规律。", "jì lù tiān qì xún zhǎo biàn huà guī lǜ"),
      phrase("比较标本，归纳共同特征。", "bǐ jiào biāo běn guī nà gòng tóng tè zhēng"),
      phrase("查阅资料，核对信息来源。", "chá yuè zī liào hé duì xìn xī lái yuán"),
    ],
  },
  {
    title: "诗中自然",
    words: [
      phrase("不识庐山真面目，只缘身在此山中。", "bù shí lú shān zhēn miàn mù zhǐ yuán shēn zài cǐ shān zhōng"),
      phrase("一道残阳铺水中，半江瑟瑟半江红。", "yí dào cán yáng pū shuǐ zhōng bàn jiāng sè sè bàn jiāng hóng"),
      phrase("接天莲叶无穷碧，映日荷花别样红。", "jiē tiān lián yè wú qióng bì yìng rì hé huā bié yàng hóng"),
      phrase("两个黄鹂鸣翠柳，一行白鹭上青天。", "liǎng gè huáng lí míng cuì liǔ yì háng bái lù shàng qīng tiān"),
    ],
  },
  {
    title: "奥秘挑战",
    words: [
      phrase("夜空繁星帮助人们辨认方向。", "yè kōng fán xīng bāng zhù rén men biàn rèn fāng xiàng"),
      phrase("自然现象背后常有科学规律。", "zì rán xiàn xiàng bèi hòu cháng yǒu kē xué guī lǜ"),
      phrase("持续观察能够发现细微变化。", "chí xù guān chá néng gòu fā xiàn xì wēi biàn huà"),
      phrase("每种生物都有独特生存方式。", "měi zhǒng shēng wù dōu yǒu dú tè shēng cún fāng shì"),
    ],
  },
];

const lifeExpression: readonly NewLevelSeed[] = [
  {
    title: "清晨市场",
    words: [
      phrase("清晨的市场渐渐热闹起来。", "qīng chén de shì chǎng jiàn jiàn rè nao qǐ lái"),
      phrase("奶奶仔细挑选新鲜蔬菜。", "nǎi nai zǐ xì tiāo xuǎn xīn xiān shū cài"),
      phrase("摊主热情介绍当季水果。", "tān zhǔ rè qíng jiè shào dāng jì shuǐ guǒ"),
      phrase("人们带着笑容满载而归。", "rén men dài zhe xiào róng mǎn zài ér guī"),
    ],
  },
  {
    title: "真诚沟通",
    words: [
      phrase("表达意见时要说明理由。", "biǎo dá yì jiàn shí yào shuō míng lǐ yóu"),
      phrase("倾听别人发言也是尊重。", "qīng tīng bié rén fā yán yě shì zūn zhòng"),
      phrase("遇到分歧可以耐心商量。", "yù dào fēn qí kě yǐ nài xīn shāng liang"),
      phrase("真诚道歉能够化解误会。", "zhēn chéng dào qiàn néng gòu huà jiě wù huì"),
    ],
  },
  {
    title: "生动描写",
    words: [
      phrase("雨点轻快地敲打窗户。", "yǔ diǎn qīng kuài de qiāo dǎ chuāng hu"),
      phrase("晚霞给屋顶披上金纱。", "wǎn xiá gěi wū dǐng pī shàng jīn shā"),
      phrase("桂花香气悄悄飘进院子。", "guì huā xiāng qì qiāo qiāo piāo jìn yuàn zi"),
      phrase("小猫警觉地竖起耳朵。", "xiǎo māo jǐng jué de shù qǐ ěr duo"),
    ],
  },
  {
    title: "表达有序",
    words: [
      phrase("先整理思路，再清楚表达。", "xiān zhěng lǐ sī lù zài qīng chǔ biǎo dá"),
      phrase("一句问候，带来真诚温暖。", "yí jù wèn hòu dài lái zhēn chéng wēn nuǎn"),
      phrase("分享快乐，也要体谅他人。", "fēn xiǎng kuài lè yě yào tǐ liàng tā rén"),
      phrase("说话得体，能够拉近距离。", "shuō huà dé tǐ néng gòu lā jìn jù lí"),
    ],
  },
  {
    title: "成语表达",
    words: [
      phrase("他讲故事绘声绘色。", "tā jiǎng gù shi huì shēng huì sè"),
      phrase("她回答问题落落大方。", "tā huí dá wèn tí luò luò dà fāng"),
      phrase("这场讨论各抒己见。", "zhè chǎng tǎo lùn gè shū jǐ jiàn"),
      phrase("大家交流畅所欲言。", "dà jiā jiāo liú chàng suǒ yù yán"),
    ],
  },
  {
    title: "生活挑战",
    words: [
      phrase("放学铃响，我们有序离开教室。", "fàng xué líng xiǎng wǒ men yǒu xù lí kāi jiào shì"),
      phrase("公交到站，乘客依次上下车辆。", "gōng jiāo dào zhàn chéng kè yī cì shàng xià chē liàng"),
      phrase("邻里相遇，主动送上一声问候。", "lín lǐ xiāng yù zhǔ dòng sòng shàng yì shēng wèn hòu"),
      phrase("家人围坐，分享一天的新鲜事。", "jiā rén wéi zuò fēn xiǎng yì tiān de xīn xiān shì"),
    ],
  },
];

const readingIsland: readonly NewLevelSeed[] = [
  {
    title: "阅读策略",
    words: [
      phrase("先看标题，猜测文章内容。", "xiān kàn biāo tí cāi cè wén zhāng nèi róng"),
      phrase("抓住中心句，理解主要意思。", "zhuā zhù zhōng xīn jù lǐ jiě zhǔ yào yì si"),
      phrase("联系上下文，推测词语含义。", "lián xì shàng xià wén tuī cè cí yǔ hán yì"),
      phrase("边读边想，提出自己的问题。", "biān dú biān xiǎng tí chū zì jǐ de wèn tí"),
    ],
  },
  {
    title: "文体特点",
    words: [
      phrase("童话常用想象展开故事。", "tóng huà cháng yòng xiǎng xiàng zhǎn kāi gù shi"),
      phrase("说明文章重在清楚介绍。", "shuō míng wén zhāng zhòng zài qīng chǔ jiè shào"),
      phrase("诗歌语言往往凝练优美。", "shī gē yǔ yán wǎng wǎng níng liàn yōu měi"),
      phrase("寓言借助故事说明道理。", "yù yán jiè zhù gù shi shuō míng dào lǐ"),
    ],
  },
  {
    title: "经典名句",
    words: [
      phrase("欲穷千里目，更上一层楼。", "yù qióng qiān lǐ mù gèng shàng yì céng lóu"),
      phrase("海内存知己，天涯若比邻。", "hǎi nèi cún zhī jǐ tiān yá ruò bǐ lín"),
      phrase("随风潜入夜，润物细无声。", "suí fēng qián rù yè rùn wù xì wú shēng"),
      phrase("纸上得来终觉浅，绝知此事要躬行。", "zhǐ shàng dé lái zhōng jué qiǎn jué zhī cǐ shì yào gōng xíng"),
    ],
  },
  {
    title: "读后思考",
    words: [
      phrase("读完故事，梳理人物变化。", "dú wán gù shi shū lǐ rén wù biàn huà"),
      phrase("依据原文，说明判断理由。", "yī jù yuán wén shuō míng pàn duàn lǐ yóu"),
      phrase("比较段落，发现表达顺序。", "bǐ jiào duàn luò fā xiàn biǎo dá shùn xù"),
      phrase("摘录好句，积累生动语言。", "zhāi lù hǎo jù jī lěi shēng dòng yǔ yán"),
    ],
  },
  {
    title: "阅读成语",
    words: [
      phrase("阅读不能走马观花。", "yuè dú bù néng zǒu mǎ guān huā"),
      phrase("分析问题要追根究底。", "fēn xī wèn tí yào zhuī gēn jiū dǐ"),
      phrase("理解内容需融会贯通。", "lǐ jiě nèi róng xū róng huì guàn tōng"),
      phrase("分享观点时言之有理。", "fēn xiǎng guān diǎn shí yán zhī yǒu lǐ"),
    ],
  },
  {
    title: "海岛挑战",
    words: [
      phrase("一本好书像一座明亮灯塔。", "yì běn hǎo shū xiàng yí zuò míng liàng dēng tǎ"),
      phrase("人物的选择推动故事发展。", "rén wù de xuǎn zé tuī dòng gù shi fā zhǎn"),
      phrase("不同读者可能有不同感受。", "bù tóng dú zhě kě néng yǒu bù tóng gǎn shòu"),
      phrase("反复品读能够发现深层含义。", "fǎn fù pǐn dú néng gòu fā xiàn shēn céng hán yì"),
    ],
  },
];

const deepSeaRealm: readonly NewLevelSeed[] = [
  {
    title: "深海生命",
    words: [
      phrase("阳光很难到达深海区域。", "yáng guāng hěn nán dào dá shēn hǎi qū yù"),
      phrase("深海生物适应高压环境。", "shēn hǎi shēng wù shì yìng gāo yā huán jìng"),
      phrase("有些鱼类能够发出生物光。", "yǒu xiē yú lèi néng gòu fā chū shēng wù guāng"),
      phrase("海底热泉孕育独特生态系统。", "hǎi dǐ rè quán yùn yù dú tè shēng tài xì tǒng"),
    ],
  },
  {
    title: "海洋运动",
    words: [
      phrase("洋流持续输送热量和养分。", "yáng liú chí xù shū sòng rè liàng hé yǎng fèn"),
      phrase("海水盐度会因蒸发而变化。", "hǎi shuǐ yán dù huì yīn zhēng fā ér biàn huà"),
      phrase("声波能够帮助探测海底地形。", "shēng bō néng gòu bāng zhù tàn cè hǎi dǐ dì xíng"),
      phrase("潜水器带人探索深海世界。", "qián shuǐ qì dài rén tàn suǒ shēn hǎi shì jiè"),
    ],
  },
  {
    title: "守护海洋",
    words: [
      phrase("塑料垃圾会伤害海洋生物。", "sù liào lā jī huì shāng hài hǎi yáng shēng wù"),
      phrase("保护海洋需要共同采取行动。", "bǎo hù hǎi yáng xū yào gòng tóng cǎi qǔ xíng dòng"),
      phrase("建立保护区有助恢复生态。", "jiàn lì bǎo hù qū yǒu zhù huī fù shēng tài"),
      phrase("科学调查为保护提供依据。", "kē xué diào chá wèi bǎo hù tí gōng yī jù"),
    ],
  },
  {
    title: "下潜记录",
    words: [
      phrase("潜水器下沉，窗外渐渐昏暗。", "qián shuǐ qì xià chén chuāng wài jiàn jiàn hūn àn"),
      phrase("灯光划过，奇特生物悄然出现。", "dēng guāng huá guò qí tè shēng wù qiǎo rán chū xiàn"),
      phrase("机械臂伸出，采集岩石样本。", "jī xiè bì shēn chū cǎi jí yán shí yàng běn"),
      phrase("任务结束，队员分析观测数据。", "rèn wù jié shù duì yuán fēn xī guān cè shù jù"),
    ],
  },
  {
    title: "沧海诗境",
    words: [
      phrase("海上生明月，天涯共此时。", "hǎi shàng shēng míng yuè tiān yá gòng cǐ shí"),
      phrase("春江潮水连海平，海上明月共潮生。", "chūn jiāng cháo shuǐ lián hǎi píng hǎi shàng míng yuè gòng cháo shēng"),
      phrase("长风破浪会有时，直挂云帆济沧海。", "cháng fēng pò làng huì yǒu shí zhí guà yún fān jì cāng hǎi"),
      phrase("大鹏一日同风起，扶摇直上九万里。", "dà péng yí rì tóng fēng qǐ fú yáo zhí shàng jiǔ wàn lǐ"),
    ],
  },
  {
    title: "玄武挑战",
    words: [
      phrase("深海探索需要精密设备支持。", "shēn hǎi tàn suǒ xū yào jīng mì shè bèi zhī chí"),
      phrase("面对未知更要保持严谨态度。", "miàn duì wèi zhī gèng yào bǎo chí yán jǐn tài dù"),
      phrase("团队协作保障每一步操作安全。", "tuán duì xié zuò bǎo zhàng měi yí bù cāo zuò ān quán"),
      phrase("每次下潜都会积累宝贵资料。", "měi cì xià qián dōu huì jī lěi bǎo guì zī liào"),
    ],
  },
];

const baihuModes = ["pinyin", "pinyin", "hanzi", "hanzi", "hanzi", "mixed"] as const;
const xuanwuModes = ["pinyin", "hanzi", "hanzi", "hanzi", "hanzi", "mixed"] as const;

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

  ...makeWorldLevels(61, "school-academy", schoolAcademy, baihuModes),
  ...makeWorldLevels(67, "season-rivers", seasonRivers, baihuModes),
  ...makeWorldLevels(73, "science-discovery", scienceDiscovery, baihuModes),
  ...makeWorldLevels(79, "idiom-forest", idiomForest, baihuModes),
  ...makeWorldLevels(85, "courage-peak", couragePeak, baihuModes),

  ...makeWorldLevels(91, "history-gallery", historyGallery, xuanwuModes),
  ...makeWorldLevels(97, "nature-mystery", natureMystery, xuanwuModes),
  ...makeWorldLevels(103, "life-expression", lifeExpression, xuanwuModes),
  ...makeWorldLevels(109, "reading-island", readingIsland, xuanwuModes),
  ...makeWorldLevels(115, "deep-sea-realm", deepSeaRealm, xuanwuModes),
];

export function getLevel(levelId: number): Level | undefined {
  return levels.find((level) => level.id === levelId);
}

export function getWorld(worldId: string): World | undefined {
  return worlds.find((world) => world.id === worldId);
}
