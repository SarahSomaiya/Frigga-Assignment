import { MapPin, Mail, Globe, User, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../common/StatusBadge';

export function OutreachContextPanel({
  startups,
  selectedStartup,
  onSelectStartup,
  profile,
  profileCompleteness,
}) {
  return (
    <aside className="space-y-5">
      {/* Company Selector */}
      <div className="border border-[#353535] bg-[#151515] p-5 space-y-4">
        <div className="border-b border-[#353535] pb-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00]">
            01 / Target Startup
          </p>
          <h3 className="font-display text-sm uppercase tracking-wide text-[#F4F2EB] mt-1">
            Company Context
          </h3>
        </div>

        <div>
          <label
            htmlFor="outreach-company-select"
            className="block font-mono text-[10px] uppercase tracking-wider text-[#A5A5A0] mb-1.5"
          >
            Select Startup
          </label>
          <select
            id="outreach-company-select"
            value={selectedStartup?.id || ''}
            onChange={(e) => onSelectStartup(e.target.value)}
            className="w-full bg-[#0B0B0B] border border-[#353535] px-3 py-2.5 font-mono text-xs text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00] cursor-pointer"
          >
            {startups.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.industry})
              </option>
            ))}
          </select>
        </div>

        {selectedStartup && (
          <div className="space-y-3 pt-2 border-t border-[#353535]">
            <div className="flex items-center justify-between gap-2">
              <StatusBadge status={selectedStartup.enrichmentStatus} />
              <Link
                to={`/app/companies/${selectedStartup.id}`}
                className="inline-flex items-center gap-1 font-mono text-[10px] uppercase text-[#D7FF00] hover:underline"
              >
                Profile
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>

            <p className="text-xs text-[#F4F2EB]/90 leading-relaxed">{selectedStartup.tagline}</p>

            <div className="space-y-1.5 font-mono text-[11px] text-[#A5A5A0]">
              <p className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#D7FF00] shrink-0" />
                <span>{selectedStartup.location}</span>
              </p>
              <p className="flex items-center gap-1.5 break-all">
                <Globe className="w-3.5 h-3.5 text-[#A5A5A0] shrink-0" />
                <span>{selectedStartup.website}</span>
              </p>
            </div>

            <div className="pt-2 border-t border-[#353535] space-y-1.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#A5A5A0]">
                Public Contact Channels
              </p>
              <div className="border border-[#353535] bg-[#0B0B0B] p-2.5 text-xs font-mono text-[#F4F2EB] flex items-center gap-2 break-all">
                <Mail className="w-3.5 h-3.5 text-[#D7FF00] shrink-0" />
                <span>{selectedStartup.contacts?.email || 'No public email indexed'}</span>
              </div>
              {selectedStartup.contacts?.generalChannel && (
                <p className="font-mono text-[10px] text-[#A5A5A0] break-all">
                  Alt: {selectedStartup.contacts.generalChannel}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* User Profile Summary */}
      <div className="border border-[#353535] bg-[#151515] p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-[#353535] pb-3">
          <div className="flex items-center gap-2">
            <User className="w-3.5 h-3.5 text-[#D7FF00]" />
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#F4F2EB]">
              Sender Profile
            </span>
          </div>
          <span className="font-mono text-[10px] text-[#D7FF00]">{profileCompleteness}%</span>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-medium text-[#F4F2EB]">{profile.fullName}</p>
          <p className="text-[11px] text-[#A5A5A0]">{profile.education}</p>
          <p className="font-mono text-[10px] text-[#A5A5A0]">{profile.university}</p>
        </div>

        <div className="flex flex-wrap gap-1 pt-1">
          {profile.programmingLanguages.slice(0, 4).map((lang) => (
            <span
              key={lang}
              className="px-2 py-0.5 border border-[#353535] bg-[#0B0B0B] font-mono text-[10px] text-[#A5A5A0]"
            >
              {lang}
            </span>
          ))}
        </div>

        <Link
          to="/app/profile"
          className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#D7FF00] hover:underline pt-1"
        >
          Edit Developer Profile →
        </Link>
      </div>
    </aside>
  );
}
