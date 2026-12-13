import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Mail,
  Globe,
  Briefcase,
  MapPin,
  ExternalLink,
  Layers,
  RefreshCw,
  FileText,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { useToast } from '../../context/ToastContext';
import { startupService } from '../../services/startupService';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/formatters';

export function CompanyIntelligencePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { savedIds, toggleSaveStartup, enrichStartup } = useAppState();
  const { addToast } = useToast();

  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enriching, setEnriching] = useState(false);
  const [error, setError] = useState('');

  const loadCompany = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await startupService.getStartupById(id);
      setCompany(data);
    } catch (err) {
      setError(err.message || 'Company profile could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadCompany();
  }, [loadCompany]);

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <LoadingSpinner label="Loading company intelligence" />
      </div>
    );
  }

  if (error || !company) {
    return (
      <EmptyState
        title="Company profile unavailable"
        description={error || 'This startup identifier does not exist in MongoDB.'}
        actionLabel="Return to Database"
        onAction={() => navigate('/app/database')}
      />
    );
  }

  const isSaved = savedIds.includes(company.id);
  const companyRoles = company.opportunities || [];

  const handleToggleSave = async () => {
    try {
      const added = await toggleSaveStartup(company.id);
      addToast({
        title: added ? `${company.name} saved` : `${company.name} removed from shortlist`,
        type: added ? 'success' : 'info',
      });
    } catch (err) {
      addToast({ title: 'Bookmark error', description: err.message, type: 'error' });
    }
  };

  const handleEnrichNow = async () => {
    setEnriching(true);
    try {
      const res = await enrichStartup(company.id);
      await loadCompany();
      addToast({
        title: res.error ? 'Enrichment finished with warnings' : 'Website enrichment completed',
        description: res.error || `Updated ${company.name} from public website metadata.`,
        type: res.error ? 'warning' : 'success',
      });
    } catch (err) {
      addToast({ title: 'Enrichment failed', description: err.message, type: 'error' });
    } finally {
      setEnriching(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/app/database"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#A5A5A0] hover:text-[#D7FF00]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Startup Database
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleEnrichNow} disabled={enriching}>
            <RefreshCw className={`w-3.5 h-3.5 ${enriching ? 'animate-spin' : ''}`} />
            {enriching ? 'Enriching...' : 'Enrich Website'}
          </Button>
          <Button variant="secondary" size="sm" onClick={handleToggleSave}>
            <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#D7FF00] text-[#D7FF00]' : ''}`} />
            {isSaved ? 'Bookmarked' : 'Save Startup'}
          </Button>
          <Button size="sm" onClick={() => navigate(`/app/outreach?company=${company.id}`)}>
            <Mail className="w-3.5 h-3.5" />
            Compose Outreach
          </Button>
        </div>
      </div>

      <section className="border border-[#353535] bg-[#151515] p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="lime">{company.industry}</Badge>
          <StatusBadge status={company.enrichmentStatus} />
          <Badge variant="neutral">{company.normalizedDomain}</Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-8 space-y-3">
            <h2 className="font-display font-light text-3xl sm:text-5xl uppercase tracking-tight text-[#F4F2EB]">
              {company.name}
            </h2>
            <p className="text-base sm:text-lg text-[#F4F2EB]/90">{company.tagline}</p>
          </div>

          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#353535] pt-4 lg:pt-0 lg:pl-6 space-y-2 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#A5A5A0]">LOCATION</span>
              <span className="text-[#F4F2EB] inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#D7FF00]" />
                {company.location}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#A5A5A0]">ENRICHMENT</span>
              <span className="text-[#F4F2EB]">{company.enrichmentStatus}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#A5A5A0]">INDEXED ON</span>
              <span className="text-[#F4F2EB]">{formatDate(company.discoveryDate)}</span>
            </div>
          </div>
        </div>

        {company.enrichmentError && (
          <div className="border border-[#614c1d] bg-[#2a2211] p-3 text-xs text-[#f5c451]">
            Last enrichment note: {company.enrichmentError}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          <section className="border border-[#353535] bg-[#151515] p-6 space-y-5">
            <div className="border-b border-[#353535] pb-3 flex items-center justify-between">
              <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-[#D7FF00]">
                01 / Company Overview &amp; Products
              </h3>
              <span className="font-mono text-[10px] text-[#A5A5A0]">
                {company.lastEnrichedAt
                  ? `Enriched ${formatDate(company.lastEnrichedAt)}`
                  : 'Not yet enriched'}
              </span>
            </div>

            <p className="text-sm text-[#F4F2EB]/90 leading-relaxed">{company.description}</p>

            {company.products?.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {company.products.map((product, idx) => (
                  <div
                    key={`${product.name}-${idx}`}
                    className="border border-[#353535] bg-[#0B0B0B] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-base uppercase text-[#F4F2EB]">
                        {product.name}
                      </span>
                      <span className="font-mono text-[10px] uppercase text-[#D7FF00]">
                        {product.category}
                      </span>
                    </div>
                    <p className="text-xs text-[#A5A5A0] leading-relaxed">{product.summary}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="border border-[#353535] bg-[#151515] p-6 space-y-4">
            <div className="border-b border-[#353535] pb-3 flex items-center justify-between">
              <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-[#D7FF00] inline-flex items-center gap-2">
                <Layers className="w-3.5 h-3.5" />
                02 / Technology Stack
              </h3>
              <span className="font-mono text-[10px] text-[#A5A5A0]">
                {company.technologies.length} Signals Detected
              </span>
            </div>

            {company.technologies.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {company.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-3.5 py-2 border border-[#353535] bg-[#0B0B0B] font-mono text-xs text-[#F4F2EB]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#A5A5A0]">No technology keywords extracted yet.</p>
            )}
          </section>

          <section className="border border-[#353535] bg-[#151515] p-6 space-y-4">
            <div className="border-b border-[#353535] pb-3 flex items-center justify-between">
              <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-[#D7FF00] inline-flex items-center gap-2">
                <Briefcase className="w-3.5 h-3.5" />
                03 / Career Information
              </h3>
              <StatusBadge status={company.hiringStatus} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border border-[#353535] bg-[#0B0B0B] p-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#A5A5A0]">
                  Careers Portal URL
                </p>
                <p className="text-xs text-[#F4F2EB] mt-1 font-mono break-all">
                  {company.careersUrl || 'No dedicated careers portal detected'}
                </p>
              </div>
              {company.careersUrl && (
                <a
                  href={company.careersUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#353535] font-mono text-[11px] uppercase text-[#D7FF00] hover:border-[#D7FF00]"
                >
                  Open Careers URL
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            {companyRoles.length > 0 ? (
              <div className="space-y-2.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#A5A5A0]">
                  Tracked Opportunities ({companyRoles.length})
                </p>
                {companyRoles.map((role) => (
                  <div
                    key={role.id}
                    className="border border-[#353535] bg-[#0B0B0B] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-display text-sm uppercase text-[#F4F2EB]">
                        {role.roleTitle}
                      </p>
                      <p className="text-xs text-[#A5A5A0] mt-1">
                        {role.employmentType} · Discovered {formatDate(role.dateDiscovered)}
                      </p>
                    </div>
                    <StatusBadge status={role.opportunityStatus} />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#A5A5A0]">
                No individual job listings verified yet. Use Outreach Studio to draft a direct
                inquiry.
              </p>
            )}
          </section>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <section className="border border-[#353535] bg-[#151515] p-6 space-y-4">
            <div className="border-b border-[#353535] pb-3">
              <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-[#D7FF00]">
                04 / Contact Information
              </h3>
            </div>

            <div className="space-y-3 text-xs">
              <div className="border border-[#353535] bg-[#0B0B0B] p-3">
                <p className="font-mono text-[10px] uppercase text-[#A5A5A0] mb-1">
                  Official Website
                </p>
                <a
                  href={company.website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#F4F2EB] hover:text-[#D7FF00] inline-flex items-center gap-1.5 font-mono break-all"
                >
                  <Globe className="w-3.5 h-3.5 shrink-0" />
                  {company.website}
                </a>
              </div>

              <div className="border border-[#353535] bg-[#0B0B0B] p-3">
                <p className="font-mono text-[10px] uppercase text-[#A5A5A0] mb-1">
                  Public Business Email
                </p>
                <p className="font-mono text-[#F4F2EB] break-all">
                  {company.contacts?.email || 'No public email discovered'}
                </p>
              </div>

              <div className="border border-[#353535] bg-[#0B0B0B] p-3">
                <p className="font-mono text-[10px] uppercase text-[#A5A5A0] mb-1">
                  Contact Page / Channel
                </p>
                <p className="font-mono text-[#F4F2EB] break-all">
                  {company.contactPageUrl || company.contacts?.generalChannel || 'Unavailable'}
                </p>
              </div>

              <div className="border border-[#353535] bg-[#0B0B0B] p-3 space-y-2">
                <p className="font-mono text-[10px] uppercase text-[#A5A5A0]">Social Channels</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(company.contacts?.social || {}).map(([net, url]) => (
                    <a
                      key={net}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 border border-[#353535] font-mono text-[10px] uppercase text-[#F4F2EB] hover:border-[#D7FF00] hover:text-[#D7FF00]"
                    >
                      {net} ↗
                    </a>
                  ))}
                  {Object.keys(company.contacts?.social || {}).length === 0 && (
                    <span className="text-[#A5A5A0]">None indexed</span>
                  )}
                </div>
              </div>
            </div>
          </section>

          <section className="border border-[#353535] bg-[#151515] p-6 space-y-4">
            <div className="border-b border-[#353535] pb-3 flex items-center justify-between">
              <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-[#D7FF00] inline-flex items-center gap-2">
                <FileText className="w-3.5 h-3.5" />
                05 / Research Sources
              </h3>
            </div>

            <div className="space-y-3">
              {(company.provenance || []).map((source, idx) => (
                <div
                  key={`${source.url}-${idx}`}
                  className="border border-[#353535] bg-[#0B0B0B] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase">
                    <span className="text-[#D7FF00]">{source.sourceType}</span>
                    <span className="text-[#A5A5A0]">{source.capturedAt}</span>
                  </div>
                  <p className="text-xs font-medium text-[#F4F2EB]">{source.title}</p>
                  {source.snippet && (
                    <p className="text-[11px] text-[#A5A5A0] leading-relaxed">
                      &ldquo;{source.snippet}&rdquo;
                    </p>
                  )}
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[10px] text-[#A5A5A0] hover:text-[#F4F2EB] break-all"
                  >
                    {source.url}
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
