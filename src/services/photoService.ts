import { db, type MeetMemoDB } from './database';
import type { PhotoRecord } from '../types/meetmemo';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
] as const;

export function isSupportedImageType(mimeType: string): boolean {
  return (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mimeType);
}

/**
 * Compresses an image File via HTMLCanvasElement into a JPEG Blob (max 640px).
 * Falls back to the original File blob in non-DOM test environments.
 */
export async function compressImageFile(file: File, maxDimension = 640): Promise<Blob> {
  if (!isSupportedImageType(file.type)) {
    throw new Error('Unsupported image format. Please upload JPEG, PNG, WebP, or GIF.');
  }

  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return file;
  }

  return new Promise<Blob>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode image.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            resolve(blob ?? file);
          },
          'image/jpeg',
          0.82
        );
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export async function savePhotoBlob(
  blob: Blob,
  database: MeetMemoDB = db
): Promise<PhotoRecord> {
  const record: PhotoRecord = {
    id: crypto.randomUUID(),
    blob,
    mimeType: blob.type || 'image/jpeg',
    createdAt: new Date().toISOString(),
  };
  await database.photos.put(record);
  return record;
}

export async function getPhotoRecord(
  id: string,
  database: MeetMemoDB = db
): Promise<PhotoRecord | undefined> {
  return database.photos.get(id);
}

export async function getAllPhotoUrlMap(
  database: MeetMemoDB = db
): Promise<Map<string, string>> {
  const records = await database.photos.toArray();
  const map = new Map<string, string>();
  for (const rec of records) {
    if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      map.set(rec.id, URL.createObjectURL(rec.blob));
    }
  }
  return map;
}

export async function deletePhoto(id: string, database: MeetMemoDB = db): Promise<void> {
  await database.photos.delete(id);
}
