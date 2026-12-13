import { ChevronLeft, ChevronRight } from 'lucide-react';

export function Pagination({ currentPage, totalPages, totalItems, pageSize, onPageChange }) {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#353535]">
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A5A5A0]">
        Showing <span className="text-[#F4F2EB]">{startItem}</span>–
        <span className="text-[#F4F2EB]">{endItem}</span> of{' '}
        <span className="text-[#D7FF00]">{totalItems}</span> records
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-1.5 border border-[#353535] bg-[#151515] text-[#F4F2EB] hover:border-[#D7FF00] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          aria-label="Previous page"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            className={`px-3 py-1.5 border font-mono text-xs cursor-pointer transition-colors ${
              page === currentPage
                ? 'border-[#D7FF00] bg-[#D7FF00] text-[#0B0B0B] font-medium'
                : 'border-[#353535] bg-[#151515] text-[#A5A5A0] hover:text-[#F4F2EB]'
            }`}
          >
            {String(page).padStart(2, '0')}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-1.5 border border-[#353535] bg-[#151515] text-[#F4F2EB] hover:border-[#D7FF00] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          aria-label="Next page"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
