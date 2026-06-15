import React, { useCallback, useState } from 'react';
import { Upload, Image, X } from 'lucide-react';
import { usePhotoStore } from '@/store/usePhotoStore';
import { formatFileSize, truncateFileName } from '@/utils/format';

export const UploadArea: React.FC = () => {
  const { addPhotos, photos, removePhoto, clearAllPhotos } = usePhotoStore();
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const files = Array.from(e.dataTransfer.files);
      addPhotos(files);
    },
    [addPhotos]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      if (files.length > 0) {
        addPhotos(files);
        e.target.value = '';
      }
    },
    [addPhotos]
  );

  return (
    <div className="w-full space-y-6">
      <div
        className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 cursor-pointer
          ${isDragging
            ? 'border-accent-500 bg-accent-500/10 scale-[1.02]'
            : 'border-white/20 bg-white/5 hover:border-accent-500/50 hover:bg-white/10'}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-input')?.click()}
      >
        <input
          id="file-input"
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={handleFileSelect}
        />

        <div className="flex flex-col items-center gap-4">
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300
              ${isDragging ? 'bg-accent-500/20' : 'bg-white/10'}`}
          >
            <Upload
              className={`w-10 h-10 transition-colors duration-300
                ${isDragging ? 'text-accent-500' : 'text-white/60'}`}
            />
          </div>
          <div>
            <p className="text-xl font-semibold text-white mb-2">
              {isDragging ? '释放以上传照片' : '拖拽照片到此处'}
            </p>
            <p className="text-white/60 text-sm">
              或 <span className="text-accent-400 cursor-pointer hover:text-accent-300">点击选择文件</span>
            </p>
            <p className="text-white/40 text-xs mt-2">
              支持 JPG, PNG, GIF, WEBP 格式
            </p>
          </div>
        </div>
      </div>

      {photos.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">
              已上传 <span className="text-accent-400">{photos.length}</span> 张照片
            </h3>
            <button
              onClick={(e) => {
                e.stopPropagation();
                clearAllPhotos();
              }}
              className="text-white/60 hover:text-red-400 text-sm transition-colors"
            >
              清空全部
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {photos.map((photo, index) => (
              <div
                key={photo.id}
                className="photo-card group animate-fade-in-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="relative aspect-square overflow-hidden rounded-xl">
                  {photo.previewUrl ? (
                    <img
                      src={photo.previewUrl}
                      alt={photo.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-white/5 flex items-center justify-center">
                      <Image className="w-8 h-8 text-white/30" />
                    </div>
                  )}

                  {photo.status !== 'done' && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <div className="w-full px-3">
                        <div className="h-1 bg-white/20 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-accent-500 transition-all duration-300"
                            style={{ width: `${photo.progress}%` }}
                          />
                        </div>
                        <p className="text-xs text-white/70 text-center mt-1">
                          {photo.status === 'uploading' ? '上传中' : photo.status === 'processing' ? '处理中' : '处理失败'}
                        </p>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removePhoto(photo.id);
                    }}
                    className="absolute top-2 right-2 w-7 h-7 bg-black/50 hover:bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>

                <div className="p-2">
                  <p className="text-xs text-white/80 truncate" title={photo.name}>
                    {truncateFileName(photo.name, 15)}
                  </p>
                  <p className="text-xs text-white/40">
                    {formatFileSize(photo.size)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
