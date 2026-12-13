import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../common/Button';

export function HeroSection() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <section id="discover" className="relative border-b border-[#353535] bg-editorial-grid">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-12 pb-16 lg:pt-20 lg:pb-24">
        {/* Top Metadata Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-10 border-b border-[#353535] font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#A5A5A0]">
          <span>ISSUE NO. 01 — STARTUP INTELLIGENCE INDEX</span>
          <span className="text-[#D7FF00] flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-[#D7FF00]" />
            DISCOVER WHAT&apos;S NEXT. CONNECT WITH WHAT&apos;S POSSIBLE.
          </span>
        </div>

        {/* Asymmetrical Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
          <div className="lg:col-span-7 space-y-8">
            <h1 className="font-display font-light text-[2.65rem] sm:text-6xl xl:text-[5.25rem] uppercase tracking-[-0.03em] leading-[0.95] text-[#F4F2EB]">
              THE NEXT GENERATION
              <br />
              OF <span className="text-[#D7FF00] font-normal">AI STARTUPS</span>
              <br />
              IS OUT THERE.
            </h1>

            <div className="max-w-xl space-y-6 pt-2">
              <p className="text-base sm:text-lg text-[#A5A5A0] leading-relaxed font-light">
                Discover emerging AI companies. Understand their technology. Find opportunities
                worth pursuing.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Button
                  size="lg"
                  onClick={() => navigate(isAuthenticated ? '/app/discover' : '/login')}
                >
                  EXPLORE STARTUPS
                  <ArrowUpRight className="w-4 h-4" />
                </Button>

                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#353535] bg-[#151515] font-mono text-xs uppercase tracking-[0.14em] text-[#F4F2EB] hover:border-[#F4F2EB] transition-colors"
                >
                  HOW IT WORKS
                  <ArrowDownRight className="w-4 h-4 text-[#D7FF00]" />
                </a>
              </div>
            </div>
          </div>

          {/* Editorial Photographic Composition */}
          <div className="lg:col-span-5">
            <div className="border border-[#353535] bg-[#151515] p-2.5">
              <div className="relative aspect-[4/5] overflow-hidden bg-[#0B0B0B]">
                <img
                  src="/images/hero-studio.jpg"
                  alt="Minimalist architectural technology research studio"
                  className="w-full h-full object-cover grayscale contrast-115 hover:scale-[1.02] transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/85 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 border-t border-[#353535] pt-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D7FF00]">
                      FIG. 01 / FIELD INTELLIGENCE
                    </p>
                    <p className="text-xs text-[#F4F2EB] mt-0.5">
                      Early-stage AI labs indexed before mainstream hiring boards.
                    </p>
                  </div>
                  <span className="font-mono text-[10px] text-[#A5A5A0] shrink-0">2026</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
