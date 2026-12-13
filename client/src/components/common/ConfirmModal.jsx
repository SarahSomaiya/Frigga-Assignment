import { X } from 'lucide-react';
import { Button } from './Button';

export function ConfirmModal({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md border border-[#353535] bg-[#151515] p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00] mb-1">
              Action Confirmation
            </p>
            <h3
              id="confirm-modal-title"
              className="font-display text-lg uppercase tracking-wide text-[#F4F2EB]"
            >
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="text-[#A5A5A0] hover:text-[#F4F2EB] p-1 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-sm text-[#A5A5A0] leading-relaxed mb-6">{description}</p>
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#353535]">
          <Button variant="secondary" size="sm" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={variant} size="sm" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
