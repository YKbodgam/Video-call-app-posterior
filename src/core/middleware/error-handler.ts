import { Express, Request, Response, NextFunction } from 'express';
import { AppError, InternalServerError } from '../errors/app-error.js';
import { logger } from '../logger/logger.js';

export function setupErrorHandler(app: Express) {
  app.use((error: unknown, req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof AppError) {
      logger.warn('Application error', {
        statusCode: error.statusCode,
        message: error.message,
      });
      return res.status(error.statusCode).json(error.toJSON());
    }

    if (error instanceof SyntaxError && 'body' in error) {
      logger.warn('Malformed JSON received');
      return res.status(400).json({
        success: false,
        message: 'Malformed JSON in request body',
      });
    }

    logger.error('Unhandled error', error);
    const internalError = new InternalServerError();
    res.status(internalError.statusCode).json(internalError.toJSON());
  });
}

export function asyncHandler(fn: Function) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
