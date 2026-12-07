import { createHash, randomBytes } from 'node:crypto';

/** URL-safe token with >=128 bits of entropy. */
export function generatePublicToken(bytes = 18): string {
  if (bytes < 16) {
    throw new Error('Public tokens need at least 128 bits of entropy');
  }
  return randomBytes(bytes).toString('base64url');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
