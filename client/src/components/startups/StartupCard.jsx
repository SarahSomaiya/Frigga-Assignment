import { Bookmark, ArrowUpRight, MapPin, Globe, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '../common/StatusBadge';
import { Badge } from '../common/Badge';
import { formatDate } from '../../utils/formatters';

export function StartupCard({ startup, isSaved, onToggleSave, showOutreachAction = false }) {
  const navigate = useNavigate();

  return (
    <article className="border border-[#353535] bg-[#151515] hover:border-[#A5A5A0] transition-colors p-5 flex flex-col justify-between gap-5">
      <div className="space-y-4">
        {/* Top Metadata */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="lime">{startup.industry}</Badge>
            <StatusBadge status={startup.enrichmentStatus} />
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(startup.id)}
            aria-label={isSaved ? `Remove ${startup.name} from saved` : `Save ${startup.name}`}
            className={`p-2 border transition-colors cursor-pointer ${
              isSaved
                ? 'border-[#D7FF00] bg-[#D7FF00]/10 text-[#D7FF00]'
                : 'border-[#353535] bg-[#0B0B0B] text-[#A5A5A0] hover:text-[#F4F2EB]'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#D7FF00]' : ''}`} />
          </button>
        </div>

        {/* Identity */}
        <div>
          <h3 className="font-display text-xl uppercase tracking-wide text-[#F4F2EB]">
            {startup.name}
          </h3>
          <p className="text-xs text-[#F4F2EB]/90 mt-1">{startup.tagline}</p>
          <p className="text-xs text-[#A5A5A0] mt-2 leading-relaxed line-clamp-3">
            {startup.description}
          </p>
        </div>

        {/* Tech Stack */}
        <div className="flex flex-wrap gap-1.5">
          {startup.technologies.map((tech) => (
            <span
              key={tech}
              className="px-2 py-0.5 border border-[#353535] bg-[#0B0B0B] font-mono text-[10px] text-[#A5A5A0]"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Metadata & Actions */}
      <div className="pt-4 border-t border-[#353535] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-[#A5A5A0]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-3 h-3 text-[#D7FF00]" />
            {startup.location}
          </span>
          <span>Indexed {formatDate(startup.discoveryDate)}</span>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <a
            href={startup.website}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#A5A5A0] hover:text-[#F4F2EB]"
          >
            <Globe className="w-3 h-3" />
            Demo URL
          </a>

          <div className="flex items-center gap-2">
            {showOutreachAction && (
              <button
                type="button"
                onClick={() => navigate(`/app/outreach?company=${startup.id}`)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#353535] bg-[#0B0B0B] font-mono text-[10px] uppercase tracking-wider text-[#F4F2EB] hover:border-[#D7FF00] hover:text-[#D7FF00] cursor-pointer"
              >
                <Mail className="w-3 h-3" />
                Outreach
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate(`/app/companies/${startup.id}`)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#353535] bg-[#1B1B1B] font-mono text-[10px] uppercase tracking-wider text-[#D7FF00] hover:bg-[#D7FF00] hover:text-[#0B0B0B] transition-colors cursor-pointer"
            >
              View Details
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
