import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Trash2, Mail, ArrowUpRight, MapPin } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../context/ToastContext';
import { useDebounce } from '../../hooks/useDebounce';
import { INDUSTRIES } from '../../constants/startupOptions';
import { SearchFilterBar } from '../../components/common/SearchFilterBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { Button } from '../../components/common/Button';

export function SavedCompaniesPage() {
  const {
    savedStartups,
    toggleSaveStartup,
    workspaceLoading,
    workspaceError,
    refreshWorkspace,
  } = useAppState();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 180);
  const [industry, setIndustry] = useState('All');
  const [confirmTarget, setConfirmTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return savedStartups.filter((s) => {
      if (industry !== 'All' && s.industry !== industry) return false;
      if (q) {
        const hay = `${s.name} ${s.tagline} ${s.location} ${s.technologies.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [savedStartups, debouncedSearch, industry]);

  const handleConfirmRemove = async () => {
    if (!confirmTarget) return;
    try {
      await toggleSaveStartup(confirmTarget.id);
      addToast({
        title: 'Bookmark removed',
        description: `${confirmTarget.name} removed from Saved Companies.`,
        type: 'info',
      });
    } catch (err) {
      addToast({ title: 'Remove failed', description: err.message, type: 'error' });
    } finally {
      setConfirmTarget(null);
    }
  };

  if (workspaceLoading && savedStartups.length === 0) {
    return (
      <div className="py-16 flex justify-center">
        <LoadingSpinner label="Loading saved companies" />
      </div>
    );
  }

  if (workspaceError && savedStartups.length === 0) {
    return (
      <EmptyState
        icon={Bookmark}
        title="Unable to load saved companies"
        description={workspaceError}
        actionLabel="Retry"
        onAction={refreshWorkspace}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#353535] pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00]">
            Shortlist · {savedStartups.length} Bookmarked Startups
          </p>
          <h2 className="font-display font-light text-2xl uppercase tracking-tight text-[#F4F2EB] mt-1">
            Saved Companies
          </h2>
        </div>

        <Button variant="secondary" size="sm" onClick={() => navigate('/app/discover')}>
          Discover More Startups
        </Button>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search your saved startups..."
        filters={[
          {
            label: 'Industry',
            value: industry,
            options: INDUSTRIES,
            onChange: setIndustry,
          },
        ]}
        onReset={() => {
          setSearch('');
          setIndustry('All');
        }}
      />

      {savedStartups.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No companies bookmarked yet"
          description="Bookmark startups from Startup Discovery or the Startup Database to build your personalized outreach shortlist."
          actionLabel="Explore Startup Database"
          onAction={() => navigate('/app/database')}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved companies match your filter"
          description="Adjust your search query or industry filter to view your shortlisted startups."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setIndustry('All');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((company) => (
            <article
              key={company.id}
              className="border border-[#353535] bg-[#151515] p-5 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="lime">{company.industry}</Badge>
                    <StatusBadge status={company.hiringStatus} />
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmTarget(company)}
                    aria-label={`Remove ${company.name} bookmark`}
                    className="p-2 border border-[#353535] bg-[#0B0B0B] text-[#A5A5A0] hover:text-[#ff6b6b] hover:border-[#ff6b6b] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <h3 className="font-display text-xl uppercase text-[#F4F2EB]">
                    {company.name}
                  </h3>
                  <p className="text-xs text-[#A5A5A0] mt-1 inline-flex items-center gap-1.5">
                    <MapPin className="w-3 h-3 text-[#D7FF00]" />
                    {company.location}
                  </p>
                  <p className="text-xs text-[#F4F2EB]/90 mt-2 leading-relaxed">
                    {company.tagline}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {company.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 border border-[#353535] bg-[#0B0B0B] font-mono text-[10px] text-[#A5A5A0]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#353535] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`/app/outreach?company=${company.id}`)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#D7FF00] bg-[#D7FF00] font-mono text-[10px] uppercase tracking-wider text-[#0B0B0B] font-medium hover:bg-[#e5ff52] cursor-pointer"
                >
                  <Mail className="w-3 h-3" />
                  Outreach
                </button>

                <button
                  type="button"
                  onClick={() => navigate(`/app/companies/${company.id}`)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#353535] bg-[#0B0B0B] font-mono text-[10px] uppercase tracking-wider text-[#F4F2EB] hover:border-[#D7FF00] hover:text-[#D7FF00] cursor-pointer"
                >
                  Profile
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(confirmTarget)}
        title="Remove Saved Startup"
        description={`Remove ${confirmTarget?.name || ''} from your Saved Companies shortlist?`}
        confirmLabel="Remove"
        onConfirm={handleConfirmRemove}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}
