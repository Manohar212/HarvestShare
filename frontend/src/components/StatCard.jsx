export function StatCard({ icon: Icon, label, value, helper, tone = 'blue' }) {
  const toneClasses = {
    blue: 'bg-[#EEF2FF] text-electric',
    crimson: 'bg-[#EEF2FF] text-electric',
    pink: 'bg-softPink/70 text-ink',
    peach: 'bg-softPeach/80 text-ink',
    yellow: 'bg-softYellow text-ink',
    success: 'bg-successBg text-[#1d5e28]',
    warning: 'bg-warningBg text-[#7a5a10]',
    error: 'bg-errorBg text-[#9e2a23]',
  };

  return (
    <div className="card-surface p-6 transition-all duration-150 hover:shadow-card">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-muted">{label}</p>
          <p className="font-display mt-2 text-3xl font-bold tracking-tight text-ink">
            {value}
          </p>
          {helper && <p className="mt-1.5 text-xs text-muted">{helper}</p>}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
              toneClasses[tone] || toneClasses.blue
            }`}
          >
            <Icon strokeWidth={1.75} className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
