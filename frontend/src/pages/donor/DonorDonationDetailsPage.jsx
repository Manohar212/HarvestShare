import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Edit3,
  MapPin,
  Package,
  Trash2,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DonationPhotoGallery } from '../../components/DonationPhotoGallery';
import { LocationVerifyMap } from '../../components/maps/LocationVerifyMap';
import { useAuth } from '../../hooks/useAuth';
import { useAppData } from '../../hooks/useAppData';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/formatters';

export function DonorDonationDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { donations, requests, deleteDonation, updateRequestStatus } = useAppData();
  const { showToast } = useToast();
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const donation = donations.find((d) => d.id === id && d.donorId === user?.id);

  if (!donation) {
    return (
      <DashboardLayout title="Donation Details">
        <div className="card-surface p-8 text-center">
          <p className="text-sm text-muted">Donation record not found.</p>
          <Link to="/donor/donations" className="btn-primary mt-4">
            Back to My Donations
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const relatedRequests = requests.filter((r) => r.donationId === donation.id);
  const canModify =
    donation.status !== 'collected' &&
    !relatedRequests.some(
      (r) => r.status === 'scheduled' || r.status === 'collected'
    );

  const handleDelete = () => {
    try {
      deleteDonation(donation.id);
      showToast('Donation removed.');
      navigate('/donor/donations');
    } catch (err) {
      showToast(err.message || 'Unable to delete donation.', 'error');
      setConfirmDeleteOpen(false);
    }
  };

  const handleRequestAction = (requestId, status) => {
    updateRequestStatus(requestId, status);
    showToast(
      status === 'scheduled'
        ? 'Pickup schedule confirmed.'
        : 'Donation marked as collected.'
    );
  };

  return (
    <DashboardLayout
      title={donation.title}
      subtitle={`Submitted on ${formatDateTime(donation.createdAt)}`}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/donor/donations" className="btn-secondary">
            <ArrowLeft strokeWidth={1.75} className="h-4 w-4" />
            Back
          </Link>
          {canModify && (
            <>
              <Link to={`/donor/edit/${donation.id}`} className="btn-outline">
                <Edit3 strokeWidth={1.75} className="h-4 w-4" />
                Edit
              </Link>
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(true)}
                className="btn-danger"
              >
                <Trash2 strokeWidth={1.75} className="h-4 w-4" />
                Delete
              </button>
            </>
          )}
        </div>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="card-surface overflow-hidden">
            <DonationPhotoGallery donation={donation} />
            <div className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full bg-ivory px-3 py-1 text-xs font-medium text-ink">
                  {donation.category}
                </span>
                <StatusBadge status={donation.status} />
              </div>

              <p className="mt-4 text-sm leading-relaxed text-ink">
                {donation.description}
              </p>

              {donation.status === 'rejected' && donation.rejectionReason && (
                <div className="mt-5 rounded-2xl bg-errorBg p-4 text-sm text-[#7f211c]">
                  <p className="font-semibold">Admin Rejection Reason</p>
                  <p className="mt-1">{donation.rejectionReason}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="card-surface space-y-4 p-6">
            <h2 className="font-display text-base font-bold text-ink">
              Logistics Summary
            </h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Package strokeWidth={1.75} className="mt-0.5 h-4 w-4 text-electric" />
                <div>
                  <p className="text-xs font-medium text-muted">
                    Quantity &amp; Servings
                  </p>
                  <p className="font-semibold text-ink">
                    {donation.quantity} ({donation.servings} servings)
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock strokeWidth={1.75} className="mt-0.5 h-4 w-4 text-muted" />
                <div>
                  <p className="text-xs font-medium text-muted">Prepared At</p>
                  <p className="font-semibold text-ink">
                    {formatDateTime(donation.preparedAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock strokeWidth={1.75} className="mt-0.5 h-4 w-4 text-muted" />
                <div>
                  <p className="text-xs font-medium text-muted">Collection Deadline</p>
                  <p className="font-semibold text-ink">
                    {formatDateTime(donation.expiresAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin strokeWidth={1.75} className="mt-0.5 h-4 w-4 text-electric" />
                <div>
                  <p className="text-xs font-medium text-muted">Pickup Location</p>
                  <p className="font-semibold text-ink">{donation.pickupLocation}</p>
                </div>
              </div>
            </div>
          </div>

          <LocationVerifyMap donation={donation} />

          <div className="card-surface p-6">
            <h2 className="font-display text-base font-bold text-ink">
              Collection Requests
            </h2>
            {relatedRequests.length === 0 ? (
              <p className="mt-2 text-sm text-muted">
                No recipient has requested this donation yet.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {relatedRequests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-2xl border border-border bg-ivory/75 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          {req.recipientName}
                        </p>
                        <p className="text-xs text-muted">{req.recipientType}</p>
                      </div>
                      <StatusBadge status={req.status} />
                    </div>
                    <p className="mt-2 text-xs font-medium text-electric">
                      Requested: {req.requestedQuantity || donation.quantityValue}{' '}
                      {donation.quantityUnit || 'units'}
                    </p>
                    {req.pickupNote && (
                      <p className="mt-1 text-xs text-ink">Note: {req.pickupNote}</p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {req.status === 'requested' && (
                        <button
                          type="button"
                          onClick={() => handleRequestAction(req.id, 'scheduled')}
                          className="btn-secondary px-3.5 py-1.5 text-xs"
                        >
                          <CalendarCheck strokeWidth={1.75} className="h-3.5 w-3.5" />
                          Confirm Pickup
                        </button>
                      )}
                      {(req.status === 'requested' || req.status === 'scheduled') && (
                        <button
                          type="button"
                          onClick={() => handleRequestAction(req.id, 'collected')}
                          className="btn-accent px-3.5 py-1.5 text-xs"
                        >
                          <CheckCircle2 strokeWidth={1.75} className="h-3.5 w-3.5" />
                          Mark Collected
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        title="Delete Food Donation"
        message={`Are you sure you want to delete "${donation.title}"?`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </DashboardLayout>
  );
}
