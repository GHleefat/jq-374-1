import React from 'react';
import { Settings } from 'lucide-react';
import { usePhotoStore } from '@/store/usePhotoStore';

export const ThresholdSlider: React.FC = () => {
  const { threshold, setThreshold } = usePhotoStore();

  const getThresholdLabel = (value: number): string => {
    if (value >= 95) return '极高（仅完全相同）';
    if (value >= 85) return '高（非常相似）';
    if (value >= 75) return '中（较为相似）';
    if (value >= 60) return '低（大致相似）';
    return '极低（宽松匹配）';
  };

  const getThresholdColor = (value: number): string => {
    if (value >= 95) return 'text-red-400';
    if (value >= 85) return 'text-orange-400';
    if (value >= 75) return 'text-yellow-400';
    if (value >= 60) return 'text-green-400';
    return 'text-blue-400';
  };

  return (
    <div className="glass-card p-6">
      <div className="flex items-center gap-3 mb-4">
        <Settings className="w-5 h-5 text-accent-400" />
        <h3 className="text-lg font-semibold text-white">相似度阈值</h3>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-white/70 text-sm">相似度阈值</span>
          <span className={`font-bold text-2xl ${getThresholdColor(threshold)}`}>
            {threshold}%
          </span>
        </div>

        <input
          type="range"
          min="50"
          max="100"
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
          className="input-range w-full"
        />

        <div className="flex justify-between text-xs text-white/40">
          <span>50% 宽松</span>
          <span className={`font-medium ${getThresholdColor(threshold)}`}>
            {getThresholdLabel(threshold)}
          </span>
          <span>100% 严格</span>
        </div>

        <div className="mt-4 p-3 bg-white/5 rounded-xl">
          <p className="text-xs text-white/60">
            <span className="text-white/80 font-medium">提示：</span>
            阈值越高，判定为相似的条件越严格。
            建议使用默认值 85%，可根据实际效果调整。
          </p>
        </div>
      </div>
    </div>
  );
};
