import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Eye,
  PackageCheck,
  PlusCircle,
  UtensilsCrossed,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { useAuth } from '../../hooks/useAuth';
import { useAppData } from '../../hooks/useAppData';
import { useDonationImages } from '../../hooks/useDonationImages';
import { formatDateTime } from '../../utils/formatters';

function RecentDonationRow({ item }) {
  const { primaryUrl } = useDonationImages(item);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 p-4 transition-colors hover:bg-ivory/50">
      <div className="flex min-w-0 items-center gap-3.5">
        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-border bg-ivory">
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
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{item.title}</p>
          <p className="mt-0.5 text-xs text-muted">
            {item.quantity} · Collect by {formatDateTime(item.expiresAt)}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <StatusBadge status={item.status} />
        <Link
          to={`/donor/donations/${item.id}`}
          className="rounded-full border border-border bg-white p-2 text-muted transition-colors hover:border-electric/40 hover:text-electric"
          aria-label={`Inspect ${item.title}`}
        >
          <Eye strokeWidth={1.75} className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

export function DonorDashboardPage() {
  const { user } = useAuth();
  const { donations, requests } = useAppData();

  const myDonations = donations.filter((d) => d.donorId === user?.id);
  const myRequests = requests.filter((r) => r.donorId === user?.id);

  const pendingCount = myDonations.filter((d) => d.status === 'pending').length;
  const approvedCount = myDonations.filter((d) => d.status === 'approved').length;
  const collectedCount = myDonations.filter((d) => d.status === 'collected').length;
  const activeRequests = myRequests.filter(
    (r) => r.status === 'requested' || r.status === 'scheduled'
  );

  const recentDonations = myDonations.slice(0, 4);

  return (
    <DashboardLayout
      title="Donor Dashboard"
      subtitle="Track your surplus food listings, moderation status, and pickup requests."
      actions={
        <Link to="/donor/create" className="btn-accent">
          <PlusCircle strokeWidth={1.75} className="h-4 w-4" />
          Post Surplus Food
        </Link>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={UtensilsCrossed}
          label="Total Donations"
          value={myDonations.length}
          helper="All submitted listings"
          tone="blue"
        />
        <StatCard
          icon={Clock}
          label="Pending Approval"
          value={pendingCount}
          helper="Awaiting admin verification"
          tone="warning"
        />
        <StatCard
          icon={CheckCircle2}
          label="Approved & Live"
          value={approvedCount}
          helper="Visible to verified recipients"
          tone="success"
        />
        <StatCard
          icon={PackageCheck}
          label="Collected"
          value={collectedCount}
          helper={`${activeRequests.length} active pickup requests`}
          tone="peach"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">
              Recent Food Donations
            </h2>
            <Link
              to="/donor/donations"
              className="text-sm font-medium text-electric hover:underline"
            >
              View all
            </Link>
          </div>

          {recentDonations.length === 0 ? (
            <EmptyState
              icon={UtensilsCrossed}
              title="No food donations yet"
              description="Share your first batch of surplus meals so nearby NGOs and communities can collect it."
              action={
                <Link to="/donor/create" className="btn-accent">
                  <PlusCircle strokeWidth={1.75} className="h-4 w-4" />
                  Create Donation
                </Link>
              }
            />
          ) : (
            <div className="card-surface divide-y divide-border overflow-hidden">
              {recentDonations.map((item) => (
                <RecentDonationRow key={item.id} item={item} />
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">
              Active Collection Requests
            </h2>
            <Link
              to="/donor/requests"
              className="text-sm font-medium text-electric hover:underline"
            >
              Manage requests
            </Link>
          </div>

          {activeRequests.length === 0 ? (
            <EmptyState
              icon={PackageCheck}
              title="No active pickup requests"
              description="When an NGO or individual requests one of your approved donations, it will appear here."
            />
          ) : (
            <div className="card-surface divide-y divide-border overflow-hidden">
              {activeRequests.slice(0, 4).map((req) => {
                const donation = donations.find((d) => d.id === req.donationId);
                return (
                  <div key={req.id} className="p-4">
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
                      Item: {donation?.title || 'Surplus Food'} ({req.requestedQuantity}{' '}
                      {donation?.quantityUnit || 'units'})
                    </p>
                    {req.pickupNote && (
                      <p className="mt-1 text-xs text-muted">Note: {req.pickupNote}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
