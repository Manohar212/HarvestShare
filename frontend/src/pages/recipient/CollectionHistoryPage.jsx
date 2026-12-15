import { Link } from 'react-router-dom';
import { History, PackageCheck, Search } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { DonationCard } from '../../components/DonationCard';
import { EmptyState } from '../../components/EmptyState';
import { useAuth } from '../../hooks/useAuth';
import { useAppData } from '../../hooks/useAppData';
import { formatDateTime } from '../../utils/formatters';

export function CollectionHistoryPage() {
  const { user } = useAuth();
  const { donations, requests } = useAppData();

  const collectedItems = requests
    .filter((r) => r.recipientId === user?.id && r.status === 'collected')
    .map((req) => ({
      request: req,
      donation: donations.find((d) => d.id === req.donationId),
    }))
    .filter((entry) => Boolean(entry.donation));

  return (
    <DashboardLayout
      title="Collection History"
      subtitle="Archive of surplus food batches you have successfully collected."
      actions={
        <Link to="/recipient/browse" className="btn-accent">
          <Search strokeWidth={1.75} className="h-4 w-4" />
          Browse More Food
        </Link>
      }
    >
      {collectedItems.length === 0 ? (
        <EmptyState
          icon={History}
          title="No completed collections yet"
          description="Once you complete a pickup from an approved donor, it will appear in your history."
          action={
            <Link to="/recipient/browse" className="btn-accent">
              Find Available Food
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {collectedItems.map(({ request, donation }) => (
            <DonationCard
              key={request.id}
              donation={donation}
              footer={
                <div className="flex w-full items-center justify-between text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#1d5e28]">
                    <PackageCheck strokeWidth={1.75} className="h-4 w-4" />
                    Collected ({request.requestedQuantity || donation.quantityValue}{' '}
                    {donation.quantityUnit || 'units'})
                  </span>
                  <span>{formatDateTime(request.updatedAt)}</span>
                </div>
              }
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
