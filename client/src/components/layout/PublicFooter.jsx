import { Link } from 'react-router-dom';
import { Radar } from 'lucide-react';

export function PublicFooter() {
  return (
    <footer className="border-t border-[#353535] bg-[#0B0B0B]">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#353535]">
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5 text-[#F4F2EB]">
              <span className="w-7 h-7 border border-[#353535] bg-[#151515] flex items-center justify-center text-[#D7FF00]">
                <Radar className="w-4 h-4" />
              </span>
              <span className="font-display text-base font-medium uppercase tracking-[0.18em]">
                VentureRadar<span className="text-[#D7FF00]">.AI</span>
              </span>
            </Link>
            <p className="text-sm text-[#A5A5A0] max-w-sm leading-relaxed">
              Discover what&apos;s next. Connect with what&apos;s possible. Editorial startup
              intelligence and personalized outreach architecture for builders and researchers.
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00]">
              Frontend Demonstration Release · Illustrative Dataset
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A5A5A0]">
              Navigation
            </p>
            <ul className="space-y-2 text-sm text-[#F4F2EB]">
              <li>
                <a href="/#discover" className="hover:text-[#D7FF00] transition-colors">
                  Discover
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-[#D7FF00] transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="/#features" className="hover:text-[#D7FF00] transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="/#about" className="hover:text-[#D7FF00] transition-colors">
                  About
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A5A5A0]">
              Product Modules
            </p>
            <ul className="grid grid-cols-2 gap-2 text-sm text-[#F4F2EB]">
              <li>
                <Link to="/app/discover" className="hover:text-[#D7FF00] transition-colors">
                  Startup Discovery
                </Link>
              </li>
              <li>
                <Link to="/app/database" className="hover:text-[#D7FF00] transition-colors">
                  Startup Database
                </Link>
              </li>
              <li>
                <Link to="/app/opportunities" className="hover:text-[#D7FF00] transition-colors">
                  Opportunities
                </Link>
              </li>
              <li>
                <Link to="/app/outreach" className="hover:text-[#D7FF00] transition-colors">
                  Outreach Studio
                </Link>
              </li>
              <li>
                <Link to="/app/analytics" className="hover:text-[#D7FF00] transition-colors">
                  Analytics
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#D7FF00] transition-colors">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.14em] text-[#A5A5A0]">
          <span>© 2026 VentureRadar AI. All rights reserved.</span>
          <span>Cinematic Editorial Intelligence · Build 01</span>
        </div>
      </div>
    </footer>
  );
}
