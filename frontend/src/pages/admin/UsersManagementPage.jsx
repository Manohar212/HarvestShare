import { useMemo, useState } from 'react';
import { Search, ShieldOff, UserCheck, Users } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { EmptyState } from '../../components/EmptyState';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { useAppData } from '../../hooks/useAppData';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';

export function UsersManagementPage() {
  const { users, donations, requests, toggleUserStatus } = useAppData();
  const { showToast } = useToast();

  const [roleFilter, setRoleFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [targetUser, setTargetUser] = useState(null);

  const memberAccounts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return users
      .filter((u) => u.role !== 'admin')
      .filter((u) => roleFilter === 'all' || u.role === roleFilter)
      .filter((u) => {
        if (!query) return true;
        return (
          u.name.toLowerCase().includes(query) ||
          u.email.toLowerCase().includes(query) ||
          (u.organizationType || '').toLowerCase().includes(query)
        );
      });
  }, [users, roleFilter, searchTerm]);

  const handleToggleStatus = () => {
    if (!targetUser) return;
    try {
      const next = toggleUserStatus(targetUser.id);
      showToast(
        `${targetUser.name} is now ${next === 'active' ? 'active' : 'suspended'}.`
      );
    } catch (err) {
      showToast(err.message || 'Unable to update user status.', 'error');
    } finally {
      setTargetUser(null);
    }
  };

  return (
    <DashboardLayout
      title="Users Management"
      subtitle="Manage registered donor organizations and recipient accounts."
    >
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { value: 'all', label: 'All Members' },
            { value: 'donor', label: 'Donors' },
            { value: 'recipient', label: 'Recipients' },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setRoleFilter(tab.value)}
              className={`rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                roleFilter === tab.value
                  ? 'bg-ink text-white'
                  : 'border border-border bg-white text-muted hover:text-ink'
              }`}
            >
              {tab.label}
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
            placeholder="Search name, email, or type..."
            className="input-pill pl-10"
          />
        </div>
      </div>

      {memberAccounts.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching accounts"
          description="Adjust your role filter or search query to locate a user account."
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-border bg-ivory/75 text-xs font-medium text-muted">
              <tr>
                <th className="px-6 py-4">Organization / Name</th>
                <th className="px-6 py-4">Role &amp; Type</th>
                <th className="px-6 py-4">Contact</th>
                <th className="px-6 py-4">Activity</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {memberAccounts.map((account) => {
                const count =
                  account.role === 'donor'
                    ? donations.filter((d) => d.donorId === account.id).length
                    : requests.filter((r) => r.recipientId === account.id).length;

                return (
                  <tr key={account.id} className="hover:bg-ivory/40">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-ink">{account.name}</p>
                      <p className="text-xs text-muted">
                        Joined {formatDate(account.createdAt)}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold capitalize text-ink">{account.role}</p>
                      <p className="text-xs text-muted">{account.organizationType}</p>
                    </td>
                    <td className="px-6 py-4 text-xs">
                      <p className="font-medium text-ink">{account.email}</p>
                      <p className="text-muted">{account.phone}</p>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-ink">
                      {count}{' '}
                      {account.role === 'donor' ? 'donations' : 'requests'}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={account.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setTargetUser(account)}
                        className={
                          account.status === 'active'
                            ? 'btn-danger px-3.5 py-1.5 text-xs'
                            : 'btn-secondary px-3.5 py-1.5 text-xs'
                        }
                      >
                        {account.status === 'active' ? (
                          <>
                            <ShieldOff strokeWidth={1.75} className="h-3.5 w-3.5" />
                            Suspend
                          </>
                        ) : (
                          <>
                            <UserCheck strokeWidth={1.75} className="h-3.5 w-3.5" />
                            Activate
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(targetUser)}
        title={
          targetUser?.status === 'active'
            ? 'Suspend Account'
            : 'Reactivate Account'
        }
        message={
          targetUser?.status === 'active'
            ? `Suspend ${targetUser?.name}? They will not be able to sign in while suspended.`
            : `Restore platform access for ${targetUser?.name}?`
        }
        confirmLabel={
          targetUser?.status === 'active' ? 'Suspend Account' : 'Activate Account'
        }
        variant={targetUser?.status === 'active' ? 'danger' : 'blue'}
        onConfirm={handleToggleStatus}
        onCancel={() => setTargetUser(null)}
      />
    </DashboardLayout>
  );
}
