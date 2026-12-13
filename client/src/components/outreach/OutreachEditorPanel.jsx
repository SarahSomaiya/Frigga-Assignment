import { Sparkles, RefreshCw, Save, Copy, Check } from 'lucide-react';
import {
  OUTREACH_PURPOSES,
  OUTREACH_TONES,
  OUTREACH_STATUSES,
} from '../../constants/outreachOptions';
import { Button } from '../common/Button';

export function OutreachEditorPanel({
  purpose,
  onPurposeChange,
  tone,
  onToneChange,
  status = 'draft',
  onStatusChange,
  subject,
  onSubjectChange,
  body,
  onBodyChange,
  onGenerate,
  onRegenerate,
  onSaveDraft,
  onCopy,
  isGenerating,
  isSavingDraft,
  isUpdatingStatus,
  copied,
  hasGeneratedOnce,
}) {
  return (
    <section className="border border-[#353535] bg-[#151515] p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#353535]">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00]">
            02 / Composition Workspace
          </p>
          <h3 className="font-display text-base uppercase tracking-wide text-[#F4F2EB] mt-0.5">
            Gemini Personalized Draft Studio
          </h3>
        </div>
        <span className="px-2.5 py-1 border border-[#353535] bg-[#0B0B0B] font-mono text-[10px] uppercase tracking-wider text-[#D7FF00]">
          Gemini AI · MongoDB Persisted
        </span>
      </div>

      {/* Purpose Selector */}
      <div className="space-y-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0]">
          Outreach Purpose
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {OUTREACH_PURPOSES.map((item) => {
            const active = purpose === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onPurposeChange(item)}
                className={`px-3 py-2 border text-left font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                  active
                    ? 'border-[#D7FF00] bg-[#D7FF00]/10 text-[#D7FF00]'
                    : 'border-[#353535] bg-[#0B0B0B] text-[#A5A5A0] hover:text-[#F4F2EB]'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tone Selector */}
      <div className="space-y-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0]">
          Email Tone
        </p>
        <div className="grid grid-cols-3 gap-2">
          {OUTREACH_TONES.map((item) => {
            const active = tone === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onToneChange(item)}
                className={`px-3 py-2 border text-center font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                  active
                    ? 'border-[#D7FF00] bg-[#D7FF00] text-[#0B0B0B] font-medium'
                    : 'border-[#353535] bg-[#0B0B0B] text-[#A5A5A0] hover:text-[#F4F2EB]'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Generation & Status Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <Button onClick={onGenerate} disabled={isGenerating} size="sm">
            <Sparkles className="w-3.5 h-3.5" />
            {isGenerating ? 'Generating with Gemini...' : 'Generate Draft'}
          </Button>

          {hasGeneratedOnce && (
            <Button variant="secondary" size="sm" onClick={onRegenerate} disabled={isGenerating}>
              <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
              Regenerate
            </Button>
          )}
        </div>

        {hasGeneratedOnce && onStatusChange && (
          <div className="flex items-center gap-2" role="group" aria-label="Draft status">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A5A5A0]">
              Status:
            </span>
            <div className="inline-flex border border-[#353535] bg-[#0B0B0B]">
              {OUTREACH_STATUSES.map((item) => {
                const active = status === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    disabled={isUpdatingStatus}
                    onClick={() => onStatusChange(item.value)}
                    className={`px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 ${
                      active
                        ? 'bg-[#D7FF00] text-[#0B0B0B] font-medium'
                        : 'text-[#A5A5A0] hover:text-[#F4F2EB]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Subject Line */}
      <div>
        <label
          htmlFor="outreach-subject"
          className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0] mb-1.5"
        >
          Email Subject
        </label>
        <input
          id="outreach-subject"
          type="text"
          value={subject}
          onChange={(e) => onSubjectChange(e.target.value)}
          placeholder="Click Generate Draft or write a custom subject..."
          className="w-full bg-[#0B0B0B] border border-[#353535] px-3.5 py-2.5 text-sm text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
        />
      </div>

      {/* Body Editor */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor="outreach-body"
            className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0]"
          >
            Email Body (Editable)
          </label>
          <span className="font-mono text-[10px] text-[#A5A5A0]">
            {body.length} chars
          </span>
        </div>
        <textarea
          id="outreach-body"
          rows={13}
          value={body}
          onChange={(e) => onBodyChange(e.target.value)}
          placeholder="Your personalized Gemini outreach draft will appear here..."
          className="w-full bg-[#0B0B0B] border border-[#353535] p-4 text-sm text-[#F4F2EB] leading-relaxed focus:outline-none focus:border-[#D7FF00] resize-y"
        />
      </div>

      {/* Save & Copy Actions */}
      <div className="pt-3 border-t border-[#353535] flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[10px] uppercase tracking-wider text-[#A5A5A0]">
          Drafts stored in MongoDB · No automatic sending
        </p>

        <div className="flex items-center gap-2.5">
          <Button variant="secondary" size="sm" onClick={onCopy} disabled={!body.trim()}>
            {copied ? <Check className="w-3.5 h-3.5 text-[#D7FF00]" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy Email'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onSaveDraft}
            disabled={isSavingDraft || !subject.trim() || !body.trim()}
          >
            <Save className="w-3.5 h-3.5" />
            {isSavingDraft ? 'Saving...' : 'Save Draft'}
          </Button>
        </div>
      </div>
    </section>
  );
}
