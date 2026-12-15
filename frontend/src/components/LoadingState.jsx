export function LoadingState({ label = 'Loading records...' }) {
  return (
    <div className="card-surface flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-electric" />
      <p className="mt-3 text-sm font-medium text-muted">{label}</p>
    </div>
  );
}
