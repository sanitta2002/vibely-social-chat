import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import type { ToastItem, ToastType } from '../../types/toast.types';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

const TOAST_STYLES: Record<ToastType, string> = {
  success: 'border-emerald-500/40 bg-slate-900 text-emerald-300',
  error: 'border-rose-500/40 bg-slate-900 text-rose-300',
  info: 'border-violet-500/40 bg-slate-900 text-violet-300',
};

const TOAST_ICONS: Record<ToastType, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed right-4 top-4 z-50 flex w-full max-w-sm flex-col gap-2">
      {toasts.map((toast) => {
        const Icon = TOAST_ICONS[toast.type];
        return (
          <div
            key={toast.id}
            className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm shadow-xl backdrop-blur ${TOAST_STYLES[toast.type]}`}
          >
            <div className="flex items-center gap-2.5">
              <Icon className="h-4 w-4 shrink-0" />
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-lg p-1 opacity-70 transition hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
