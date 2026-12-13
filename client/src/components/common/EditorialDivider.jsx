export function EditorialDivider({ label, rightLabel, className = '' }) {
  return (
    <div className={`w-full ${className}`}>
      {(label || rightLabel) && (
        <div className="flex items-center justify-between mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#A5A5A0]">
          <span>{label}</span>
          {rightLabel && <span className="text-[#D7FF00]">{rightLabel}</span>}
        </div>
      )}
      <div className="h-px w-full bg-[#353535]" />
    </div>
  );
}
