import express, { Express, Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { corsOptions } from './core/middleware/cors-config.js';
import { rateLimiter } from './core/middleware/rate-limiter.js';
import { setupErrorHandler } from './core/middleware/error-handler.js';
import { logger } from './core/logger/logger.js';
import tokenRoutes from './features/token/routes/token-routes.js';

export function createApp(): Express {
  const app = express();

  // Security middleware
  app.use(helmet());
  app.use(cors(corsOptions));

  // Logging middleware
  app.use(morgan('combined', {
    stream: {
      write: (message) => logger.info(message.trim()),
    },
  }));

  // Rate limiting
  app.use(rateLimiter.middleware());

  // Body parsing
  app.use(express.json({ limit: '1mb' }));

  // Health check endpoint
  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      message: 'Server is healthy',
    });
  });

  // API routes
  app.use('/api/v1', tokenRoutes);

  // 404 handler
  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: 'Endpoint not found',
    });
  });

  // Error handler (must be last)
  setupErrorHandler(app);

  return app;
}
