import { describe, it, expect, jest } from '@jest/globals';
import { createTavilyService } from '../services/tavilyService.js';
import { createDiscoveryService } from '../services/discoveryService.js';
import { createEnrichmentService } from '../services/enrichmentService.js';
import { validatePublicUrl } from '../utils/urlSafety.js';
import { Startup } from '../models/Startup.js';
import { Contact } from '../models/Contact.js';
import { Opportunity } from '../models/Opportunity.js';
import { DiscoveryRun } from '../models/DiscoveryRun.js';

describe('Tavily Discovery, Playwright Enrichment & SSRF Protection', () => {
  it('blocks localhost, private IPs, metadata endpoints, and non-HTTP protocols', async () => {
    await expect(validatePublicUrl('http://localhost:5000')).rejects.toThrow();
    await expect(validatePublicUrl('http://127.0.0.1/admin')).rejects.toThrow();
    await expect(validatePublicUrl('http://169.254.169.254/latest/meta-data')).rejects.toThrow();
    await expect(validatePublicUrl('http://192.168.1.10/')).rejects.toThrow();
    await expect(validatePublicUrl('file:///etc/passwd')).rejects.toThrow();

    // Private DNS resolution check
    const mockPrivateDns = jest.fn().mockResolvedValue([{ address: '10.0.0.5', family: 4 }]);
    await expect(validatePublicUrl('https://internal-rebind.example', mockPrivateDns)).rejects.toThrow();

    // Public DNS resolution passes
    const mockPublicDns = jest.fn().mockResolvedValue([{ address: '93.184.216.34', family: 4 }]);
    const validated = await validatePublicUrl('https://example.com/about', mockPublicDns);
    expect(validated).toBe('https://example.com/about');
  });

  it('runs discovery pipeline with mocked Tavily API, normalizes domains, and prevents duplicates', async () => {
    await Startup.create({
      name: 'Existing AI',
      normalizedDomain: 'existingai.com',
      website: 'https://existingai.com',
      industry: 'Generative AI',
    });

    const mockAxios = {
      post: jest.fn().mockResolvedValue({
        data: {
          results: [
            {
              title: 'Existing AI - Generative Platform',
              url: 'https://www.existingai.com/platform',
              content: 'AI inference startup using PyTorch and CUDA.',
            },
            {
              title: 'LinkedIn Profile',
              url: 'https://www.linkedin.com/company/some-ai',
              content: 'AI startup profile on LinkedIn.',
            },
            {
              title: 'Vektor Labs — Edge Vision AI',
              url: 'https://www.vektorlabs.ai/product',
              content: 'Computer vision and neural compiler startup built with Rust and CUDA.',
            },
          ],
        },
      }),
    };

    const tavily = createTavilyService(mockAxios);
    const mockEnrich = {
      enrichStartup: jest.fn().mockResolvedValue({ startup: {}, contacts: [] }),
    };

    const discovery = createDiscoveryService({
      searchProvider: tavily,
      enrichProvider: mockEnrich,
    });

    const result = await discovery.runDiscovery({
      filters: { industry: 'Computer Vision', maxResults: 10 },
      enrichDiscovered: true,
    });

    expect(result.run.status).toBe('completed');
    expect(result.run.startupsFound).toBe(2); // linkedin filtered out
    expect(result.run.startupsAdded).toBe(1); // existingai.com skipped
    expect(result.run.startupsSkipped).toBe(1);
    expect(mockEnrich.enrichStartup).toHaveBeenCalledTimes(1);

    const saved = await Startup.findOne({ normalizedDomain: 'vektorlabs.ai' });
    expect(saved).toBeTruthy();
    expect(saved.name).toBe('Vektor Labs');
    expect(await DiscoveryRun.countDocuments()).toBe(1);
  });

  it('enriches startup from mocked website data and preserves startup on failed enrichment', async () => {
    const startup = await Startup.create({
      name: 'Pulse Inference',
      normalizedDomain: 'pulseinference.ai',
      website: 'https://pulseinference.ai',
      industry: 'Generative AI',
    });

    const mockFetcherSuccess = jest.fn().mockResolvedValue({
      finalUrl: 'https://pulseinference.ai',
      title: 'Pulse Inference | Fast LLM Serving',
      metaDesc: 'Sub-10ms speculative decoding infrastructure built in Rust and CUDA.',
      bodySnippet: 'Built with PyTorch, CUDA, and Rust. Reach us at founders@pulseinference.ai.',
      mailtoLinks: ['founders@pulseinference.ai'],
      headings: ['Pulse Runtime'],
      anchors: [
        { href: 'https://pulseinference.ai/careers', text: 'Careers' },
        { href: 'https://pulseinference.ai/contact', text: 'Contact' },
        { href: 'https://github.com/pulseinference', text: 'GitHub' },
      ],
      jobListings: [
        {
          title: 'Systems ML Engineer',
          location: 'Remote',
          employmentType: 'Full-time',
          applicationUrl: 'https://pulseinference.ai/careers/systems-ml',
          sourceUrl: 'https://pulseinference.ai/careers',
        },
      ],
    });

    const enrichSvc = createEnrichmentService(mockFetcherSuccess);
    const enriched = await enrichSvc.enrichStartup(startup._id);

    expect(enriched.startup.enrichmentStatus).toBe('Enriched');
    expect(enriched.startup.careersUrl).toBe('https://pulseinference.ai/careers');
    expect(enriched.startup.technologies).toEqual(expect.arrayContaining(['PyTorch', 'CUDA', 'Rust']));

    const contacts = await Contact.find({ startup: startup._id });
    expect(contacts.some((c) => c.type === 'email' && c.value === 'founders@pulseinference.ai')).toBe(true);

    const opps = await Opportunity.find({ startup: startup._id });
    expect(opps).toHaveLength(1);
    expect(opps[0].verificationStatus).toBe('Verified Job Listing');

    // Failed enrichment preserves startup record and marks Failed
    const failingEnrich = createEnrichmentService(
      jest.fn().mockRejectedValue(new Error('Target website timed out'))
    );
    const failedResult = await failingEnrich.enrichStartup(startup._id);
    expect(failedResult.startup.enrichmentStatus).toBe('Failed');
    expect(failedResult.startup.enrichmentError).toContain('timed out');
    expect(await Startup.findById(startup._id)).toBeTruthy();
  });
});
