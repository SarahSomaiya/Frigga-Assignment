import { useNavigate } from 'react-router-dom';
import { Radar, Database, Mail, UserCheck, ArrowUpRight } from 'lucide-react';

export function QuickActions() {
  const navigate = useNavigate();

  const actions = [
    {
      label: 'Run Discovery Scan',
      sub: 'Simulate startup indexing across AI domains',
      icon: Radar,
      path: '/app/discover',
      highlight: true,
    },
    {
      label: 'Browse Startup Registry',
      sub: 'Filter & sort indexed demo companies',
      icon: Database,
      path: '/app/database',
    },
    {
      label: 'Open Outreach Studio',
      sub: 'Draft tailored outreach using company signals',
      icon: Mail,
      path: '/app/outreach',
    },
    {
      label: 'Refine Developer Profile',
      sub: 'Improve personalization alignment',
      icon: UserCheck,
      path: '/app/profile',
    },
  ];

  return (
    <div className="border border-[#353535] bg-[#151515] p-5 space-y-3">
      <div className="flex items-center justify-between border-b border-[#353535] pb-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A5A5A0]">
          Quick Actions
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D7FF00]">
          Workflows
        </span>
      </div>

      <div className="space-y-2">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.label}
              type="button"
              onClick={() => navigate(action.path)}
              className={`w-full text-left p-3 border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                action.highlight
                  ? 'border-[#D7FF00]/60 bg-[#D7FF00]/5 hover:bg-[#D7FF00]/10'
                  : 'border-[#353535] bg-[#0B0B0B] hover:border-[#F4F2EB]'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 mt-0.5 shrink-0 ${
                    action.highlight ? 'text-[#D7FF00]' : 'text-[#A5A5A0]'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#F4F2EB] truncate">{action.label}</p>
                  <p className="text-[11px] text-[#A5A5A0] truncate">{action.sub}</p>
                </div>
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#A5A5A0] shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
