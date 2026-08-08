const toneMap: Record<string, string> = {
  ā: "a",
  á: "a",
  ǎ: "a",
  à: "a",
  ē: "e",
  é: "e",
  ě: "e",
  è: "e",
  ī: "i",
  í: "i",
  ǐ: "i",
  ì: "i",
  ō: "o",
  ó: "o",
  ǒ: "o",
  ò: "o",
  ū: "u",
  ú: "u",
  ǔ: "u",
  ù: "u",
  ǖ: "v",
  ǘ: "v",
  ǚ: "v",
  ǜ: "v",
  ü: "v",
};

export interface PinyinPair {
  hanzi: string;
  pinyin: string;
}

export function normalizePinyin(value: string): string {
  return [...value.toLowerCase()]
    .map((character) => toneMap[character] ?? character)
    .join("")
    .replace(/[^a-z]/g, "");
}

export function pairHanziWithPinyin(hanzi: string, pinyin: readonly string[]): PinyinPair[] {
  const characters = [...hanzi];
  if (characters.length !== pinyin.length) {
    throw new Error("汉字与拼音数量不一致");
  }

  return characters.map((character, index) => ({
    hanzi: character,
    pinyin: pinyin[index] ?? "",
  }));
}
