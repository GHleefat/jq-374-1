import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Users, Copy } from 'lucide-react';
import { PhotoGroup } from '@/types';
import { PhotoCard } from './PhotoCard';
import { usePhotoStore } from '@/store/usePhotoStore';

interface GroupCardProps {
  group: PhotoGroup;
  index: number;
}

export const GroupCard: React.FC<GroupCardProps> = ({ group, index }) => {
  const { toggleKeepPhoto } = usePhotoStore();
  const [isExpanded, setIsExpanded] = useState(true);

  const keptCount = group.photos.filter((p) => p.isKept).length;
  const toDeleteCount = group.photos.length - keptCount;

  const getSimilarityBadgeColor = (sim: number): string => {
    if (sim >= 95) return 'bg-red-500/20 text-red-400 border-red-500/30';
    if (sim >= 85) return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
    if (sim >= 75) return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    return 'bg-green-500/20 text-green-400 border-green-500/30';
  };

  return (
    <div
      className="glass-card overflow-hidden animate-fade-in-up"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div
        className="p-4 cursor-pointer hover:bg-white/5 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-accent-500/20 flex items-center justify-center">
              <Users className="w-5 h-5 text-accent-400" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h4 className="text-lg font-semibold text-white">
                  第 {index + 1} 组
                </h4>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${getSimilarityBadgeColor(group.averageSimilarity)}`}>
                  平均相似度 {group.averageSimilarity.toFixed(1)}%
                </span>
              </div>
              <div className="flex items-center gap-3 mt-1 text-sm">
                <span className="text-white/60 flex items-center gap-1">
                  <Copy className="w-4 h-4" />
                  {group.photos.length} 张相似照片
                </span>
                <span className="text-green-400">
                  {keptCount} 张保留
                </span>
                <span className="text-red-400">
                  {toDeleteCount} 张待删除
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2">
              {group.photos.slice(0, 4).map((photo, i) => (
                <img
                  key={photo.id}
                  src={photo.previewUrl}
                  alt=""
                  className={`w-10 h-10 rounded-lg object-cover border-2 ${
                    photo.isKept ? 'border-accent-500' : 'border-transparent'
                  }`}
                  style={{ marginLeft: i > 0 ? '-12px' : '0', zIndex: 4 - i }}
                />
              ))}
              {group.photos.length > 4 && (
                <div
                  className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center text-xs text-white/60 font-medium"
                  style={{ marginLeft: '-12px', zIndex: 0 }}
                >
                  +{group.photos.length - 4}
                </div>
              )}
            </div>

            <button className="text-white/60 hover:text-white transition-colors">
              {isExpanded ? (
                <ChevronUp className="w-5 h-5" />
              ) : (
                <ChevronDown className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4">
          <div className="border-t border-white/10 pt-4">
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
              {group.photos.map((photo, photoIndex) => (
                <div key={photo.id} className="flex-shrink-0 w-48">
                  <PhotoCard
                    photo={photo}
                    isBest={photo.id === group.bestPhotoId}
                    onToggle={() => toggleKeepPhoto(photo.id)}
                    index={photoIndex}
                    showDetails={true}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
