import React from 'react';
import { Search, Hash, Layers, CheckCircle } from 'lucide-react';
import { usePhotoStore } from '@/store/usePhotoStore';

export const AnalyzingView: React.FC = () => {
  const { analysisProgress, photos } = usePhotoStore();

  const steps = [
    { label: '加载图片', icon: Search, threshold: 20 },
    { label: '提取感知哈希', icon: Hash, threshold: 50 },
    { label: '计算相似度', icon: Layers, threshold: 80 },
    { label: '完成分组', icon: CheckCircle, threshold: 100 },
  ];

  const currentStep = steps.findIndex((s) => analysisProgress < s.threshold);
  const activeStep = currentStep === -1 ? steps.length - 1 : Math.max(0, currentStep - 1);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
      <div className="glass-card p-8 max-w-lg w-full">
        <h2 className="text-2xl font-bold text-white text-center mb-8">
          正在分析照片...
        </h2>

        <div className="relative">
          <div className="absolute top-6 left-6 right-6 h-1 bg-white/10 -z-10">
            <div
              className="h-full bg-gradient-to-r from-accent-400 to-accent-500 transition-all duration-500"
              style={{ width: `${analysisProgress}%` }}
            />
          </div>

          <div className="flex justify-between">
            {steps.map((step, index) => {
              const isCompleted = analysisProgress >= step.threshold;
              const isActive = index === activeStep;

              return (
                <div key={step.label} className="flex flex-col items-center">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300
                      ${isCompleted
                        ? 'bg-accent-500 text-white shadow-lg shadow-accent-500/30'
                        : isActive
                        ? 'bg-accent-500/20 text-accent-400 border-2 border-accent-500/50 animate-pulse'
                        : 'bg-white/10 text-white/40'}`}
                  >
                    <step.icon className="w-5 h-5" />
                  </div>
                  <p
                    className={`mt-3 text-sm font-medium transition-colors duration-300
                      ${isCompleted || isActive ? 'text-white' : 'text-white/40'}`}
                  >
                    {step.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-8">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-white/60">分析进度</span>
            <span className="text-accent-400 font-mono">{analysisProgress}%</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-accent-400 to-accent-500 transition-all duration-300"
              style={{ width: `${analysisProgress}%` }}
            />
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-white/60 text-sm">
            正在处理 <span className="text-white font-medium">{photos.length}</span> 张照片
          </p>
          <p className="text-white/40 text-xs mt-1">
            请稍候，这可能需要几秒钟
          </p>
        </div>

        <div className="mt-6 grid grid-cols-4 gap-2">
          {photos.slice(0, 8).map((photo, index) => (
            <div
              key={photo.id}
              className="aspect-square rounded-lg overflow-hidden animate-pulse"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {photo.previewUrl && (
                <img
                  src={photo.previewUrl}
                  alt=""
                  className="w-full h-full object-cover opacity-60"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
