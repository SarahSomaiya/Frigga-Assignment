import { Menu, Radar, Bookmark } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppState } from '../../context/AppStateContext';
import { Button } from '../common/Button';

const ROUTE_META = {
  '/app': { code: '01 / OVERVIEW', title: 'Intelligence Command' },
  '/app/discover': { code: '02 / DISCOVERY', title: 'Startup Discovery' },
  '/app/database': { code: '03 / REGISTRY', title: 'Startup Database' },
  '/app/opportunities': { code: '04 / ROLES', title: 'Career Opportunities' },
  '/app/outreach': { code: '05 / STUDIO', title: 'Outreach Studio' },
  '/app/saved': { code: '06 / SHORTLIST', title: 'Saved Companies' },
  '/app/profile': { code: '07 / IDENTITY', title: 'My Profile' },
  '/app/analytics': { code: '08 / TELEMETRY', title: 'Analytics' },
  '/app/settings': { code: '09 / SYSTEM', title: 'Settings' },
};

export function DashboardHeader({ onOpenMobileNav }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { savedIds } = useAppState();

  const meta =
    ROUTE_META[location.pathname] ||
    (location.pathname.startsWith('/app/companies/')
      ? { code: '04 / INTELLIGENCE', title: 'Company Intelligence' }
      : { code: 'WORKSPACE', title: 'VentureRadar AI' });

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#0B0B0B]/95 backdrop-blur-sm border-b border-[#353535] px-4 sm:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          className="lg:hidden p-2 border border-[#353535] bg-[#151515] text-[#F4F2EB] cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00] truncate">
            {meta.code}
          </p>
          <h1 className="font-display text-base sm:text-lg font-medium uppercase tracking-wide text-[#F4F2EB] truncate">
            {meta.title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => navigate('/app/saved')}
          className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 border border-[#353535] bg-[#151515] font-mono text-[11px] uppercase tracking-[0.12em] text-[#F4F2EB] hover:border-[#D7FF00] transition-colors cursor-pointer"
        >
          <Bookmark className="w-3.5 h-3.5 text-[#D7FF00]" />
          <span>Saved ({savedIds.length})</span>
        </button>

        <Button size="sm" onClick={() => navigate('/app/discover')}>
          <Radar className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Discover Now</span>
          <span className="sm:hidden">Discover</span>
        </Button>
      </div>
    </header>
  );
}
