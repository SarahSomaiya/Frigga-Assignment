const STAGES = [
  {
    number: '01',
    title: 'DISCOVER',
    description: 'Find emerging AI startups through intelligent web discovery.',
    detail:
      'Filter by technical domain, stack keywords, region, and recency to surface early-stage research teams before they saturate public job boards.',
    tag: 'DISCOVERY PIPELINE',
  },
  {
    number: '02',
    title: 'UNDERSTAND',
    description: 'Explore products, technologies, company information and career pages.',
    detail:
      'Inspect structured company dossiers pairing product summaries, engineering stacks, public contact channels, and verifiable source provenance.',
    tag: 'COMPANY INTELLIGENCE',
  },
  {
    number: '03',
    title: 'CONNECT',
    description: 'Generate personalized professional outreach.',
    detail:
      'Compose tailored internship, full-time, or technical collaboration messages grounded in company signals and your own developer portfolio.',
    tag: 'OUTREACH STUDIO',
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="border-b border-[#353535] bg-[#151515]">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-14">
          <div className="lg:col-span-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D7FF00] mb-3">
              01 — METHODOLOGY
            </p>
            <h2 className="font-display font-light text-3xl sm:text-5xl uppercase tracking-tight text-[#F4F2EB] leading-[1.02]">
              HOW VENTURERADAR OPERATES
            </h2>
          </div>
          <div className="lg:col-span-8 lg:pl-12 flex items-end">
            <p className="text-base text-[#A5A5A0] max-w-2xl leading-relaxed">
              Designed for engineers, researchers, and students who prefer precision research over
              mass applications. Three deliberate stages transform raw web signals into thoughtful
              outreach.
            </p>
          </div>
        </div>

        <div className="border-t border-[#353535]">
          {STAGES.map((stage) => (
            <div
              key={stage.number}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 py-10 sm:py-12 border-b border-[#353535] items-start hover:bg-[#1B1B1B]/60 transition-colors px-2 sm:px-4"
            >
              <div className="lg:col-span-3 flex items-baseline gap-4">
                <span className="font-display font-light text-5xl sm:text-6xl text-[#D7FF00] leading-none">
                  {stage.number}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A5A5A0]">
                  — {stage.tag}
                </span>
              </div>

              <div className="lg:col-span-4">
                <h3 className="font-display text-2xl sm:text-3xl uppercase tracking-wide text-[#F4F2EB]">
                  {stage.title}
                </h3>
                <p className="text-sm sm:text-base text-[#F4F2EB]/90 mt-2">{stage.description}</p>
              </div>

              <div className="lg:col-span-5">
                <p className="text-sm text-[#A5A5A0] leading-relaxed">{stage.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
