import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2, Upload, Utensils } from 'lucide-react';
import {
  MAX_IMAGES_PER_DONATION,
  buildFileFingerprint,
  imageStorageService,
} from '../services/imageStorageService';

export function ImageUploadField({
  imageIds = [],
  onChangeIds,
  error,
}) {
  const inputRef = useRef(null);
  const [items, setItems] = useState([]);
  const [uploadError, setUploadError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const safeIds = Array.isArray(imageIds) ? imageIds : [];
    if (safeIds.length === 0) {
      setItems([]);
      return;
    }

    Promise.all(safeIds.map((id) => imageStorageService.getImageMetadata(id)))
      .then((loaded) => {
        if (cancelled) return;
        setItems(loaded.filter((entry) => Boolean(entry && entry.previewUrl)));
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      });

    return () => {
      cancelled = true;
    };
  }, [JSON.stringify(imageIds)]);

  const processFiles = async (fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const currentIds = Array.isArray(imageIds) ? imageIds : [];
    const remainingSlots = MAX_IMAGES_PER_DONATION - currentIds.length;
    if (remainingSlots <= 0) {
      setUploadError(
        `Maximum of ${MAX_IMAGES_PER_DONATION} photographs per donation reached.`
      );
      return;
    }

    const existingFingerprints = new Set(items.map((item) => item.fingerprint));
    const nextIds = [...currentIds];
    const errorsFound = [];

    setProcessing(true);
    setUploadError('');

    try {
      for (const file of incoming.slice(0, remainingSlots)) {
        const fingerprint = buildFileFingerprint(file);
        if (existingFingerprints.has(fingerprint)) {
          errorsFound.push(`"${file.name}" was already added.`);
          continue;
        }
        try {
          const saved = await imageStorageService.saveImageFile(file);
          existingFingerprints.add(saved.fingerprint);
          nextIds.push(saved.id);
        } catch (err) {
          errorsFound.push(err.message || `Failed to upload "${file.name}".`);
        }
      }

      if (incoming.length > remainingSlots) {
        errorsFound.push(
          `Only ${remainingSlots} more photo(s) could be added (limit: ${MAX_IMAGES_PER_DONATION}).`
        );
      }

      if (nextIds.length !== currentIds.length) {
        onChangeIds(nextIds);
      }

      if (errorsFound.length > 0) {
        setUploadError(errorsFound.join(' '));
      }
    } finally {
      setProcessing(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleRemove = async (idToRemove) => {
    const nextIds = (imageIds || []).filter((id) => id !== idToRemove);
    onChangeIds(nextIds);
    setUploadError('');
    await imageStorageService.deleteImage(idToRemove);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    processFiles(event.dataTransfer?.files);
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label className="block text-sm font-medium text-ink">
          Food Photographs{' '}
          <span className="font-normal text-muted">
            (Required · Up to {MAX_IMAGES_PER_DONATION} photos)
          </span>
        </label>
        <span className="text-xs font-medium text-muted">
          {items.length} / {MAX_IMAGES_PER_DONATION}
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        multiple
        onChange={(e) => processFiles(e.target.files)}
        className="hidden"
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`mt-2 rounded-3xl border border-dashed p-5 text-center transition-colors ${
          dragging
            ? 'border-electric bg-[#EEF2FF]/60'
            : 'border-ink/20 bg-ivory/75 hover:border-electric/60'
        }`}
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-electric shadow-soft">
          <ImagePlus strokeWidth={1.75} className="h-5 w-5" />
        </div>
        <p className="mt-3 text-sm font-semibold text-ink">
          {processing
            ? 'Saving photographs...'
            : 'Drag & drop food photos here, or browse from device'}
        </p>
        <p className="mt-1 text-xs text-muted">
          JPG, JPEG, PNG, or WebP up to 5 MB each · Stored locally in IndexedDB
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={processing || items.length >= MAX_IMAGES_PER_DONATION}
          className="btn-outline mt-4 px-4 py-2 text-xs"
        >
          <Upload strokeWidth={1.75} className="h-3.5 w-3.5 text-electric" />
          Select Photos
        </button>
      </div>

      {items.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="group relative overflow-hidden rounded-2xl border border-border bg-white shadow-soft"
            >
              <div className="h-24 w-full bg-ivory">
                {item.previewUrl ? (
                  <img
                    src={item.previewUrl}
                    alt={item.name || `Food photograph ${idx + 1}`}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted">
                    <Utensils strokeWidth={1.75} className="h-5 w-5" />
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between gap-1 px-2.5 py-1.5">
                <span className="truncate text-[11px] text-muted">
                  {item.name || `Photo ${idx + 1}`}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  className="rounded-full p-1 text-[#9e2a23] hover:bg-errorBg"
                  aria-label={`Remove ${item.name || 'photo'}`}
                >
                  <Trash2 strokeWidth={1.75} className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {(uploadError || error) && (
        <p className="mt-2 text-xs font-medium text-[#9e2a23]">
          {uploadError || error}
        </p>
      )}
    </div>
  );
}
