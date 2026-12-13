import { useState, useEffect } from 'react';
import { Info, AlertCircle } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../context/ToastContext';
import { startupService } from '../../services/startupService';
import { DiscoveryConfigPanel } from '../../components/discovery/DiscoveryConfigPanel';
import { DiscoveryProgress } from '../../components/discovery/DiscoveryProgress';
import { StartupCard } from '../../components/startups/StartupCard';
import { EmptyState } from '../../components/common/EmptyState';

const DEFAULT_CONFIG = {
  query: '',
  industry: 'All',
  country: 'All',
  technologies: [],
  dateWindow: 'all',
};

export function DiscoverStartupsPage() {
  const { startups, savedIds, toggleSaveStartup, runDiscovery } = useAppState();
  const { addToast } = useToast();

  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [isRunning, setIsRunning] = useState(false);
  const [progressStep, setProgressStep] = useState(0);
  const [results, setResults] = useState(() => startups.slice(0, 6));
  const [lastRunSummary, setLastRunSummary] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [recentRuns, setRecentRuns] = useState([]);

  useEffect(() => {
    if (!lastRunSummary) {
      setResults(startups.slice(0, 6));
    }
  }, [startups, lastRunSummary]);

  useEffect(() => {
    startupService
      .getDiscoveryRuns({ limit: 4 })
      .then((res) => setRecentRuns(res.items || []))
      .catch(() => {});
  }, []);

  const handleDiscover = async () => {
    setIsRunning(true);
    setErrorMessage('');
    setProgressStep(1);

    const t2 = setTimeout(() => setProgressStep(2), 500);
    const t3 = setTimeout(() => setProgressStep(3), 1200);
    const t4 = setTimeout(() => setProgressStep(4), 2200);

    try {
      const response = await runDiscovery({
        query: config.query,
        industry: config.industry,
        country: config.country,
        technologies: config.technologies,
        enrichDiscovered: true,
        maxResults: 12,
      });

      setLastRunSummary(response.run);
      setResults(response.startups || []);
      const runsRes = await startupService.getDiscoveryRuns({ limit: 4 });
      setRecentRuns(runsRes.items || []);

      addToast({
        title: `Discovery run ${response.run.status}`,
        description: `Found ${response.run.startupsFound}, added ${response.run.startupsAdded}, skipped ${response.run.startupsSkipped} duplicates.`,
        type: response.run.status === 'failed' ? 'error' : 'success',
      });
    } catch (err) {
      setErrorMessage(err.message || 'Discovery run failed.');
      addToast({
        title: 'Discovery failed',
        description: err.message,
        type: 'error',
      });
    } finally {
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      setIsRunning(false);
      setProgressStep(0);
    }
  };

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG);
    setLastRunSummary(null);
    setErrorMessage('');
    setResults(startups.slice(0, 6));
  };

  const handleToggleSave = async (id) => {
    try {
      const added = await toggleSaveStartup(id);
      addToast({
        title: added ? 'Startup added to Saved Companies' : 'Removed from Saved Companies',
        type: added ? 'success' : 'info',
      });
    } catch (err) {
      addToast({ title: 'Bookmark failed', description: err.message, type: 'error' });
    }
  };

  return (
    <div className="space-y-8">
      <div className="border border-[#353535] bg-[#151515] p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-[#D7FF00] shrink-0 mt-0.5" />
        <p className="text-xs text-[#F4F2EB]/90 leading-relaxed">
          <span className="font-mono uppercase tracking-wider text-[#D7FF00] mr-2">
            Live Discovery Pipeline:
          </span>
          Clicking <strong>Discover Now</strong> dispatches targeted search queries through the
          Express backend to Tavily, deduplicates company domains in MongoDB, and enriches public
          websites via Playwright.
        </p>
      </div>

      <DiscoveryConfigPanel
        config={config}
        onChange={setConfig}
        onDiscover={handleDiscover}
        onReset={handleReset}
        isRunning={isRunning}
      />

      <DiscoveryProgress currentStep={progressStep} />

      {errorMessage && (
        <div className="border border-[#ff6b6b]/50 bg-[#2a1515] p-4 flex items-start gap-3 text-xs text-[#ff9b9b]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {lastRunSummary && (
        <div className="border border-[#353535] bg-[#151515] p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-xs">
          <div>
            <p className="text-[10px] uppercase text-[#A5A5A0]">Run Status</p>
            <p className="text-[#D7FF00] uppercase mt-1">{lastRunSummary.status}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase text-[#A5A5A0]">Found</p>
            <p className="text-[#F4F2EB] mt-1">{lastRunSummary.startupsFound}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase text-[#A5A5A0]">Added to DB</p>
            <p className="text-[#D7FF00] mt-1">{lastRunSummary.startupsAdded}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase text-[#A5A5A0]">Duplicates Skipped</p>
            <p className="text-[#F4F2EB] mt-1">{lastRunSummary.startupsSkipped}</p>
          </div>
        </div>
      )}

      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#353535]">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00]">
              {lastRunSummary ? 'Latest Discovery Output' : 'Recently Indexed Startups'}
            </p>
            <h3 className="font-display text-lg uppercase tracking-wide text-[#F4F2EB]">
              Discovered Startup Candidates ({results.length})
            </h3>
          </div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#A5A5A0]">
            {config.industry !== 'All' ? config.industry : 'All Sectors'} ·{' '}
            {config.country !== 'All' ? config.country : 'Global'}
          </span>
        </div>

        {results.length === 0 ? (
          <EmptyState
            title="No startups returned for this view"
            description="Configure discovery filters and run Discover Now to query Tavily and persist qualified startups."
            actionLabel="Reset Filters"
            onAction={handleReset}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {results.map((startup) => (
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

      {recentRuns.length > 0 && (
        <section className="border border-[#353535] bg-[#151515] p-5 space-y-3">
          <h4 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#D7FF00]">
            Recent Discovery Run Logs
          </h4>
          <div className="divide-y divide-[#353535]">
            {recentRuns.map((run) => (
              <div
                key={run._id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs font-mono"
              >
                <span className="text-[#F4F2EB] uppercase">
                  {run.triggerType} · {run.status}
                </span>
                <span className="text-[#A5A5A0]">
                  +{run.startupsAdded} added / {run.startupsSkipped} skipped
                </span>
                <span className="text-[#A5A5A0]">
                  {run.startedAt ? new Date(run.startedAt).toLocaleString() : '—'}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
