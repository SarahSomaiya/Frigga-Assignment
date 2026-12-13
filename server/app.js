import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import { notFoundHandler, errorHandler } from './middleware/errorMiddleware.js';

import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import discoveryRoutes from './routes/discoveryRoutes.js';
import startupRoutes from './routes/startupRoutes.js';
import bookmarkRoutes from './routes/bookmarkRoutes.js';
import opportunityRoutes from './routes/opportunityRoutes.js';
import outreachRoutes from './routes/outreachRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.clientUrl ? env.clientUrl.split(',').map((o) => o.trim()) : true,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use('/api', apiRateLimiter);

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      success: true,
      message: 'VentureRadar AI API operational.',
      data: {
        environment: env.nodeEnv,
        integrations: {
          tavilyConfigured: Boolean(env.tavilyApiKey),
          geminiConfigured: Boolean(env.geminiApiKey),
        },
      },
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api/discovery', discoveryRoutes);
  app.use('/api/startups', startupRoutes);
  app.use('/api/bookmarks', bookmarkRoutes);
  app.use('/api/opportunities', opportunityRoutes);
  app.use('/api/outreach', outreachRoutes);
  app.use('/api/analytics', analyticsRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
