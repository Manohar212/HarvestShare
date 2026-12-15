import { useState } from 'react';
import { Save } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import { DONOR_TYPES, RECIPIENT_TYPES } from '../utils/formatters';

export function ProfileSettingsPage() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [organizationType, setOrganizationType] = useState(
    user?.organizationType || ''
  );
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [error, setError] = useState('');

  const typeOptions =
    user?.role === 'donor'
      ? DONOR_TYPES
      : user?.role === 'recipient'
      ? RECIPIENT_TYPES
      : ['Platform Operations'];

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!name.trim() || !phone.trim() || !address.trim()) {
      setError('Name, phone number, and address are required.');
      return;
    }

    updateProfile({ name, organizationType, phone, address });
    showToast('Profile settings updated.');
  };

  return (
    <DashboardLayout
      title="Profile & Settings"
      subtitle="Manage your contact details and default pickup or delivery address."
    >
      <div className="mx-auto max-w-2xl">
        <form onSubmit={handleSubmit} className="card-surface space-y-5 p-6 sm:p-8">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">
                Organization Details
              </h2>
              <p className="text-xs text-muted">
                Changes automatically update across your active listings and requests.
              </p>
            </div>
            <span className="rounded-full bg-[#EEF2FF] px-3.5 py-1 text-xs font-semibold capitalize text-electric">
              {user?.role}
            </span>
          </div>

          {error && (
            <div className="rounded-2xl bg-errorBg px-4 py-3 text-sm font-medium text-[#7f211c]">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-ink">
                Organization / Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field mt-1.5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink">
                Category / Type
              </label>
              <select
                value={organizationType}
                onChange={(e) => setOrganizationType(e.target.value)}
                className="input-field mt-1.5"
              >
                {typeOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-ink">Email Address</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="input-field mt-1.5 cursor-not-allowed bg-ivory text-muted"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input-field mt-1.5"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink">
              Default Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="input-field mt-1.5"
            />
          </div>

          <div className="flex justify-end border-t border-border pt-4">
            <button type="submit" className="btn-primary">
              <Save strokeWidth={1.75} className="h-4 w-4" />
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
