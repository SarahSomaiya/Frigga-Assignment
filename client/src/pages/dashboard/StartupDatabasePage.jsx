import { useState, useEffect, useCallback } from 'react';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../context/ToastContext';
import { useDebounce } from '../../hooks/useDebounce';
import { startupService } from '../../services/startupService';
import { INDUSTRIES, COUNTRIES } from '../../constants/startupOptions';
import { SearchFilterBar } from '../../components/common/SearchFilterBar';
import { StartupTable } from '../../components/startups/StartupTable';
import { StartupDrawer } from '../../components/startups/StartupDrawer';
import { Pagination } from '../../components/common/Pagination';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

const PAGE_SIZE = 10;

export function StartupDatabasePage() {
  const { savedIds, toggleSaveStartup, settings } = useAppState();
  const { addToast } = useToast();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 220);
  const [industry, setIndustry] = useState('All');
  const [country, setCountry] = useState('All');
  const [careersFilter, setCareersFilter] = useState('All');
  const [contactFilter, setContactFilter] = useState('All');
  const [sortField, setSortField] = useState('discoveredAt');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);

  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [drawerStartup, setDrawerStartup] = useState(null);

  const fetchStartups = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await startupService.getStartups({
        search: debouncedSearch,
        industry,
        country,
        careers: careersFilter,
        contact: contactFilter,
        sortField,
        sortOrder: sortDirection,
        page: currentPage,
        limit: PAGE_SIZE,
      });
      setRows(res.items);
      setPagination(res.pagination);
    } catch (err) {
      setError(err.message || 'Failed to load startup database.');
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearch,
    industry,
    country,
    careersFilter,
    contactFilter,
    sortField,
    sortDirection,
    currentPage,
  ]);

  useEffect(() => {
    fetchStartups();
  }, [fetchStartups]);

  const handleSort = (field) => {
    const mappedField = field === 'discoveryDate' ? 'discoveredAt' : field;
    if (sortField === mappedField) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(mappedField);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const handleReset = () => {
    setSearch('');
    setIndustry('All');
    setCountry('All');
    setCareersFilter('All');
    setContactFilter('All');
    setCurrentPage(1);
  };

  const handleToggleSave = async (id) => {
    try {
      const added = await toggleSaveStartup(id);
      addToast({
        title: added ? 'Startup saved' : 'Removed from Saved Companies',
        type: added ? 'success' : 'info',
      });
    } catch (err) {
      addToast({ title: 'Bookmark error', description: err.message, type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#353535] pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00]">
            MongoDB Registry · {pagination.total} Matching Companies
          </p>
          <h2 className="font-display font-light text-2xl uppercase tracking-tight text-[#F4F2EB] mt-1">
            Structured Startup Intelligence Table
          </h2>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A5A5A0]">
          Click any row to open Intelligence Dossier or Preview Drawer
        </span>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setCurrentPage(1);
        }}
        searchPlaceholder="Search startups by name, domain, technology, or location..."
        filters={[
          {
            label: 'Industry',
            value: industry,
            options: INDUSTRIES,
            onChange: (v) => {
              setIndustry(v);
              setCurrentPage(1);
            },
          },
          {
            label: 'Country',
            value: country,
            options: COUNTRIES,
            onChange: (v) => {
              setCountry(v);
              setCurrentPage(1);
            },
          },
          {
            label: 'Careers',
            value: careersFilter,
            options: ['Available', 'None'],
            onChange: (v) => {
              setCareersFilter(v);
              setCurrentPage(1);
            },
          },
          {
            label: 'Contact',
            value: contactFilter,
            options: ['Available', 'Not Listed'],
            onChange: (v) => {
              setContactFilter(v);
              setCurrentPage(1);
            },
          },
        ]}
        onReset={handleReset}
      />

      {loading ? (
        <div className="py-16 flex justify-center">
          <LoadingSpinner label="Querying startup registry" />
        </div>
      ) : error ? (
        <EmptyState
          title="Unable to load startup database"
          description={error}
          actionLabel="Retry"
          onAction={fetchStartups}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No startups match these filters"
          description="Clear active filters or run a discovery scan in Discover Startups to populate the database."
          actionLabel="Clear Filters"
          onAction={handleReset}
        />
      ) : (
        <>
          <StartupTable
            startups={rows}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onInspectDrawer={setDrawerStartup}
            sortField={sortField === 'discoveredAt' ? 'discoveryDate' : sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
            compact={settings.compactTables}
          />
          <Pagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </>
      )}

      <StartupDrawer
        startup={drawerStartup}
        isSaved={drawerStartup ? savedIds.includes(drawerStartup.id) : false}
        onToggleSave={handleToggleSave}
        onClose={() => setDrawerStartup(null)}
      />
    </div>
  );
}
