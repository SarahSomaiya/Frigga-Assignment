export function StatusBadge({ status }) {
  const normalized = (status || '').toLowerCase();

  let dotColor = 'bg-[#A5A5A0]';
  let textColor = 'text-[#A5A5A0]';
  let borderColor = 'border-[#353535]';

  if (
    normalized.includes('enriched') ||
    normalized.includes('verified') ||
    normalized.includes('active')
  ) {
    dotColor = 'bg-[#D7FF00]';
    textColor = 'text-[#D7FF00]';
    borderColor = 'border-[#D7FF00]/40';
  } else if (normalized.includes('careers') || normalized.includes('partial')) {
    dotColor = 'bg-[#F4F2EB]';
    textColor = 'text-[#F4F2EB]';
    borderColor = 'border-[#353535]';
  } else if (normalized.includes('pending') || normalized.includes('unconfirmed')) {
    dotColor = 'bg-[#A5A5A0]';
    textColor = 'text-[#A5A5A0]';
    borderColor = 'border-[#353535]';
  }

  return (
    <span
      className={`inline-flex items-center gap-2 px-2.5 py-1 border bg-[#151515] font-mono text-[10px] uppercase tracking-[0.12em] ${borderColor} ${textColor}`}
    >
      <span className={`w-1.5 h-1.5 ${dotColor}`} />
      {status}
    </span>
  );
}
