export interface PinyinKeyResult {
  index: number;
  correct: boolean;
  ignored: boolean;
}

export function applyPinyinKey(answer: string, index: number, key: string): PinyinKeyResult {
  if (!/^[a-z]$/i.test(key)) {
    return { index, correct: false, ignored: true };
  }

  const correct = answer[index] === key.toLowerCase();
  return {
    index: correct ? index + 1 : index,
    correct,
    ignored: false,
  };
}

export type HanziInputStatus = "composing" | "pending" | "complete" | "incorrect";

export function evaluateHanziInput(
  value: string,
  target: string,
  composing: boolean,
): { status: HanziInputStatus } {
  if (composing) return { status: "composing" };
  if (value === target) return { status: "complete" };
  if (target.startsWith(value)) return { status: "pending" };
  return { status: "incorrect" };
}
