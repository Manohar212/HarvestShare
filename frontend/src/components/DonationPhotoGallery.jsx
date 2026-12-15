import { useEffect, useState } from 'react';
import { Utensils } from 'lucide-react';
import { useDonationImages } from '../hooks/useDonationImages';

export function DonationPhotoGallery({ donation, heightClass = 'h-64 sm:h-80' }) {
  const { urls, loading } = useDonationImages(donation);
  const [activeIndex, setActiveIndex] = useState(0);
  const [brokenSet, setBrokenSet] = useState(() => new Set());

  useEffect(() => {
    setActiveIndex(0);
    setBrokenSet(new Set());
  }, [donation?.id, urls.length]);

  const activeUrl = urls[activeIndex] || urls[0] || '';
  const isBroken = !activeUrl || brokenSet.has(activeUrl);

  return (
    <div>
      <div className={`relative w-full overflow-hidden bg-ivory ${heightClass}`}>
        {loading ? (
          <div className="flex h-full w-full items-center justify-center">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-border border-t-electric" />
          </div>
        ) : !isBroken ? (
          <img
            src={activeUrl}
            alt={`${donation?.title || 'Food donation'} photograph ${activeIndex + 1}`}
            onError={() => setBrokenSet((prev) => new Set(prev).add(activeUrl))}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center text-muted">
            <Utensils strokeWidth={1.75} className="h-10 w-10 opacity-40" />
            <span className="mt-2 text-xs font-medium">
              No food photograph available
            </span>
          </div>
        )}
      </div>

      {urls.length > 1 && (
        <div className="flex flex-wrap gap-2 border-t border-border bg-ivory/60 px-4 py-3">
          {urls.map((url, idx) => (
            <button
              key={`${url}_${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`h-14 w-16 overflow-hidden rounded-xl border transition-all ${
                idx === activeIndex
                  ? 'border-electric ring-2 ring-electric/25'
                  : 'border-border opacity-75 hover:opacity-100'
              }`}
              aria-label={`View photo ${idx + 1}`}
            >
              <img
                src={url}
                alt={`Thumbnail ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
