/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Utilitário para otimização e compressão de imagens no cliente (Browser).
 * Reduz fotos de câmaras e smartphones (3-15MB) para versões leves (~80-180KB)
 * em formato JPEG/WebP com qualidade 82% e resolução máxima de 1600px.
 * Isso impede que o localStorage esgote a quota (QuotaExceededError) e
 * acelera o carregamento do portal.
 */

export interface OptimizeOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  mimeType?: 'image/jpeg' | 'image/webp';
}

const DEFAULT_OPTIONS: Required<OptimizeOptions> = {
  maxWidth: 1600,
  maxHeight: 1600,
  quality: 0.82,
  mimeType: 'image/jpeg',
};

export interface OptimizedImageBlob {
  blob: Blob;
  ext: string;
  mimeType: string;
}

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
  'image/avif': 'avif',
};

export function mimeTypeToExtension(mimeType?: string): string {
  const normalized = (mimeType || '').split(';')[0].trim().toLowerCase();
  return MIME_TO_EXT[normalized] || 'jpg';
}

/**
 * Converte um Data URL (ex.: data:image/jpeg;base64,...) em Blob inteiramente em memória,
 * sem utilizar fetch(), evitando bloqueios por Content-Security-Policy (connect-src).
 */
export function dataUrlToBlob(dataUrl: string): Blob {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) {
    throw new Error('Data URL inválido para conversão de imagem.');
  }

  const header = dataUrl.slice(0, commaIdx);
  const body = dataUrl.slice(commaIdx + 1);
  const mimeMatch = header.match(/^data:([^;]+)/i);
  const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const isBase64 = /;base64$/i.test(header) || /;base64;/i.test(header);

  if (isBase64) {
    const binary = atob(body.replace(/\s+/g, ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mimeType });
  }

  const decoded = decodeURIComponent(body);
  const bytes = new TextEncoder().encode(decoded);
  return new Blob([bytes], { type: mimeType });
}

export async function fileToDataUrl(file: File | Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (e) => reject(e);
    reader.readAsDataURL(file);
  });
}

function getFallbackBlobInfo(file: File | Blob): OptimizedImageBlob {
  const mimeType = (file.type || 'image/jpeg').split(';')[0].trim().toLowerCase() || 'image/jpeg';
  const nameExt =
    'name' in file && typeof file.name === 'string'
      ? file.name.split('.').pop()?.toLowerCase()
      : undefined;
  const ext = nameExt && /^[a-z0-9]+$/.test(nameExt) ? nameExt : mimeTypeToExtension(mimeType);
  return { blob: file, ext, mimeType };
}

/**
 * Otimiza a imagem no browser e devolve diretamente um Blob pronto para upload,
 * juntamente com o MIME type real e a extensão correspondente, sem usar fetch(data:...).
 */
export async function optimizeImageToBlob(
  file: File | Blob,
  options?: OptimizeOptions
): Promise<OptimizedImageBlob> {
  const rawType = (file.type || '').toLowerCase();
  if (rawType === 'image/svg+xml' || rawType === 'image/gif') {
    return getFallbackBlobInfo(file);
  }

  const opts = { ...DEFAULT_OPTIONS, ...options };

  try {
    const sourceDataUrl = await fileToDataUrl(file);

    return await new Promise<OptimizedImageBlob>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';

      img.onload = () => {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (!width || !height) {
          resolve(getFallbackBlobInfo(file));
          return;
        }

        if (width > opts.maxWidth || height > opts.maxHeight) {
          if (width / height > opts.maxWidth / opts.maxHeight) {
            height = Math.round((height * opts.maxWidth) / width);
            width = opts.maxWidth;
          } else {
            width = Math.round((width * opts.maxHeight) / height);
            height = opts.maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(getFallbackBlobInfo(file));
          return;
        }

        if (opts.mimeType === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
        }

        ctx.drawImage(img, 0, 0, width, height);

        if (typeof canvas.toBlob === 'function') {
          canvas.toBlob(
            (blob) => {
              if (blob && blob.size > 0) {
                const mimeType = blob.type || opts.mimeType;
                resolve({
                  blob,
                  mimeType,
                  ext: mimeTypeToExtension(mimeType),
                });
                return;
              }
              try {
                const fallbackDataUrl = canvas.toDataURL(opts.mimeType, opts.quality);
                const converted = dataUrlToBlob(fallbackDataUrl);
                const mimeType = converted.type || opts.mimeType;
                resolve({
                  blob: converted,
                  mimeType,
                  ext: mimeTypeToExtension(mimeType),
                });
              } catch {
                resolve(getFallbackBlobInfo(file));
              }
            },
            opts.mimeType,
            opts.quality
          );
          return;
        }

        try {
          const dataUrl = canvas.toDataURL(opts.mimeType, opts.quality);
          const converted = dataUrlToBlob(dataUrl);
          const mimeType = converted.type || opts.mimeType;
          resolve({
            blob: converted,
            mimeType,
            ext: mimeTypeToExtension(mimeType),
          });
        } catch {
          resolve(getFallbackBlobInfo(file));
        }
      };

      img.onerror = () => {
        resolve(getFallbackBlobInfo(file));
      };

      img.src = sourceDataUrl;
    });
  } catch (err) {
    console.warn('[ImageOptimizer] Aviso ao preparar Blob da imagem, usando ficheiro original:', err);
    return getFallbackBlobInfo(file);
  }
}

export async function optimizeImage(
  input: File | Blob | string,
  options?: OptimizeOptions
): Promise<string> {
  // Se for um URL remoto normal (https://...) ou imagem já leve (svg, etc.), retorna direto
  if (typeof input === 'string') {
    if (input.startsWith('http://') || input.startsWith('https://')) {
      return input;
    }
    if (input.startsWith('data:image/svg+xml')) {
      return input;
    }
    // Se for um dataUrl pequeno (< 50KB), não precisa reprocessar
    if (input.startsWith('data:image/') && input.length < 60000) {
      return input;
    }
  }

  const opts = { ...DEFAULT_OPTIONS, ...options };

  try {
    const sourceDataUrl = typeof input === 'string' ? input : await fileToDataUrl(input);

    return await new Promise<string>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';

      img.onload = () => {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (!width || !height) {
          resolve(sourceDataUrl);
          return;
        }

        // Calcula proporções máximas mantendo o rácio
        if (width > opts.maxWidth || height > opts.maxHeight) {
          if (width / height > opts.maxWidth / opts.maxHeight) {
            height = Math.round((height * opts.maxWidth) / width);
            width = opts.maxWidth;
          } else {
            width = Math.round((width * opts.maxHeight) / height);
            height = opts.maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(sourceDataUrl);
          return;
        }

        // Fundo branco para imagens com transparência convertidas para JPEG
        if (opts.mimeType === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
        }

        ctx.drawImage(img, 0, 0, width, height);

        try {
          const optimized = canvas.toDataURL(opts.mimeType, opts.quality);
          resolve(optimized);
        } catch {
          // Fallback caso canvas.toDataURL falhe
          resolve(sourceDataUrl);
        }
      };

      img.onerror = () => {
        // Se a imagem falhar ao carregar no canvas, devolve original
        resolve(sourceDataUrl);
      };

      img.src = sourceDataUrl;
    });
  } catch (err) {
    console.warn('[ImageOptimizer] Aviso ao otimizar imagem, mantendo formato base:', err);
    if (typeof input === 'string') return input;
    return fileToDataUrl(input);
  }
}
