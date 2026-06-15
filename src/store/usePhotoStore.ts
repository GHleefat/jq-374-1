import { create } from 'zustand';
import { Photo, PhotoGroup, AnalysisResult, AppView } from '@/types';
import { computePerceptualHash } from '@/utils/hash';
import { groupPhotosBySimilarity, selectBestPhotos, calculateSavedSize } from '@/utils/grouping';
import { generateId, isImageFile } from '@/utils/format';

interface PhotoState {
  photos: Photo[];
  groups: PhotoGroup[];
  currentView: AppView;
  threshold: number;
  analysisResult: AnalysisResult | null;
  isAnalyzing: boolean;
  analysisProgress: number;
  deletedPhotos: Photo[];

  addPhotos: (files: File[]) => Promise<void>;
  removePhoto: (id: string) => void;
  clearAllPhotos: () => void;
  setThreshold: (threshold: number) => void;
  analyzePhotos: () => Promise<void>;
  toggleKeepPhoto: (photoId: string) => void;
  keepBestPhotos: () => void;
  selectAllPhotos: () => void;
  deselectAllPhotos: () => void;
  deleteUnselectedPhotos: () => void;
  setCurrentView: (view: AppView) => void;
  resetAnalysis: () => void;
}

export const usePhotoStore = create<PhotoState>((set, get) => ({
  photos: [],
  groups: [],
  currentView: 'upload',
  threshold: 85,
  analysisResult: null,
  isAnalyzing: false,
  analysisProgress: 0,
  deletedPhotos: [],

  addPhotos: async (files: File[]) => {
    const imageFiles = files.filter(isImageFile);
    if (imageFiles.length === 0) return;

    const newPhotos: Photo[] = imageFiles.map((file) => ({
      id: generateId(),
      file,
      name: file.name,
      size: file.size,
      width: 0,
      height: 0,
      previewUrl: '',
      hash: '',
      hashHex: '',
      isKept: false,
      uploadTime: Date.now(),
      status: 'uploading',
      progress: 0,
    }));

    set((state) => ({
      photos: [...state.photos, ...newPhotos],
    }));

    for (let i = 0; i < newPhotos.length; i++) {
      const photo = newPhotos[i];
      try {
        const previewUrl = URL.createObjectURL(photo.file);

        const img = new Image();
        img.src = previewUrl;
        await new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });

        set((state) => ({
          photos: state.photos.map((p) =>
            p.id === photo.id
              ? {
                  ...p,
                  previewUrl,
                  width: img.width,
                  height: img.height,
                  status: 'processing' as const,
                  progress: 50,
                }
              : p
          ),
        }));

        const hashResult = await computePerceptualHash(previewUrl);

        set((state) => ({
          photos: state.photos.map((p) =>
            p.id === photo.id
              ? {
                  ...p,
                  hash: hashResult.hash,
                  hashHex: hashResult.hashHex,
                  status: 'done' as const,
                  progress: 100,
                }
              : p
          ),
        }));
      } catch (error) {
        set((state) => ({
          photos: state.photos.map((p) =>
            p.id === photo.id
              ? {
                  ...p,
                  status: 'error' as const,
                  progress: 100,
                }
              : p
          ),
        }));
      }
    }
  },

  removePhoto: (id: string) => {
    set((state) => {
      const photo = state.photos.find((p) => p.id === id);
      if (photo?.previewUrl) {
        URL.revokeObjectURL(photo.previewUrl);
      }
      return {
        photos: state.photos.filter((p) => p.id !== id),
      };
    });
  },

  clearAllPhotos: () => {
    const { photos } = get();
    photos.forEach((p) => {
      if (p.previewUrl) {
        URL.revokeObjectURL(p.previewUrl);
      }
    });
    set({
      photos: [],
      groups: [],
      analysisResult: null,
      currentView: 'upload',
    });
  },

  setThreshold: (threshold: number) => {
    set({ threshold });
  },

  analyzePhotos: async () => {
    const { photos, threshold } = get();
    const processedPhotos = photos.filter((p) => p.status === 'done');

    if (processedPhotos.length < 2) {
      return;
    }

    set({ isAnalyzing: true, analysisProgress: 0, currentView: 'analyzing' });
    const startTime = Date.now();

    await new Promise((resolve) => setTimeout(resolve, 500));
    set({ analysisProgress: 30 });

    await new Promise((resolve) => setTimeout(resolve, 300));
    set({ analysisProgress: 60 });

    const groups = groupPhotosBySimilarity(processedPhotos, threshold);
    set({ analysisProgress: 80 });

    const bestPhotoIds = selectBestPhotos(groups);
    const groupsWithSelection = groups.map((group) => ({
      ...group,
      photos: group.photos.map((photo) => ({
        ...photo,
        isKept: bestPhotoIds.has(photo.id),
      })),
    }));

    const totalSize = processedPhotos.reduce((sum, p) => sum + p.size, 0);
    const duplicateCount = groupsWithSelection.reduce(
      (sum, g) => sum + g.photos.length - 1,
      0
    );

    set({ analysisProgress: 100 });
    await new Promise((resolve) => setTimeout(resolve, 200));

    const savedSize = calculateSavedSize(groupsWithSelection);
    const processingTime = Date.now() - startTime;

    set({
      groups: groupsWithSelection,
      isAnalyzing: false,
      analysisProgress: 100,
      currentView: 'results',
      analysisResult: {
        totalPhotos: processedPhotos.length,
        groupCount: groupsWithSelection.length,
        duplicateCount,
        totalSize,
        savedSize,
        groups: groupsWithSelection,
        threshold,
        processingTime,
      },
    });
  },

  toggleKeepPhoto: (photoId: string) => {
    set((state) => ({
      groups: state.groups.map((group) => ({
        ...group,
        photos: group.photos.map((photo) =>
          photo.id === photoId
            ? { ...photo, isKept: !photo.isKept }
            : photo
        ),
      })),
    }));

    const { groups } = get();
    const savedSize = calculateSavedSize(groups);
    set((state) => ({
      analysisResult: state.analysisResult
        ? { ...state.analysisResult, savedSize }
        : null,
    }));
  },

  keepBestPhotos: () => {
    set((state) => ({
      groups: state.groups.map((group) => ({
        ...group,
        photos: group.photos.map((photo) => ({
          ...photo,
          isKept: photo.id === group.bestPhotoId,
        })),
      })),
    }));

    const { groups } = get();
    const savedSize = calculateSavedSize(groups);
    set((state) => ({
      analysisResult: state.analysisResult
        ? { ...state.analysisResult, savedSize }
        : null,
    }));
  },

  selectAllPhotos: () => {
    set((state) => ({
      groups: state.groups.map((group) => ({
        ...group,
        photos: group.photos.map((photo) => ({
          ...photo,
          isKept: true,
        })),
      })),
    }));

    const { groups } = get();
    const savedSize = calculateSavedSize(groups);
    set((state) => ({
      analysisResult: state.analysisResult
        ? { ...state.analysisResult, savedSize }
        : null,
    }));
  },

  deselectAllPhotos: () => {
    set((state) => ({
      groups: state.groups.map((group) => ({
        ...group,
        photos: group.photos.map((photo) => ({
          ...photo,
          isKept: false,
        })),
      })),
    }));

    const { groups } = get();
    const savedSize = calculateSavedSize(groups);
    set((state) => ({
      analysisResult: state.analysisResult
        ? { ...state.analysisResult, savedSize }
        : null,
    }));
  },

  deleteUnselectedPhotos: () => {
    const { groups } = get();
    const toDelete: Photo[] = [];

    for (const group of groups) {
      for (const photo of group.photos) {
        if (!photo.isKept) {
          toDelete.push(photo);
        }
      }
    }

    const deletedIds = new Set(toDelete.map((p) => p.id));

    set((state) => ({
      groups: state.groups
        .map((group) => ({
          ...group,
          photos: group.photos.filter((photo) => !deletedIds.has(photo.id)),
        }))
        .filter((group) => group.photos.length > 0),
      deletedPhotos: [...state.deletedPhotos, ...toDelete],
    }));

    const { groups: newGroups } = get();
    const newDuplicateCount = newGroups.reduce(
      (sum, g) => sum + Math.max(0, g.photos.length - 1),
      0
    );
    const savedSize = calculateSavedSize(newGroups);

    set((state) => ({
      analysisResult: state.analysisResult
        ? {
            ...state.analysisResult,
            groupCount: newGroups.length,
            duplicateCount: newDuplicateCount,
            savedSize,
            groups: newGroups,
          }
        : null,
    }));
  },

  setCurrentView: (view: AppView) => {
    set({ currentView: view });
  },

  resetAnalysis: () => {
    set({
      groups: [],
      analysisResult: null,
      currentView: 'upload',
      isAnalyzing: false,
      analysisProgress: 0,
    });
  },
}));
