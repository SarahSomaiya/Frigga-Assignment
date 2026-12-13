import { z } from 'zod';
import { STARTUP_INDUSTRIES } from '../models/Startup.js';

export const runDiscoveryBodySchema = z.object({
  query: z.string().trim().max(200).optional().default(''),
  industry: z
    .enum(['All', ...STARTUP_INDUSTRIES])
    .optional()
    .default('All'),
  country: z.string().trim().max(100).optional().default('All'),
  technologies: z.array(z.string().trim().min(1).max(60)).max(15).optional().default([]),
  enrichDiscovered: z.boolean().optional().default(true),
  maxResults: z.coerce.number().int().min(1).max(20).optional().default(12),
});
