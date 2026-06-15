import React, { useState } from 'react';
import { Star, Trash2, CheckSquare, Square, RotateCcw, ArrowLeft, AlertTriangle } from 'lucide-react';
import { usePhotoStore } from '@/store/usePhotoStore';
import { formatFileSize } from '@/utils/format';

export const ActionBar: React.FC = () => {
  const {
    groups,
    analysisResult,
    keepBestPhotos,
    selectAllPhotos,
    deselectAllPhotos,
    deleteUnselectedPhotos,
    resetAnalysis,
  } = usePhotoStore();

  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const totalKept = groups.reduce(
    (sum, g) => sum + g.photos.filter((p) => p.isKept).length,
    0
  );
  const totalToDelete = groups.reduce(
    (sum, g) => sum + g.photos.filter((p) => !p.isKept).length,
    0
  );
  const totalPhotos = groups.reduce((sum, g) => sum + g.photos.length, 0);

  const handleDelete = () => {
    deleteUnselectedPhotos();
    setShowConfirmDialog(false);
  };

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 z-50 glass-effect border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-6">
              <div className="text-sm">
                <span className="text-white/60">共 </span>
                <span className="text-white font-bold">{totalPhotos}</span>
                <span className="text-white/60"> 张，保留 </span>
                <span className="text-green-400 font-bold">{totalKept}</span>
                <span className="text-white/60"> 张，删除 </span>
                <span className="text-red-400 font-bold">{totalToDelete}</span>
                <span className="text-white/60"> 张</span>
              </div>

              {analysisResult && (
                <div className="text-sm hidden sm:block">
                  <span className="text-white/60">预计释放 </span>
                  <span className="text-accent-400 font-bold">
                    {formatFileSize(analysisResult.savedSize)}
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap justify-center">
              <button
                onClick={resetAnalysis}
                className="btn-secondary flex items-center gap-2 px-4 py-2 text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                返回
              </button>

              <button
                onClick={selectAllPhotos}
                className="btn-secondary flex items-center gap-2 px-4 py-2 text-sm"
              >
                <CheckSquare className="w-4 h-4" />
                全选保留
              </button>

              <button
                onClick={deselectAllPhotos}
                className="btn-secondary flex items-center gap-2 px-4 py-2 text-sm"
              >
                <Square className="w-4 h-4" />
                取消全选
              </button>

              <button
                onClick={keepBestPhotos}
                className="btn-secondary flex items-center gap-2 px-4 py-2 text-sm"
              >
                <Star className="w-4 h-4" />
                一键保留最佳
              </button>

              <button
                onClick={() => setShowConfirmDialog(true)}
                disabled={totalToDelete === 0}
                className="btn-danger flex items-center gap-2 px-4 py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-4 h-4" />
                删除未选中 ({totalToDelete})
              </button>
            </div>
          </div>
        </div>
      </div>

      {showConfirmDialog && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glass-card p-6 max-w-md w-full mx-4 animate-fade-in-up">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">确认删除</h3>
                <p className="text-sm text-white/60">此操作不可撤销</p>
              </div>
            </div>

            <div className="bg-white/5 rounded-xl p-4 mb-6">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-white/60">待删除照片数</span>
                <span className="text-red-400 font-bold">{totalToDelete} 张</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/60">预计释放空间</span>
                <span className="text-accent-400 font-bold">
                  {formatFileSize(analysisResult?.savedSize || 0)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowConfirmDialog(false)}
                className="btn-secondary flex-1"
              >
                取消
              </button>
              <button
                onClick={handleDelete}
                className="btn-danger flex-1 flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
