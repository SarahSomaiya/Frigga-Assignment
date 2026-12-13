import { Radar } from 'lucide-react';
import { Button } from './Button';

export function EmptyState({
  icon: Icon = Radar,
  title = 'No records matched',
  description = 'Adjust your active filters or run a fresh discovery scan to populate results.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="border border-[#353535] bg-[#151515] p-10 text-center flex flex-col items-center justify-center">
      <div className="w-11 h-11 border border-[#353535] bg-[#1B1B1B] flex items-center justify-center mb-4 text-[#D7FF00]">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="font-display text-lg uppercase tracking-wide text-[#F4F2EB] mb-2">
        {title}
      </h3>
      <p className="text-sm text-[#A5A5A0] max-w-md mb-6">{description}</p>
      {actionLabel && onAction && (
        <Button variant="outline" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
