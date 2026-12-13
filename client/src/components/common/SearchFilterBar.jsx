import { Search, X } from 'lucide-react';

export function SearchFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search companies, technologies, or locations...',
  filters = [],
  onReset,
  rightSlot,
}) {
  const hasActiveFilters =
    Boolean(searchValue) || filters.some((f) => f.value && f.value !== 'All');

  return (
    <div className="border border-[#353535] bg-[#151515] p-4 space-y-3">
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#A5A5A0] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full bg-[#0B0B0B] border border-[#353535] pl-10 pr-9 py-2.5 text-sm text-[#F4F2EB] placeholder:text-[#A5A5A0]/60 focus:outline-none focus:border-[#D7FF00]"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A5A5A0] hover:text-[#F4F2EB] cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {filters.map((filter) => (
            <div key={filter.label} className="flex flex-col">
              <select
                aria-label={filter.label}
                value={filter.value}
                onChange={(e) => filter.onChange(e.target.value)}
                className="bg-[#0B0B0B] border border-[#353535] px-3 py-2.5 font-mono text-xs text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00] cursor-pointer"
              >
                <option value="All">{filter.label}: All</option>
                {filter.options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          ))}

          {hasActiveFilters && onReset && (
            <button
              type="button"
              onClick={onReset}
              className="px-3 py-2.5 border border-[#353535] bg-[#1B1B1B] font-mono text-[11px] uppercase tracking-wider text-[#A5A5A0] hover:text-[#D7FF00] hover:border-[#D7FF00] cursor-pointer"
            >
              Reset
            </button>
          )}

          {rightSlot}
        </div>
      </div>
    </div>
  );
}
