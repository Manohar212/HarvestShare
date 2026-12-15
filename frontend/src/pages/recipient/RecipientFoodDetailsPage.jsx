import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Clock,
  HandHeart,
  MapPin,
  Package,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DonationPhotoGallery } from '../../components/DonationPhotoGallery';
import { PickupNavigationPanel } from '../../components/maps/PickupNavigationPanel';
import { useAuth } from '../../hooks/useAuth';
import { useAppData } from '../../hooks/useAppData';
import { useToast } from '../../context/ToastContext';
import { formatDateTime, isDeadlineExpired } from '../../utils/formatters';

export function RecipientFoodDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { donations, requests, requestCollection } = useAppData();
  const { showToast } = useToast();

  const donation = donations.find((d) => d.id === id);

  const totalRemaining =
    Number(
      donation?.availableQuantity ?? donation?.quantityValue ?? donation?.servings
    ) || 0;

  const activeReservedByOthers = donation
    ? requests
        .filter(
          (r) =>
            r.donationId === donation.id &&
            r.recipientId !== user?.id &&
            (r.status === 'requested' || r.status === 'scheduled')
        )
        .reduce((sum, r) => sum + (Number(r.requestedQuantity) || totalRemaining), 0)
    : 0;

  const unreservedQty = Math.max(0, totalRemaining - activeReservedByOthers);

  const [requestedQuantity, setRequestedQuantity] = useState(
    String(Math.max(1, unreservedQty))
  );
  const [pickupNote, setPickupNote] = useState('');
  const [qtyError, setQtyError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (unreservedQty > 0) {
      setRequestedQuantity(String(unreservedQty));
    }
  }, [donation?.id, unreservedQty]);

  if (!donation || donation.status === 'pending' || donation.status === 'rejected') {
    return (
      <DashboardLayout title="Food Listing Unavailable">
        <div className="card-surface mx-auto max-w-lg p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-errorBg text-[#9e2a23]">
            <AlertCircle strokeWidth={1.75} className="h-6 w-6" />
          </div>
          <h2 className="font-display mt-4 text-lg font-bold text-ink">
            This donation is not available for collection
          </h2>
          <p className="mt-2 text-sm text-muted">
            Only admin-approved surplus food listings can be viewed and claimed by recipients.
          </p>
          <Link to="/recipient/browse" className="btn-primary mt-5">
            Browse Approved Food
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const expired = isDeadlineExpired(donation.expiresAt);
  const myActiveClaim = requests.find(
    (r) =>
      r.donationId === donation.id &&
      r.recipientId === user?.id &&
      (r.status === 'requested' || r.status === 'scheduled')
  );
  const canClaim =
    donation.status === 'approved' &&
    !expired &&
    !myActiveClaim &&
    unreservedQty > 0;

  const handleOpenConfirm = () => {
    const qty = Number(requestedQuantity);
    if (!Number.isFinite(qty) || qty < 1) {
      setQtyError('Enter at least 1 unit to request.');
      return;
    }
    if (qty > unreservedQty) {
      setQtyError(
        `Cannot request more than ${unreservedQty} ${
          donation.quantityUnit || 'units'
        } currently available.`
      );
      return;
    }
    setQtyError('');
    setConfirmOpen(true);
  };

  const handleConfirmRequest = () => {
    try {
      requestCollection(donation.id, pickupNote, Number(requestedQuantity));
      showToast('Collection request submitted successfully.');
      setConfirmOpen(false);
      navigate('/recipient/requests');
    } catch (err) {
      showToast(err.message || 'Unable to request collection.', 'error');
      setConfirmOpen(false);
    }
  };

  return (
    <DashboardLayout
      title={donation.title}
      subtitle={`Offered by ${donation.donorName} (${donation.donorType})`}
      actions={
        <Link to="/recipient/browse" className="btn-secondary">
          <ArrowLeft strokeWidth={1.75} className="h-4 w-4" />
          Back to Browse
        </Link>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="card-surface overflow-hidden">
            <DonationPhotoGallery donation={donation} />
            <div className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-ivory px-3 py-1 text-xs font-medium text-ink">
                  {donation.category}
                </span>
                <StatusBadge status={donation.status} />
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink">
                {donation.description}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="card-surface space-y-4 p-6">
            <h2 className="font-display text-base font-bold text-ink">
              Pickup Information
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Building2 strokeWidth={1.75} className="mt-0.5 h-4 w-4 text-electric" />
                <div>
                  <p className="text-xs font-medium text-muted">
                    Donor Organization
                  </p>
                  <p className="font-semibold text-ink">
                    {donation.donorName} · {donation.donorType}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Package strokeWidth={1.75} className="mt-0.5 h-4 w-4 text-electric" />
                <div>
                  <p className="text-xs font-medium text-muted">
                    Available Quantity
                  </p>
                  <p className="font-semibold text-ink">
                    {unreservedQty} {donation.quantityUnit || 'units'} available (
                    {donation.servings} total servings)
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin strokeWidth={1.75} className="mt-0.5 h-4 w-4 text-electric" />
                <div>
                  <p className="text-xs font-medium text-muted">Pickup Location</p>
                  <p className="font-semibold text-ink">{donation.pickupLocation}</p>
                  {(donation.landmark || donation.city || donation.pincode || donation.pinCode) && (
                    <p className="mt-0.5 text-xs text-muted">
                      {[
                        donation.landmark ? `Landmark: ${donation.landmark}` : '',
                        donation.city,
                        donation.pincode || donation.pinCode,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock strokeWidth={1.75} className="mt-0.5 h-4 w-4 text-muted" />
                <div>
                  <p className="text-xs font-medium text-muted">
                    Prepared &amp; Deadline
                  </p>
                  <p className="text-xs text-muted">
                    Prepared: {formatDateTime(donation.preparedAt)}
                  </p>
                  <p
                    className={`mt-0.5 font-semibold ${
                      expired ? 'text-[#9e2a23]' : 'text-ink'
                    }`}
                  >
                    Collect by: {formatDateTime(donation.expiresAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <PickupNavigationPanel donation={donation} />

          <div className="card-surface p-6">
            <h2 className="font-display text-base font-bold text-ink">
              Request Collection
            </h2>

            {canClaim ? (
              <div className="mt-3 space-y-4">
                <div>
                  <label
                    htmlFor="req-qty"
                    className="block text-xs font-medium text-muted"
                  >
                    Requested Quantity ({donation.quantityUnit || 'units'}) · Max{' '}
                    {unreservedQty}
                  </label>
                  <input
                    id="req-qty"
                    type="number"
                    min="1"
                    max={unreservedQty}
                    value={requestedQuantity}
                    onChange={(e) => {
                      setRequestedQuantity(e.target.value);
                      if (qtyError) setQtyError('');
                    }}
                    className="input-field mt-1.5"
                  />
                  {qtyError && (
                    <p className="mt-1 text-xs font-medium text-[#9e2a23]">
                      {qtyError}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="req-note"
                    className="block text-xs font-medium text-muted"
                  >
                    Pickup Note / Arrival ETA (Optional)
                  </label>
                  <textarea
                    id="req-note"
                    rows={3}
                    value={pickupNote}
                    onChange={(e) => setPickupNote(e.target.value)}
                    placeholder="e.g. Volunteer van arriving in 30 minutes..."
                    className="input-field mt-1.5 resize-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleOpenConfirm}
                  className="btn-primary w-full py-3"
                >
                  <HandHeart strokeWidth={1.75} className="h-4 w-4" />
                  Request Food Collection
                </button>
              </div>
            ) : (
              <div className="mt-3 rounded-2xl border border-border bg-ivory/80 p-4 text-sm">
                {myActiveClaim ? (
                  <div>
                    <p className="font-semibold text-electric">
                      You already have an active request for this donation.
                    </p>
                    <Link
                      to="/recipient/requests"
                      className="mt-2 inline-block text-xs font-semibold text-electric underline"
                    >
                      Manage in My Requests
                    </Link>
                  </div>
                ) : donation.status === 'collected' || totalRemaining <= 0 ? (
                  <p className="text-muted">
                    This food donation has already been collected.
                  </p>
                ) : expired ? (
                  <p className="text-[#9e2a23]">
                    The collection deadline for this donation has passed.
                  </p>
                ) : (
                  <p className="text-muted">
                    All remaining quantity has been reserved by another recipient.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Confirm Collection Request"
        message={`Submit pickup request for ${requestedQuantity} ${
          donation.quantityUnit || 'units'
        } of "${donation.title}" at ${donation.pickupLocation}?`}
        confirmLabel="Submit Request"
        variant="blue"
        onConfirm={handleConfirmRequest}
        onCancel={() => setConfirmOpen(false)}
      />
    </DashboardLayout>
  );
}
