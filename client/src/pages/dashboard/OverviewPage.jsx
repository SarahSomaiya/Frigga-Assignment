import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Radar,
  Sparkles,
  Briefcase,
  Bookmark,
  Mail,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../context/ToastContext';
import { MetricCard } from '../../components/dashboard/MetricCard';
import { QuickActions } from '../../components/dashboard/QuickActions';
import { RecentActivityList } from '../../components/dashboard/RecentActivityList';
import { DiscoveryTrendChart } from '../../components/charts/DiscoveryTrendChart';
import { DistributionBarChart } from '../../components/charts/DistributionBarChart';
import { StartupCard } from '../../components/startups/StartupCard';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export function OverviewPage() {
  const { user } = useAuth();
  const {
    startups,
    savedIds,
    analyticsOverview,
    activities,
    workspaceLoading,
    toggleSaveStartup,
  } = useAppState();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const kpis = analyticsOverview?.kpis || {
    totalStartups: startups.length,
    newThisWeek: 0,
    enrichedStartups: 0,
    careersPagesCount: 0,
    savedCompaniesCount: savedIds.length,
    outreachDraftsCount: 0,
  };
  const rates = analyticsOverview?.rates || { enrichmentRate: 0 };
  const discoveryActivity = analyticsOverview?.discoveryActivity || [];
  const industryDistribution = analyticsOverview?.industryDistribution || [];

  const recentStartups = useMemo(
    () => (analyticsOverview?.recentStartups?.length ? analyticsOverview.recentStartups : startups.slice(0, 3)),
    [analyticsOverview, startups]
  );

  const handleToggleSave = async (id) => {
    try {
      const added = await toggleSaveStartup(id);
      addToast({
        title: added ? 'Startup bookmarked' : 'Bookmark removed',
        type: added ? 'success' : 'info',
      });
    } catch (err) {
      addToast({
        title: 'Bookmark failed',
        description: err.message,
        type: 'error',
      });
    }
  };

  if (workspaceLoading && !analyticsOverview) {
    return (
      <div className="py-16 flex justify-center">
        <LoadingSpinner label="Loading workspace telemetry" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="border border-[#353535] bg-[#151515] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00]">
            01 / INTELLIGENCE COMMAND · MONGODB WORKSPACE
          </p>
          <h2 className="font-display font-light text-2xl sm:text-4xl uppercase tracking-tight text-[#F4F2EB]">
            WELCOME BACK, {user?.fullName || user?.name || 'EXPLORER'}.
          </h2>
          <p className="text-sm text-[#A5A5A0] max-w-2xl">
            Monitor emerging AI companies, verify enrichment provenance, and move directly from
            technical intelligence to personalized outreach.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Button variant="secondary" onClick={() => navigate('/app/database')}>
            Open Registry
          </Button>
          <Button onClick={() => navigate('/app/discover')}>
            <Radar className="w-4 h-4" />
            Discover Now
          </Button>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <MetricCard
          code="KPI / 01"
          label="Total Discovered"
          value={kpis.totalStartups}
          sublabel="Shared MongoDB index"
          icon={Radar}
          accent
        />
        <MetricCard
          code="KPI / 02"
          label="New This Week"
          value={kpis.newThisWeek}
          sublabel="Past 7 days"
          icon={TrendingUp}
        />
        <MetricCard
          code="KPI / 03"
          label="Enriched Profiles"
          value={kpis.enrichedStartups}
          sublabel={`${rates.enrichmentRate}% completion`}
          icon={Sparkles}
        />
        <MetricCard
          code="KPI / 04"
          label="Careers Found"
          value={kpis.careersPagesCount}
          sublabel="Detected portals"
          icon={Briefcase}
        />
        <MetricCard
          code="KPI / 05"
          label="Saved Companies"
          value={kpis.savedCompaniesCount}
          sublabel="Your shortlist"
          icon={Bookmark}
        />
        <MetricCard
          code="KPI / 06"
          label="Outreach Drafts"
          value={kpis.outreachDraftsCount}
          sublabel="Persisted drafts"
          icon={Mail}
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 border border-[#353535] bg-[#151515] p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[#353535] pb-3 mb-5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00]">
                Discovery Activity
              </p>
              <h3 className="font-display text-base uppercase tracking-wide text-[#F4F2EB] mt-0.5">
                Discovered vs. Enriched Startups
              </h3>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#A5A5A0]">
              Database Aggregates
            </span>
          </div>
          {discoveryActivity.length === 0 ? (
            <p className="text-xs text-[#A5A5A0] py-12 text-center">
              No discovery activity recorded yet. Run Startup Discovery to populate trends.
            </p>
          ) : (
            <DiscoveryTrendChart data={discoveryActivity} height={255} />
          )}
        </div>

        <div className="lg:col-span-5 border border-[#353535] bg-[#151515] p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[#353535] pb-3 mb-5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00]">
                Sector Spread
              </p>
              <h3 className="font-display text-base uppercase tracking-wide text-[#F4F2EB] mt-0.5">
                Industry Distribution
              </h3>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#A5A5A0]">
              {industryDistribution.length} Sectors
            </span>
          </div>
          {industryDistribution.length === 0 ? (
            <p className="text-xs text-[#A5A5A0] py-12 text-center">
              No industry distribution data available yet.
            </p>
          ) : (
            <DistributionBarChart data={industryDistribution} height={255} />
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5">
          <QuickActions />
        </div>
        <div className="lg:col-span-7">
          {activities.length === 0 ? (
            <div className="border border-[#353535] bg-[#151515] p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#A5A5A0] border-b border-[#353535] pb-3 mb-4">
                Recent Discovery Runs
              </p>
              <p className="text-xs text-[#A5A5A0]">
                No discovery runs logged yet. Launch a scan in Discover Startups.
              </p>
            </div>
          ) : (
            <RecentActivityList activities={activities} />
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#353535] pb-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00]">
              Latest Signals
            </p>
            <h3 className="font-display text-lg uppercase tracking-wide text-[#F4F2EB]">
              Recently Discovered Startups
            </h3>
          </div>
          <button
            type="button"
            onClick={() => navigate('/app/database')}
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#D7FF00] hover:underline cursor-pointer"
          >
            View All ({kpis.totalStartups})
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentStartups.length === 0 ? (
          <EmptyState
            title="No startups indexed yet"
            description="Run your first Tavily startup discovery scan to populate the shared MongoDB startup database."
            actionLabel="Open Discovery"
            onAction={() => navigate('/app/discover')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {recentStartups.map((startup) => (
              <StartupCard
                key={startup.id}
                startup={startup}
                isSaved={savedIds.includes(startup.id)}
                onToggleSave={handleToggleSave}
                showOutreachAction
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
