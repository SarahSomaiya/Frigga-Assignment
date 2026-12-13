import { Check } from 'lucide-react';

const STEPS = [
  { id: 1, label: '01 / Constructing targeted AI startup queries' },
  { id: 2, label: '02 / Querying Tavily web discovery index' },
  { id: 3, label: '03 / Normalizing domains & deduplicating startups' },
  { id: 4, label: '04 / Enriching public company websites via Playwright' },
];

export function DiscoveryProgress({ currentStep }) {
  if (!currentStep) return null;

  return (
    <div className="border border-[#D7FF00]/50 bg-[#151515] p-5 space-y-4">
      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em]">
        <span className="text-[#D7FF00]">Discovery Pipeline Active</span>
        <span className="text-[#A5A5A0]">Step {currentStep} / 4</span>
      </div>

      <div className="h-1 w-full bg-[#0B0B0B] overflow-hidden">
        <div
          className="h-full bg-[#D7FF00] transition-all duration-300"
          style={{ width: `${(currentStep / 4) * 100}%` }}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {STEPS.map((step) => {
          const isDone = currentStep > step.id;
          const isActive = currentStep === step.id;
          return (
            <div
              key={step.id}
              className={`p-3 border font-mono text-[10px] uppercase tracking-wider flex items-start gap-2 ${
                isDone
                  ? 'border-[#D7FF00]/40 bg-[#0B0B0B] text-[#F4F2EB]'
                  : isActive
                  ? 'border-[#D7FF00] bg-[#D7FF00]/10 text-[#D7FF00]'
                  : 'border-[#353535] bg-[#0B0B0B] text-[#A5A5A0]/50'
              }`}
            >
              <span className="mt-0.5 shrink-0">
                {isDone ? (
                  <Check className="w-3.5 h-3.5 text-[#D7FF00]" />
                ) : (
                  <span
                    className={`block w-2 h-2 mt-0.5 ${
                      isActive ? 'bg-[#D7FF00] animate-pulse' : 'bg-[#353535]'
                    }`}
                  />
                )}
              </span>
              <span className="leading-relaxed">{step.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
