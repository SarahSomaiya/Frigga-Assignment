const NON_COMPANY_DOMAINS = new Set([
  'linkedin.com',
  'github.com',
  'twitter.com',
  'x.com',
  'youtube.com',
  'medium.com',
  'substack.com',
  'techcrunch.com',
  'crunchbase.com',
  'pitchbook.com',
  'forbes.com',
  'bloomberg.com',
  'reuters.com',
  'wikipedia.org',
  'ycombinator.com',
  'news.ycombinator.com',
  'producthunt.com',
  'reddit.com',
  'facebook.com',
  'instagram.com',
  'tiktok.com',
  'angel.co',
  'wellfound.com',
  'glassdoor.com',
  'indeed.com',
  'lever.co',
  'greenhouse.io',
  'ashbyhq.com',
  'arxiv.org',
  'huggingface.co',
]);

export function normalizeDomain(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  try {
    const withProtocol = /^https?:\/\//i.test(rawUrl.trim())
      ? rawUrl.trim()
      : `https://${rawUrl.trim()}`;
    const parsed = new URL(withProtocol);
    let hostname = parsed.hostname.toLowerCase();
    if (hostname.startsWith('www.')) {
      hostname = hostname.slice(4);
    }
    return hostname;
  } catch {
    return '';
  }
}

export function extractRootWebsite(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  try {
    const withProtocol = /^https?:\/\//i.test(rawUrl.trim())
      ? rawUrl.trim()
      : `https://${rawUrl.trim()}`;
    const parsed = new URL(withProtocol);
    if (!['http:', 'https:'].includes(parsed.protocol)) return '';
    return `${parsed.protocol}//${parsed.hostname}`;
  } catch {
    return '';
  }
}

export function isNonCompanyDomain(domain) {
  if (!domain) return true;
  const clean = domain.toLowerCase();
  for (const blocked of NON_COMPANY_DOMAINS) {
    if (clean === blocked || clean.endsWith(`.${blocked}`)) {
      return true;
    }
  }
  return false;
}

export function deriveCompanyNameFromDomain(domain) {
  if (!domain) return 'Unknown Startup';
  const base = domain.split('.')[0] || domain;
  return base
    .split(/[-_]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
