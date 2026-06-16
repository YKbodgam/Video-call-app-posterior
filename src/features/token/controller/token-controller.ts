import { Request, Response } from 'express';
import { tokenService } from '../service/token-service.js';
import { validateTokenRequest } from '../validator/token-validator.js';
import { logger } from '../../../core/logger/logger.js';
import { TokenResponse } from '../types/token-response.js';

export async function generateToken(req: Request, res: Response<TokenResponse>) {
  const payload = validateTokenRequest(req.body);
  const { roomId, userName } = payload;

  logger.info('Token request received', { roomId, userName });

  const token = await tokenService.generateToken(roomId, userName);

  const response: TokenResponse = {
    success: true,
    message: 'Token generated successfully',
    data: {
      token,
    },
  };

  res.status(200).json(response);
}
