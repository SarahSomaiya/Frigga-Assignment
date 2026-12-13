import { chromium } from 'playwright';
import { Startup } from '../models/Startup.js';
import { Contact } from '../models/Contact.js';
import { opportunityService } from './opportunityService.js';
import { validatePublicUrl } from '../utils/urlSafety.js';
import { ApiError } from '../utils/apiHelpers.js';

const MAX_CONCURRENCY = 2;
const PAGE_TIMEOUT_MS = 15000;

const TECH_PATTERNS = [
  'PyTorch',
  'TensorFlow',
  'JAX',
  'CUDA',
  'Triton',
  'vLLM',
  'LangGraph',
  'LangChain',
  'Rust',
  'TypeScript',
  'Python',
  'Kubernetes',
  'ONNX',
  'WebGPU',
  'ROS2',
];

const IGNORED_EMAIL_PREFIXES = ['noreply', 'no-reply', 'donotreply', 'mailer-daemon', 'example'];

class Semaphore {
  constructor(max) {
    this.max = max;
    this.active = 0;
    this.queue = [];
  }

  async acquire() {
    if (this.active < this.max) {
      this.active += 1;
      return;
    }
    await new Promise((resolve) => this.queue.push(resolve));
    this.active += 1;
  }

  release() {
    this.active = Math.max(0, this.active - 1);
    const next = this.queue.shift();
    if (next) next();
  }
}

const enrichmentSemaphore = new Semaphore(MAX_CONCURRENCY);

function extractPublicEmails(rawEmails = []) {
  const valid = new Set();
  const emailRegex = /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g;

  for (const raw of rawEmails) {
    const matches = String(raw).match(emailRegex) || [];
    for (const email of matches) {
      const lower = email.toLowerCase();
      if (lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.svg')) continue;
      if (IGNORED_EMAIL_PREFIXES.some((prefix) => lower.startsWith(`${prefix}@`))) continue;
      if (lower.includes('example.com') || lower.includes('sentry.io')) continue;
      valid.add(lower);
    }
  }
  return Array.from(valid).slice(0, 5);
}

function detectTechnologies(text = '') {
  const lower = text.toLowerCase();
  return TECH_PATTERNS.filter((tech) => {
    if (tech === 'Rust') return /\brust\b/i.test(text);
    if (tech === 'JAX') return /\bjax\b/i.test(text);
    return lower.includes(tech.toLowerCase());
  });
}

async function defaultPlaywrightFetcher(targetUrl) {
  const safeUrl = await validatePublicUrl(targetUrl);

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const context = await browser.newContext({
      userAgent: 'VentureRadarAI-ResearchBot/1.0 (+public-metadata-enrichment)',
      javaScriptEnabled: true,
    });
    const page = await context.newPage();
    page.setDefaultTimeout(PAGE_TIMEOUT_MS);

    // Enforce SSRF protection on every subrequest and redirect
    await page.route('**/*', async (route) => {
      const req = route.request();
      const reqUrl = req.url();
      const resourceType = req.resourceType();

      if (['image', 'media', 'font', 'stylesheet'].includes(resourceType)) {
        return route.abort();
      }

      try {
        await validatePublicUrl(reqUrl);
        return route.continue();
      } catch {
        return route.abort('blockedbyclient');
      }
    });

    const response = await page.goto(safeUrl, {
      waitUntil: 'domcontentloaded',
      timeout: PAGE_TIMEOUT_MS,
    });

    const status = response?.status() || 0;
    if (status === 401 || status === 403 || status === 429) {
      throw new Error(`Access restricted by target website (HTTP ${status}).`);
    }

    const extracted = await page.evaluate(() => {
      const textContent = (document.body?.innerText || '').replace(/\s+/g, ' ').trim();
      const metaDesc =
        document.querySelector('meta[name="description"]')?.getAttribute('content') ||
        document.querySelector('meta[property="og:description"]')?.getAttribute('content') ||
        '';
      const title = document.title || '';

      const anchors = Array.from(document.querySelectorAll('a[href]')).map((a) => ({
        href: a.href,
        text: (a.innerText || a.getAttribute('aria-label') || '').trim(),
      }));

      const mailtoLinks = anchors
        .filter((a) => a.href.toLowerCase().startsWith('mailto:'))
        .map((a) => a.href.replace(/^mailto:/i, '').split('?')[0]);

      const headings = Array.from(document.querySelectorAll('h1, h2, h3'))
        .map((el) => (el.innerText || '').trim())
        .filter((t) => t.length > 2 && t.length < 140)
        .slice(0, 10);

      return {
        title,
        metaDesc,
        bodySnippet: textContent.slice(0, 8000),
        anchors: anchors.slice(0, 120),
        mailtoLinks,
        headings,
      };
    });

    const lowerBody = extracted.bodySnippet.toLowerCase();
    if (
      lowerBody.includes('verify you are human') ||
      lowerBody.includes('cf-challenge') ||
      lowerBody.includes('captcha')
    ) {
      throw new Error('Target website presented an anti-bot or CAPTCHA challenge; skipped without bypass.');
    }

    return {
      finalUrl: page.url(),
      ...extracted,
    };
  } finally {
    await browser.close();
  }
}

