import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Eye, PlusCircle, Search, Trash2, UtensilsCrossed } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { DonationCard } from '../../components/DonationCard';
import { EmptyState } from '../../components/EmptyState';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useAuth } from '../../hooks/useAuth';
import { useAppData } from '../../hooks/useAppData';
import { useToast } from '../../context/ToastContext';

const STATUS_TABS = ['all', 'pending', 'approved', 'rejected', 'collected'];

export function MyDonationsPage() {
  const { user } = useAuth();
  const { donations, requests, deleteDonation } = useAppData();
  const { showToast } = useToast();

  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const myDonations = useMemo(
    () => donations.filter((d) => d.donorId === user?.id),
    [donations, user?.id]
  );

  const filteredDonations = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return myDonations.filter((item) => {
      const matchesStatus =
        statusFilter === 'all' || item.status === statusFilter;
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.pickupLocation.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });
  }, [myDonations, statusFilter, searchTerm]);

  const canModifyDonation = (donation) => {
    if (donation.status === 'collected') return false;
    return !requests.some(
      (r) =>
        r.donationId === donation.id &&
        (r.status === 'scheduled' || r.status === 'collected')
    );
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    try {
      deleteDonation(deleteTarget.id);
      showToast(`Removed "${deleteTarget.title}".`);
    } catch (err) {
      showToast(err.message || 'Could not delete donation.', 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <DashboardLayout
      title="My Donations"
      subtitle="Monitor approval progress, edit eligible entries, or inspect pickup status."
      actions={
        <Link to="/donor/create" className="btn-accent">
          <PlusCircle strokeWidth={1.75} className="h-4 w-4" />
          Post Surplus Food
        </Link>
      }
    >
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((status) => (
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
            placeholder="Search by food or location..."
            className="input-pill pl-10"
          />
        </div>
      </div>

      {filteredDonations.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No matching donations found"
          description={
            myDonations.length === 0
              ? 'You have not posted any surplus food yet.'
              : 'Try adjusting your status filter or search terms.'
          }
          action={
            myDonations.length === 0 && (
              <Link to="/donor/create" className="btn-accent">
                <PlusCircle strokeWidth={1.75} className="h-4 w-4" />
                Post Surplus Food
              </Link>
            )
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredDonations.map((donation) => {
            const editable = canModifyDonation(donation);
            return (
              <DonationCard
                key={donation.id}
                donation={donation}
                footer={
                  <>
                    <Link
                      to={`/donor/donations/${donation.id}`}
                      className="btn-secondary flex-1 py-2 text-xs"
                    >
                      <Eye strokeWidth={1.75} className="h-3.5 w-3.5" />
                      Details
                    </Link>
                    {editable && (
                      <>
                        <Link
                          to={`/donor/edit/${donation.id}`}
                          className="btn-outline px-3.5 py-2 text-xs"
                          aria-label="Edit donation"
                        >
                          <Edit3 strokeWidth={1.75} className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(donation)}
                          className="btn-danger px-3.5 py-2 text-xs"
                          aria-label="Delete donation"
                        >
                          <Trash2 strokeWidth={1.75} className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </>
                }
              />
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Food Donation"
        message={`Are you sure you want to remove "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Donation"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}
