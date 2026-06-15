import React from 'react';
import { Images, Layers, Trash2, HardDrive, Clock, Target } from 'lucide-react';
import { usePhotoStore } from '@/store/usePhotoStore';
import { formatFileSize, formatDuration } from '@/utils/format';

export const Statistics: React.FC = () => {
  const { analysisResult } = usePhotoStore();

  if (!analysisResult) return null;

  const stats = [
    {
      label: '总照片数',
      value: analysisResult.totalPhotos,
      icon: Images,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/20',
    },
    {
      label: '相似分组',
      value: analysisResult.groupCount,
      icon: Layers,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/20',
    },
    {
      label: '可删除照片',
      value: analysisResult.duplicateCount,
      icon: Trash2,
      color: 'text-red-400',
      bgColor: 'bg-red-500/20',
    },
    {
      label: '预计释放空间',
      value: formatFileSize(analysisResult.savedSize),
      icon: HardDrive,
      color: 'text-green-400',
      bgColor: 'bg-green-500/20',
    },
    {
      label: '相似度阈值',
      value: `${analysisResult.threshold}%`,
      icon: Target,
      color: 'text-orange-400',
      bgColor: 'bg-orange-500/20',
    },
    {
      label: '处理耗时',
      value: formatDuration(analysisResult.processingTime),
      icon: Clock,
      color: 'text-cyan-400',
      bgColor: 'bg-cyan-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      {stats.map((stat, index) => (
        <div
          key={stat.label}
          className="glass-card p-4 animate-fade-in-up"
          style={{ animationDelay: `${index * 80}ms` }}
        >
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl ${stat.bgColor} flex items-center justify-center`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-xs text-white/50">{stat.label}</p>
              <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
