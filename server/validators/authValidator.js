import { z } from 'zod';

export const registerBodySchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(120),
  email: z.string().trim().email('Valid email address is required.').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(128),
});

export const loginBodySchema = z.object({
  email: z.string().trim().email('Valid email address is required.').toLowerCase(),
  password: z.string().min(1, 'Password is required.'),
});
