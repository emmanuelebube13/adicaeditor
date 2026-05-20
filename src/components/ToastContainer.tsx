import { type Toast } from '@/types';
import { CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ToastContainerProps {
  toasts: Toast[];
}

function ToastIcon({ type }: { type: Toast['type'] }) {
  switch (type) {
    case 'success':
      return <CheckCircle size={16} className="text-[var(--success)]" />;
    case 'error':
      return <AlertCircle size={16} className="text-[var(--error)]" />;
    case 'warning':
      return <AlertTriangle size={16} className="text-[var(--warning)]" />;
    default:
      return <Info size={16} className="text-[var(--info)]" />;
  }
}

export function ToastContainer({ toasts }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            "surface-toast flex items-center gap-2.5 px-4 py-3 min-w-[280px] max-w-[400px]",
            "animate-fade-in-up"
          )}
        >
          <ToastIcon type={toast.type} />
          <span className="text-sm flex-1">{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
