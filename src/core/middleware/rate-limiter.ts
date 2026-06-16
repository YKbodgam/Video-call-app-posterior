import { Request, Response, NextFunction } from 'express';

interface RateLimitStore {
  [ip: string]: { count: number; resetTime: number };
}

class RateLimiter {
  private store: RateLimitStore = {};
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests: number = 100, windowMs: number = 15 * 60 * 1000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;

    // Cleanup old entries every minute
    setInterval(() => this.cleanup(), 60000);
  }

  middleware() {
    return (req: Request, res: Response, next: NextFunction) => {
      const ip = this.getClientIp(req);
      const now = Date.now();
      const record = this.store[ip];

      if (!record || now > record.resetTime) {
        this.store[ip] = { count: 1, resetTime: now + this.windowMs };
        return next();
      }

      record.count++;

      if (record.count > this.maxRequests) {
        res.status(429).json({
          success: false,
          message: 'Too many requests, please try again later',
        });
      } else {
        next();
      }
    };
  }

  private getClientIp(req: Request): string {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string') {
      return forwarded.split(',')[0].trim();
    }
    return req.socket.remoteAddress || 'unknown';
  }

  private cleanup() {
    const now = Date.now();
    Object.entries(this.store).forEach(([ip, record]) => {
      if (now > record.resetTime) {
        delete this.store[ip];
      }
    });
  }
}

export const rateLimiter = new RateLimiter(100, 15 * 60 * 1000);
