import { HashResult, DCTContext } from '@/types';

const HASH_SIZE = 8;
const IMG_SIZE = 32;

function createDCTContext(size: number): DCTContext {
  const cosTable: number[][] = [];
  for (let i = 0; i < size; i++) {
    cosTable[i] = [];
    for (let j = 0; j < size; j++) {
      cosTable[i][j] = Math.cos((2 * i + 1) * j * Math.PI / (2 * size));
    }
  }
  return { cosTable };
}

function applyDCT(pixels: number[], dctContext: DCTContext, size: number): number[][] {
  const { cosTable } = dctContext;
  const dct: number[][] = [];

  for (let u = 0; u < size; u++) {
    dct[u] = [];
    for (let v = 0; v < size; v++) {
      let sum = 0;
      for (let x = 0; x < size; x++) {
        for (let y = 0; y < size; y++) {
          sum += pixels[x * size + y] * cosTable[x][u] * cosTable[y][v];
        }
      }
      let cu = u === 0 ? 1 / Math.sqrt(2) : 1;
      let cv = v === 0 ? 1 / Math.sqrt(2) : 1;
      dct[u][v] = 0.25 * cu * cv * sum;
    }
  }
  return dct;
}

export async function computePerceptualHash(imageUrl: string): Promise<HashResult> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = IMG_SIZE;
        canvas.height = IMG_SIZE;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          reject(new Error('无法获取Canvas上下文'));
          return;
        }

        ctx.drawImage(img, 0, 0, IMG_SIZE, IMG_SIZE);
        const imageData = ctx.getImageData(0, 0, IMG_SIZE, IMG_SIZE);
        const data = imageData.data;

        const grayscale: number[] = [];
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const gray = 0.299 * r + 0.587 * g + 0.114 * b;
          grayscale.push(gray - 128);
        }

        const dctContext = createDCTContext(IMG_SIZE);
        const dct = applyDCT(grayscale, dctContext, IMG_SIZE);

        const lowFreq: number[] = [];
        for (let i = 0; i < HASH_SIZE; i++) {
          for (let j = 0; j < HASH_SIZE; j++) {
            lowFreq.push(dct[i][j]);
          }
        }

        const mean = lowFreq.reduce((a, b) => a + b, 0) / lowFreq.length;

        let hashBits = '';
        let hashHex = '';
        let currentHex = 0;
        let bitCount = 0;

        for (let i = 0; i < lowFreq.length; i++) {
          const bit = lowFreq[i] >= mean ? '1' : '0';
          hashBits += bit;

          currentHex = (currentHex << 1) | (bit === '1' ? 1 : 0);
          bitCount++;

          if (bitCount === 4) {
            hashHex += currentHex.toString(16);
            currentHex = 0;
            bitCount = 0;
          }
        }

        resolve({ hash: hashBits, hashHex });
      } catch (error) {
        reject(error);
      }
    };

    img.onerror = () => {
      reject(new Error('图片加载失败'));
    };

    img.src = imageUrl;
  });
}

export async function computeAverageHash(imageUrl: string): Promise<HashResult> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 8;
        canvas.height = 8;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          reject(new Error('无法获取Canvas上下文'));
          return;
        }

        ctx.drawImage(img, 0, 0, 8, 8);
        const imageData = ctx.getImageData(0, 0, 8, 8);
        const data = imageData.data;

        const grayscale: number[] = [];
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const gray = 0.299 * r + 0.587 * g + 0.114 * b;
          grayscale.push(gray);
        }

        const mean = grayscale.reduce((a, b) => a + b, 0) / grayscale.length;

        let hashBits = '';
        let hashHex = '';
        let currentHex = 0;
        let bitCount = 0;

        for (let i = 0; i < grayscale.length; i++) {
          const bit = grayscale[i] >= mean ? '1' : '0';
          hashBits += bit;

          currentHex = (currentHex << 1) | (bit === '1' ? 1 : 0);
          bitCount++;

          if (bitCount === 4) {
            hashHex += currentHex.toString(16);
            currentHex = 0;
            bitCount = 0;
          }
        }

        resolve({ hash: hashBits, hashHex });
      } catch (error) {
        reject(error);
      }
    };

    img.onerror = () => {
      reject(new Error('图片加载失败'));
    };

    img.src = imageUrl;
  });
}

export function computeDifferenceHash(imageUrl: string): Promise<HashResult> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 9;
        canvas.height = 8;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          reject(new Error('无法获取Canvas上下文'));
          return;
        }

        ctx.drawImage(img, 0, 0, 9, 8);
        const imageData = ctx.getImageData(0, 0, 9, 8);
        const data = imageData.data;

        const grayscale: number[] = [];
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const gray = 0.299 * r + 0.587 * g + 0.114 * b;
          grayscale.push(gray);
        }

        let hashBits = '';
        let hashHex = '';
        let currentHex = 0;
        let bitCount = 0;

        for (let row = 0; row < 8; row++) {
          for (let col = 0; col < 8; col++) {
            const left = grayscale[row * 9 + col];
            const right = grayscale[row * 9 + col + 1];
            const bit = left < right ? '1' : '0';
            hashBits += bit;

            currentHex = (currentHex << 1) | (bit === '1' ? 1 : 0);
            bitCount++;

            if (bitCount === 4) {
              hashHex += currentHex.toString(16);
              currentHex = 0;
              bitCount = 0;
            }
          }
        }

        resolve({ hash: hashBits, hashHex });
      } catch (error) {
        reject(error);
      }
    };

    img.onerror = () => {
      reject(new Error('图片加载失败'));
    };

    img.src = imageUrl;
  });
}
