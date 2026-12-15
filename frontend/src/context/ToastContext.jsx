import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { generateId } from '../utils/formatters';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev, { id, message, type }]);
      window.setTimeout(() => {
        removeToast(id);
      }, 3800);
    },
    [removeToast]
  );

  const iconForType = (type) => {
    if (type === 'error') {
      return <AlertCircle strokeWidth={1.75} className="h-4 w-4 shrink-0 text-[#9e2a23]" />;
    }
    if (type === 'info') {
      return <Info strokeWidth={1.75} className="h-4 w-4 shrink-0 text-electric" />;
    }
    return <CheckCircle2 strokeWidth={1.75} className="h-4 w-4 shrink-0 text-[#1d5e28]" />;
  };

  const styleForType = (type) => {
    if (type === 'error') return 'border-[#f0c7c3] bg-errorBg text-[#7f211c]';
    if (type === 'info') return 'border-border bg-white text-ink';
    return 'border-[#c3e5c7] bg-successBg text-[#1b4d24]';
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex max-w-sm flex-col gap-2.5">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-card ${styleForType(
              toast.type
            )}`}
          >
            {iconForType(toast.type)}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="rounded-full p-1 text-muted hover:bg-black/5 hover:text-ink"
              aria-label="Dismiss notification"
            >
              <X strokeWidth={1.75} className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
