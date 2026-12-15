import { useState } from 'react';
import { Clock, MapPin, Package, Utensils } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { useDonationImages } from '../hooks/useDonationImages';
import { formatDateTime, formatRelativeTime, isDeadlineExpired } from '../utils/formatters';

export function DonationCard({ donation, showStatus = true, footer }) {
  const { primaryUrl, urls } = useDonationImages(donation);
  const [imgBroken, setImgBroken] = useState(false);

  const expired = isDeadlineExpired(donation.expiresAt) && donation.status !== 'collected';
  const remainingText =
    donation.availableQuantity !== undefined && donation.quantityUnit
      ? `${donation.availableQuantity} ${donation.quantityUnit}`
      : donation.quantity;

  return (
    <article className="card-surface flex flex-col overflow-hidden transition-all duration-150 hover:shadow-card">
      <div className="relative m-2.5 h-44 overflow-hidden rounded-2xl bg-ivory">
        {primaryUrl && !imgBroken ? (
          <img
            src={primaryUrl}
            alt={donation.title}
            onError={() => setImgBroken(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center text-muted">
            <Utensils strokeWidth={1.75} className="h-8 w-8 opacity-40" />
            <span className="mt-2 text-xs font-medium">No photo uploaded</span>
          </div>
        )}
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="rounded-full border border-border bg-white/95 px-3 py-1 text-xs font-medium text-ink backdrop-blur-sm">
            {donation.category}
          </span>
          {urls.length > 1 && (
            <span className="rounded-full border border-border bg-white/95 px-2.5 py-1 text-[11px] font-medium text-ink">
              {urls.length} photos
            </span>
          )}
        </div>
        {showStatus && (
          <div className="absolute right-3 top-3">
            <StatusBadge status={donation.status} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-2">
        <div>
          <h3 className="font-display text-lg font-bold leading-snug text-ink">
            {donation.title}
          </h3>
          <p className="mt-0.5 text-xs font-medium text-muted">
            {donation.donorName} · {donation.donorType}
          </p>
        </div>

        <p className="mt-2.5 line-clamp-2 text-sm text-muted">
          {donation.description}
        </p>

        <div className="mt-4 space-y-2 border-t border-border pt-3.5 text-xs text-ink">
          <div className="flex items-center gap-2">
            <Package strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0 text-electric" />
            <span className="font-semibold">{remainingText}</span>
            <span className="text-muted">({donation.servings} servings)</span>
          </div>
          <div className="flex items-start gap-2">
            <MapPin strokeWidth={1.75} className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric" />
            <span className="line-clamp-1">{donation.pickupLocation}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock strokeWidth={1.75} className="h-3.5 w-3.5 shrink-0 text-muted" />
            <span className={expired ? 'font-semibold text-[#9e2a23]' : ''}>
              {expired ? 'Deadline passed: ' : 'Collect by '}
              {formatDateTime(donation.expiresAt)}
            </span>
            {!expired && donation.status !== 'collected' && (
              <span className="text-muted">({formatRelativeTime(donation.expiresAt)})</span>
            )}
          </div>
        </div>

        {donation.status === 'rejected' && donation.rejectionReason && (
          <div className="mt-3 rounded-2xl bg-errorBg px-3.5 py-2.5 text-xs text-[#7f211c]">
            <span className="font-semibold">Rejection reason: </span>
            {donation.rejectionReason}
          </div>
        )}

        {footer && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3.5">
            {footer}
          </div>
        )}
      </div>
    </article>
  );
}
