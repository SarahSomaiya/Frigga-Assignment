import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const FEATURES = [
  {
    index: '01',
    kicker: 'STARTUP DISCOVERY',
    title: 'Targeted Radar Across Emerging AI Domains',
    description:
      'Configure discovery scans across Generative AI, AI Agents, Robotics, Computer Vision, and NLP. Surface high-signal early teams filtered by stack, region, and discovery window.',
    bullets: [
      'Multi-parameter domain & stack filtering',
      'Live staged discovery progress telemetry',
      'One-click shortlisting into Saved Companies',
    ],
    image: '/images/feature-discovery.jpg',
    imageAlt: 'Monochrome close-up of server rack blades and optical conduits',
    route: '/app/discover',
  },
  {
    index: '02',
    kicker: 'COMPANY INTELLIGENCE',
    title: 'Structured Dossiers With Source Provenance',
    description:
      'Move past surface-level landing pages. Every indexed startup profile organizes products, architecture stack, public contact channels, and verifiable research citations.',
    bullets: [
      'Full product & technical stack breakdown',
      'Direct links to careers portals & social handles',
      'Explicit provenance snippets and capture timestamps',
    ],
    image: '/images/feature-intelligence.jpg',
    imageAlt: 'Overhead chiaroscuro view of dark desk with laptop and schematics',
    route: '/app/database',
  },
  {
    index: '03',
    kicker: 'CAREER OPPORTUNITY DISCOVERY',
    title: 'Signal Clarity Between Verified Roles & Quiet Hiring',
    description:
      'Never confuse an open job listing with speculation. VentureRadar categorizes verified postings, general careers pages, and unconfirmed engineering expansion signals.',
    bullets: [
      'Role filters for AI, ML, GenAI, Data & Research Interns',
      'Clear status badges separating verified vs. unconfirmed signals',
      'Direct handoff from opportunity into Outreach Studio',
    ],
    image: '/images/hero-studio.jpg',
    imageAlt: 'Architectural dark research studio workspace',
    route: '/app/opportunities',
  },
  {
    index: '04',
    kicker: 'PERSONALIZED OUTREACH',
    title: 'Editorial Composition Grounded in Context',
    description:
      'Draft purposeful notes tailored to the target startup’s products and your developer profile. Review every personalization point and provenance anchor side-by-side.',
    bullets: [
      'Four structured outreach purposes & three tone presets',
      'Live subject and body editor with draft persistence',
      'Transparent mapping of company & profile context used',
    ],
    image: '/images/feature-outreach.jpg',
    imageAlt: 'Minimalist brutalist conference room with sharp architectural lighting',
    route: '/app/outreach',
  },
];

export function FeatureShowcase() {
  return (
    <section id="features" className="border-b border-[#353535] bg-[#0B0B0B]">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-20 lg:py-28">
        <div className="mb-16 pb-8 border-b border-[#353535] flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D7FF00] mb-3">
              02 — CAPABILITIES
            </p>
            <h2 className="font-display font-light text-3xl sm:text-5xl uppercase tracking-tight text-[#F4F2EB]">
              BUILT FOR TECHNICAL DISCOVERY
            </h2>
          </div>
          <p className="text-sm text-[#A5A5A0] max-w-md">
            Every workspace module shares one unified dataset—connecting startup discovery directly
            to company intelligence and thoughtful outreach.
          </p>
        </div>

        <div className="space-y-20 lg:space-y-28">
          {FEATURES.map((feature, idx) => {
            const isReversed = idx % 2 === 1;
            return (
              <div
                key={feature.index}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
              >
                {/* Image Block */}
                <div
                  className={`lg:col-span-6 ${isReversed ? 'lg:order-2' : 'lg:order-1'}`}
                >
                  <div className="border border-[#353535] bg-[#151515] p-2.5">
                    <div className="relative aspect-[16/10] overflow-hidden bg-[#0B0B0B]">
                      <img
                        src={feature.image}
                        alt={feature.imageAlt}
                        className="w-full h-full object-cover grayscale contrast-115 hover:scale-[1.02] transition-transform duration-700"
                      />
                      <div className="absolute top-3 left-3 px-2.5 py-1 bg-[#0B0B0B]/90 border border-[#353535] font-mono text-[10px] uppercase tracking-[0.16em] text-[#D7FF00]">
                        MODULE {feature.index}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Copy Block */}
                <div
                  className={`lg:col-span-6 space-y-6 ${
                    isReversed ? 'lg:order-1 lg:pr-6' : 'lg:order-2 lg:pl-6'
                  }`}
                >
                  <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[#A5A5A0]">
                    <span className="text-[#D7FF00]">{feature.index}</span>
                    <span>/</span>
                    <span>{feature.kicker}</span>
                  </div>

                  <h3 className="font-display font-light text-2xl sm:text-4xl uppercase tracking-tight text-[#F4F2EB] leading-[1.08]">
                    {feature.title}
                  </h3>

                  <p className="text-sm sm:text-base text-[#A5A5A0] leading-relaxed">
                    {feature.description}
                  </p>

                  <ul className="space-y-2.5 pt-2 border-t border-[#353535]">
                    {feature.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-3 text-sm text-[#F4F2EB]/90"
                      >
                        <span className="w-1.5 h-1.5 bg-[#D7FF00] mt-2 shrink-0" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-2">
                    <Link
                      to={feature.route}
                      className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#D7FF00] hover:underline underline-offset-4"
                    >
                      Open {feature.kicker.toLowerCase()}
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
