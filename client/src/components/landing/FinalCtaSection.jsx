import { ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../common/Button';

export function FinalCtaSection() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <section id="about" className="bg-[#151515] border-b border-[#353535]">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end pb-14 border-b border-[#353535]">
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D7FF00] mb-3">
              03 — ABOUT VENTURERADAR AI
            </p>
            <h2 className="font-display font-light text-2xl sm:text-3xl uppercase tracking-wide text-[#F4F2EB]">
              BUILT FOR DEVELOPERS, STUDENTS &amp; JOB SEEKERS NAVIGATING FRONTIER AI.
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-4 text-sm sm:text-base text-[#A5A5A0] leading-relaxed">
            <p>
              Most breakthrough AI companies begin as focused 8-to-30 person engineering teams long
              before they appear on mainstream recruiting aggregators. VentureRadar AI pairs
              targeted startup discovery with structured intelligence and personalized outreach
              workflows.
            </p>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#F4F2EB]">
              FRONTEND PREVIEW PHASE · ALL RECORDS &amp; OUTREACH DRAFTS ARE ILLUSTRATIVE DEMO DATA.
            </p>
          </div>
        </div>

        <div className="pt-16 lg:pt-20 flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <h2 className="font-display font-light text-4xl sm:text-6xl lg:text-7xl uppercase tracking-[-0.03em] leading-[0.95] text-[#F4F2EB]">
            YOUR NEXT OPPORTUNITY
            <br />
            STARTS WITH <span className="text-[#D7FF00] font-normal">DISCOVERY.</span>
          </h2>

          <div className="shrink-0">
            <Button
              size="lg"
              onClick={() => navigate(isAuthenticated ? '/app' : '/register')}
            >
              START EXPLORING
              <ArrowUpRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
