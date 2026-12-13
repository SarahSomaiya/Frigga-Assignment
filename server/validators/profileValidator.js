import { z } from 'zod';

const projectItemSchema = z.object({
  name: z.string().trim().min(1).max(120),
  summary: z.string().trim().min(1).max(500),
});

export const updateProfileBodySchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  headline: z.string().trim().max(200).optional(),
  education: z.string().trim().max(200).optional(),
  university: z.string().trim().max(200).optional(),
  graduationYear: z.string().trim().max(20).optional(),
  technicalSkills: z.array(z.string().trim().min(1).max(80)).max(40).optional(),
  programmingLanguages: z.array(z.string().trim().min(1).max(60)).max(30).optional(),
  projects: z.array(projectItemSchema).max(20).optional(),
  experience: z.string().trim().max(3000).optional(),
  careerInterests: z.array(z.string().trim().min(1).max(80)).max(25).optional(),
  preferredLocations: z.array(z.string().trim().min(1).max(120)).max(25).optional(),
  resumeSummary: z.string().trim().max(4000).optional(),
});
