import axios from 'axios';
import { env } from '../config/env.js';
import { ApiError } from '../utils/apiHelpers.js';
import { STARTUP_INDUSTRIES } from '../models/Startup.js';
import {
  normalizeDomain,
  extractRootWebsite,
  isNonCompanyDomain,
  deriveCompanyNameFromDomain,
} from '../utils/domainUtils.js';

const AI_RELEVANCE_TERMS = [
  'ai',
  'artificial intelligence',
  'machine learning',
  'llm',
  'generative',
  'agent',
  'neural',
  'model',
  'nlp',
  'computer vision',
  'robotics',
  'inference',
  'foundation model',
  'startup',
];

const KNOWN_TECH_KEYWORDS = [
  'PyTorch',
  'Rust',
  'CUDA',
  'vLLM',
  'LangGraph',
  'TypeScript',
  'Python',
  'JAX',
  'WebGPU',
  'ROS2',
  'Kubernetes',
  'Triton',
  'ONNX',
  'TensorRT',
];

export function buildTavilyQueries({ query = '', industry = 'All', country = 'All', technologies = [] }) {
  const sectors =
    industry && industry !== 'All'
      ? [industry]
      : ['Generative AI', 'AI Agents', 'Enterprise AI', 'Machine Learning'];

  const techFragment = technologies.length > 0 ? technologies.slice(0, 3).join(' ') : '';
  const countryFragment = country && country !== 'All' ? country : '';
  const keywordFragment = query.trim();

  return sectors.slice(0, 3).map((sector) => {
    const parts = [
      `"${sector}" startup`,
      keywordFragment,
      techFragment,
      countryFragment,
      'official website product careers',
    ].filter(Boolean);
    return parts.join(' ').replace(/\s+/g, ' ').trim();
  });
}

function inferIndustry(text, requestedIndustry) {
  if (requestedIndustry && requestedIndustry !== 'All' && STARTUP_INDUSTRIES.includes(requestedIndustry)) {
    return requestedIndustry;
  }
  const lower = (text || '').toLowerCase();
  if (lower.includes('robot') || lower.includes('autonomous') || lower.includes('manipulation')) {
    return 'Robotics';
  }
  if (lower.includes('computer vision') || lower.includes('image') || lower.includes('3d')) {
    return 'Computer Vision';
  }
  if (lower.includes('agent') || lower.includes('multi-agent') || lower.includes('workflow')) {
    return 'AI Agents';
  }
  if (lower.includes('nlp') || lower.includes('language') || lower.includes('speech') || lower.includes('rag')) {
    return 'NLP';
  }
  if (lower.includes('enterprise') || lower.includes('compliance') || lower.includes('erp')) {
    return 'Enterprise AI';
  }
  if (lower.includes('machine learning') || lower.includes('training') || lower.includes('rl')) {
    return 'Machine Learning';
  }
  return 'Generative AI';
}

function extractTechnologies(text) {
  const lower = (text || '').toLowerCase();
  return KNOWN_TECH_KEYWORDS.filter((tech) => lower.includes(tech.toLowerCase()));
}

function isRelevantAiStartup(result) {
  const combined = `${result.title || ''} ${result.content || ''} ${result.url || ''}`.toLowerCase();
  return AI_RELEVANCE_TERMS.some((term) => combined.includes(term));
}

function cleanStartupTitle(rawTitle, domain) {
  if (!rawTitle) return deriveCompanyNameFromDomain(domain);
  const split = rawTitle.split(/\s[-|—:]\s/)[0]?.trim();
  if (split && split.length >= 2 && split.length <= 60) {
    return split;
  }
  return deriveCompanyNameFromDomain(domain);
}

export function createTavilyService(httpClient = axios) {
  return {
    async searchStartups(filters = {}) {
      const apiKey = env.tavilyApiKey;
      if (!apiKey) {
        throw new ApiError(
          503,
          'TAVILY_API_KEY is not configured. Add it to server/.env to run live startup discovery.'
        );
      }

      const queries = buildTavilyQueries(filters);
      const maxResults = Math.min(Math.max(Number(filters.maxResults) || 12, 1), 20);
      const perQueryResults = Math.max(5, Math.ceil(maxResults / queries.length) + 2);

      const seenDomains = new Set();
      const candidates = [];
      const errors = [];

      for (const searchQuery of queries) {
        try {
          const response = await httpClient.post(
            'https://api.tavily.com/search',
            {
              query: searchQuery,
              search_depth: 'advanced',
              max_results: perQueryResults,
              include_answer: false,
              include_raw_content: false,
            },
            {
              timeout: 15000,
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
              },
            }
          );

          const results = Array.isArray(response?.data?.results) ? response.data.results : [];

          for (const item of results) {
            if (!item?.url) continue;
            const domain = normalizeDomain(item.url);
            const rootWebsite = extractRootWebsite(item.url);
            if (!domain || !rootWebsite || isNonCompanyDomain(domain)) continue;
            if (seenDomains.has(domain)) continue;
            if (!isRelevantAiStartup(item)) continue;

            seenDomains.add(domain);

            const combinedText = `${item.title || ''} ${item.content || ''}`;
            const detectedTech = extractTechnologies(combinedText);
            const countryValue =
              filters.country && filters.country !== 'All' ? filters.country : 'Unspecified';

            candidates.push({
              name: cleanStartupTitle(item.title, domain),
              normalizedDomain: domain,
              website: rootWebsite,
              tagline: (item.content || '').slice(0, 180).trim(),
              description: (item.content || '').trim(),
              industry: inferIndustry(combinedText, filters.industry),
              technologies:
                detectedTech.length > 0
                  ? detectedTech
                  : filters.technologies?.length
                  ? [...filters.technologies]
                  : [],
              country: countryValue,
              location: countryValue,
              discoveryStatus: 'Qualified',
              enrichmentStatus: 'Pending',
              sourceUrls: [
                {
                  sourceType: 'Tavily Search',
                  title: item.title || domain,
                  url: item.url,
                  snippet: (item.content || '').slice(0, 320),
                  capturedAt: new Date(),
                },
              ],
            });

            if (candidates.length >= maxResults) break;
          }
        } catch (err) {
          const status = err?.response?.status;
          const message =
            status === 429
              ? 'Tavily API rate limit reached.'
              : status === 401 || status === 403
              ? 'Tavily API authentication failed.'
              : err?.code === 'ECONNABORTED'
              ? 'Tavily API request timed out.'
              : err?.message || 'Tavily search request failed.';

          errors.push({
            stage: 'tavily',
            target: searchQuery,
            message,
          });
        }

        if (candidates.length >= maxResults) break;
      }

      return {
        queries,
        candidates,
        errors,
      };
    },
  };
}

export const tavilyService = createTavilyService();
