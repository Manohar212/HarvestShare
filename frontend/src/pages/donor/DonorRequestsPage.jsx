import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, CheckCircle2, ClipboardList } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useAuth } from '../../hooks/useAuth';
import { useAppData } from '../../hooks/useAppData';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/formatters';

export function DonorRequestsPage() {
  const { user } = useAuth();
  const { donations, requests, updateRequestStatus } = useAppData();
  const { showToast } = useToast();

  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmAction, setConfirmAction] = useState(null);

  const myRequests = useMemo(() => {
    return requests
      .filter((r) => r.donorId === user?.id)
      .filter((r) => statusFilter === 'all' || r.status === statusFilter);
  }, [requests, user?.id, statusFilter]);

  const handleConfirm = () => {
    if (!confirmAction) return;
    updateRequestStatus(confirmAction.id, confirmAction.nextStatus);
    showToast(
      confirmAction.nextStatus === 'scheduled'
        ? 'Pickup schedule confirmed with recipient.'
        : 'Collection marked complete. Donation availability updated.'
    );
    setConfirmAction(null);
  };

  return (
    <DashboardLayout
      title="Collection Requests"
      subtitle="Review recipient pickup requests and mark handovers as collected."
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
          title="No collection requests"
          description="Requests from verified recipients for your approved food donations will appear here."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-ivory/75 text-xs font-medium text-muted">
              <tr>
                <th className="px-6 py-4">Food Donation</th>
                <th className="px-6 py-4">Recipient</th>
                <th className="px-6 py-4">Pickup Note</th>
                <th className="px-6 py-4">Requested On</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {myRequests.map((req) => {
                const donation = donations.find((d) => d.id === req.donationId);
                return (
                  <tr key={req.id} className="hover:bg-ivory/40">
                    <td className="px-6 py-4">
                      {donation ? (
                        <Link
                          to={`/donor/donations/${donation.id}`}
                          className="font-semibold text-ink hover:text-electric hover:underline"
                        >
                          {donation.title}
                        </Link>
                      ) : (
                        <span className="text-muted">Removed listing</span>
                      )}
                      {donation && (
                        <p className="text-xs text-muted">
                          {req.requestedQuantity || donation.quantityValue}{' '}
                          {donation.quantityUnit || 'units'}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-ink">{req.recipientName}</p>
                      <p className="text-xs text-muted">{req.recipientType}</p>
                    </td>
                    <td className="max-w-xs px-6 py-4 text-xs text-muted">
                      {req.pickupNote || 'No additional note'}
                    </td>
                    <td className="px-6 py-4 text-xs text-muted">
                      {formatDateTime(req.createdAt)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {req.status === 'requested' && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                id: req.id,
                                nextStatus: 'scheduled',
                                variant: 'primary',
                                title: 'Confirm Pickup Schedule',
                                message: `Confirm pickup request from ${req.recipientName}?`,
                              })
                            }
                            className="btn-secondary px-3.5 py-1.5 text-xs"
                          >
                            <CalendarCheck strokeWidth={1.75} className="h-3.5 w-3.5" />
                            Schedule
                          </button>
                        )}
                        {(req.status === 'requested' || req.status === 'scheduled') && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                id: req.id,
                                nextStatus: 'collected',
                                variant: 'blue',
                                title: 'Complete Collection',
                                message: `Mark "${donation?.title || 'this food'}" as handed over to ${req.recipientName}?`,
                              })
                            }
                            className="btn-accent px-3.5 py-1.5 text-xs"
                          >
                            <CheckCircle2 strokeWidth={1.75} className="h-3.5 w-3.5" />
                            Mark Collected
                          </button>
                        )}
                      </div>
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
        title={confirmAction?.title || 'Confirm Action'}
        message={confirmAction?.message || ''}
        variant={confirmAction?.variant || 'primary'}
        confirmLabel="Confirm"
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </DashboardLayout>
  );
}
