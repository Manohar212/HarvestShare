import { useState } from 'react';
import { CheckCircle2, Eye, MapPin, ShieldCheck, XCircle } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { DonationCard } from '../../components/DonationCard';
import { EmptyState } from '../../components/EmptyState';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DonationInspectModal } from '../../components/DonationInspectModal';
import { useAppData } from '../../hooks/useAppData';
import { useToast } from '../../context/ToastContext';

export function PendingApprovalsPage() {
  const { donations, reviewDonation, verifyDonationLocation } = useAppData();
  const { showToast } = useToast();

  const [inspectTargetId, setInspectTargetId] = useState(null);
  const [approveTarget, setApproveTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);

  const pendingDonations = donations.filter((d) => d.status === 'pending');
  const inspectTarget =
    donations.find((d) => d.id === inspectTargetId) || null;

  const handleApprove = () => {
    if (!approveTarget) return;
    reviewDonation(approveTarget.id, 'approved');
    showToast(`Approved "${approveTarget.title}". Now visible to recipients.`);
    setApproveTarget(null);
    setInspectTargetId(null);
  };

  const handleReject = (reason) => {
    if (!rejectTarget) return;
    reviewDonation(rejectTarget.id, 'rejected', reason);
    showToast(`Rejected "${rejectTarget.title}". Donor has been notified.`, 'info');
    setRejectTarget(null);
    setInspectTargetId(null);
  };

  const handleVerifyLocation = (donationId, verified) => {
    verifyDonationLocation(donationId, verified);
    showToast(
      verified
        ? 'Pickup address and map pin verified.'
        : 'Location marked as unverified.'
    );
  };

  return (
    <DashboardLayout
      title="Pending Food Approvals"
      subtitle="Verify food safety details, uploaded photos, and pickup map locations before releasing listings."
    >
      {pendingDonations.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No pending donations to review"
          description="New surplus food submissions from donors will appear here for inspection."
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {pendingDonations.map((donation) => (
            <DonationCard
              key={donation.id}
              donation={donation}
              footer={
                <div className="w-full space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 text-muted">
                      <MapPin strokeWidth={1.75} className="h-3.5 w-3.5 text-electric" />
                      {donation.city || 'Location pinned'}
                      {donation.pincode || donation.pinCode
                        ? ` · ${donation.pincode || donation.pinCode}`
                        : ''}
                    </span>
                    <span
                      className={`font-semibold ${
                        donation.locationVerified ? 'text-[#1d5e28]' : 'text-[#7a5a10]'
                      }`}
                    >
                      {donation.locationVerified ? 'Pin Verified' : 'Verify Location'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setInspectTargetId(donation.id)}
                      className="btn-secondary px-3.5 py-2 text-xs"
                    >
                      <Eye strokeWidth={1.75} className="h-3.5 w-3.5" />
                      Inspect &amp; Map
                    </button>
                    <button
                      type="button"
                      onClick={() => setRejectTarget(donation)}
                      className="btn-danger px-3.5 py-2 text-xs"
                    >
                      <XCircle strokeWidth={1.75} className="h-3.5 w-3.5" />
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => setApproveTarget(donation)}
                      className="btn-accent flex-1 py-2 text-xs"
                    >
                      <CheckCircle2 strokeWidth={1.75} className="h-3.5 w-3.5" />
                      Approve
                    </button>
                  </div>
                </div>
              }
            />
          ))}
        </div>
      )}

      <DonationInspectModal
        donation={inspectTarget}
        onClose={() => setInspectTargetId(null)}
        onApprove={(item) => setApproveTarget(item)}
        onReject={(item) => setRejectTarget(item)}
        onToggleVerifyLocation={handleVerifyLocation}
      />

      <ConfirmDialog
        isOpen={Boolean(approveTarget)}
        title="Approve Food Donation"
        message={`Approve "${approveTarget?.title}" from ${approveTarget?.donorName}? Once approved, recipients can browse and locate it on the map.`}
        confirmLabel="Approve Listing"
        variant="blue"
        onConfirm={handleApprove}
        onCancel={() => setApproveTarget(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(rejectTarget)}
        title="Reject Food Donation"
        message={`Provide a clear reason for rejecting "${rejectTarget?.title}" so the donor can resolve any issues.`}
        confirmLabel="Reject Donation"
        variant="danger"
        requireReason
        reasonLabel="Rejection Reason"
        reasonPlaceholder="e.g. Packaging temperature details missing or collection window too short..."
        onConfirm={handleReject}
        onCancel={() => setRejectTarget(null)}
      />
    </DashboardLayout>
  );
}
