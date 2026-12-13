import { z } from 'zod';
import { DRAFT_PURPOSES, DRAFT_TONES, DRAFT_STATUSES } from '../models/OutreachDraft.js';
import { objectIdSchema } from './commonValidator.js';

export const generateOutreachBodySchema = z.object({
  startupId: objectIdSchema,
  purpose: z.enum(DRAFT_PURPOSES),
  tone: z.enum(DRAFT_TONES),
});

export const updateOutreachBodySchema = z.object({
  subject: z.string().trim().min(1).max(300),
  body: z.string().trim().min(1).max(10000),
  purpose: z.enum(DRAFT_PURPOSES).optional(),
  tone: z.enum(DRAFT_TONES).optional(),
});

export const updateOutreachStatusBodySchema = z.object({
  status: z.enum(DRAFT_STATUSES),
});
