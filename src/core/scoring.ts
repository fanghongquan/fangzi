export function calculateAccuracy(correct: number, total: number): number {
  if (total <= 0) return 100;
  return Math.max(0, Math.min(100, Math.round((correct / total) * 100)));
}

export function starsForAccuracy(accuracy: number): number {
  if (accuracy >= 97) return 3;
  if (accuracy >= 90) return 2;
  if (accuracy >= 80) return 1;
  return 0;
}

export function canPass(accuracy: number): boolean {
  return accuracy >= 80;
}
