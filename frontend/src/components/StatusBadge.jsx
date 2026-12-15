const STATUS_STYLES = {
  pending: 'bg-warningBg text-[#7a5a10]',
  approved: 'bg-successBg text-[#1d5e28]',
  rejected: 'bg-errorBg text-[#9e2a23]',
  collected: 'bg-mutedBg text-ink',
  requested: 'bg-[#E8EEFF] text-electric',
  scheduled: 'bg-successBg text-[#1d5e28]',
  cancelled: 'bg-mutedBg text-muted',
  active: 'bg-successBg text-[#1d5e28]',
  suspended: 'bg-errorBg text-[#9e2a23]',
};

const STATUS_LABELS = {
  pending: 'Pending Review',
  approved: 'Approved',
  rejected: 'Rejected',
  collected: 'Collected',
  requested: 'Requested',
  scheduled: 'Pickup Scheduled',
  cancelled: 'Cancelled',
  active: 'Active',
  suspended: 'Suspended',
};

export function StatusBadge({ status, label }) {
  const style = STATUS_STYLES[status] || 'bg-mutedBg text-muted';
  const text = label || STATUS_LABELS[status] || status;

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium capitalize ${style}`}
    >
      {text}
    </span>
  );
}
