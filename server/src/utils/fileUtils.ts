import fs from 'fs';
import path from 'path';
import { Request } from 'express';

const LOCAL_MEDIA_URL_REGEX =
  /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(\/(?:uploads|images)\/.*)$/i;

/**
 * Ensures a directory exists, creates it recursively if needed.
 */
export function ensureDirectoryExists(directoryPath: string): void {
  if (!fs.existsSync(directoryPath)) {
    fs.mkdirSync(directoryPath, { recursive: true });
  }
}

// Alias for backwards compatibility
export const ensureDir = ensureDirectoryExists;

function isLocalHostname(host: string): boolean {
  const hostname = host.split(':')[0].toLowerCase();
  return hostname === 'localhost' || hostname === '127.0.0.1';
}

/**
 * Resolves the public origin for a non-localhost request (e.g. Vercel HTTPS deployment).
 * Returns null when the request is served from localhost so local URLs remain untouched.
 */
export function resolvePublicOrigin(req?: Request): string | null {
  if (req) {
    const forwardedHost = req.get('x-forwarded-host');
    const host = (forwardedHost || req.get('host') || '').split(',')[0].trim();
    if (host && !isLocalHostname(host)) {
      const forwardedProto = req.get('x-forwarded-proto');
      const proto = forwardedProto
        ? forwardedProto.split(',')[0].trim()
        : process.env.VERCEL
          ? 'https'
          : req.protocol || 'https';
      return `${proto}://${host}`;
    }
    if (host && isLocalHostname(host) && !process.env.VERCEL) {
      return null;
    }
  }

  const backendUrl = process.env.BACKEND_URL?.trim().replace(/\/+$/, '');
  if (
    backendUrl &&
    !/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/i.test(backendUrl)
  ) {
    return backendUrl;
  }

  const vercelHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercelHost) {
    return `https://${vercelHost}`;
  }

  return null;
}

/**
 * Rewrites hardcoded localhost media URLs in response payloads to the active public origin.
 */
export function normalizeMediaUrlsInPayload(
  value: unknown,
  publicOrigin: string
): unknown {
  if (typeof value === 'string') {
    const match = value.match(LOCAL_MEDIA_URL_REGEX);
    if (match) {
      return `${publicOrigin}${match[1]}`;
    }
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => normalizeMediaUrlsInPayload(item, publicOrigin));
  }

  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const record = value as Record<string, unknown>;
    for (const key of Object.keys(record)) {
      record[key] = normalizeMediaUrlsInPayload(record[key], publicOrigin);
    }
  }

  return value;
}

/**
 * Gets the public URL for an uploaded file.
 */
export function getPublicUrl(filePath: string, req?: Request): string {
  const normalized = filePath.replace(/\\/g, '/').replace(/^\/+/, '');
  const uploadsIdx = normalized.indexOf('uploads/');
  const relativeUrl =
    uploadsIdx >= 0 ? `/${normalized.slice(uploadsIdx)}` : `/${normalized}`;

  const publicOrigin = resolvePublicOrigin(req);
  if (publicOrigin) {
    return `${publicOrigin}${relativeUrl}`;
  }

  const backendUrl = process.env.BACKEND_URL?.trim().replace(/\/+$/, '');
  if (backendUrl) {
    return `${backendUrl}${relativeUrl}`;
  }

  return relativeUrl;
}

/**
 * Deletes a file if it exists.
 */
export function deleteFile(filePath: string): boolean {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Gets the upload directory path.
 */
export function getUploadDir(subDir: string = ''): string {
  const uploadDir = path.join(__dirname, '../../uploads', subDir);
  ensureDirectoryExists(uploadDir);
  return uploadDir;
}
