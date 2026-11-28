/**
 * Client-side canvas image compressor for keeping uploaded logos, hero banners,
 * aircraft photos, destination cards, and news photos fast and well under
 * serverless/Redis/localStorage size limits (~35–110 KB).
 */
export async function compressImageFile(
  file: File,
  options?: {
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
    preservePng?: boolean;
  }
): Promise<string> {
  const maxWidth = options?.maxWidth ?? 1200;
  const maxHeight = options?.maxHeight ?? 800;
  const quality = options?.quality ?? 0.78;
  const preservePng = options?.preservePng ?? false;

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read file as data URL'));
      }
    };
    reader.onerror = () => reject(reader.error || new Error('File read error'));
    reader.readAsDataURL(file);
  });

  if (file.type === 'image/svg+xml') {
    return rawDataUrl;
  }

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to decode image'));
      el.src = rawDataUrl;
    });

    const naturalW = img.naturalWidth || maxWidth;
    const naturalH = img.naturalHeight || maxHeight;
    const ratio = Math.min(1, maxWidth / naturalW, maxHeight / naturalH);
    const targetW = Math.max(1, Math.round(naturalW * ratio));
    const targetH = Math.max(1, Math.round(naturalH * ratio));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return rawDataUrl;

    ctx.drawImage(img, 0, 0, targetW, targetH);

    if (preservePng) {
      const webpUrl = canvas.toDataURL('image/webp', Math.min(0.9, quality + 0.08));
      if (webpUrl.startsWith('data:image/webp') && webpUrl.length < rawDataUrl.length) {
        return webpUrl;
      }
      const pngUrl = canvas.toDataURL('image/png');
      return pngUrl.length < rawDataUrl.length ? pngUrl : rawDataUrl;
    }

    const jpegUrl = canvas.toDataURL('image/jpeg', quality);
    return jpegUrl.length < rawDataUrl.length ? jpegUrl : rawDataUrl;
  } catch {
    return rawDataUrl;
  }
}
