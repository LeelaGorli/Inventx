import { WorkProgressImage } from '@/types';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/**
 * Resize and compress uploaded site photos so multiple images persist cleanly in localStorage.
 */
export async function processWorkProgressImage(file: File, index = 0): Promise<WorkProgressImage> {
  const rawDataUrl = await readAsDataUrl(file);
  const id = `wpi-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`;

  if (file.type === 'image/svg+xml' || file.size <= 140 * 1024) {
    return {
      id,
      name: file.name,
      dataUrl: rawDataUrl,
      sizeLabel: formatBytes(file.size),
    };
  }

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image decode failed'));
      el.src = rawDataUrl;
    });

    const maxDim = 1024;
    let { width, height } = img;
    if (width > maxDim || height > maxDim) {
      if (width >= height) {
        height = Math.round((height * maxDim) / width);
        width = maxDim;
      } else {
        width = Math.round((width * maxDim) / height);
        height = maxDim;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { id, name: file.name, dataUrl: rawDataUrl, sizeLabel: formatBytes(file.size) };
    }

    ctx.drawImage(img, 0, 0, width, height);
    const compressedUrl = canvas.toDataURL('image/jpeg', 0.78);
    const approxBytes = Math.round((compressedUrl.length * 3) / 4);

    return {
      id,
      name: file.name,
      dataUrl: compressedUrl,
      sizeLabel: formatBytes(approxBytes),
    };
  } catch {
    return {
      id,
      name: file.name,
      dataUrl: rawDataUrl,
      sizeLabel: formatBytes(file.size),
    };
  }
}
