import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  HeartHandshake,
  LayoutGrid,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useAppData } from '../hooks/useAppData';

export function LandingPage() {
  const { user, isAuthenticated } = useAuth();
  const { donations, users } = useAppData();
  const navigate = useNavigate();

  const totalServingsShared = donations.reduce(
    (sum, item) =>
      item.status === 'approved' || item.status === 'collected'
        ? sum + item.servings
        : sum,
    0
  );
  const approvedCount = donations.filter((d) => d.status === 'approved').length;
  const activePartners = users.filter(
    (u) => u.role !== 'admin' && u.status === 'active'
  ).length;

  const dashboardPath = user ? `/${user.role}/dashboard` : '/login';
  const featuredDonation =
    donations.find((d) => d.status === 'approved') || donations[0];

  return (
    <div className="bg-pastel-aura min-h-screen text-ink">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-electric text-white shadow-soft">
            <LayoutGrid strokeWidth={2} className="h-4 w-4" />
          </div>
          <span className="font-display text-base font-bold tracking-tight text-ink">
            HarvestShare
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-muted md:flex">
          <a href="#showcase" className="transition-colors hover:text-ink">
            Showcase
          </a>
          <a href="#roles" className="transition-colors hover:text-ink">
            Portals
          </a>
          <a href="#workflow" className="transition-colors hover:text-ink">
            Workflow
          </a>
          <Link to="/login" className="transition-colors hover:text-ink">
            Demo Accounts
          </Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            to="/login"
            className="hidden h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-white/70 sm:inline-flex"
            aria-label="Search surplus food"
          >
            <Search strokeWidth={1.75} className="h-4 w-4" />
          </Link>
          <Link
            to="/register"
            className="hidden h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-white/70 sm:inline-flex"
            aria-label="Partner organizations"
          >
            <HeartHandshake strokeWidth={1.75} className="h-4 w-4" />
          </Link>
          <Link to={isAuthenticated ? dashboardPath : '/login'} className="btn-primary">
            {isAuthenticated ? 'Dashboard' : 'Get started'}
          </Link>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-5xl px-4 pb-12 pt-10 text-center sm:px-8 sm:pt-14">
          <h1 className="font-display text-5xl font-extrabold tracking-tight text-electric sm:text-7xl">
            HARVESTSHARE
          </h1>
          <p className="font-display mx-auto mt-5 max-w-2xl text-2xl font-medium leading-snug tracking-tight text-ink sm:text-4xl">
            A surplus food network that&apos;s{' '}
            <span className="font-bold">verified and community ready</span>
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={isAuthenticated ? dashboardPath : '/login'}
              className="btn-primary px-7 py-3"
            >
              {isAuthenticated ? 'Open workspace' : 'Get started'}
            </Link>
            <Link
              to={isAuthenticated ? dashboardPath : '/register'}
              className="btn-secondary px-7 py-3"
            >
              {isAuthenticated ? 'Manage profile' : 'Explore portals'}
            </Link>
          </div>

          <p className="mt-4 text-xs text-muted sm:text-sm">
            Verified Donor, Admin &amp; Recipient Portals · Built with{' '}
            <span className="underline decoration-border underline-offset-4">
              OpenStreetMap
            </span>{' '}
            &amp;{' '}
            <span className="underline decoration-border underline-offset-4">
              FastAPI Ready
            </span>
          </p>
        </section>

        <section
          id="showcase"
          className="mx-auto max-w-6xl px-4 pb-16 sm:px-8"
        >
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="card-surface flex flex-col justify-between p-6 lg:col-span-4">
              <div>
                <h2 className="font-display text-xl font-bold text-ink">
                  {featuredDonation?.title || 'Freshly Packed Meals'}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Clean logistics, zero surplus left behind.
                </p>
              </div>
              <div className="mt-5 overflow-hidden rounded-2xl border border-border bg-ivory">
                {featuredDonation?.imageUrl ? (
                  <img
                    src={featuredDonation.imageUrl}
                    alt={featuredDonation.title}
                    className="h-52 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center text-muted">
                    <Utensils strokeWidth={1.75} className="h-10 w-10" />
                  </div>
                )}
              </div>
            </div>

            <div className="card-surface flex flex-col justify-between p-6 lg:col-span-4">
              <div className="relative overflow-hidden rounded-2xl border border-border bg-ivory p-5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-ink shadow-soft">
                    <MapPin strokeWidth={1.75} className="h-3.5 w-3.5 text-electric" />
                    {featuredDonation?.city || 'Hyderabad'}
                  </span>
                  <span className="rounded-full bg-successBg px-2.5 py-0.5 text-xs font-medium text-[#1d5e28]">
                    Verified Pin
                  </span>
                </div>
                <div className="mt-6 flex items-center justify-center py-4">
                  <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white text-electric shadow-card">
                    <Compass strokeWidth={1.75} className="h-9 w-9" />
                  </div>
                </div>
                <p className="mt-2 text-center text-xs text-muted">
                  {featuredDonation?.pickupLocation || 'Verified donor pickup bay'}
                </p>
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-ink">Servings Shared</span>
                  <span className="text-muted">{totalServingsShared}+ meals</span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-mutedBg">
                  <div className="h-full w-4/5 rounded-full bg-ink" />
                </div>
                <div className="mt-3.5 flex items-center justify-between text-xs text-muted">
                  <span className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-electric text-[10px] font-bold text-white">
                      GO
                    </span>
                    Green Olive Bistro
                  </span>
                  <span>{activePartners} active partners</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 lg:col-span-4">
              <div className="card-surface p-5">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ivory text-electric">
                    <Utensils strokeWidth={1.75} className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display truncate text-base font-bold text-ink">
                      {featuredDonation?.quantity || '35 meal boxes'}
                    </h3>
                    <p className="truncate text-xs text-muted">
                      Admin-approved &amp; ready for pickup.
                    </p>
                  </div>
                </div>
                <Link
                  to={isAuthenticated ? dashboardPath : '/login'}
                  className="btn-secondary mt-4 w-full py-2.5 text-xs"
                >
                  Request food collection
                </Link>
              </div>

              <div className="card-surface p-5">
                <p className="text-sm text-muted">Find approved surplus near you?</p>
                <div className="mt-4 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => navigate(isAuthenticated ? dashboardPath : '/login')}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-ink transition-colors hover:bg-ivory"
                    aria-label="Post or search donation"
                  >
                    <Plus strokeWidth={1.75} className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(isAuthenticated ? dashboardPath : '/login')}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-ink text-white transition-colors hover:bg-[#2c2c2c]"
                    aria-label="Open food discovery"
                  >
                    <ArrowUpRight strokeWidth={1.75} className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                <div className="inline-flex items-center gap-2.5 text-sm font-medium text-ink">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-white">
                    <CheckCircle2 strokeWidth={2} className="h-3.5 w-3.5" />
                  </span>
                  Zero unverified listings
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-successBg px-3.5 py-1.5 text-xs font-medium text-[#1d5e28]">
                  <Sparkles strokeWidth={1.75} className="h-3.5 w-3.5" />
                  {approvedCount} Live Today
                </span>
              </div>
            </div>
          </div>
        </section>

        <section id="roles" className="mx-auto max-w-6xl px-4 pb-16 sm:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-electric">
                Three Connected Workspaces
              </p>
              <h2 className="font-display mt-1.5 text-3xl font-bold tracking-tight text-ink">
                Designed for donors, moderators, and recipients
              </h2>
            </div>
            <Link to="/login" className="btn-accent text-xs">
              Try demo logins
              <ArrowRight strokeWidth={1.75} className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div className="card-surface p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EEF2FF] text-electric">
                <Utensils strokeWidth={1.75} className="h-5 w-5" />
              </div>
              <h3 className="font-display mt-5 text-xl font-bold text-ink">
                Donor Portal
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Restaurants, hotels, and banquet halls post surplus meals with photos and
                pin exact OpenStreetMap pickup coordinates.
              </p>
              <div className="mt-5 flex items-center gap-2 text-xs font-medium text-ink">
                <CheckCircle2 strokeWidth={1.75} className="h-4 w-4 text-electric" />
                Multi-photo upload &amp; draggable pin
              </div>
            </div>

            <div className="card-surface p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-softYellow text-ink">
                <ShieldCheck strokeWidth={1.75} className="h-5 w-5 text-electric" />
              </div>
              <h3 className="font-display mt-5 text-xl font-bold text-ink">
                Admin Moderation
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Inspect submitted food photos, verify pickup addresses on OpenStreetMap,
                approve safe batches, and oversee accounts.
              </p>
              <div className="mt-5 flex items-center gap-2 text-xs font-medium text-ink">
                <CheckCircle2 strokeWidth={1.75} className="h-4 w-4 text-electric" />
                Map coordinate verification gate
              </div>
            </div>

            <div className="card-surface p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-softPink/70 text-ink">
                <HeartHandshake strokeWidth={1.75} className="h-5 w-5 text-electric" />
              </div>
              <h3 className="font-display mt-5 text-xl font-bold text-ink">
                Recipient Discovery
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                NGOs and individuals explore approved listings via List or Map View, search
                by PIN code, and launch OSRM/OSM directions.
              </p>
              <div className="mt-5 flex items-center gap-2 text-xs font-medium text-ink">
                <CheckCircle2 strokeWidth={1.75} className="h-4 w-4 text-electric" />
                One-click OSRM &amp; OSM navigation
              </div>
            </div>
          </div>
        </section>

        <section id="workflow" className="mx-auto max-w-6xl px-4 pb-20 sm:px-8">
          <div className="card-surface p-7 sm:p-10">
            <div className="grid gap-8 md:grid-cols-3">
              <div>
                <span className="rounded-full bg-mutedBg px-3 py-1 text-xs font-semibold text-ink">
                  Step 01
                </span>
                <h3 className="font-display mt-4 text-lg font-bold text-ink">
                  Post &amp; Pin Location
                </h3>
                <p className="mt-1.5 text-sm text-muted">
                  Donors enter meal details, upload up to 5 photos, and confirm their
                  pickup point on OpenStreetMap.
                </p>
              </div>
              <div>
                <span className="rounded-full bg-warningBg px-3 py-1 text-xs font-semibold text-[#7a5a10]">
                  Step 02
                </span>
                <h3 className="font-display mt-4 text-lg font-bold text-ink">
                  Admin Verifies &amp; Approves
                </h3>
                <p className="mt-1.5 text-sm text-muted">
                  Moderators inspect food packaging, verify map pins, and release safe
                  donations to recipients.
                </p>
              </div>
              <div>
                <span className="rounded-full bg-successBg px-3 py-1 text-xs font-semibold text-[#1d5e28]">
                  Step 03
                </span>
                <h3 className="font-display mt-4 text-lg font-bold text-ink">
                  Navigate &amp; Collect
                </h3>
                <p className="mt-1.5 text-sm text-muted">
                  Recipients discover food on the map, click Get Directions, and complete
                  verified handover.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
