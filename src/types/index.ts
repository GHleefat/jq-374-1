export interface Photo {
  id: string;
  file: File;
  name: string;
  size: number;
  width: number;
  height: number;
  previewUrl: string;
  hash: string;
  hashHex: string;
  groupId?: string;
  isKept: boolean;
  uploadTime: number;
  status: 'uploading' | 'processing' | 'done' | 'error';
  progress: number;
  similarity?: number;
}

export interface PhotoGroup {
  id: string;
  photos: Photo[];
  averageSimilarity: number;
  bestPhotoId?: string;
}

export interface AnalysisResult {
  totalPhotos: number;
  groupCount: number;
  duplicateCount: number;
  totalSize: number;
  savedSize: number;
  groups: PhotoGroup[];
  threshold: number;
  processingTime: number;
}

export interface HashResult {
  hash: string;
  hashHex: string;
}

export interface DCTContext {
  cosTable: number[][];
}

export type AppView = 'upload' | 'analyzing' | 'results';
