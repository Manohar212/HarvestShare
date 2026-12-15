import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  CheckSquare,
  ClipboardList,
  History,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  PackageCheck,
  PlusCircle,
  Search,
  Settings,
  ShieldCheck,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useAppData } from '../hooks/useAppData';

export function DashboardLayout({ title, subtitle, actions, children }) {
  const { user, logout } = useAuth();
  const { donations, requests } = useAppData();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pendingApprovalsCount = donations.filter((d) => d.status === 'pending').length;
  const donorActiveRequestsCount = requests.filter(
    (r) =>
      r.donorId === user?.id &&
      (r.status === 'requested' || r.status === 'scheduled')
  ).length;
  const recipientActiveRequestsCount = requests.filter(
    (r) =>
      r.recipientId === user?.id &&
      (r.status === 'requested' || r.status === 'scheduled')
  ).length;

  const navByRole = {
    donor: [
      { to: '/donor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/donor/create', label: 'Create Donation', icon: PlusCircle },
      { to: '/donor/donations', label: 'My Donations', icon: UtensilsCrossed },
      {
        to: '/donor/requests',
        label: 'Collection Requests',
        icon: ClipboardList,
        badge: donorActiveRequestsCount,
      },
      { to: '/donor/profile', label: 'Profile & Settings', icon: Settings },
    ],
    admin: [
      { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      {
        to: '/admin/approvals',
        label: 'Pending Approvals',
        icon: CheckSquare,
        badge: pendingApprovalsCount,
      },
      { to: '/admin/donations', label: 'All Donations', icon: PackageCheck },
      { to: '/admin/users', label: 'Users Management', icon: Users },
      { to: '/admin/requests', label: 'Collection Requests', icon: ClipboardList },
      { to: '/admin/activity', label: 'Activity Overview', icon: Activity },
    ],
    recipient: [
      { to: '/recipient/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/recipient/browse', label: 'Browse Food', icon: Search },
      {
        to: '/recipient/requests',
        label: 'My Requests',
        icon: ClipboardList,
        badge: recipientActiveRequestsCount,
      },
      { to: '/recipient/history', label: 'Collection History', icon: History },
      { to: '/recipient/profile', label: 'Profile & Settings', icon: Settings },
    ],
  };

  const navItems = navByRole[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleLabels = {
    donor: 'Food Donor',
    admin: 'Platform Admin',
    recipient: 'Food Recipient',
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-6">
      <div>
        <Link
          to="/"
          className="flex items-center gap-3 px-2.5"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-electric text-white shadow-soft">
            <LayoutGrid strokeWidth={2} className="h-4 w-4" />
          </div>
          <div>
            <p className="font-display text-base font-bold tracking-tight text-ink">
              HarvestShare
            </p>
            <p className="text-[11px] font-medium text-muted">
              Food Rescue Network
            </p>
          </div>
        </Link>

        <div className="mt-6 rounded-2xl border border-border bg-ivory/80 p-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-electric text-xs font-bold text-white">
              {user?.name?.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{user?.name}</p>
              <p className="flex items-center gap-1 text-xs text-muted">
                <ShieldCheck strokeWidth={1.75} className="h-3.5 w-3.5 text-electric" />
                {roleLabels[user?.role] || user?.role}
              </p>
            </div>
          </div>
        </div>

        <nav className="mt-6 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-full px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-ink text-white shadow-soft'
                      : 'text-ink/80 hover:bg-ivory hover:text-ink'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3">
                      <Icon
                        strokeWidth={1.75}
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-white' : 'text-muted'
                        }`}
                      />
                      <span>{item.label}</span>
                    </span>
                    {item.badge > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          isActive
                            ? 'bg-electric text-white'
                            : 'bg-[#EEF2FF] text-electric'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-border pt-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-errorBg hover:text-[#9e2a23]"
        >
          <LogOut strokeWidth={1.75} className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="bg-pastel-aura flex min-h-screen">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-ink/35 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] border-r border-border bg-white shadow-card">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-4 rounded-full p-1.5 text-muted hover:bg-ivory hover:text-ink"
              aria-label="Close navigation"
            >
              <X strokeWidth={1.75} className="h-5 w-5" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-ivory/85 px-4 py-5 backdrop-blur-md sm:px-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-full border border-border bg-white p-2.5 text-ink hover:bg-mutedBg lg:hidden"
                aria-label="Open navigation"
              >
                <Menu strokeWidth={1.75} className="h-5 w-5" />
              </button>
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="mt-0.5 text-xs text-muted sm:text-sm">{subtitle}</p>
                )}
              </div>
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
