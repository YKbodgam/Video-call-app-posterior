import config from './config/env.js';
import { createApp } from './app.js';
import { logger } from './core/logger/logger.js';

const app = createApp();

const server = app.listen(config.PORT, () => {
  logger.info('Server started successfully', {
    port: config.PORT,
    environment: config.NODE_ENV,
    livekitUrl: config.LIVEKIT_URL,
  });
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught exception', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection', new Error(String(reason)));
  process.exit(1);
});
