import { X, ArrowUpRight, Bookmark, Mail, Globe, Briefcase, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '../common/StatusBadge';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { formatDate } from '../../utils/formatters';

export function StartupDrawer({ startup, isSaved, onToggleSave, onClose }) {
  const navigate = useNavigate();
  if (!startup) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-black/75" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-xl bg-[#0B0B0B] border-l border-[#353535] h-full overflow-y-auto p-6 sm:p-8 flex flex-col justify-between gap-8 animate-page-enter">
        <div className="space-y-6">
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#353535]">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Badge variant="lime">{startup.industry}</Badge>
                <StatusBadge status={startup.enrichmentStatus} />
                <Badge variant="neutral">Demo Record</Badge>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl uppercase tracking-wide text-[#F4F2EB]">
                {startup.name}
              </h2>
              <p className="text-xs text-[#A5A5A0] mt-1 inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#D7FF00]" />
                {startup.location} · {startup.stage} · {startup.teamSize}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 border border-[#353535] bg-[#151515] text-[#A5A5A0] hover:text-[#F4F2EB] cursor-pointer"
              aria-label="Close drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0]">
              Company Overview
            </p>
            <p className="text-sm text-[#F4F2EB] leading-relaxed">{startup.description}</p>
          </div>

          <div className="space-y-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0]">
              Products &amp; Architecture
            </p>
            <div className="space-y-2.5">
              {startup.products.map((prod) => (
                <div key={prod.name} className="border border-[#353535] bg-[#151515] p-3.5">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-display text-sm uppercase text-[#F4F2EB]">
                      {prod.name}
                    </span>
                    <span className="font-mono text-[10px] text-[#D7FF00]">{prod.category}</span>
                  </div>
                  <p className="text-xs text-[#A5A5A0]">{prod.summary}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0]">
              Detected Technology Stack
            </p>
            <div className="flex flex-wrap gap-1.5">
              {startup.technologies.map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-1 border border-[#353535] bg-[#151515] font-mono text-xs text-[#F4F2EB]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="border border-[#353535] bg-[#151515] p-3.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#A5A5A0] mb-1">
                Careers Status
              </p>
              <p className="text-xs text-[#F4F2EB] inline-flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-[#D7FF00]" />
                {startup.hiringStatus}
              </p>
            </div>
            <div className="border border-[#353535] bg-[#151515] p-3.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#A5A5A0] mb-1">
                Discovery Date
              </p>
              <p className="text-xs text-[#F4F2EB] inline-flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#A5A5A0]" />
                {formatDate(startup.discoveryDate)}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-[#353535] flex flex-wrap items-center justify-between gap-3">
          <Button variant="secondary" size="sm" onClick={() => onToggleSave(startup.id)}>
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#D7FF00] text-[#D7FF00]' : ''}`} />
            {isSaved ? 'Saved' : 'Save Startup'}
          </Button>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/app/outreach?company=${startup.id}`)}
            >
              <Mail className="w-3.5 h-3.5" />
              Draft Outreach
            </Button>
            <Button size="sm" onClick={() => navigate(`/app/companies/${startup.id}`)}>
              Full Intelligence
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
