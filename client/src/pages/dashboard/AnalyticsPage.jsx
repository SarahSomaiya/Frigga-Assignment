import { Sparkles, Globe, Mail, CheckCircle2 } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { MetricCard } from '../../components/dashboard/MetricCard';
import { DiscoveryTrendChart } from '../../components/charts/DiscoveryTrendChart';
import { DistributionBarChart } from '../../components/charts/DistributionBarChart';
import { HorizontalBreakdownChart } from '../../components/charts/HorizontalBreakdownChart';
import { RateComparisonChart } from '../../components/charts/RateComparisonChart';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';

export function AnalyticsPage() {
  const { analyticsOverview, workspaceLoading, refreshWorkspace } = useAppState();

  if (workspaceLoading && !analyticsOverview) {
    return (
      <div className="py-16 flex justify-center">
        <LoadingSpinner label="Computing database analytics" />
      </div>
    );
  }

  if (!analyticsOverview) {
    return (
      <EmptyState
        title="Analytics data unavailable"
        description="Connect to the VentureRadar API to load database-driven analytics."
        actionLabel="Retry"
        onAction={refreshWorkspace}
      />
    );
  }

  const {
    kpis,
    rates,
    discoveryActivity = [],
    outreachStats = [],
    industryDistribution = [],
    countryDistribution = [],
    technologyDistribution = [],
  } = analyticsOverview;

  return (
    <div className="space-y-8">
      <div className="border-b border-[#353535] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00]">
            MongoDB Aggregation Pipeline · Live Metrics
          </p>
          <h2 className="font-display font-light text-2xl uppercase tracking-tight text-[#F4F2EB] mt-1">
            Discovery, Enrichment &amp; Outreach Analytics
          </h2>
        </div>
        <span className="px-3 py-1 border border-[#353535] bg-[#151515] font-mono text-[10px] uppercase tracking-wider text-[#D7FF00]">
          Database-Driven
        </span>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          code="RATE / 01"
          label="Enrichment Success Rate"
          value={`${rates.enrichmentRate}%`}
          sublabel={`${rates.partialRate}% partial enrichment`}
          icon={Sparkles}
          accent
        />
        <MetricCard
          code="RATE / 02"
          label="Contact Discovery Rate"
          value={`${rates.contactRate}%`}
          sublabel={`${kpis.availablePublicContacts} startups with contacts`}
          icon={Mail}
        />
        <MetricCard
          code="RATE / 03"
          label="Careers Page Detection"
          value={`${rates.careersRate}%`}
          sublabel={`${kpis.careersPagesCount} portals indexed`}
          icon={CheckCircle2}
        />
        <MetricCard
          code="RATE / 04"
          label="Saved Outreach Drafts"
          value={kpis.outreachDraftsCount}
          sublabel={`${kpis.savedCompaniesCount} bookmarked startups`}
          icon={Globe}
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 border border-[#353535] bg-[#151515] p-6">
          <div className="border-b border-[#353535] pb-3 mb-5 flex items-center justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D7FF00]">
                01 / Trajectory
              </p>
              <h3 className="font-display text-base uppercase text-[#F4F2EB] mt-0.5">
                Startup Discovery Activity
              </h3>
            </div>
            <span className="font-mono text-[10px] text-[#A5A5A0]">By Discovery Date</span>
          </div>
          {discoveryActivity.length === 0 ? (
            <p className="text-xs text-[#A5A5A0] py-16 text-center">No discovery records yet.</p>
          ) : (
            <DiscoveryTrendChart data={discoveryActivity} height={270} />
          )}
        </div>

        <div className="lg:col-span-5 border border-[#353535] bg-[#151515] p-6">
          <div className="border-b border-[#353535] pb-3 mb-5 flex items-center justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D7FF00]">
                02 / Outreach Studio
              </p>
              <h3 className="font-display text-base uppercase text-[#F4F2EB] mt-0.5">
                Outreach Draft Statistics
              </h3>
            </div>
            <span className="font-mono text-[10px] text-[#A5A5A0]">By Purpose</span>
          </div>
          {outreachStats.length === 0 ? (
            <p className="text-xs text-[#A5A5A0] py-16 text-center">No outreach drafts created yet.</p>
          ) : (
            <RateComparisonChart data={outreachStats} height={270} />
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 border border-[#353535] bg-[#151515] p-6">
          <div className="border-b border-[#353535] pb-3 mb-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D7FF00]">
              03 / Sectors
            </p>
            <h3 className="font-display text-base uppercase text-[#F4F2EB] mt-0.5">
              Industry Distribution
            </h3>
          </div>
          {industryDistribution.length === 0 ? (
            <p className="text-xs text-[#A5A5A0] py-14 text-center">No data available.</p>
          ) : (
            <DistributionBarChart data={industryDistribution} height={260} />
          )}
        </div>

        <div className="lg:col-span-4 border border-[#353535] bg-[#151515] p-6">
          <div className="border-b border-[#353535] pb-3 mb-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D7FF00]">
              04 / Geography
            </p>
            <h3 className="font-display text-base uppercase text-[#F4F2EB] mt-0.5">
              Country Distribution
            </h3>
          </div>
          {countryDistribution.length === 0 ? (
            <p className="text-xs text-[#A5A5A0] py-14 text-center">No data available.</p>
          ) : (
            <HorizontalBreakdownChart data={countryDistribution} height={260} />
          )}
        </div>

        <div className="lg:col-span-4 border border-[#353535] bg-[#151515] p-6">
          <div className="border-b border-[#353535] pb-3 mb-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D7FF00]">
              05 / Stack Signals
            </p>
            <h3 className="font-display text-base uppercase text-[#F4F2EB] mt-0.5">
              Technology Distribution
            </h3>
          </div>
          {technologyDistribution.length === 0 ? (
            <p className="text-xs text-[#A5A5A0] py-14 text-center">No data available.</p>
          ) : (
            <HorizontalBreakdownChart data={technologyDistribution} height={260} />
          )}
        </div>
      </section>
    </div>
  );
}
