import { Radar, Sparkles, Mail, Bookmark, User } from 'lucide-react';

const ICON_MAP = {
  discovery: Radar,
  enrichment: Sparkles,
  outreach: Mail,
  bookmark: Bookmark,
  profile: User,
};

export function RecentActivityList({ activities }) {
  return (
    <div className="border border-[#353535] bg-[#151515] p-5">
      <div className="flex items-center justify-between border-b border-[#353535] pb-3 mb-4">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A5A5A0]">
          Recent Workspace Activity
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A5A5A0]">
          Log
        </span>
      </div>

      <div className="divide-y divide-[#353535]">
        {activities.slice(0, 6).map((act) => {
          const Icon = ICON_MAP[act.type] || Radar;
          return (
            <div key={act.id} className="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
              <div className="w-7 h-7 shrink-0 border border-[#353535] bg-[#0B0B0B] flex items-center justify-center text-[#D7FF00]">
                <Icon className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-[#F4F2EB] leading-snug">{act.label}</p>
                <div className="flex items-center gap-2 mt-1 font-mono text-[10px] uppercase tracking-wider text-[#A5A5A0]">
                  <span>{act.meta}</span>
                  <span>·</span>
                  <span>{act.timestamp}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
