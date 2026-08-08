import { PET_STAGES, type PetStage } from "../data/pets";
import type { Progress } from "../types";

export interface PetState {
  completedLevels: number;
  stage: PetStage;
  nextStage?: PetStage;
  remaining: number;
  progressPercent: number;
  message: string;
}

function completedLevelCount(progress: Progress): number {
  return new Set(
    Object.entries(progress.levels)
      .filter(
        ([key, record]) => /^(?:[1-9]|[12]\d|30)$/.test(key) && record.stars > 0,
      )
      .map(([key]) => Number(key)),
  ).size;
}

export function getPetState(progress: Progress): PetState {
  const completedLevels = completedLevelCount(progress);
  let stageIndex = 0;

  for (let index = 1; index < PET_STAGES.length; index += 1) {
    const candidate = PET_STAGES[index];
    if (!candidate || completedLevels < candidate.threshold) break;
    stageIndex = index;
  }

  const stage = PET_STAGES[stageIndex]!;
  const nextStage = PET_STAGES[stageIndex + 1];
  const remaining = nextStage ? nextStage.threshold - completedLevels : 0;

  return {
    completedLevels,
    stage,
    nextStage,
    remaining,
    progressPercent: Math.round((completedLevels / 30) * 100),
    message: nextStage
      ? `再过 ${remaining} 关，成长为${nextStage.name}`
      : "朱雀已经完全觉醒",
  };
}
