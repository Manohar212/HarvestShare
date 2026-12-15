import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export function UnauthorizedPage() {
  const { user } = useAuth();
  const homePath = user ? `/${user.role}/dashboard` : '/login';

  return (
    <div className="bg-pastel-aura flex min-h-screen items-center justify-center px-4">
      <div className="card-surface max-w-md p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-errorBg text-[#9e2a23]">
          <ShieldAlert strokeWidth={1.75} className="h-7 w-7" />
        </div>
        <h1 className="font-display mt-5 text-2xl font-bold text-ink">
          Access Restricted
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Your current role does not have permission to view this workspace. Use the button
          below to return to your assigned dashboard.
        </p>
        <div className="mt-6 flex justify-center">
          <Link to={homePath} className="btn-primary">
            <ArrowLeft strokeWidth={1.75} className="h-4 w-4" />
            Return to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
