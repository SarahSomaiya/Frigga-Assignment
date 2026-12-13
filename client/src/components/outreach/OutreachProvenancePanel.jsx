import { CheckCircle2, FileText, Trash2 } from 'lucide-react';
import { formatDate } from '../../utils/formatters';

export function OutreachProvenancePanel({
  selectedStartup,
  personalizationPoints,
  profilePoints,
  sourcesUsed,
  savedDrafts,
  onLoadDraft,
  onRequestDeleteDraft,
}) {
  return (
    <aside className="space-y-5">
      {/* Personalization Context */}
      <div className="border border-[#353535] bg-[#151515] p-5 space-y-5">
        <div className="border-b border-[#353535] pb-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00]">
            03 / Context Transparency
          </p>
          <h3 className="font-display text-sm uppercase tracking-wide text-[#F4F2EB] mt-1">
            Personalization &amp; Sources
          </h3>
        </div>

        {/* Company Context Used */}
        <div className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#A5A5A0]">
            Company Context Used
          </p>
          {selectedStartup ? (
            <div className="border border-[#353535] bg-[#0B0B0B] p-3 text-xs space-y-1">
              <p className="font-medium text-[#F4F2EB]">{selectedStartup.name}</p>
              <p className="text-[#A5A5A0]">
                {selectedStartup.industry} · {selectedStartup.technologies.slice(0, 3).join(', ')}
              </p>
            </div>
          ) : null}
        </div>

        {/* Personalization Points */}
        <div className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#A5A5A0]">
            Personalization Points
          </p>
          <ul className="space-y-2">
            {personalizationPoints.map((pt) => (
              <li key={pt} className="flex items-start gap-2 text-xs text-[#F4F2EB]/90">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#D7FF00] shrink-0 mt-0.5" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Profile Info Used */}
        <div className="space-y-2 pt-2 border-t border-[#353535]">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#A5A5A0]">
            Profile Information Used
          </p>
          <ul className="space-y-1.5">
            {profilePoints.map((pt) => (
              <li key={pt} className="text-xs text-[#A5A5A0] flex items-start gap-2">
                <span className="w-1.5 h-1.5 bg-[#F4F2EB] mt-1.5 shrink-0" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Source References */}
        <div className="space-y-2 pt-2 border-t border-[#353535]">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#A5A5A0] flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-[#D7FF00]" />
            Source References
          </p>
          <div className="space-y-2">
            {sourcesUsed.map((src) => (
              <a
                key={src.url}
                href={src.url}
                target="_blank"
                rel="noreferrer"
                className="block border border-[#353535] bg-[#0B0B0B] p-2.5 hover:border-[#D7FF00] transition-colors"
              >
                <p className="font-mono text-[10px] uppercase text-[#D7FF00]">{src.sourceType}</p>
                <p className="text-xs text-[#F4F2EB] mt-0.5 truncate">{src.title}</p>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Saved Drafts List */}
      <div className="border border-[#353535] bg-[#151515] p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-[#353535] pb-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0]">
            Saved Drafts ({savedDrafts.length})
          </span>
        </div>

        {savedDrafts.length === 0 ? (
          <p className="text-xs text-[#A5A5A0]">No saved drafts yet.</p>
        ) : (
          <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
            {savedDrafts.map((draft) => (
              <div
                key={draft.id}
                className="border border-[#353535] bg-[#0B0B0B] p-3 flex items-start justify-between gap-2 hover:border-[#A5A5A0]"
              >
                <button
                  type="button"
                  onClick={() => onLoadDraft(draft)}
                  className="text-left flex-1 min-w-0 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-medium text-[#F4F2EB] truncate">
                      {draft.startupName}
                    </p>
                    <span
                      className={`px-1.5 py-0.5 border font-mono text-[9px] uppercase tracking-wider shrink-0 ${
                        draft.status === 'reviewed'
                          ? 'border-[#D7FF00]/60 text-[#D7FF00]'
                          : draft.status === 'archived'
                          ? 'border-[#353535] text-[#A5A5A0]/70'
                          : 'border-[#353535] text-[#F4F2EB]'
                      }`}
                    >
                      {draft.status || 'draft'}
                    </span>
                  </div>
                  <p className="font-mono text-[10px] text-[#D7FF00] mt-0.5">
                    {draft.purpose} · {draft.tone}
                  </p>
                  <p className="font-mono text-[10px] text-[#A5A5A0] mt-0.5">
                    Updated {formatDate(draft.updatedAt)}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onRequestDeleteDraft(draft)}
                  className="text-[#A5A5A0] hover:text-[#ff6b6b] p-1 cursor-pointer"
                  aria-label={`Delete draft for ${draft.startupName}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
