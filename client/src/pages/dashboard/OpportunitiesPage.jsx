import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, Mail, ArrowUpRight, MapPin, Calendar } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';
import { opportunityService } from '../../services/opportunityService';
import { ROLE_CATEGORIES, OPPORTUNITY_STATUS_TYPES } from '../../constants/opportunityOptions';
import { SearchFilterBar } from '../../components/common/SearchFilterBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

export function OpportunitiesPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 220);
  const [roleCategory, setRoleCategory] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [items, setItems] = useState([]);
  const [breakdown, setBreakdown] = useState({ verified: 0, careers: 0, unconfirmed: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOpportunities = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await opportunityService.getOpportunities({
        search: debouncedSearch,
        roleCategory,
        verificationStatus: statusFilter,
        limit: 50,
      });
      setItems(res.items || []);
      setBreakdown(res.breakdown || { verified: 0, careers: 0, unconfirmed: 0 });
    } catch (err) {
      setError(err.message || 'Failed to load opportunities.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, roleCategory, statusFilter]);

  useEffect(() => {
    loadOpportunities();
  }, [loadOpportunities]);

  const handleReset = () => {
    setSearch('');
    setRoleCategory('All');
    setStatusFilter('All');
  };

  return (
    <div className="space-y-6">
      <div className="border border-[#353535] bg-[#151515] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00]">
            MongoDB Hiring Signals · Verified Provenance
          </p>
          <h2 className="font-display font-light text-2xl uppercase tracking-tight text-[#F4F2EB] mt-1">
            AI Career Opportunities &amp; Hiring Signals
          </h2>
          <p className="text-xs text-[#A5A5A0] mt-1">
            Distinguishes verified job postings from general careers portals and unconfirmed
            hiring signals.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0">
          <div className="border border-[#353535] bg-[#0B0B0B] px-4 py-2.5">
            <p className="font-display text-xl text-[#D7FF00]">{breakdown.verified}</p>
            <p className="font-mono text-[10px] uppercase text-[#A5A5A0]">Verified Roles</p>
          </div>
          <div className="border border-[#353535] bg-[#0B0B0B] px-4 py-2.5">
            <p className="font-display text-xl text-[#F4F2EB]">{breakdown.careers}</p>
            <p className="font-mono text-[10px] uppercase text-[#A5A5A0]">Careers Pages</p>
          </div>
          <div className="border border-[#353535] bg-[#0B0B0B] px-4 py-2.5">
            <p className="font-display text-xl text-[#A5A5A0]">{breakdown.unconfirmed}</p>
            <p className="font-mono text-[10px] uppercase text-[#A5A5A0]">Unconfirmed</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {['All', ...ROLE_CATEGORIES].map((role) => {
          const active = roleCategory === role;
          return (
            <button
              key={role}
              type="button"
              onClick={() => setRoleCategory(role)}
              className={`px-3 py-1.5 border font-mono text-[11px] uppercase tracking-wider cursor-pointer transition-colors ${
                active
                  ? 'border-[#D7FF00] bg-[#D7FF00] text-[#0B0B0B] font-medium'
                  : 'border-[#353535] bg-[#151515] text-[#A5A5A0] hover:text-[#F4F2EB]'
              }`}
            >
              {role}
            </button>
          );
        })}
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search role titles, descriptions, or locations..."
        filters={[
          {
            label: 'Role',
            value: roleCategory,
            options: ROLE_CATEGORIES,
            onChange: setRoleCategory,
          },
          {
            label: 'Signal',
            value: statusFilter,
            options: OPPORTUNITY_STATUS_TYPES,
            onChange: setStatusFilter,
          },
        ]}
        onReset={handleReset}
      />

      {loading ? (
        <div className="py-16 flex justify-center">
          <LoadingSpinner label="Loading career signals" />
        </div>
      ) : error ? (
        <EmptyState
          title="Unable to load opportunities"
          description={error}
          actionLabel="Retry"
          onAction={loadOpportunities}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="No career opportunities indexed yet"
          description="Discover and enrich startups in Discover Startups to extract verified careers pages and hiring signals."
          actionLabel="Reset Filters"
          onAction={handleReset}
        />
      ) : (
        <div className="space-y-3">
          {items.map((opp) => (
            <article
              key={opp.id}
              className="border border-[#353535] bg-[#151515] hover:border-[#A5A5A0] transition-colors p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-2.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={opp.opportunityStatus} />
                  <Badge variant="neutral">{opp.roleCategory}</Badge>
                  <Badge variant="light">{opp.employmentType}</Badge>
                </div>

                <div>
                  <h3 className="font-display text-lg uppercase tracking-wide text-[#F4F2EB]">
                    {opp.roleTitle}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-[#A5A5A0]">
                    {opp.startupId && (
                      <button
                        type="button"
                        onClick={() => navigate(`/app/companies/${opp.startupId}`)}
                        className="font-mono uppercase text-[#D7FF00] hover:underline cursor-pointer"
                      >
                        {opp.startupName || 'View Startup'}
                      </button>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {opp.location}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                      <Calendar className="w-3 h-3" />
                      {formatDate(opp.dateDiscovered)}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[#A5A5A0] leading-relaxed max-w-3xl">
                  {opp.summary}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {opp.stack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 border border-[#353535] bg-[#0B0B0B] font-mono text-[10px] text-[#A5A5A0]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap lg:flex-col items-stretch sm:items-end justify-end gap-2 shrink-0">
                <a
                  href={opp.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 border border-[#353535] bg-[#0B0B0B] font-mono text-[10px] uppercase tracking-wider text-[#F4F2EB] hover:border-[#F4F2EB]"
                >
                  Source URL
                  <ExternalLink className="w-3 h-3" />
                </a>

                {opp.startupId && (
                  <button
                    type="button"
                    onClick={() => navigate(`/app/outreach?company=${opp.startupId}`)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 border border-[#D7FF00] bg-[#D7FF00] font-mono text-[10px] uppercase tracking-wider text-[#0B0B0B] font-medium hover:bg-[#e5ff52] cursor-pointer"
                  >
                    <Mail className="w-3 h-3" />
                    Draft Outreach
                  </button>
                )}

                {opp.startupId && (
                  <button
                    type="button"
                    onClick={() => navigate(`/app/companies/${opp.startupId}`)}
                    className="inline-flex items-center justify-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#A5A5A0] hover:text-[#D7FF00] pt-1 cursor-pointer"
                  >
                    Company Profile
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
