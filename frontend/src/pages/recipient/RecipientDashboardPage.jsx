import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  History,
  LayoutGrid,
  Map,
  Navigation,
  Search,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatCard } from '../../components/StatCard';
import { DonationCard } from '../../components/DonationCard';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { DonationsMapView } from '../../components/maps/DonationsMapView';
import { useAuth } from '../../hooks/useAuth';
import { useAppData } from '../../hooks/useAppData';
import { buildOpenStreetMapDirectionsUrl } from '../../services/osmMapService';
import { isDeadlineExpired } from '../../utils/formatters';

export function RecipientDashboardPage() {
  const { user } = useAuth();
  const { donations, requests } = useAppData();
  const [viewMode, setViewMode] = useState('list');

  const myRequests = requests.filter((r) => r.recipientId === user?.id);
  const activeRequests = myRequests.filter(
    (r) => r.status === 'requested' || r.status === 'scheduled'
  );
  const collectedRequests = myRequests.filter((r) => r.status === 'collected');

  const servingsReceived = collectedRequests.reduce((sum, req) => {
    const matched = donations.find((d) => d.id === req.donationId);
    return sum + (Number(req.requestedQuantity) || matched?.servings || 0);
  }, 0);

  const availableDonations = donations.filter((d) => {
    if (d.status !== 'approved' || isDeadlineExpired(d.expiresAt)) return false;
    const remaining = Number(d.availableQuantity ?? d.quantityValue ?? d.servings) || 0;
    if (remaining <= 0) return false;
    const reservedByOthers = requests
      .filter(
        (r) =>
          r.donationId === d.id &&
          r.recipientId !== user?.id &&
          (r.status === 'requested' || r.status === 'scheduled')
      )
      .reduce((sum, r) => sum + (Number(r.requestedQuantity) || remaining), 0);
    return remaining - reservedByOthers > 0;
  });

  return (
    <DashboardLayout
      title="Recipient Dashboard"
      subtitle="Discover admin-verified surplus food nearby on the map and coordinate timely pickups."
      actions={
        <Link to="/recipient/browse" className="btn-accent">
          <Search strokeWidth={1.75} className="h-4 w-4" />
          Browse Available Food
        </Link>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Sparkles}
          label="Available Food"
          value={availableDonations.length}
          helper="Admin-approved & ready"
          tone="blue"
        />
        <StatCard
          icon={ClipboardList}
          label="Active Requests"
          value={activeRequests.length}
          helper="Pending or scheduled pickup"
          tone="warning"
        />
        <StatCard
          icon={History}
          label="Collected Batches"
          value={collectedRequests.length}
          helper="Successfully received"
          tone="peach"
        />
        <StatCard
          icon={CheckCircle2}
          label="Items / Servings Rescued"
          value={servingsReceived}
          helper="Distributed via network"
          tone="success"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-ink">
              Nearby Available Food
            </h2>
            <div className="flex items-center gap-3">
              <div className="inline-flex rounded-full border border-border bg-white p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    viewMode === 'list'
                      ? 'bg-ink text-white'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <LayoutGrid strokeWidth={1.75} className="h-3.5 w-3.5" />
                  List
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('map')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    viewMode === 'map'
                      ? 'bg-ink text-white'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <Map strokeWidth={1.75} className="h-3.5 w-3.5" />
                  Map View
                </button>
              </div>
              <Link
                to="/recipient/browse"
                className="text-sm font-medium text-electric hover:underline"
              >
                Browse all ({availableDonations.length})
              </Link>
            </div>
          </div>

          {availableDonations.length === 0 ? (
            <EmptyState
              icon={Utensils}
              title="No unclaimed approved donations right now"
              description="Check back shortly as donors post surplus meals and admins verify them."
            />
          ) : viewMode === 'map' ? (
            <DonationsMapView donations={availableDonations} />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {availableDonations.slice(0, 2).map((donation) => (
                <DonationCard
                  key={donation.id}
                  donation={donation}
                  showStatus={false}
                  footer={
                    <>
                      <a
                        href={buildOpenStreetMapDirectionsUrl({
                          latitude: donation.latitude,
                          longitude: donation.longitude,
                          address: donation.pickupLocation,
                        })}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-accent px-3.5 py-2 text-xs"
                      >
                        <Navigation strokeWidth={1.75} className="h-3.5 w-3.5" />
                        Directions
                        <ExternalLink strokeWidth={1.75} className="h-3 w-3" />
                      </a>
                      <Link
                        to={`/recipient/food/${donation.id}`}
                        className="btn-primary flex-1 py-2 text-xs"
                      >
                        Inspect &amp; Request
                      </Link>
                    </>
                  }
                />
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">
              My Active Requests
            </h2>
            <Link
              to="/recipient/requests"
              className="text-sm font-medium text-electric hover:underline"
            >
              View all
            </Link>
          </div>

          {activeRequests.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No active requests"
              description="Browse available food listings to schedule your next pickup."
            />
          ) : (
            <div className="card-surface divide-y divide-border overflow-hidden">
              {activeRequests.slice(0, 4).map((req) => {
                const donation = donations.find((d) => d.id === req.donationId);
                return (
                  <div key={req.id} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/recipient/food/${req.donationId}`}
                        className="text-sm font-semibold text-ink hover:text-electric hover:underline"
                      >
                        {donation?.title || 'Surplus Food'}
                      </Link>
                      <StatusBadge status={req.status} />
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      Pickup: {donation?.pickupLocation}
                    </p>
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
