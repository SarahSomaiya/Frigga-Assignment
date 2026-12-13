import { Check, Info, AlertTriangle, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 w-full max-w-sm pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const iconMap = {
          success: <Check className="w-4 h-4 text-[#D7FF00]" />,
          warning: <AlertTriangle className="w-4 h-4 text-[#f5c451]" />,
          error: <AlertTriangle className="w-4 h-4 text-[#ff6b6b]" />,
          info: <Info className="w-4 h-4 text-[#F4F2EB]" />,
        };

        return (
          <div
            key={toast.id}
            className="pointer-events-auto border border-[#353535] bg-[#151515] p-3.5 shadow-2xl flex items-start gap-3 animate-page-enter"
          >
            <div className="mt-0.5 shrink-0">{iconMap[toast.type] || iconMap.info}</div>
            <div className="flex-1 min-w-0">
              <p className="font-mono text-xs uppercase tracking-wider text-[#F4F2EB]">
                {toast.title}
              </p>
              {toast.description && (
                <p className="text-xs text-[#A5A5A0] mt-1 leading-relaxed">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="text-[#A5A5A0] hover:text-[#F4F2EB] cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
