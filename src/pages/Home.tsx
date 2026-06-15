import React from 'react';
import { Camera, Zap, Shield, Sparkles } from 'lucide-react';
import { usePhotoStore } from '@/store/usePhotoStore';
import { UploadArea } from '@/components/UploadArea';
import { ThresholdSlider } from '@/components/ThresholdSlider';
import { AnalyzingView } from '@/components/AnalyzingView';
import { ResultsView } from '@/components/ResultsView';

const Home: React.FC = () => {
  const { currentView, photos, threshold, analyzePhotos, isAnalyzing } =
    usePhotoStore();

  const processedPhotos = photos.filter((p) => p.status === 'done');
  const canAnalyze = processedPhotos.length >= 2 && !isAnalyzing;

  const features = [
    {
      icon: Zap,
      title: '智能识别',
      description: '基于感知哈希算法，精准识别内容相似的照片',
    },
    {
      icon: Shield,
      title: '本地处理',
      description: '所有计算在浏览器端完成，照片不会上传到服务器',
    },
    {
      icon: Sparkles,
      title: '一键清理',
      description: '智能推荐最佳照片，一键删除重复，释放存储空间',
    },
  ];

  if (currentView === 'analyzing') {
    return <AnalyzingView />;
  }

  if (currentView === 'results') {
    return <ResultsView />;
  }

  return (
    <div className="min-h-screen">
      <header className="py-8 animate-fade-in">
        <div className="flex items-center justify-center gap-4 mb-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center shadow-lg shadow-accent-500/30">
            <Camera className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">
              照片<span className="text-gradient">去重</span>工具
            </h1>
            <p className="text-white/60 text-sm">
              智能识别重复照片，一键清理释放空间
            </p>
          </div>
        </div>
      </header>

      <main className="pb-12 animate-fade-in-up">
        {photos.length === 0 ? (
          <div className="space-y-12">
            <UploadArea />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
              {features.map((feature, index) => (
                <div
                  key={feature.title}
                  className="glass-card p-6 text-center animate-fade-in-up"
                  style={{ animationDelay: `${index * 100 + 200}ms` }}
                >
                  <div className="w-14 h-14 rounded-2xl bg-accent-500/20 flex items-center justify-center mx-auto mb-4">
                    <feature.icon className="w-7 h-7 text-accent-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-white/60 text-sm">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3 space-y-6">
              <UploadArea />
            </div>

            <div className="space-y-6">
              <ThresholdSlider />

              <div className="glass-card p-6">
                <h3 className="text-lg font-semibold text-white mb-4">
                  分析设置
                </h3>

                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-white/60">已处理照片</span>
                    <span className="text-white font-medium">
                      {processedPhotos.length} / {photos.length}
                    </span>
                  </div>

                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-accent-400 to-accent-500 transition-all duration-300"
                      style={{
                        width: `${photos.length > 0 ? (processedPhotos.length / photos.length) * 100 : 0}%`,
                      }}
                    />
                  </div>

                  {processedPhotos.length > 0 && processedPhotos.length < 2 && (
                    <p className="text-xs text-orange-400">
                      至少需要 2 张照片才能进行分析
                    </p>
                  )}

                  <button
                    onClick={analyzePhotos}
                    disabled={!canAnalyze}
                    className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-5 h-5" />
                    开始分析相似照片
                  </button>

                  <p className="text-xs text-white/40 text-center">
                    当前相似度阈值：{threshold}%
                  </p>
                </div>
              </div>

              <div className="glass-card p-4">
                <p className="text-xs text-white/50">
                  💡 <span className="text-white/70">提示：</span>
                  上传多张相似的照片来测试去重效果。可以尝试上传同一场景的不同拍摄版本，或者同一张照片的不同格式。
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="py-6 border-t border-white/10 animate-fade-in">
        <p className="text-center text-white/40 text-sm">
          照片去重工具 · 基于感知哈希算法 · 本地处理保护隐私
        </p>
      </footer>
    </div>
  );
};

export default Home;
