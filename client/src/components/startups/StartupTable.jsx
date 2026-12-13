import { ArrowUpDown, Bookmark, Eye, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '../common/StatusBadge';
import { formatDate } from '../../utils/formatters';

export function StartupTable({
  startups,
  savedIds,
  onToggleSave,
  onInspectDrawer,
  sortField,
  sortDirection,
  onSort,
  compact = false,
}) {
  const navigate = useNavigate();

  const headers = [
    { key: 'name', label: 'Company', sortable: true },
    { key: 'industry', label: 'Industry', sortable: true },
    { key: 'location', label: 'Location', sortable: true },
    { key: 'hiringStatus', label: 'Careers', sortable: false },
    { key: 'hasPublicContact', label: 'Contact', sortable: false },
    { key: 'discoveryDate', label: 'Discovery Date', sortable: true },
    { key: 'enrichmentStatus', label: 'Status', sortable: true },
  ];

  const rowPad = compact ? 'py-2.5 px-3.5' : 'py-3.5 px-4';

  return (
    <div className="border border-[#353535] bg-[#151515] overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[920px]">
        <thead>
          <tr className="border-b border-[#353535] bg-[#0B0B0B]">
            {headers.map((col) => (
              <th
                key={col.key}
                className="py-3 px-4 font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0] font-normal"
              >
                {col.sortable ? (
                  <button
                    type="button"
                    onClick={() => onSort(col.key)}
                    className="inline-flex items-center gap-1.5 hover:text-[#D7FF00] cursor-pointer"
                  >
                    <span>{col.label}</span>
                    <ArrowUpDown
                      className={`w-3 h-3 ${
                        sortField === col.key ? 'text-[#D7FF00]' : 'text-[#A5A5A0]/50'
                      }`}
                    />
                    {sortField === col.key && (
                      <span className="text-[#D7FF00]">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </button>
                ) : (
                  col.label
                )}
              </th>
            ))}
            <th className="py-3 px-4 font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0] font-normal text-right">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-[#353535]">
          {startups.map((company) => {
            const isSaved = savedIds.includes(company.id);
            return (
              <tr
                key={company.id}
                className="hover:bg-[#1B1B1B] transition-colors group"
              >
                <td className={rowPad}>
                  <button
                    type="button"
                    onClick={() => navigate(`/app/companies/${company.id}`)}
                    className="text-left cursor-pointer"
                  >
                    <p className="font-display text-sm uppercase tracking-wide text-[#F4F2EB] group-hover:text-[#D7FF00] transition-colors">
                      {company.name}
                    </p>
                    <p className="text-xs text-[#A5A5A0] truncate max-w-[230px]">
                      {company.tagline}
                    </p>
                  </button>
                </td>
                <td className={`${rowPad} font-mono text-xs text-[#F4F2EB]`}>
                  {company.industry}
                </td>
                <td className={`${rowPad} text-xs text-[#A5A5A0]`}>{company.location}</td>
                <td className={rowPad}>
                  <span
                    className={`font-mono text-[11px] ${
                      company.hasCareersPage ? 'text-[#F4F2EB]' : 'text-[#A5A5A0]'
                    }`}
                  >
                    {company.hasCareersPage ? company.hiringStatus : 'None Found'}
                  </span>
                </td>
                <td className={rowPad}>
                  <span
                    className={`font-mono text-[11px] uppercase ${
                      company.hasPublicContact ? 'text-[#D7FF00]' : 'text-[#A5A5A0]'
                    }`}
                  >
                    {company.hasPublicContact ? 'Available' : 'Not Listed'}
                  </span>
                </td>
                <td className={`${rowPad} font-mono text-xs text-[#A5A5A0]`}>
                  {formatDate(company.discoveryDate)}
                </td>
                <td className={rowPad}>
                  <StatusBadge status={company.enrichmentStatus} />
                </td>
                <td className={`${rowPad} text-right`}>
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleSave(company.id)}
                      title={isSaved ? 'Remove bookmark' : 'Bookmark startup'}
                      className={`p-1.5 border cursor-pointer ${
                        isSaved
                          ? 'border-[#D7FF00] text-[#D7FF00]'
                          : 'border-[#353535] text-[#A5A5A0] hover:text-[#F4F2EB]'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#D7FF00]' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onInspectDrawer(company)}
                      title="Quick preview drawer"
                      className="p-1.5 border border-[#353535] text-[#A5A5A0] hover:text-[#F4F2EB] hover:border-[#F4F2EB] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/app/companies/${company.id}`)}
                      title="Open intelligence profile"
                      className="p-1.5 border border-[#353535] text-[#D7FF00] hover:bg-[#D7FF00] hover:text-[#0B0B0B] cursor-pointer"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
