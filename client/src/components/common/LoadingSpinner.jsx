export function LoadingSpinner({ label = 'Processing request' }) {
  return (
    <div className="inline-flex items-center gap-3 font-mono text-xs uppercase tracking-[0.14em] text-[#A5A5A0]">
      <span className="w-3.5 h-3.5 border border-[#D7FF00] border-t-transparent animate-spin" />
      <span>{label}</span>
    </div>
  );
}
