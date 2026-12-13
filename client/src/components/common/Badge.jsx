export function Badge({ children, variant = 'neutral', className = '' }) {
  const variants = {
    neutral: 'bg-[#151515] text-[#A5A5A0] border-[#353535]',
    lime: 'bg-[#D7FF00]/10 text-[#D7FF00] border-[#D7FF00]/40',
    solidLime: 'bg-[#D7FF00] text-[#0B0B0B] border-[#D7FF00]',
    light: 'bg-[#1B1B1B] text-[#F4F2EB] border-[#353535]',
    warning: 'bg-[#2a2211] text-[#f5c451] border-[#614c1d]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 border font-mono text-[10px] uppercase tracking-[0.12em] ${
        variants[variant] || variants.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
