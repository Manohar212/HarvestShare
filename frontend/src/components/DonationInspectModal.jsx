import { CheckCircle2, Clock, MapPin, Package, X, XCircle } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { DonationPhotoGallery } from './DonationPhotoGallery';
import { LocationVerifyMap } from './maps/LocationVerifyMap';
import { formatDateTime } from '../utils/formatters';

export function DonationInspectModal({
  donation,
  onClose,
  onApprove,
  onReject,
  onToggleVerifyLocation,
}) {
  if (!donation) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-border bg-white shadow-card">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            <h3 className="font-display text-lg font-bold text-ink">Inspect Donation</h3>
            <StatusBadge status={donation.status} />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-muted hover:bg-ivory hover:text-ink"
            aria-label="Close modal"
          >
            <X strokeWidth={1.75} className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="overflow-hidden rounded-2xl border border-border">
            <DonationPhotoGallery donation={donation} heightClass="h-56" />
          </div>

          <div>
            <span className="rounded-full bg-ivory px-3 py-1 text-xs font-medium text-ink">
              {donation.category}
            </span>
            <h4 className="font-display mt-2.5 text-2xl font-bold text-ink">
              {donation.title}
            </h4>
            <p className="mt-1 text-sm text-muted">
              Donor: {donation.donorName} ({donation.donorType})
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink">
              {donation.description}
            </p>
          </div>

          <div className="grid gap-3 rounded-2xl border border-border bg-ivory/75 p-4 text-sm sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <Package strokeWidth={1.75} className="mt-0.5 h-4 w-4 text-electric" />
              <div>
                <p className="text-xs font-medium text-muted">Quantity</p>
                <p className="font-semibold text-ink">
                  {donation.quantity} ({donation.servings} servings)
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin strokeWidth={1.75} className="mt-0.5 h-4 w-4 text-electric" />
              <div>
                <p className="text-xs font-medium text-muted">Pickup Location</p>
                <p className="font-semibold text-ink">{donation.pickupLocation}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock strokeWidth={1.75} className="mt-0.5 h-4 w-4 text-muted" />
              <div>
                <p className="text-xs font-medium text-muted">Prepared At</p>
                <p className="font-semibold text-ink">
                  {formatDateTime(donation.preparedAt)}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Clock strokeWidth={1.75} className="mt-0.5 h-4 w-4 text-muted" />
              <div>
                <p className="text-xs font-medium text-muted">Collection Deadline</p>
                <p className="font-semibold text-ink">
                  {formatDateTime(donation.expiresAt)}
                </p>
              </div>
            </div>
          </div>

          <LocationVerifyMap
            donation={donation}
            onToggleVerify={
              onToggleVerifyLocation
                ? (verified) => onToggleVerifyLocation(donation.id, verified)
                : undefined
            }
          />

          {donation.status === 'rejected' && donation.rejectionReason && (
            <div className="rounded-2xl bg-errorBg p-4 text-sm text-[#7f211c]">
              <p className="font-semibold">Rejection Reason</p>
              <p className="mt-1">{donation.rejectionReason}</p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border bg-ivory/60 px-6 py-4">
          <button type="button" onClick={onClose} className="btn-secondary">
            Close
          </button>
          {donation.status === 'pending' && onReject && (
            <button
              type="button"
              onClick={() => onReject(donation)}
              className="btn-danger"
            >
              <XCircle strokeWidth={1.75} className="h-4 w-4" />
              Reject
            </button>
          )}
          {donation.status === 'pending' && onApprove && (
            <button
              type="button"
              onClick={() => onApprove(donation)}
              className="btn-accent"
            >
              <CheckCircle2 strokeWidth={1.75} className="h-4 w-4" />
              Approve Donation
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
