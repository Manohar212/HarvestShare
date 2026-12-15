import { useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  requireReason = false,
  reasonLabel = 'Reason',
  reasonPlaceholder = 'Enter details...',
  onConfirm,
  onCancel,
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setReason('');
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (requireReason && !reason.trim()) {
      setError('Please enter a reason before continuing.');
      return;
    }
    onConfirm(reason.trim());
  };

  const confirmClass =
    variant === 'danger'
      ? 'btn-danger'
      : variant === 'blue'
      ? 'btn-accent'
      : 'btn-primary';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/35 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-3xl border border-border bg-white p-6 shadow-card">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                variant === 'danger'
                  ? 'bg-errorBg text-[#9e2a23]'
                  : 'bg-[#EEF2FF] text-electric'
              }`}
            >
              <AlertTriangle strokeWidth={1.75} className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full p-1.5 text-muted hover:bg-ivory hover:text-ink"
            aria-label="Close dialog"
          >
            <X strokeWidth={1.75} className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-muted">{message}</p>

        {requireReason && (
          <div className="mt-4">
            <label className="block text-xs font-medium text-muted">
              {reasonLabel}
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError('');
              }}
              placeholder={reasonPlaceholder}
              className="input-field mt-1.5 resize-none"
            />
            {error && (
              <p className="mt-1.5 text-xs font-medium text-[#9e2a23]">{error}</p>
            )}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button type="button" onClick={onCancel} className="btn-secondary">
            {cancelLabel}
          </button>
          <button type="button" onClick={handleConfirm} className={confirmClass}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
