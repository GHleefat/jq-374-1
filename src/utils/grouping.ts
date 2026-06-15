import { Photo, PhotoGroup } from '@/types';
import { calculateSimilarity, getSimilarityPairs } from './similarity';

class UnionFind {
  parent: number[];
  rank: number[];

  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = Array(n).fill(0);
  }

  find(x: number): number {
    if (this.parent[x] !== x) {
      this.parent[x] = this.find(this.parent[x]);
    }
    return this.parent[x];
  }

  union(x: number, y: number): void {
    const rootX = this.find(x);
    const rootY = this.find(y);

    if (rootX === rootY) return;

    if (this.rank[rootX] < this.rank[rootY]) {
      this.parent[rootX] = rootY;
    } else if (this.rank[rootX] > this.rank[rootY]) {
      this.parent[rootY] = rootX;
    } else {
      this.parent[rootY] = rootX;
      this.rank[rootX]++;
    }
  }
}

export function groupPhotosBySimilarity(
  photos: Photo[],
  threshold: number
): PhotoGroup[] {
  if (photos.length === 0) return [];

  const n = photos.length;
  const uf = new UnionFind(n);

  const hashes = photos.map((p) => p.hash);
  const similarPairs = getSimilarityPairs(hashes, threshold);

  for (const pair of similarPairs) {
    uf.union(pair.index1, pair.index2);
  }

  const groupsMap = new Map<number, number[]>();
  for (let i = 0; i < n; i++) {
    const root = uf.find(i);
    if (!groupsMap.has(root)) {
      groupsMap.set(root, []);
    }
    groupsMap.get(root)!.push(i);
  }

  const groups: PhotoGroup[] = [];
  let groupId = 0;

  for (const [, indices] of groupsMap) {
    if (indices.length < 2) continue;

    const groupPhotos = indices.map((idx) => {
      const photo = photos[idx];
      const similarities: number[] = [];

      for (const otherIdx of indices) {
        if (otherIdx !== idx) {
          similarities.push(
            calculateSimilarity(photos[idx].hash, photos[otherIdx].hash)
          );
        }
      }

      const avgSimilarity =
        similarities.length > 0
          ? similarities.reduce((a, b) => a + b, 0) / similarities.length
          : 100;

      return {
        ...photo,
        groupId: `group-${groupId}`,
        similarity: Math.round(avgSimilarity * 100) / 100,
      };
    });

    const allSimilarities: number[] = [];
    for (let i = 0; i < indices.length; i++) {
      for (let j = i + 1; j < indices.length; j++) {
        allSimilarities.push(
          calculateSimilarity(
            photos[indices[i]].hash,
            photos[indices[j]].hash
          )
        );
      }
    }

    const avgGroupSimilarity =
      allSimilarities.length > 0
        ? allSimilarities.reduce((a, b) => a + b, 0) / allSimilarities.length
        : 100;

    const bestPhoto = groupPhotos.reduce((best, current) => {
      const bestScore = best.width * best.height + best.size * 0.001;
      const currentScore = current.width * current.height + current.size * 0.001;
      return currentScore > bestScore ? current : best;
    }, groupPhotos[0]);

    const sortedPhotos = [...groupPhotos].sort((a, b) => {
      if (a.id === bestPhoto.id) return -1;
      if (b.id === bestPhoto.id) return 1;
      return (b.similarity || 0) - (a.similarity || 0);
    });

    groups.push({
      id: `group-${groupId}`,
      photos: sortedPhotos,
      averageSimilarity: Math.round(avgGroupSimilarity * 100) / 100,
      bestPhotoId: bestPhoto.id,
    });

    groupId++;
  }

  return groups.sort((a, b) => {
    if (b.photos.length !== a.photos.length) {
      return b.photos.length - a.photos.length;
    }
    return b.averageSimilarity - a.averageSimilarity;
  });
}

export function selectBestPhotos(groups: PhotoGroup[]): Set<string> {
  const keptIds = new Set<string>();

  for (const group of groups) {
    if (group.bestPhotoId) {
      keptIds.add(group.bestPhotoId);
    } else if (group.photos.length > 0) {
      keptIds.add(group.photos[0].id);
    }
  }

  return keptIds;
}

export function calculateSavedSize(groups: PhotoGroup[]): number {
  let savedSize = 0;

  for (const group of groups) {
    const keptSize = group.photos.find((p) => p.isKept)?.size || 0;
    const totalSize = group.photos.reduce((sum, p) => sum + p.size, 0);
    savedSize += totalSize - keptSize;
  }

  return savedSize;
}

export function getPhotosToDelete(groups: PhotoGroup[]): Photo[] {
  const toDelete: Photo[] = [];

  for (const group of groups) {
    for (const photo of group.photos) {
      if (!photo.isKept) {
        toDelete.push(photo);
      }
    }
  }

  return toDelete;
}
