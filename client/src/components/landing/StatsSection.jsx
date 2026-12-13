const DEMO_METRICS = [
  {
    code: 'METRIC / 01',
    value: '1,420+',
    label: 'Startups Discovered',
    note: 'Illustrative demo index across seed & pre-seed labs',
  },
  {
    code: 'METRIC / 02',
    value: '89.4%',
    label: 'Companies Enriched',
    note: 'Product stack, tech provenance & careers extraction',
  },
  {
    code: 'METRIC / 03',
    value: '07',
    label: 'Industries Covered',
    note: 'GenAI, Agents, Robotics, Vision, NLP, ML & Enterprise',
  },
  {
    code: 'METRIC / 04',
    value: '340+',
    label: 'Opportunities Identified',
    note: 'Verified roles, careers portals & hiring signals',
  },
];

export function StatsSection() {
  return (
    <section className="border-b border-[#353535] bg-[#0B0B0B]">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-14 sm:py-18">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A5A5A0]">
            00 — PLATFORM COVERAGE SNAPSHOT
          </p>
          <span className="inline-flex items-center gap-2 px-2.5 py-1 border border-[#353535] bg-[#151515] font-mono text-[10px] uppercase tracking-[0.14em] text-[#D7FF00]">
            Illustrative Demo Metrics
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#353535]">
          {DEMO_METRICS.map((item) => (
            <div
              key={item.code}
              className="border-r border-b border-[#353535] bg-[#0B0B0B] hover:bg-[#151515] transition-colors p-6 sm:p-8 flex flex-col justify-between min-h-[210px]"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A5A5A0]">
                {item.code}
              </span>
              <div className="my-5">
                <p className="font-display font-light text-4xl sm:text-5xl tracking-tight text-[#F4F2EB]">
                  {item.value}
                </p>
              </div>
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#D7FF00] mb-1">
                  {item.label}
                </p>
                <p className="text-xs text-[#A5A5A0] leading-relaxed">{item.note}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
