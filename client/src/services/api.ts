import axios from 'axios';

function normalizeApiBaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed || trimmed === '/api') {
    return '/api';
  }
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

/**
 * Resolves the API base URL from NEXT_PUBLIC_API_URL / NEXT_PUBLIC_BACKEND_URL,
 * falling back to same-origin `/api` in hosted environments (e.g. Vercel rewrites)
 * and `http://localhost:5000/api` for local development.
 */
export function getApiBaseUrl(): string {
  const envUrl =
    process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BACKEND_URL;

  if (envUrl && envUrl.trim()) {
    return normalizeApiBaseUrl(envUrl);
  }

  if (typeof window !== 'undefined') {
    const { hostname } = window.location;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://localhost:5000/api';
    }
    return '/api';
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}/api`;
  }

  return process.env.NODE_ENV === 'production'
    ? '/api'
    : 'http://localhost:5000/api';
}

const LOCAL_MEDIA_URL_REGEX =
  /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?(\/(?:uploads|images)\/.*)$/i;

/**
 * Rewrites hardcoded localhost/127.0.0.1 media URLs (from seeded or local DB records)
 * to the active origin/API origin so HTTPS deployments never trigger Mixed Content errors.
 */
export function normalizeMediaUrl(url: string): string {
  const match = url.match(LOCAL_MEDIA_URL_REGEX);
  if (!match) {
    if (
      typeof window !== 'undefined' &&
      window.location.protocol === 'https:' &&
      /^http:\/\/[^/]+\/(?:uploads|images)\//i.test(url)
    ) {
      return url.replace(/^http:\/\//i, 'https://');
    }
    return url;
  }

  const relativePath = match[1];

  if (typeof window !== 'undefined') {
    const { hostname } = window.location;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return url;
    }
  }

  const apiBase = getApiBaseUrl();
  if (apiBase.startsWith('http')) {
    try {
      const origin = new URL(apiBase).origin;
      return `${origin}${relativePath}`;
    } catch {
      return relativePath;
    }
  }

  return relativePath;
}

function normalizeResponseMediaUrls(value: unknown): unknown {
  if (typeof value === 'string') {
    return normalizeMediaUrl(value);
  }
  if (Array.isArray(value)) {
    return value.map(normalizeResponseMediaUrls);
  }
  if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    for (const key of Object.keys(obj)) {
      obj[key] = normalizeResponseMediaUrls(obj[key]);
    }
  }
  return value;
}

const api = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Interceptor to inject Tenant Subdomain or header dynamically
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const hostname = window.location.hostname;
      const parts = hostname.split('.');

      // If subdomain exists (e.g. tenant.e-tactiques.com)
      if (parts.length > 2 && parts[0] !== 'www') {
        config.headers['X-Tenant-Slug'] = parts[0];
      }

      // Fallback check: localStorage
      const tenantSlug = localStorage.getItem('tenant_slug');
      if (tenantSlug) {
        config.headers['X-Tenant-Slug'] = tenantSlug;
      }

      // Check URL query parameters for tenantId (used for Super Admin inspection)
      const urlParams = new URLSearchParams(window.location.search);
      const urlTenantId = urlParams.get('tenantId');
      if (urlTenantId) {
        config.headers['X-Tenant-Id'] = urlTenantId;
      }

      // Authorization header if token exists
      const token =
        localStorage.getItem('token') || sessionStorage.getItem('token');
      if (token) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    if (response?.data && typeof response.data === 'object') {
      normalizeResponseMediaUrls(response.data);
    }
    return response;
  },
  (error) => {
    // Handle auth failures, token expirations globally
    if (error.response && error.response.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('role');
        document.cookie =
          'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
        document.cookie =
          'user_role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';

        // Prevent redirect loop if already on an auth page
        const path = window.location.pathname;
        const isAuthPage =
          path.includes('/login') ||
          path.includes('/registration') ||
          path.includes('/forgot') ||
          path.includes('/reset') ||
          path.includes('/alt-');

        // Only redirect if the user is on a protected dashboard route
        const isProtectedPage =
          path.includes('/student/') ||
          path.includes('/instructor/') ||
          path.includes('/admin/');

        if (isProtectedPage && !isAuthPage) {
          window.location.href = '/en/student/login';
        }
      }
    }

    // Handle database/server connection errors globally
    if (error.response && error.response.status === 500) {
      if (typeof window !== 'undefined') {
        const errorData = error.response.data;
        const errorMsg =
          typeof errorData === 'string'
            ? errorData.toLowerCase()
            : errorData?.message?.toLowerCase() || '';

        if (
          errorMsg.includes('database') ||
          errorMsg.includes('prisma') ||
          errorData?.code === 'DATABASE_ERROR' ||
          errorData?.code === 'INTERNAL_ERROR'
        ) {
          const path = window.location.pathname;
          if (!path.includes('/maintenance')) {
            window.location.href = '/en/maintenance';
            // Return an unresolved promise to stop execution of the failed request chain
            // and prevent the UI from rendering a broken state before the redirect happens
            return new Promise(() => {});
          }
        }
      }
    }

    return Promise.reject(error);
  }
);

export default api;
