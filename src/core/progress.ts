import type { LevelRecord, Progress } from "../types";

const MAX_LEVEL = 120;

export function defaultProgress(): Progress {
  return {
    version: 1,
    unlockedLevel: 1,
    levels: {},
    sound: true,
    recentLevel: 1,
  };
}

function validRecord(value: unknown): value is LevelRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as Partial<LevelRecord>;
  return (
    Number.isInteger(record.stars) &&
    (record.stars ?? -1) >= 0 &&
    (record.stars ?? 4) <= 3 &&
    typeof record.accuracy === "number" &&
    record.accuracy >= 0 &&
    record.accuracy <= 100
  );
}

function validateProgress(value: unknown): Progress {
  if (!value || typeof value !== "object") return defaultProgress();
  const candidate = value as Partial<Progress>;
  if (
    candidate.version !== 1 ||
    !Number.isInteger(candidate.unlockedLevel) ||
    !Number.isInteger(candidate.recentLevel) ||
    typeof candidate.sound !== "boolean" ||
    !candidate.levels ||
    typeof candidate.levels !== "object"
  ) {
    return defaultProgress();
  }

  const levels: Record<string, LevelRecord> = {};
  for (const [levelId, record] of Object.entries(candidate.levels)) {
    const numericId = Number(levelId);
    if (Number.isInteger(numericId) && numericId >= 1 && numericId <= MAX_LEVEL && validRecord(record)) {
      levels[levelId] = { stars: record.stars, accuracy: record.accuracy };
    }
  }

  let migratedUnlocked = candidate.unlockedLevel ?? 1;
  if ((levels["30"]?.stars ?? 0) > 0) {
    migratedUnlocked = Math.max(migratedUnlocked, 31);
  }
  if ((levels["60"]?.stars ?? 0) > 0) {
    migratedUnlocked = Math.max(migratedUnlocked, 61);
  }
  if ((levels["90"]?.stars ?? 0) > 0) {
    migratedUnlocked = Math.max(migratedUnlocked, 91);
  }

  return {
    version: 1,
    unlockedLevel: Math.max(1, Math.min(MAX_LEVEL, migratedUnlocked)),
    recentLevel: Math.max(1, Math.min(MAX_LEVEL, candidate.recentLevel ?? 1)),
    sound: candidate.sound,
    levels,
  };
}

export function parseProgress(raw: string | null): Progress {
  try {
    return validateProgress(JSON.parse(raw ?? "null"));
  } catch {
    return defaultProgress();
  }
}

export function serializeProgress(progress: Progress): string {
  return JSON.stringify(progress);
}

export function recordLevelResult(
  progress: Progress,
  levelId: number,
  stars: number,
  accuracy: number,
): Progress {
  const safeLevel = Math.max(1, Math.min(MAX_LEVEL, Math.round(levelId)));
  const safeStars = Math.max(0, Math.min(3, Math.round(stars)));
  const safeAccuracy = Math.max(0, Math.min(100, Math.round(accuracy)));
  const previous = progress.levels[String(safeLevel)];
  const shouldReplace =
    !previous ||
    safeStars > previous.stars ||
    (safeStars === previous.stars && safeAccuracy > previous.accuracy);

  const levels = shouldReplace
    ? { ...progress.levels, [String(safeLevel)]: { stars: safeStars, accuracy: safeAccuracy } }
    : { ...progress.levels };

  return {
    ...progress,
    levels,
    recentLevel: safeLevel,
    unlockedLevel:
      safeStars > 0 && safeLevel <= progress.unlockedLevel
        ? Math.min(MAX_LEVEL, Math.max(progress.unlockedLevel, safeLevel + 1))
        : progress.unlockedLevel,
  };
}

export function updateSound(progress: Progress, sound: boolean): Progress {
  return { ...progress, sound };
}
