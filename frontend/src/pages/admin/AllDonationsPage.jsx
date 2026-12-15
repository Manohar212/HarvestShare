import { useMemo, useState } from 'react';
import { Eye, PackageCheck, Search, UtensilsCrossed } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DonationInspectModal } from '../../components/DonationInspectModal';
import { useAppData } from '../../hooks/useAppData';
import { useDonationImages } from '../../hooks/useDonationImages';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/formatters';

function DonationThumb({ item }) {
  const { primaryUrl } = useDonationImages(item);
  return (
    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-border bg-ivory">
      {primaryUrl ? (
        <img
          src={primaryUrl}
          alt={item.title}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-muted">
          <UtensilsCrossed strokeWidth={1.75} className="h-4 w-4" />
        </div>
      )}
    </div>
  );
}

export function AllDonationsPage() {
  const { donations, reviewDonation, verifyDonationLocation } = useAppData();
  const { showToast } = useToast();

  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [inspectTargetId, setInspectTargetId] = useState(null);
  const [approveTarget, setApproveTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);

  const inspectTarget =
    donations.find((d) => d.id === inspectTargetId) || null;

  const filtered = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return donations.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.donorName.toLowerCase().includes(query) ||
        item.pickupLocation.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [donations, statusFilter, searchTerm]);

  return (
    <DashboardLayout
      title="All Donations"
      subtitle="Complete directory of surplus food listings across all statuses."
    >
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {['all', 'pending', 'approved', 'rejected', 'collected'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full px-4 py-2 text-xs font-medium capitalize transition-colors ${
                statusFilter === status
                  ? 'bg-ink text-white'
                  : 'border border-border bg-white text-muted hover:text-ink'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            strokeWidth={1.75}
            className="pointer-events-none absolute left-4 top-3 h-4 w-4 text-muted"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search food, donor, or location..."
            className="input-pill pl-10"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={PackageCheck}
          title="No donations match your filters"
          description="Try clearing your search input or switching to another status filter."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-border bg-ivory/75 text-xs font-medium text-muted">
              <tr>
                <th className="px-6 py-4">Food Item</th>
                <th className="px-6 py-4">Donor</th>
                <th className="px-6 py-4">Quantity</th>
                <th className="px-6 py-4">Deadline</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-ivory/40">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <DonationThumb item={item} />
                      <div>
                        <p className="font-semibold text-ink">{item.title}</p>
                        <p className="text-xs text-muted">{item.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-ink">{item.donorName}</p>
                    <p className="text-xs text-muted">{item.donorType}</p>
                  </td>
                  <td className="px-6 py-4 text-xs font-medium text-ink">
                    {item.quantity} ({item.servings} servings)
                  </td>
                  <td className="px-6 py-4 text-xs text-muted">
                    {formatDateTime(item.expiresAt)}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => setInspectTargetId(item.id)}
                      className="btn-secondary px-3.5 py-1.5 text-xs"
                    >
                      <Eye strokeWidth={1.75} className="h-3.5 w-3.5" />
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <DonationInspectModal
        donation={inspectTarget}
        onClose={() => setInspectTargetId(null)}
        onApprove={(item) => setApproveTarget(item)}
        onReject={(item) => setRejectTarget(item)}
        onToggleVerifyLocation={(donationId, verified) => {
          verifyDonationLocation(donationId, verified);
          showToast(
            verified
              ? 'Pickup address and map pin verified.'
              : 'Location marked as unverified.'
          );
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(approveTarget)}
        title="Approve Food Donation"
        message={`Approve "${approveTarget?.title}" for recipient listing?`}
        confirmLabel="Approve"
        variant="blue"
        onConfirm={() => {
          reviewDonation(approveTarget.id, 'approved');
          showToast(`Approved "${approveTarget.title}".`);
          setApproveTarget(null);
          setInspectTargetId(null);
        }}
        onCancel={() => setApproveTarget(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(rejectTarget)}
        title="Reject Food Donation"
        message={`Enter a rejection reason for "${rejectTarget?.title}".`}
        confirmLabel="Reject"
        variant="danger"
        requireReason
        reasonLabel="Rejection Reason"
        onConfirm={(reason) => {
          reviewDonation(rejectTarget.id, 'rejected', reason);
          showToast(`Rejected "${rejectTarget.title}".`, 'info');
          setRejectTarget(null);
          setInspectTargetId(null);
        }}
        onCancel={() => setRejectTarget(null)}
      />
    </DashboardLayout>
  );
}
