import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, LayoutGrid } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../context/ToastContext';
import { DONOR_TYPES, RECIPIENT_TYPES } from '../../utils/formatters';

export function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState('donor');
  const [organizationType, setOrganizationType] = useState(DONOR_TYPES[0]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setOrganizationType(nextRole === 'donor' ? DONOR_TYPES[0] : RECIPIENT_TYPES[0]);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !phone.trim() || !address.trim()) {
      setError('Please fill in all organization and contact fields.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      const created = register({
        role,
        organizationType,
        name,
        email,
        phone,
        address,
        password,
      });
      showToast('Account created successfully.');
      navigate(`/${created.role}/dashboard`, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to register account.');
    }
  };

  const typeOptions = role === 'donor' ? DONOR_TYPES : RECIPIENT_TYPES;

  return (
    <div className="bg-pastel-aura flex min-h-screen flex-col justify-center px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-lg">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-electric text-white shadow-soft">
            <LayoutGrid strokeWidth={2} className="h-5 w-5" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-ink">
            HarvestShare
          </span>
        </Link>

        <div className="card-surface p-7 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-ink">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Register as a food donor or verified recipient organization.
          </p>

          {error && (
            <div className="mt-4 rounded-2xl bg-errorBg px-4 py-3 text-sm font-medium text-[#7f211c]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink">Account Role</label>
              <div className="mt-1.5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleRoleSwitch('donor')}
                  className={`rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${
                    role === 'donor'
                      ? 'bg-ink text-white'
                      : 'bg-mutedBg text-ink hover:bg-[#dfdfd9]'
                  }`}
                >
                  Food Donor
                </button>
                <button
                  type="button"
                  onClick={() => handleRoleSwitch('recipient')}
                  className={`rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${
                    role === 'recipient'
                      ? 'bg-ink text-white'
                      : 'bg-mutedBg text-ink hover:bg-[#dfdfd9]'
                  }`}
                >
                  Food Recipient
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-type" className="block text-sm font-medium text-ink">
                  {role === 'donor' ? 'Donor Category' : 'Recipient Type'}
                </label>
                <select
                  id="reg-type"
                  value={organizationType}
                  onChange={(e) => setOrganizationType(e.target.value)}
                  className="input-field mt-1.5"
                >
                  {typeOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="reg-name" className="block text-sm font-medium text-ink">
                  Name / Organization
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={
                    role === 'donor' ? 'e.g. Oakwood Kitchen' : 'e.g. City Relief NGO'
                  }
                  className="input-field mt-1.5"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-email" className="block text-sm font-medium text-ink">
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contact@example.com"
                  className="input-field mt-1.5"
                />
              </div>
              <div>
                <label htmlFor="reg-phone" className="block text-sm font-medium text-ink">
                  Phone Number
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98490 00000"
                  className="input-field mt-1.5"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-address" className="block text-sm font-medium text-ink">
                Primary Address
              </label>
              <input
                id="reg-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street address, district or landmark"
                className="input-field mt-1.5"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-password" className="block text-sm font-medium text-ink">
                  Password
                </label>
                <input
                  id="reg-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 characters"
                  className="input-field mt-1.5"
                />
              </div>
              <div>
                <label htmlFor="reg-confirm" className="block text-sm font-medium text-ink">
                  Confirm Password
                </label>
                <input
                  id="reg-confirm"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="input-field mt-1.5"
                />
              </div>
            </div>

            <button type="submit" className="btn-accent w-full py-3">
              Create Account
              <ArrowRight strokeWidth={1.75} className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-electric hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
