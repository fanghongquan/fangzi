export type PetStageId =
  | "egg"
  | "cracked-egg"
  | "hatchling"
  | "young-bird"
  | "teen-zhuque"
  | "zhuque";

export interface PetStage {
  readonly id: PetStageId;
  readonly name: string;
  readonly threshold: number;
  readonly alt: string;
  readonly spriteColumn: 0 | 1 | 2;
  readonly spriteRow: 0 | 1;
}

function petStage(stage: PetStage): PetStage {
  return Object.freeze(stage);
}

export const PET_STAGES: readonly PetStage[] = Object.freeze([
  petStage({
    id: "egg",
    name: "灵蛋",
    threshold: 0,
    alt: "带火焰纹样的朱雀灵蛋",
    spriteColumn: 0,
    spriteRow: 0,
  }),
  petStage({
    id: "cracked-egg",
    name: "裂纹灵蛋",
    threshold: 3,
    alt: "出现亮光裂纹的朱雀灵蛋",
    spriteColumn: 1,
    spriteRow: 0,
  }),
  petStage({
    id: "hatchling",
    name: "赤羽幼鸟",
    threshold: 6,
    alt: "刚刚破壳的赤羽幼鸟",
    spriteColumn: 2,
    spriteRow: 0,
  }),
  petStage({
    id: "young-bird",
    name: "火羽雏鸟",
    threshold: 12,
    alt: "长出火焰尾羽的朱雀雏鸟",
    spriteColumn: 0,
    spriteRow: 1,
  }),
  petStage({
    id: "teen-zhuque",
    name: "朱雀少年",
    threshold: 20,
    alt: "展开红金羽翼的少年朱雀",
    spriteColumn: 1,
    spriteRow: 1,
  }),
  petStage({
    id: "zhuque",
    name: "神兽朱雀",
    threshold: 30,
    alt: "在火焰光环中完全觉醒的神兽朱雀",
    spriteColumn: 2,
    spriteRow: 1,
  }),
]);
