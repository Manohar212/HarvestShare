import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpDown,
  ExternalLink,
  Eye,
  LayoutGrid,
  Map,
  Navigation,
  Search,
  Utensils,
} from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { DonationCard } from '../../components/DonationCard';
import { EmptyState } from '../../components/EmptyState';
import { DonationsMapView } from '../../components/maps/DonationsMapView';
import { useAuth } from '../../hooks/useAuth';
import { useAppData } from '../../hooks/useAppData';
import { buildOpenStreetMapDirectionsUrl } from '../../services/osmMapService';
import { FOOD_CATEGORIES, isDeadlineExpired } from '../../utils/formatters';

export function BrowseFoodPage() {
  const { user } = useAuth();
  const { donations, requests } = useAppData();

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortBy, setSortBy] = useState('deadline');
  const [viewMode, setViewMode] = useState('list');

  const approvedAvailable = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const filtered = donations
      .filter((item) => item.status === 'approved' && !isDeadlineExpired(item.expiresAt))
      .filter((item) => {
        const remaining =
          Number(item.availableQuantity ?? item.quantityValue ?? item.servings) || 0;
        if (remaining <= 0) return false;
        const reservedByOthers = requests
          .filter(
            (r) =>
              r.donationId === item.id &&
              r.recipientId !== user?.id &&
              (r.status === 'requested' || r.status === 'scheduled')
          )
          .reduce((sum, r) => sum + (Number(r.requestedQuantity) || remaining), 0);
        return remaining - reservedByOthers > 0;
      })
      .filter((item) => {
        const matchesCategory =
          categoryFilter === 'All' || item.category === categoryFilter;
        const postal = (item.pincode || item.pinCode || '').toLowerCase();
        const matchesQuery =
          !query ||
          item.title.toLowerCase().includes(query) ||
          item.pickupLocation.toLowerCase().includes(query) ||
          (item.city || '').toLowerCase().includes(query) ||
          (item.landmark || '').toLowerCase().includes(query) ||
          postal.includes(query) ||
          item.donorName.toLowerCase().includes(query);
        return matchesCategory && matchesQuery;
      });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'deadline') {
        return new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime();
      }
      if (sortBy === 'quantity') {
        const qtyA = Number(a.availableQuantity ?? a.quantityValue ?? a.servings) || 0;
        const qtyB = Number(b.availableQuantity ?? b.quantityValue ?? b.servings) || 0;
        return qtyB - qtyA;
      }
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return a.title.localeCompare(b.title);
    });
  }, [donations, requests, user?.id, searchTerm, categoryFilter, sortBy]);

  return (
    <DashboardLayout
      title="Browse Available Food"
      subtitle="Search approved donations by food, city, area, or PIN code and explore pickup points on the map."
      actions={
        <div className="inline-flex rounded-full border border-border bg-white p-1">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              viewMode === 'list'
                ? 'bg-ink text-white'
                : 'text-muted hover:text-ink'
            }`}
          >
            <LayoutGrid strokeWidth={1.75} className="h-3.5 w-3.5" />
            List View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              viewMode === 'map'
                ? 'bg-ink text-white'
                : 'text-muted hover:text-ink'
            }`}
          >
            <Map strokeWidth={1.75} className="h-3.5 w-3.5" />
            Map View
          </button>
        </div>
      }
    >
      <div className="mb-6 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-md">
            <Search
              strokeWidth={1.75}
              className="pointer-events-none absolute left-4 top-3 h-4 w-4 text-muted"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search food name, city, area, or PIN code..."
              className="input-pill pl-10"
            />
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown strokeWidth={1.75} className="h-4 w-4 text-muted" />
            <label htmlFor="sort-food" className="text-xs font-medium text-muted">
              Sort:
            </label>
            <select
              id="sort-food"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-full border border-border bg-white px-3.5 py-2 text-xs font-medium text-ink focus:border-electric focus:outline-none"
            >
              <option value="deadline">Nearest deadline</option>
              <option value="quantity">Highest available quantity</option>
              <option value="newest">Newest listings</option>
              <option value="name">Food name (A–Z)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', ...FOOD_CATEGORIES].map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setCategoryFilter(category)}
              className={`rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
                categoryFilter === category
                  ? 'bg-ink text-white'
                  : 'border border-border bg-white text-muted hover:text-ink'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {approvedAvailable.length === 0 ? (
        <EmptyState
          icon={Utensils}
          title="No available food matches your search"
          description="Only admin-approved donations within their collection window are shown here. Try clearing your filters."
        />
      ) : viewMode === 'map' ? (
        <DonationsMapView donations={approvedAvailable} />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {approvedAvailable.map((donation) => {
            const myActiveReq = requests.find(
              (r) =>
                r.donationId === donation.id &&
                r.recipientId === user?.id &&
                (r.status === 'requested' || r.status === 'scheduled')
            );

            const directionsUrl = buildOpenStreetMapDirectionsUrl({
              latitude: donation.latitude,
              longitude: donation.longitude,
              address: donation.pickupLocation,
            });

            return (
              <DonationCard
                key={donation.id}
                donation={donation}
                showStatus={false}
                footer={
                  myActiveReq ? (
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="rounded-full bg-successBg px-3 py-1 text-xs font-medium text-[#1d5e28]">
                        {myActiveReq.status === 'scheduled'
                          ? 'Pickup Scheduled'
                          : 'Requested by You'}
                      </span>
                      <div className="flex items-center gap-2">
                        <a
                          href={directionsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-accent px-3 py-2 text-xs"
                          aria-label="Get directions"
                        >
                          <Navigation strokeWidth={1.75} className="h-3.5 w-3.5" />
                        </a>
                        <Link
                          to={`/recipient/food/${donation.id}`}
                          className="btn-secondary px-3.5 py-2 text-xs"
                        >
                          <Eye strokeWidth={1.75} className="h-3.5 w-3.5" />
                          View
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <>
                      <a
                        href={directionsUrl}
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
                        View &amp; Request
                      </Link>
                    </>
                  )
                }
              />
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
