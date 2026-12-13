import { Radar, Search, RotateCcw } from 'lucide-react';
import { INDUSTRIES, COUNTRIES, TECHNOLOGIES } from '../../constants/startupOptions';
import { Button } from '../common/Button';

export function DiscoveryConfigPanel({
  config,
  onChange,
  onDiscover,
  onReset,
  isRunning,
}) {
  const toggleTech = (tech) => {
    const exists = config.technologies.includes(tech);
    const next = exists
      ? config.technologies.filter((t) => t !== tech)
      : [...config.technologies, tech];
    onChange({ ...config, technologies: next });
  };

  return (
    <section className="border border-[#353535] bg-[#151515] p-5 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#353535]">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00]">
            Discovery Configuration Panel
          </p>
          <h2 className="font-display text-lg uppercase tracking-wide text-[#F4F2EB] mt-1">
            Query &amp; Enrichment Parameters
          </h2>
        </div>

        <span className="inline-flex items-center gap-2 px-3 py-1 border border-[#353535] bg-[#0B0B0B] font-mono text-[10px] uppercase tracking-[0.14em] text-[#D7FF00]">
          Tavily Discovery + Playwright Enrichment
        </span>
      </div>

      {/* Primary Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-5">
          <label
            htmlFor="discovery-query"
            className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0] mb-2"
          >
            Search Keywords / Focus
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#A5A5A0] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="discovery-query"
              type="text"
              value={config.query}
              onChange={(e) => onChange({ ...config, query: e.target.value })}
              placeholder="e.g. speculative decoding, WebGPU, agents, SLAM..."
              className="w-full bg-[#0B0B0B] border border-[#353535] pl-10 pr-3 py-2.5 text-sm text-[#F4F2EB] placeholder:text-[#A5A5A0]/55 focus:outline-none focus:border-[#D7FF00]"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="discovery-industry"
            className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0] mb-2"
          >
            AI Industry Category
          </label>
          <select
            id="discovery-industry"
            value={config.industry}
            onChange={(e) => onChange({ ...config, industry: e.target.value })}
            className="w-full bg-[#0B0B0B] border border-[#353535] px-3 py-2.5 font-mono text-xs text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00] cursor-pointer"
          >
            <option value="All">All Categories</option>
            {INDUSTRIES.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="discovery-country"
            className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0] mb-2"
          >
            Country
          </label>
          <select
            id="discovery-country"
            value={config.country}
            onChange={(e) => onChange({ ...config, country: e.target.value })}
            className="w-full bg-[#0B0B0B] border border-[#353535] px-3 py-2.5 font-mono text-xs text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00] cursor-pointer"
          >
            <option value="All">Global</option>
            {COUNTRIES.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label
            htmlFor="discovery-date"
            className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0] mb-2"
          >
            Discovery Window
          </label>
          <select
            id="discovery-date"
            value={config.dateWindow}
            onChange={(e) => onChange({ ...config, dateWindow: e.target.value })}
            className="w-full bg-[#0B0B0B] border border-[#353535] px-3 py-2.5 font-mono text-xs text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00] cursor-pointer"
          >
            <option value="all">All Indexed</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>
        </div>
      </div>

      {/* Category Quick Chips */}
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0] mb-2.5">
          Quick Sector Presets
        </p>
        <div className="flex flex-wrap gap-2">
          {['All', ...INDUSTRIES].map((cat) => {
            const active = config.industry === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onChange({ ...config, industry: cat })}
                className={`px-3 py-1.5 border font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                  active
                    ? 'border-[#D7FF00] bg-[#D7FF00] text-[#0B0B0B] font-medium'
                    : 'border-[#353535] bg-[#0B0B0B] text-[#A5A5A0] hover:text-[#F4F2EB]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Technology Stack Filters */}
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0] mb-2.5">
          Technology Filters ({config.technologies.length} selected)
        </p>
        <div className="flex flex-wrap gap-2">
          {TECHNOLOGIES.map((tech) => {
            const selected = config.technologies.includes(tech);
            return (
              <button
                key={tech}
                type="button"
                onClick={() => toggleTech(tech)}
                className={`px-2.5 py-1 border font-mono text-[11px] transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#D7FF00] bg-[#D7FF00]/10 text-[#D7FF00]'
                    : 'border-[#353535] bg-[#0B0B0B] text-[#A5A5A0] hover:text-[#F4F2EB]'
                }`}
              >
                {tech}
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Footer */}
      <div className="pt-4 border-t border-[#353535] flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#A5A5A0] hover:text-[#F4F2EB] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Parameters
        </button>

        <Button size="lg" onClick={onDiscover} disabled={isRunning}>
          <Radar className={`w-4 h-4 ${isRunning ? 'animate-spin' : ''}`} />
          {isRunning ? 'Discovering Startups...' : 'Discover Now'}
        </Button>
      </div>
    </section>
  );
}
