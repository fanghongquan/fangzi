import {
  PET_SPECIES,
  type PetSpecies,
  type PetSpeciesId,
  type PetStage,
} from "../data/pets";
import type { Progress } from "../types";

export interface PetState {
  species: PetSpecies;
  completedLevels: number;
  stage: PetStage;
  nextStage?: PetStage;
  remaining: number;
  progressPercent: number;
  message: string;
}

function completedLevelCount(progress: Progress, species: PetSpecies): number {
  return new Set(
    Object.entries(progress.levels)
      .filter(([key, record]) => {
        const levelId = Number(key);
        return (
          Number.isInteger(levelId) &&
          String(levelId) === key &&
          levelId >= species.levelStart &&
          levelId <= species.levelEnd &&
          record.stars > 0
        );
      })
      .map(([key]) => Number(key)),
  ).size;
}

export function getPetState(
  progress: Progress,
  speciesId: PetSpeciesId = "zhuque",
): PetState {
  const species = PET_SPECIES[speciesId];
  const completedLevels = completedLevelCount(progress, species);
  let stageIndex = 0;

  for (let index = 1; index < species.stages.length; index += 1) {
    const candidate = species.stages[index];
    if (!candidate || completedLevels < candidate.threshold) break;
    stageIndex = index;
  }

  const stage = species.stages[stageIndex]!;
  const nextStage = species.stages[stageIndex + 1];
  const remaining = nextStage ? nextStage.threshold - completedLevels : 0;

  return {
    species,
    completedLevels,
    stage,
    nextStage,
    remaining,
    progressPercent: Math.round((completedLevels / 30) * 100),
    message: nextStage
      ? `再过 ${remaining} 关，成长为${nextStage.name}`
      : species.completeMessage,
  };
}
