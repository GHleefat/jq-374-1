import React from 'react';
import { Check, Star, Trash2 } from 'lucide-react';
import { Photo } from '@/types';
import { formatFileSize, formatDimensions, truncateFileName } from '@/utils/format';

interface PhotoCardProps {
  photo: Photo;
  isBest?: boolean;
  showDetails?: boolean;
  onToggle?: () => void;
  onDelete?: () => void;
  index?: number;
}

export const PhotoCard: React.FC<PhotoCardProps> = ({
  photo,
  isBest = false,
  showDetails = true,
  onToggle,
  onDelete,
  index = 0,
}) => {
  const similarityColor = (sim: number): string => {
    if (sim >= 95) return 'text-red-400';
    if (sim >= 85) return 'text-orange-400';
    if (sim >= 75) return 'text-yellow-400';
    return 'text-green-400';
  };

  return (
    <div
      className={`photo-card ${photo.isKept ? 'selected' : ''} group animate-fade-in-up`}
      style={{ animationDelay: `${index * 80}ms` }}
      onClick={onToggle}
    >
      <div className="relative aspect-square overflow-hidden rounded-t-xl">
        <img
          src={photo.previewUrl}
          alt={photo.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {isBest && (
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-accent-500 text-white text-xs font-medium px-2 py-1 rounded-full">
            <Star className="w-3 h-3" />
            最佳
          </div>
        )}

        {photo.similarity !== undefined && (
          <div className={`absolute top-2 right-2 bg-black/60 text-xs font-mono px-2 py-1 rounded-full ${similarityColor(photo.similarity)}`}>
            {photo.similarity.toFixed(1)}%
          </div>
        )}

        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200
              ${photo.isKept
                ? 'bg-accent-500 text-white scale-100'
                : 'bg-white/20 text-white/70 scale-90 hover:bg-white/30'}`}
          >
            {photo.isKept ? (
              <Check className="w-6 h-6" />
            ) : (
              <div className="w-6 h-6 border-2 border-white/70 rounded-full" />
            )}
          </div>
        </div>

        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="absolute bottom-2 right-2 w-8 h-8 bg-red-500/80 hover:bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200"
          >
            <Trash2 className="w-4 h-4 text-white" />
          </button>
        )}
      </div>

      {showDetails && (
        <div className="p-3 space-y-1">
          <p
            className="text-sm font-medium text-white truncate"
            title={photo.name}
          >
            {truncateFileName(photo.name, 18)}
          </p>
          <div className="flex items-center gap-2 text-xs text-white/50">
            <span>{formatDimensions(photo.width, photo.height)}</span>
            <span>•</span>
            <span>{formatFileSize(photo.size)}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-white/40 font-mono">
              {photo.hashHex.slice(0, 8)}...
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
