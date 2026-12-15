import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  CheckSquare,
  Clock,
  PackageCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { useAppData } from '../../hooks/useAppData';
import { formatDateTime, formatRelativeTime } from '../../utils/formatters';

export function AdminDashboardPage() {
  const { donations, users, activities } = useAppData();

  const pendingDonations = donations.filter((d) => d.status === 'pending');
  const approvedCount = donations.filter((d) => d.status === 'approved').length;
  const rejectedCount = donations.filter((d) => d.status === 'rejected').length;
  const collectedCount = donations.filter((d) => d.status === 'collected').length;
  const registeredDonors = users.filter((u) => u.role === 'donor').length;
  const registeredRecipients = users.filter((u) => u.role === 'recipient').length;

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Platform-wide food safety moderation, location verification, and redistribution metrics."
      actions={
        <Link to="/admin/approvals" className="btn-accent">
          <CheckSquare strokeWidth={1.75} className="h-4 w-4" />
          Review Pending ({pendingDonations.length})
        </Link>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          icon={PackageCheck}
          label="Total Donations"
          value={donations.length}
          helper={`${collectedCount} collected`}
          tone="blue"
        />
        <StatCard
          icon={Clock}
          label="Pending Approvals"
          value={pendingDonations.length}
          tone="warning"
        />
        <StatCard
          icon={CheckCircle2}
          label="Approved Live"
          value={approvedCount}
          tone="success"
        />
        <StatCard
          icon={XCircle}
          label="Rejected"
          value={rejectedCount}
          tone="error"
        />
        <StatCard
          icon={Users}
          label="Registered Users"
          value={registeredDonors + registeredRecipients}
          helper={`${registeredDonors} donors · ${registeredRecipients} recipients`}
          tone="pink"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">
              Pending Approval Queue
            </h2>
            <Link
              to="/admin/approvals"
              className="text-sm font-medium text-electric hover:underline"
            >
              Open full queue
            </Link>
          </div>

          {pendingDonations.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="All submissions reviewed"
              description="There are no pending food donations waiting for approval right now."
            />
          ) : (
            <div className="card-surface divide-y divide-border overflow-hidden">
              {pendingDonations.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-4 hover:bg-ivory/50"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {item.donorName} · {item.quantity} · Deadline{' '}
                      {formatDateTime(item.expiresAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={item.status} />
                    <Link
                      to="/admin/approvals"
                      className="btn-secondary px-3.5 py-1.5 text-xs"
                    >
                      Inspect
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">
              Recent Activity
            </h2>
            <Link
              to="/admin/activity"
              className="text-sm font-medium text-electric hover:underline"
            >
              View log
            </Link>
          </div>

          <div className="card-surface divide-y divide-border overflow-hidden">
            {activities.slice(0, 6).map((act) => (
              <div key={act.id} className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-electric">
                    {act.actorName}
                  </span>
                  <span className="text-[11px] text-muted">
                    {formatRelativeTime(act.createdAt)}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink">{act.summary}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
