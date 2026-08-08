export type PetSpeciesId = "zhuque" | "qinglong";

export interface PetStage {
  readonly id: string;
  readonly name: string;
  readonly threshold: number;
  readonly alt: string;
  readonly spriteColumn: 0 | 1 | 2;
  readonly spriteRow: 0 | 1;
}

export interface PetSpecies {
  readonly id: PetSpeciesId;
  readonly name: string;
  readonly levelStart: number;
  readonly levelEnd: number;
  readonly image: string;
  readonly completeMessage: string;
  readonly theme: "fire" | "cloud";
  readonly stages: readonly PetStage[];
}

function petStage(stage: PetStage): PetStage {
  return Object.freeze(stage);
}

function petSpecies(species: PetSpecies): PetSpecies {
  return Object.freeze({
    ...species,
    stages: Object.freeze(species.stages.map(petStage)),
  });
}

const zhuqueStages = [
  {
    id: "egg",
    name: "灵蛋",
    threshold: 0,
    alt: "带火焰纹样的朱雀灵蛋",
    spriteColumn: 0,
    spriteRow: 0,
  },
  {
    id: "cracked-egg",
    name: "裂纹灵蛋",
    threshold: 3,
    alt: "出现亮光裂纹的朱雀灵蛋",
    spriteColumn: 1,
    spriteRow: 0,
  },
  {
    id: "hatchling",
    name: "赤羽幼鸟",
    threshold: 6,
    alt: "睁着大眼睛的赤羽幼鸟",
    spriteColumn: 2,
    spriteRow: 0,
  },
  {
    id: "young-bird",
    name: "火羽雏鸟",
    threshold: 12,
    alt: "长出火焰尾羽的朱雀雏鸟",
    spriteColumn: 0,
    spriteRow: 1,
  },
  {
    id: "teen-zhuque",
    name: "朱雀少年",
    threshold: 20,
    alt: "展开红金羽翼的少年朱雀",
    spriteColumn: 1,
    spriteRow: 1,
  },
  {
    id: "zhuque",
    name: "神兽朱雀",
    threshold: 30,
    alt: "展开红金羽翼的神兽朱雀",
    spriteColumn: 2,
    spriteRow: 1,
  },
] as const;

const qinglongStages = [
  {
    id: "dragon-orb",
    name: "青龙珠",
    threshold: 0,
    alt: "环绕水纹的青玉色青龙珠",
    spriteColumn: 0,
    spriteRow: 0,
  },
  {
    id: "cracked-dragon-orb",
    name: "裂纹龙珠",
    threshold: 3,
    alt: "出现蓝金亮光裂纹的青龙珠",
    spriteColumn: 1,
    spriteRow: 0,
  },
  {
    id: "dragon-hatchling",
    name: "青龙幼崽",
    threshold: 6,
    alt: "长着小龙角和圆眼睛的青龙幼崽",
    spriteColumn: 2,
    spriteRow: 0,
  },
  {
    id: "wind-dragon",
    name: "乘风小龙",
    threshold: 12,
    alt: "绕着云气飞行的乘风小龙",
    spriteColumn: 0,
    spriteRow: 1,
  },
  {
    id: "sky-dragon",
    name: "苍穹青龙",
    threshold: 20,
    alt: "长出金角和完整青蓝鳞片的苍穹青龙",
    spriteColumn: 1,
    spriteRow: 1,
  },
  {
    id: "qinglong",
    name: "神兽青龙",
    threshold: 30,
    alt: "盘旋在祥云中的神兽青龙",
    spriteColumn: 2,
    spriteRow: 1,
  },
] as const;

export const PET_SPECIES: Readonly<Record<PetSpeciesId, PetSpecies>> = Object.freeze({
  zhuque: petSpecies({
    id: "zhuque",
    name: "朱雀",
    levelStart: 1,
    levelEnd: 30,
    image: "/fangzi/pets/zhuque-evolution.webp",
    completeMessage: "朱雀已经完全觉醒",
    theme: "fire",
    stages: zhuqueStages,
  }),
  qinglong: petSpecies({
    id: "qinglong",
    name: "青龙",
    levelStart: 31,
    levelEnd: 60,
    image: "/fangzi/pets/qinglong-evolution.webp",
    completeMessage: "青龙已经完全觉醒",
    theme: "cloud",
    stages: qinglongStages,
  }),
});

export const PET_STAGES = PET_SPECIES.zhuque.stages;
