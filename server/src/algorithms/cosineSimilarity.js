/**
 * Cosine similarity = (A . B) / (||A|| * ||B||)
 * Safely handles empty vectors and zero magnitudes, returning a value in [0, 1].
 */
export function cosineSimilarity(vecA, vecB) {
  if (!Array.isArray(vecA) || !Array.isArray(vecB)) return 0;
  if (vecA.length === 0 || vecA.length !== vecB.length) return 0;

  let dot = 0;
  let magASq = 0;
  let magBSq = 0;

  for (let i = 0; i < vecA.length; i += 1) {
    const a = Number.isFinite(vecA[i]) ? vecA[i] : 0;
    const b = Number.isFinite(vecB[i]) ? vecB[i] : 0;
    dot += a * b;
    magASq += a * a;
    magBSq += b * b;
  }

  const denominator = Math.sqrt(magASq) * Math.sqrt(magBSq);
  if (denominator === 0) return 0;

  const raw = dot / denominator;
  return Math.max(0, Math.min(1, raw));
}

export function similarityToPercent(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value * 100)));
}