export function createEnrichmentService(pageFetcher = defaultPlaywrightFetcher) {
  return {
    async enrichStartup(startupId) {
      const startup = await Startup.findById(startupId);
      if (!startup) {
        throw new ApiError(404, 'Startup not found.');
      }

      await enrichmentSemaphore.acquire();
      try {
        const pageData = await pageFetcher(startup.website);
        const now = new Date();

        const anchors = Array.isArray(pageData.anchors) ? pageData.anchors : [];
        const bodyText = pageData.bodySnippet || '';

        const careersAnchor = anchors.find((a) =>
          /\/(careers|jobs|join-us|join|hiring)/i.test(a.href) ||
          /(careers|open roles|join our team|we're hiring|jobs)/i.test(a.text) ||
          /(greenhouse\.io|lever\.co|ashbyhq\.com)/i.test(a.href)
        );

        const contactAnchor = anchors.find((a) =>
          /\/(contact|about)/i.test(a.href) || /^(contact|get in touch)$/i.test(a.text)
        );

        const githubLink = anchors.find((a) => /github\.com\//i.test(a.href))?.href || null;
        const linkedinLink =
          anchors.find((a) => /linkedin\.com\/company\//i.test(a.href))?.href || null;
        const xLink = anchors.find((a) => /(x\.com|twitter\.com)\//i.test(a.href))?.href || null;

        const emails = extractPublicEmails([
          ...(pageData.mailtoLinks || []),
          bodyText,
        ]);

        const detectedTech = detectTechnologies(`${pageData.metaDesc || ''} ${bodyText}`);
        const mergedTech = Array.from(new Set([...(startup.technologies || []), ...detectedTech]));

        const enrichedDescription =
          pageData.metaDesc?.trim() ||
          startup.description ||
          bodyText.slice(0, 320).trim();

        const extractedProducts =
          Array.isArray(pageData.products) && pageData.products.length > 0
            ? pageData.products
            : startup.products?.length > 0
            ? startup.products
            : (pageData.headings || []).slice(0, 2).map((heading) => ({
                name: heading,
                category: startup.industry,
                summary: enrichedDescription.slice(0, 180),
              }));

        const hasSubstantiveData = Boolean(
          enrichedDescription || careersAnchor || emails.length > 0 || mergedTech.length > 0
        );

        startup.description = enrichedDescription;
        startup.technologies = mergedTech;
        startup.products = extractedProducts;
        if (pageData.location) {
          startup.location = pageData.location;
        }
        startup.careersUrl = careersAnchor?.href || startup.careersUrl;
        startup.contactPageUrl = contactAnchor?.href || startup.contactPageUrl;
        startup.socialLinks = {
          github: githubLink || startup.socialLinks?.github || null,
          linkedin: linkedinLink || startup.socialLinks?.linkedin || null,
          x: xLink || startup.socialLinks?.x || null,
        };
        startup.enrichmentStatus = hasSubstantiveData ? 'Enriched' : 'Partial';
        startup.enrichmentError = null;
        startup.lastEnrichedAt = now;

        const sourceUrl = pageData.finalUrl || startup.website;
        const alreadyLogged = startup.sourceUrls.some(
          (s) => s.url === sourceUrl && s.sourceType === 'Website Enrichment'
        );
        if (!alreadyLogged) {
          startup.sourceUrls.push({
            sourceType: 'Website Enrichment',
            title: pageData.title || startup.name,
            url: sourceUrl,
            snippet: enrichedDescription.slice(0, 280),
            capturedAt: now,
          });
        }

        await startup.save();

        // Save extracted contacts idempotently
        const contactOps = [];
        for (const email of emails) {
          contactOps.push({
            type: 'email',
            value: email,
            sourceUrl,
            verificationStatus: 'Extracted',
          });
        }
        if (startup.contactPageUrl) {
          contactOps.push({
            type: 'contact_page',
            value: startup.contactPageUrl,
            sourceUrl,
            verificationStatus: 'Verified',
          });
        }
        for (const socialUrl of [githubLink, linkedinLink, xLink].filter(Boolean)) {
          contactOps.push({
            type: 'social',
            value: socialUrl,
            sourceUrl,
            verificationStatus: 'Extracted',
          });
        }

        for (const c of contactOps) {
          await Contact.findOneAndUpdate(
            { startup: startup._id, type: c.type, value: c.value },
            {
              $set: {
                sourceUrl: c.sourceUrl,
                verificationStatus: c.verificationStatus,
                discoveredAt: now,
              },
            },
            { upsert: true, new: true }
          );
        }

        // Sync conservative career opportunities
        const hiringMention = /\b(we are hiring|join our team|open positions|seeking engineers)\b/i.test(
          bodyText
        )
          ? 'Public website text mentions team hiring without a parsed role listing.'
          : '';

        await opportunityService.syncFromEnrichment({
          startup,
          careersUrl: startup.careersUrl,
          jobListings: pageData.jobListings || [],
          hiringSignalText: hiringMention,
        });

        const contacts = await Contact.find({ startup: startup._id }).lean();
        return {
          startup: startup.toObject(),
          contacts,
        };
      } catch (err) {
        startup.enrichmentStatus = 'Failed';
        startup.enrichmentError = err.message || 'Website enrichment failed.';
        startup.lastEnrichedAt = new Date();
        await startup.save();

        return {
          startup: startup.toObject(),
          contacts: await Contact.find({ startup: startup._id }).lean(),
          error: startup.enrichmentError,
        };
      } finally {
        enrichmentSemaphore.release();
      }
    },
  };
}

export const enrichmentService = createEnrichmentService();
