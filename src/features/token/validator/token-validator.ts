import { z } from 'zod';
import { ValidationError } from '../../../core/errors/app-error.js';

const tokenRequestSchema = z.object({
  roomId: z
    .string()
    .trim()
    .min(3, 'Room ID must be at least 3 characters')
    .max(64, 'Room ID must be at most 64 characters')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Room ID can only contain alphanumeric characters, hyphens, and underscores'),
  userName: z
    .string()
    .trim()
    .min(2, 'User name must be at least 2 characters')
    .max(50, 'User name must be at most 50 characters'),
});

export type TokenRequest = z.infer<typeof tokenRequestSchema>;

export function validateTokenRequest(data: unknown): TokenRequest {
  try {
    return tokenRequestSchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string[]> = {};
      error.errors.forEach((err) => {
        const path = err.path.join('.');
        if (!errors[path]) {
          errors[path] = [];
        }
        errors[path].push(err.message);
      });
      throw new ValidationError(errors);
    }
    throw error;
  }
}
