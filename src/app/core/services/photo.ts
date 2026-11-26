import { Injectable } from '@angular/core';

/**
 * Captura/selección de fotos para web: usa un <input type="file"> (que en móvil
 * ofrece cámara o galería) y comprime la imagen a JPEG antes de guardarla.
 */
@Injectable({ providedIn: 'root' })
export class PhotoService {
  private readonly MAX_SIZE = 1280;
  private readonly QUALITY = 0.7;

  /** Abre el selector de imágenes. Devuelve data URLs comprimidas (vacío si se cancela). */
  pickPhotos(): Promise<string[]> {
    return new Promise(resolve => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.multiple = true;
      input.style.display = 'none';

      const cleanup = () => input.remove();

      input.addEventListener('change', async () => {
        const files = Array.from(input.files ?? []);
        cleanup();
        const results: string[] = [];
        for (const file of files) {
          try {
            results.push(await this.compress(file));
          } catch {
            // Archivo no legible como imagen: se omite.
          }
        }
        resolve(results);
      });
      input.addEventListener('cancel', () => {
        cleanup();
        resolve([]);
      });

      document.body.appendChild(input);
      input.click();
    });
  }

  private async compress(file: File): Promise<string> {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, this.MAX_SIZE / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D no disponible');
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    return canvas.toDataURL('image/jpeg', this.QUALITY);
  }
}
