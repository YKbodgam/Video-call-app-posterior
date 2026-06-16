import { AccessToken } from 'livekit-server-sdk';
import config from '../../../config/env.js';
import { logger } from '../../../core/logger/logger.js';
import { LiveKitError } from '../../../core/errors/app-error.js';

export class TokenService {
  async generateToken(roomId: string, userName: string): Promise<string> {
    try {
      logger.debug('Generating token', { roomId, userName });

      const at = new AccessToken(config.LIVEKIT_API_KEY, config.LIVEKIT_API_SECRET, {
        identity: userName,
        ttl: '1h',
      });

      // addGrant takes a plain object (VideoGrant), NOT `new VideoGrants()`
      at.addGrant({
        roomJoin: true,
        room: roomId,
        canPublish: true,
        canSubscribe: true,
        canPublishData: true,
      });

      // toJwt() is async in livekit-server-sdk v2+
      const token = await at.toJwt();

      logger.info('Token generated successfully', {
        roomId,
        userName,
        tokenLength: token.length,
      });

      return token;
    } catch (error) {
      logger.error('Failed to generate token', error, { roomId, userName });
      throw new LiveKitError(error instanceof Error ? error.message : 'Unknown error');
    }
  }
}

export const tokenService = new TokenService();
