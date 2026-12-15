import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ClipboardList, Search, XCircle } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useAuth } from '../../hooks/useAuth';
import { useAppData } from '../../hooks/useAppData';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/formatters';

export function MyCollectionRequestsPage() {
  const { user } = useAuth();
  const { donations, requests, updateRequestStatus } = useAppData();
  const { showToast } = useToast();

  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmAction, setConfirmAction] = useState(null);

  const myRequests = useMemo(() => {
    return requests
      .filter((r) => r.recipientId === user?.id)
      .filter((r) => statusFilter === 'all' || r.status === statusFilter);
  }, [requests, user?.id, statusFilter]);

  const handleConfirm = () => {
    if (!confirmAction) return;
    updateRequestStatus(confirmAction.id, confirmAction.nextStatus);
    showToast(
      confirmAction.nextStatus === 'cancelled'
        ? 'Collection request cancelled.'
        : 'Collection marked complete! Added to your Collection History.'
    );
    setConfirmAction(null);
  };

  return (
    <DashboardLayout
      title="My Collection Requests"
      subtitle="Track approval status of your pickup requests, confirm collection, or cancel."
      actions={
        <Link to="/recipient/browse" className="btn-accent">
          <Search strokeWidth={1.75} className="h-4 w-4" />
          Browse Food
        </Link>
      }
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {['all', 'requested', 'scheduled', 'collected', 'cancelled'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`rounded-full px-4 py-2 text-xs font-medium capitalize transition-colors ${
              statusFilter === tab
                ? 'bg-ink text-white'
                : 'border border-border bg-white text-muted hover:text-ink'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {myRequests.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No collection requests yet"
          description="Browse approved surplus food listings and request a pickup."
          action={
            <Link to="/recipient/browse" className="btn-accent">
              Browse Available Food
            </Link>
          }
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="border-b border-border bg-ivory/75 text-xs font-medium text-muted">
              <tr>
                <th className="px-6 py-4">Food Donation</th>
                <th className="px-6 py-4">Donor &amp; Pickup Location</th>
                <th className="px-6 py-4">Requested On</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {myRequests.map((req) => {
                const donation = donations.find((d) => d.id === req.donationId);
                const canCancel =
                  req.status === 'requested' || req.status === 'scheduled';
                return (
                  <tr key={req.id} className="hover:bg-ivory/40">
                    <td className="px-6 py-4">
                      {donation ? (
                        <Link
                          to={`/recipient/food/${donation.id}`}
                          className="font-semibold text-ink hover:text-electric hover:underline"
                        >
                          {donation.title}
                        </Link>
                      ) : (
                        <span className="text-muted">Unavailable item</span>
                      )}
                      {donation && (
                        <p className="text-xs text-muted">
                          {req.requestedQuantity || donation.quantityValue}{' '}
                          {donation.quantityUnit || 'units'}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <p className="font-semibold text-ink">
                        {donation?.donorName || 'Donor'}
                      </p>
                      <p className="text-muted">{donation?.pickupLocation || 'N/A'}</p>
                    </td>
                    <td className="px-6 py-4 text-xs text-muted">
                      {formatDateTime(req.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      {canCancel && (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                id: req.id,
                                nextStatus: 'cancelled',
                                variant: 'danger',
                                title: 'Cancel Collection Request',
                                message: `Cancel your pickup request for "${donation?.title}"?`,
                              })
                            }
                            className="btn-danger px-3 py-1.5 text-xs"
                          >
                            <XCircle strokeWidth={1.75} className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                          {req.status === 'scheduled' && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmAction({
                                  id: req.id,
                                  nextStatus: 'collected',
                                  variant: 'blue',
                                  title: 'Confirm Collection Received',
                                  message: `Confirm that your team has collected "${donation?.title}"?`,
                                })
                              }
                              className="btn-accent px-3.5 py-1.5 text-xs"
                            >
                              <CheckCircle2 strokeWidth={1.75} className="h-3.5 w-3.5" />
                              Confirm Collected
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmAction)}
        title={confirmAction?.title || 'Confirm'}
        message={confirmAction?.message || ''}
        variant={confirmAction?.variant || 'primary'}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </DashboardLayout>
  );
}
