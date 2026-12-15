import { useEffect, useState } from 'react';
import { imageStorageService } from '../services/imageStorageService';

export function useDonationImages(donation) {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(false);

  const imageIdsKey = JSON.stringify(donation?.imageIds || []);
  const fallbackUrl = donation?.imageUrl || '';

  useEffect(() => {
    let active = true;
    const ids = Array.isArray(donation?.imageIds) ? donation.imageIds : [];

    if (ids.length === 0) {
      setUrls(fallbackUrl ? [fallbackUrl] : []);
      setLoading(false);
      return;
    }

    setLoading(true);
    Promise.all(ids.map((id) => imageStorageService.getImagePreviewUrl(id)))
      .then((resolved) => {
        if (!active) return;
        const valid = resolved.filter(Boolean);
        if (valid.length > 0) {
          setUrls(valid);
        } else if (fallbackUrl) {
          setUrls([fallbackUrl]);
        } else {
          setUrls([]);
        }
      })
      .catch(() => {
        if (active) {
          setUrls(fallbackUrl ? [fallbackUrl] : []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [imageIdsKey, fallbackUrl]);

  return { urls, primaryUrl: urls[0] || '', loading };
}
