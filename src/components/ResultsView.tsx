import React from 'react';
import { Smile, Frown, RefreshCw } from 'lucide-react';
import { usePhotoStore } from '@/store/usePhotoStore';
import { GroupCard } from './GroupCard';
import { Statistics } from './Statistics';
import { ActionBar } from './ActionBar';

export const ResultsView: React.FC = () => {
  const { groups, analysisResult, resetAnalysis, analyzePhotos, threshold } =
    usePhotoStore();

  if (!analysisResult) return null;

  const hasDuplicates = groups.length > 0;

  return (
    <div className="pb-32">
      <div className="space-y-6">
        <Statistics />

        {groups.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
              <Smile className="w-10 h-10 text-green-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">
              太棒了！没有发现重复照片
            </h3>
            <p className="text-white/60 mb-6">
              你的相册非常整洁，没有找到内容相似的照片。
              可以尝试降低相似度阈值来查找更多潜在的重复照片。
            </p>
            <div className="flex items-center justify-center gap-4">
              <button onClick={resetAnalysis} className="btn-secondary">
                重新上传
              </button>
              <button
                onClick={() => {
                  if (threshold > 50) {
                    usePhotoStore.getState().setThreshold(threshold - 10);
                  }
                  analyzePhotos();
                }}
                className="btn-primary flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                降低阈值重试
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                  <Frown className="w-7 h-7 text-orange-400" />
                  发现 {groups.length} 组相似照片
                </h2>
                <p className="text-white/60 mt-1">
                  勾选想要保留的照片，其余可一键删除
                </p>
              </div>
              <div className="hidden md:block text-sm text-white/50">
                当前阈值：{threshold}%
              </div>
            </div>

            <div className="space-y-4">
              {groups.map((group, index) => (
                <GroupCard key={group.id} group={group} index={index} />
              ))}
            </div>
          </>
        )}
      </div>

      {hasDuplicates && <ActionBar />}
    </div>
  );
};
