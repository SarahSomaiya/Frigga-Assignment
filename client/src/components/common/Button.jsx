export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  type = 'button',
  ...props
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-mono uppercase tracking-[0.12em] transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D7FF00] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer';

  const variants = {
    primary:
      'bg-[#D7FF00] text-[#0B0B0B] font-medium hover:bg-[#e5ff52] border border-[#D7FF00]',
    secondary:
      'bg-[#1B1B1B] text-[#F4F2EB] border border-[#353535] hover:border-[#F4F2EB] hover:bg-[#222222]',
    outline:
      'bg-transparent text-[#F4F2EB] border border-[#353535] hover:border-[#D7FF00] hover:text-[#D7FF00]',
    ghost:
      'bg-transparent text-[#A5A5A0] border border-transparent hover:text-[#F4F2EB] hover:bg-[#151515]',
    danger:
      'bg-[#1B1B1B] text-[#ff6b6b] border border-[#5a2b2b] hover:bg-[#2a1515] hover:border-[#ff6b6b]',
  };

  const sizes = {
    xs: 'px-2.5 py-1.5 text-[10px]',
    sm: 'px-3.5 py-2 text-[11px]',
    md: 'px-5 py-2.5 text-xs',
    lg: 'px-7 py-3.5 text-xs',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
