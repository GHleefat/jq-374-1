export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function formatDimensions(width: number, height: number): string {
  return `${width} × ${height}`;
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  const minutes = Math.floor(ms / 60000);
  const seconds = ((ms % 60000) / 1000).toFixed(0);
  return `${minutes}m ${seconds}s`;
}

export function formatHashShort(hashHex: string): string {
  if (hashHex.length <= 8) return hashHex;
  return `${hashHex.slice(0, 4)}...${hashHex.slice(-4)}`;
}

export function truncateFileName(name: string, maxLength: number = 20): string {
  if (name.length <= maxLength) return name;
  const ext = name.lastIndexOf('.');
  if (ext === -1) {
    return name.slice(0, maxLength - 3) + '...';
  }
  const extension = name.slice(ext);
  const baseName = name.slice(0, ext);
  const maxBase = maxLength - extension.length - 3;
  return baseName.slice(0, maxBase) + '...' + extension;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function getFileExtension(filename: string): string {
  const ext = filename.split('.').pop();
  return ext ? ext.toLowerCase() : '';
}

export function isImageFile(file: File): boolean {
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/bmp'];
  return validTypes.includes(file.type);
}
