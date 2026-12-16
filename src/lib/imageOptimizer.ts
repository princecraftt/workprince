export interface OptimizedImageResult {
  filename: string;
  mimeType: string;
  dataBase64: string;
  previewUrl: string;
  width: number;
  height: number;
  originalBytes: number;
  optimizedBytes: number;
}

const ACCEPTED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/svg+xml',
]);

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image.'));
    img.src = src;
  });
}

function dataUrlByteSize(dataUrl: string): number {
  const base64 = dataUrl.split(',')[1] || '';
  return Math.floor((base64.length * 3) / 4);
}

/**
 * Validates and optimizes JPG, PNG, WEBP, or SVG images on the client
 * while preserving original aspect ratio and alpha channels.
 */
export async function prepareAndOptimizeImage(
  file: File,
  maxDimension = 2000,
): Promise<OptimizedImageResult> {
  const mime = (file.type || '').toLowerCase();
  if (!ACCEPTED_MIME_TYPES.has(mime)) {
    throw new Error('Unsupported format. Please select a JPG, PNG, WEBP, or SVG file.');
  }

  const rawDataUrl = await readFileAsDataUrl(file);

  // Pass SVG files through untouched while measuring natural viewBox/dimensions if available
  if (mime === 'image/svg+xml') {
    let width = 800;
    let height = 800;
    try {
      const img = await loadImage(rawDataUrl);
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        width = img.naturalWidth;
        height = img.naturalHeight;
      }
    } catch {
      // Keep fallback dimensions for SVG without explicit pixel attributes
    }
    return {
      filename: file.name,
      mimeType: 'image/svg+xml',
      dataBase64: rawDataUrl,
      previewUrl: rawDataUrl,
      width,
      height,
      originalBytes: file.size,
      optimizedBytes: file.size,
    };
  }

  const img = await loadImage(rawDataUrl);
  const origW = img.naturalWidth || 1;
  const origH = img.naturalHeight || 1;
  const scale = Math.min(1, maxDimension / Math.max(origW, origH));
  const targetW = Math.max(1, Math.round(origW * scale));
  const targetH = Math.max(1, Math.round(origH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas optimization context unavailable.');
  }
  ctx.drawImage(img, 0, 0, targetW, targetH);

  // Preserve PNG transparency (e.g. hero cutout); optimize JPEG/WEBP at 0.88 quality
  const targetMime =
    mime === 'image/png'
      ? 'image/png'
      : mime === 'image/webp'
        ? 'image/webp'
        : 'image/jpeg';

  const optimizedDataUrl =
    targetMime === 'image/png'
      ? canvas.toDataURL('image/png')
      : canvas.toDataURL(targetMime, 0.88);

  const optimizedBytes = dataUrlByteSize(optimizedDataUrl);

  // Only adopt re-encoded version if we resized OR reduced byte size
  const useOriginal = scale === 1 && optimizedBytes >= file.size;
  const finalDataUrl = useOriginal ? rawDataUrl : optimizedDataUrl;

  return {
    filename: file.name,
    mimeType: targetMime,
    dataBase64: finalDataUrl,
    previewUrl: finalDataUrl,
    width: targetW,
    height: targetH,
    originalBytes: file.size,
    optimizedBytes: useOriginal ? file.size : optimizedBytes,
  };
}
