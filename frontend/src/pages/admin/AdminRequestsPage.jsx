import { useMemo, useState } from 'react';
import { CheckCircle2, ClipboardList, XCircle } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useAppData } from '../../hooks/useAppData';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/formatters';

export function AdminRequestsPage() {
  const { donations, requests, updateRequestStatus } = useAppData();
  const { showToast } = useToast();

  const [statusFilter, setStatusFilter] = useState('all');
  const [confirmAction, setConfirmAction] = useState(null);

  const filteredRequests = useMemo(
    () =>
      requests.filter(
        (r) => statusFilter === 'all' || r.status === statusFilter
      ),
    [requests, statusFilter]
  );

  const handleConfirm = () => {
    if (!confirmAction) return;
    updateRequestStatus(confirmAction.id, confirmAction.nextStatus);
    showToast(
      confirmAction.nextStatus === 'collected'
        ? 'Collection marked complete.'
        : 'Collection request cancelled.'
    );
    setConfirmAction(null);
  };

  return (
    <DashboardLayout
      title="Collection Requests"
      subtitle="Monitor recipient pickup requests and intervene if coordination support is needed."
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

      {filteredRequests.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No collection requests found"
          description="Requests submitted by recipients for approved food donations appear here."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-border bg-ivory/75 text-xs font-medium text-muted">
              <tr>
                <th className="px-6 py-4">Food Donation</th>
                <th className="px-6 py-4">Donor</th>
                <th className="px-6 py-4">Recipient</th>
                <th className="px-6 py-4">Updated</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredRequests.map((req) => {
                const donation = donations.find((d) => d.id === req.donationId);
                return (
                  <tr key={req.id} className="hover:bg-ivory/40">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-ink">
                        {donation?.title || 'Removed Donation'}
                      </p>
                      <p className="text-xs text-muted">
                        {req.requestedQuantity || donation?.quantityValue || ''}{' '}
                        {donation?.quantityUnit || ''}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-ink">
                      {donation?.donorName || 'Unknown'}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-ink">{req.recipientName}</p>
                      <p className="text-xs text-muted">{req.recipientType}</p>
                    </td>
                    <td className="px-6 py-4 text-xs text-muted">
                      {formatDateTime(req.updatedAt)}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      {(req.status === 'requested' || req.status === 'scheduled') && (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                id: req.id,
                                nextStatus: 'cancelled',
                                variant: 'danger',
                                title: 'Cancel Collection Request',
                                message: `Cancel ${req.recipientName}'s request for "${donation?.title}"?`,
                              })
                            }
                            className="btn-danger px-3 py-1.5 text-xs"
                          >
                            <XCircle strokeWidth={1.75} className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({
                                id: req.id,
                                nextStatus: 'collected',
                                variant: 'blue',
                                title: 'Mark Collection Complete',
                                message: `Confirm that "${donation?.title}" was collected by ${req.recipientName}?`,
                              })
                            }
                            className="btn-accent px-3.5 py-1.5 text-xs"
                          >
                            <CheckCircle2 strokeWidth={1.75} className="h-3.5 w-3.5" />
                            Mark Collected
                          </button>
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
