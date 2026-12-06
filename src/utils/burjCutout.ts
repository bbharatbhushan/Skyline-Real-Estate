/**
 * Converts the studio-isolated pitch-black Burj Khalifa elevation into a
 * transparent-background PNG Blob URL (up to 4K UHD 2160 x 3840).
 * Automatically adapts output dimensions on data-saver / slow 2G/3G networks
 * to keep memory and rendering fast while preserving crisp architectural edges.
 */
export async function createTransparentBurj4KPng(src: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;

        const workCanvas = document.createElement('canvas');
        workCanvas.width = w;
        workCanvas.height = h;
        const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
        if (!workCtx) {
          reject(new Error('2D context unavailable'));
          return;
        }

        workCtx.drawImage(img, 0, 0);
        const imageData = workCtx.getImageData(0, 0, w, h);
        const data = imageData.data;
        const total = w * h;

        const visited = new Uint8Array(total);
        const isBg = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const HARD_BLACK = 20;
        const SOFT_BLACK = 44;

        const maxChannel = (idx: number): number => {
          const p = idx * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          return r > g ? (r > b ? r : b) : g > b ? g : b;
        };

        const enqueueIfBlack = (idx: number) => {
          if (visited[idx]) return;
          if (maxChannel(idx) <= HARD_BLACK) {
            visited[idx] = 1;
            isBg[idx] = 1;
            queue[tail++] = idx;
          }
        };

        for (let x = 0; x < w; x++) {
          enqueueIfBlack(x);
          enqueueIfBlack((h - 1) * w + x);
        }
        for (let y = 1; y < h - 1; y++) {
          enqueueIfBlack(y * w);
          enqueueIfBlack(y * w + (w - 1));
        }

        while (head < tail) {
          const cur = queue[head++];
          const cx = cur % w;
          const cy = (cur - cx) / w;
          if (cx > 0) enqueueIfBlack(cur - 1);
          if (cx < w - 1) enqueueIfBlack(cur + 1);
          if (cy > 0) enqueueIfBlack(cur - w);
          if (cy < h - 1) enqueueIfBlack(cur + w);
        }

        const srcCopy = new Uint8ClampedArray(data);
        const sharpenAmount = 0.25;

        for (let i = 0; i < total; i++) {
          const p = i * 4;
          if (isBg[i]) {
            data[p + 3] = 0;
            continue;
          }

          const x = i % w;
          const y = (i - x) / w;
          const touchesBg =
            (x > 0 && isBg[i - 1]) ||
            (x < w - 1 && isBg[i + 1]) ||
            (y > 0 && isBg[i - w]) ||
            (y < h - 1 && isBg[i + w]);

          if (touchesBg) {
            const lum = maxChannel(i);
            if (lum <= SOFT_BLACK) {
              const alphaNorm = Math.max(0, Math.min(1, (lum - 8) / (SOFT_BLACK - 8)));
              data[p + 3] = Math.round(alphaNorm * 255);
            }
          } else if (x > 1 && x < w - 2 && y > 1 && y < h - 2) {
            const up = (i - w) * 4;
            const down = (i + w) * 4;
            const left = (i - 1) * 4;
            const right = (i + 1) * 4;
            for (let c = 0; c < 3; c++) {
              const avg =
                (srcCopy[up + c] + srcCopy[down + c] + srcCopy[left + c] + srcCopy[right + c]) *
                0.25;
              const sharpened = srcCopy[p + c] + (srcCopy[p + c] - avg) * sharpenAmount;
              data[p + c] = sharpened < 0 ? 0 : sharpened > 255 ? 255 : sharpened;
            }
          }
        }

        workCtx.putImageData(imageData, 0, 0);

        // Adaptive 4K target: full 2160x3840 on standard/fast devices, 1440x2560 on slow networks
        const navConn = (navigator as Navigator & {
          connection?: { saveData?: boolean; effectiveType?: string };
        }).connection;
        const isSlowNet =
          Boolean(navConn?.saveData) ||
          navConn?.effectiveType === '2g' ||
          navConn?.effectiveType === 'slow-2g' ||
          navConn?.effectiveType === '3g';

        const targetW = isSlowNet ? 1440 : 2160;
        const targetH = isSlowNet ? 2560 : 3840;

        const uhdCanvas = document.createElement('canvas');
        uhdCanvas.width = targetW;
        uhdCanvas.height = targetH;
        const uhdCtx = uhdCanvas.getContext('2d');
        if (!uhdCtx) {
          reject(new Error('4K 2D context unavailable'));
          return;
        }

        uhdCtx.clearRect(0, 0, targetW, targetH);
        uhdCtx.imageSmoothingEnabled = true;
        uhdCtx.imageSmoothingQuality = 'high';

        const scale = Math.min(targetW / w, targetH / h);
        const drawW = Math.round(w * scale);
        const drawH = Math.round(h * scale);
        const offsetX = Math.round((targetW - drawW) / 2);
        const offsetY = targetH - drawH;

        uhdCtx.drawImage(workCanvas, offsetX, offsetY, drawW, drawH);

        uhdCanvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(URL.createObjectURL(blob));
            } else {
              resolve(uhdCanvas.toDataURL('image/png'));
            }
          },
          'image/png'
        );
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error('Failed to load Burj Khalifa image'));
    img.src = src;
  });
}
