import { generateId } from '../utils/formatters';

const DB_NAME = 'harvestshare_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'donation_images';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGES_PER_DONATION = 5;

const memoryFallbackStore = new Map();
const objectUrlCache = new Map();

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not available in this environment.'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error('Failed to open image database.'));
  });
}

export function validateImageFile(file) {
  if (!file) {
    return 'No file selected.';
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase())) {
    return `"${file.name}" is not supported. Please upload JPG, JPEG, PNG, or WebP images.`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 5 MB file limit.`;
  }
  return '';
}

export function buildFileFingerprint(file) {
  return `${file.name}::${file.size}::${file.lastModified}`;
}

export function normalizeImageBlob(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Unable to read "${file.name}".`));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error(`"${file.name}" could not be decoded as an image.`));
      img.onload = () => {
        const maxWidth = 1200;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error(`Failed to process "${file.name}".`));
              return;
            }
            resolve(blob);
          },
          outputType,
          0.84
        );
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export const imageStorageService = {
  async saveImageFile(file) {
    const validationError = validateImageFile(file);
    if (validationError) {
      throw new Error(validationError);
    }

    const blob = await normalizeImageBlob(file);
    const id = generateId('img');
    const record = {
      id,
      name: file.name,
      type: blob.type || file.type,
      size: blob.size,
      fingerprint: buildFileFingerprint(file),
      blob,
      createdAt: new Date().toISOString(),
    };

    try {
      const db = await openDatabase();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () =>
          reject(tx.error || new Error('Failed to persist image in IndexedDB.'));
      });
      db.close();
    } catch {
      memoryFallbackStore.set(id, record);
    }

    const previewUrl = URL.createObjectURL(blob);
    objectUrlCache.set(id, previewUrl);

    return {
      id,
      name: record.name,
      fingerprint: record.fingerprint,
      previewUrl,
      size: record.size,
    };
  },

  async getImagePreviewUrl(imageId) {
    if (!imageId || typeof imageId !== 'string') return null;
    if (imageId.startsWith('data:') || imageId.startsWith('http')) {
      return imageId;
    }
    if (objectUrlCache.has(imageId)) {
      return objectUrlCache.get(imageId);
    }

    if (memoryFallbackStore.has(imageId)) {
      const cached = memoryFallbackStore.get(imageId);
      const url = URL.createObjectURL(cached.blob);
      objectUrlCache.set(imageId, url);
      return url;
    }

    try {
      const db = await openDatabase();
      const record = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(imageId);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      db.close();

      if (!record?.blob) return null;
      const url = URL.createObjectURL(record.blob);
      objectUrlCache.set(imageId, url);
      return url;
    } catch {
      return null;
    }
  },

  async getImageMetadata(imageId) {
    if (!imageId || typeof imageId !== 'string') return null;
    if (memoryFallbackStore.has(imageId)) {
      const rec = memoryFallbackStore.get(imageId);
      const previewUrl = await this.getImagePreviewUrl(imageId);
      return {
        id: rec.id,
        name: rec.name,
        fingerprint: rec.fingerprint,
        previewUrl,
        size: rec.size,
      };
    }

    try {
      const db = await openDatabase();
      const record = await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(imageId);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      db.close();
      if (!record) return null;
      const previewUrl = await this.getImagePreviewUrl(imageId);
      return {
        id: record.id,
        name: record.name,
        fingerprint: record.fingerprint || '',
        previewUrl,
        size: record.size,
      };
    } catch {
      return null;
    }
  },

  async deleteImage(imageId) {
    if (!imageId) return;
    if (objectUrlCache.has(imageId)) {
      URL.revokeObjectURL(objectUrlCache.get(imageId));
      objectUrlCache.delete(imageId);
    }
    memoryFallbackStore.delete(imageId);

    try {
      const db = await openDatabase();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(imageId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      db.close();
    } catch {
      return;
    }
  },
};
