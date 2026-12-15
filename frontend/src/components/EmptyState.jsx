export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="card-surface flex flex-col items-center justify-center px-6 py-14 text-center">
      {Icon && (
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ivory text-electric">
          <Icon strokeWidth={1.75} className="h-7 w-7" />
        </div>
      )}
      <h3 className="font-display mt-4 text-lg font-bold text-ink">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-muted">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
