import { useMemo, useState } from 'react';
import { Activity, RotateCcw } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { EmptyState } from '../../components/EmptyState';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useAppData } from '../../hooks/useAppData';
import { useToast } from '../../context/ToastContext';
import { formatDateTime } from '../../utils/formatters';

export function ActivityOverviewPage() {
  const { activities, resetDemoData } = useAppData();
  const { showToast } = useToast();
  const [filter, setFilter] = useState('all');
  const [resetOpen, setResetOpen] = useState(false);

  const filteredActivities = useMemo(() => {
    if (filter === 'all') return activities;
    if (filter === 'donations') {
      return activities.filter(
        (a) => a.type.startsWith('donation_') || a.type === 'location_verified'
      );
    }
    if (filter === 'collections') {
      return activities.filter(
        (a) => a.type.startsWith('request_') || a.type === 'collection_completed'
      );
    }
    return activities.filter((a) => a.type.startsWith('user_'));
  }, [activities, filter]);

  const roleBadgeClass = (role) => {
    if (role === 'admin') return 'bg-warningBg text-[#7a5a10]';
    if (role === 'donor') return 'bg-successBg text-[#1d5e28]';
    return 'bg-[#EEF2FF] text-electric';
  };

  return (
    <DashboardLayout
      title="Activity Overview"
      subtitle="Chronological audit trail of submissions, moderation decisions, and pickups."
      actions={
        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="btn-secondary"
        >
          <RotateCcw strokeWidth={1.75} className="h-4 w-4" />
          Reset Sample Data
        </button>
      }
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {[
          { key: 'all', label: 'All Events' },
          { key: 'donations', label: 'Donations & Approvals' },
          { key: 'collections', label: 'Collection Requests' },
          { key: 'users', label: 'User Accounts' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-full px-4 py-2 text-xs font-medium transition-colors ${
              filter === tab.key
                ? 'bg-ink text-white'
                : 'border border-border bg-white text-muted hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filteredActivities.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No activity recorded for this category"
          description="Platform actions will appear here automatically as users interact with the system."
        />
      ) : (
        <div className="card-surface divide-y divide-border overflow-hidden">
          {filteredActivities.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-2 p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-ink">
                    {item.actorName}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ${roleBadgeClass(
                      item.actorRole
                    )}`}
                  >
                    {item.actorRole}
                  </span>
                </div>
                <p className="mt-1 text-sm text-ink">{item.summary}</p>
              </div>
              <span className="shrink-0 text-xs text-muted">
                {formatDateTime(item.createdAt)}
              </span>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={resetOpen}
        title="Reset Demonstration Data"
        message="Restore default sample donations, collection requests, and demo accounts? Custom edits in localStorage will be replaced."
        confirmLabel="Reset Data"
        variant="danger"
        onConfirm={() => {
          resetDemoData();
          setResetOpen(false);
          showToast('Sample platform data restored.');
        }}
        onCancel={() => setResetOpen(false)}
      />
    </DashboardLayout>
  );
}
