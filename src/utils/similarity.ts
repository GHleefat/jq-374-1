export function hammingDistance(hash1: string, hash2: string): number {
  if (hash1.length !== hash2.length) {
    throw new Error('哈希长度不一致');
  }

  let distance = 0;
  for (let i = 0; i < hash1.length; i++) {
    if (hash1[i] !== hash2[i]) {
      distance++;
    }
  }
  return distance;
}

export function calculateSimilarity(hash1: string, hash2: string): number {
  const distance = hammingDistance(hash1, hash2);
  const maxDistance = hash1.length;
  return Math.round((1 - distance / maxDistance) * 100 * 100) / 100;
}

export function isSimilar(
  hash1: string,
  hash2: string,
  threshold: number = 85
): boolean {
  const similarity = calculateSimilarity(hash1, hash2);
  return similarity >= threshold;
}

export function buildSimilarityMatrix(
  hashes: string[],
  threshold: number
): boolean[][] {
  const n = hashes.length;
  const matrix: boolean[][] = [];

  for (let i = 0; i < n; i++) {
    matrix[i] = [];
    for (let j = 0; j < n; j++) {
      if (i === j) {
        matrix[i][j] = true;
      } else if (i < j) {
        matrix[i][j] = isSimilar(hashes[i], hashes[j], threshold);
      } else {
        matrix[i][j] = matrix[j][i];
      }
    }
  }

  return matrix;
}

export function getSimilarityPairs(
  hashes: string[],
  threshold: number
): Array<{ index1: number; index2: number; similarity: number }> {
  const pairs: Array<{ index1: number; index2: number; similarity: number }> = [];
  const n = hashes.length;

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const similarity = calculateSimilarity(hashes[i], hashes[j]);
      if (similarity >= threshold) {
        pairs.push({ index1: i, index2: j, similarity });
      }
    }
  }

  return pairs.sort((a, b) => b.similarity - a.similarity);
}
