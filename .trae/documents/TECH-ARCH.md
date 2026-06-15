## 1. 架构设计
纯前端应用，无后端依赖，所有计算在浏览器端完成。

```mermaid
graph TD
    A["用户界面层 (React)"] --> B["状态管理层 (React Hooks)"]
    B --> C["业务逻辑层"]
    C --> D["感知哈希算法模块"]
    C --> E["相似度计算模块"]
    C --> F["分组算法模块"]
    D --> G["Canvas API (图像处理)"]
    H["文件上传层"] --> I["FileReader API"]
    I --> G
```

## 2. 技术描述
- **前端**：React@18 + TypeScript + tailwindcss@3 + vite@5
- **初始化工具**：vite-init
- **后端**：无（纯前端应用）
- **数据库**：无（内存存储）
- **核心算法**：感知哈希（pHash）+ 汉明距离计算 + 并查集分组

## 3. 目录结构
```
src/
├── components/          # UI组件
│   ├── UploadArea.tsx   # 上传区域
│   ├── PhotoGrid.tsx    # 照片网格
│   ├── PhotoCard.tsx    # 照片卡片
│   ├── GroupCard.tsx    # 分组卡片
│   ├── ThresholdSlider.tsx # 阈值滑块
│   ├── ActionBar.tsx    # 操作栏
│   └── Statistics.tsx   # 统计信息
├── hooks/               # 自定义Hooks
│   ├── usePhotoUpload.ts # 照片上传
│   ├── usePerceptualHash.ts # 感知哈希
│   └── usePhotoGrouping.ts # 分组逻辑
├── utils/               # 工具函数
│   ├── hash.ts          # 哈希算法
│   ├── similarity.ts    # 相似度计算
│   ├── grouping.ts      # 分组算法
│   └── format.ts        # 格式化工具
├── types/               # 类型定义
│   └── index.ts
├── App.tsx
├── main.tsx
└── index.css
```

## 4. 类型定义
```typescript
interface Photo {
  id: string;
  file: File;
  name: string;
  size: number;
  width: number;
  height: number;
  previewUrl: string;
  hash: string;           // 感知哈希（二进制字符串）
  hashHex: string;        // 哈希十六进制表示
  groupId?: string;
  isKept: boolean;
  uploadTime: number;
}

interface PhotoGroup {
  id: string;
  photos: Photo[];
  averageSimilarity: number;
  bestPhotoId?: string;   // 推荐保留的最佳照片
}

interface AnalysisResult {
  totalPhotos: number;
  groupCount: number;
  duplicateCount: number;
  totalSize: number;
  groups: PhotoGroup[];
  threshold: number;
}
```

## 5. 核心算法说明

### 5.1 感知哈希 (pHash)
1. 缩小图片到 32x32 像素
2. 转换为灰度图
3. 计算离散余弦变换 (DCT)
4. 取 DCT 左上角 8x8 区域
5. 计算这些值的平均值
6. 高于平均值记为 1，低于记为 0，得到 64 位哈希

### 5.2 相似度计算
- 汉明距离：两个哈希值对应位不同的数量
- 相似度 = (64 - 汉明距离) / 64 * 100%
- 阈值默认 85%，可调节

### 5.3 分组算法
- 使用并查集 (Union-Find) 数据结构
- 两两计算照片相似度
- 相似度高于阈值则合并到同一组

## 6. 性能优化
- Web Worker 处理哈希计算，避免阻塞主线程
- 图片预加载和懒加载
- 虚拟滚动处理大量照片
- 防抖处理阈值调节
- 批量处理避免 UI 卡顿

## 7. 路由定义
| Route | Purpose |
|-------|---------|
| / | 首页 - 照片上传和分析 |
