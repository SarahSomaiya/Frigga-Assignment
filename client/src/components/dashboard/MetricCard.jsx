export function MetricCard({ code, label, value, sublabel, accent = false, icon: Icon }) {
  return (
    <div className="border border-[#353535] bg-[#151515] hover:bg-[#1B1B1B] transition-colors p-5 flex flex-col justify-between min-h-[140px]">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0]">
          {code}
        </span>
        {Icon && (
          <Icon className={`w-4 h-4 ${accent ? 'text-[#D7FF00]' : 'text-[#A5A5A0]'}`} />
        )}
      </div>

      <div className="my-3">
        <p
          className={`font-display font-light text-3xl sm:text-4xl tracking-tight ${
            accent ? 'text-[#D7FF00]' : 'text-[#F4F2EB]'
          }`}
        >
          {value}
        </p>
      </div>

      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#F4F2EB]">
          {label}
        </p>
        {sublabel && <p className="text-xs text-[#A5A5A0] mt-0.5">{sublabel}</p>}
      </div>
    </div>
  );
}
