import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { ACCESS_TOKEN_EXPIRY, REFRESH_TOKEN_EXPIRY } from '../shared/constants';

interface TokenPayload {
  id: string;
  tenantId: string;
  role: string;
}

function getAccessSecret(): string {
  if (!env.SECRET_ACCESS_TOKEN) {
    throw new Error(
      'SECRET_ACCESS_TOKEN environment variable is not configured'
    );
  }
  return env.SECRET_ACCESS_TOKEN;
}

function getRefreshSecret(): string {
  if (!env.SECRET_REFRESH_TOKEN) {
    throw new Error(
      'SECRET_REFRESH_TOKEN environment variable is not configured'
    );
  }
  return env.SECRET_REFRESH_TOKEN;
}

/**
 * Generate an access JWT (short-lived).
 * Kept compatible with the original boilerplate's `generateAccessJWT(userId)` overload.
 */
export function generateAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, getAccessSecret(), {
    expiresIn: ACCESS_TOKEN_EXPIRY,
  });
}

/**
 * Convenience overload matching the original boilerplate signature:
 *   generateAccessJWT(userId: string): string
 * Used when only the user ID is available (e.g. email verification redirect).
 */
export function generateAccessJWT(userId: string): string {
  return jwt.sign({ id: userId }, getAccessSecret(), {
    expiresIn: ACCESS_TOKEN_EXPIRY,
  });
}

export function generateRefreshToken(payload: TokenPayload): string {
  return jwt.sign(payload, getRefreshSecret(), {
    expiresIn: REFRESH_TOKEN_EXPIRY,
  });
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, getAccessSecret()) as TokenPayload;
}

export function verifyRefreshToken(token: string): TokenPayload {
  return jwt.verify(token, getRefreshSecret()) as TokenPayload;
}

export interface TempTokenPayload {
  id: string;
  intent: '2fa';
}

export function generateTempToken(userId: string): string {
  return jwt.sign({ id: userId, intent: '2fa' }, getAccessSecret(), {
    expiresIn: '5m',
  });
}

export function verifyTempToken(token: string): TempTokenPayload {
  const payload = jwt.verify(token, getAccessSecret()) as any;
  if (payload.intent !== '2fa') {
    throw new Error('Invalid token intent');
  }
  return payload as TempTokenPayload;
}
