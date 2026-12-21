export interface CorsOriginConfig {
  appUrl?: string;
  corsAllowedOrigins?: string;
  isProduction: boolean;
}

export function normalizeOrigin(raw: string | undefined | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.origin.toLowerCase();
  } catch {
    return null;
  }
}

export function buildAllowedOrigins(config: CorsOriginConfig): Set<string> {
  const allowed = new Set<string>();
  const appOrigin = normalizeOrigin(config.appUrl);
  if (appOrigin) allowed.add(appOrigin);

  if (config.corsAllowedOrigins) {
    for (const entry of config.corsAllowedOrigins.split(',')) {
      const parsed = normalizeOrigin(entry);
      if (parsed) allowed.add(parsed);
    }
  }

  if (!config.isProduction) {
    allowed.add('http://localhost:3000');
    allowed.add('http://127.0.0.1:3000');
  }

  return allowed;
}

export function sanitizeHostHeader(raw: string | undefined | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed.includes(',') || /[\r\n\s/\\@]/.test(trimmed)) return null;
  // Permit valid hostname[:port] or IPv6 literal[:port]
  if (!/^(\[[0-9a-f:]+\]|[a-z0-9.-]+)(:\d{1,5})?$/.test(trimmed)) return null;
  return trimmed;
}

export function resolveTrustProxyConfig(
  rawValue: string | undefined | null
): boolean | number | string {
  if (rawValue === undefined || rawValue === null) return 1;
  const trimmed = rawValue.trim();
  if (!trimmed) return 1;
  const lower = trimmed.toLowerCase();
  if (lower === 'false' || lower === '0') return false;
  if (lower === 'true') return true;
  if (/^\d+$/.test(trimmed)) {
    const hops = Number(trimmed);
    return Number.isSafeInteger(hops) && hops >= 0 && hops <= 16 ? hops : 1;
  }
  return trimmed;
}

export function isOriginAllowed(
  originHeader: string | undefined,
  hostHeader: string | undefined,
  config: CorsOriginConfig,
  forwardedHostHeader?: string | undefined
): boolean {
  // Same-origin / non-browser requests without an Origin header are permitted by standard CORS semantics
  if (!originHeader) return true;
  const normalizedOrigin = normalizeOrigin(originHeader);
  if (!normalizedOrigin) return false;

  const allowed = buildAllowedOrigins(config);
  if (allowed.has(normalizedOrigin)) return true;

  // Also allow exact match to the request Host (or validated single-value X-Forwarded-Host behind reverse proxy)
  const candidateHosts = [sanitizeHostHeader(hostHeader), sanitizeHostHeader(forwardedHostHeader)];
  for (const cleanHost of candidateHosts) {
    if (!cleanHost) continue;
    if (
      normalizedOrigin === `https://${cleanHost}` ||
      (!config.isProduction && normalizedOrigin === `http://${cleanHost}`)
    ) {
      return true;
    }
  }

  return false;
}

export function extractBearerToken(authorizationHeader: unknown): string | null {
  if (typeof authorizationHeader !== 'string') return null;
  const trimmed = authorizationHeader.trim();
  if (!trimmed) return null;
  const match = /^Bearer\s+([A-Za-z0-9\-_=]+\.[A-Za-z0-9\-_=]+\.[A-Za-z0-9\-_=]+)$/i.exec(trimmed);
  return match ? match[1] : null;
}

export function hasMalformedAuthorizationHeader(authorizationHeader: unknown): boolean {
  if (authorizationHeader === undefined || authorizationHeader === null) return false;
  if (typeof authorizationHeader !== 'string') return true;
  if (!authorizationHeader.trim()) return false;
  return extractBearerToken(authorizationHeader) === null;
}

export function isValidFirestoreDocId(id: unknown): id is string {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(id);
}

export const MODERATION_STATUSES = ['verified_threat', 'pending_review', 'dismissed'] as const;
export type ModerationStatus = (typeof MODERATION_STATUSES)[number];

export function isValidModerationStatus(status: unknown): status is ModerationStatus {
  return typeof status === 'string' && (MODERATION_STATUSES as readonly string[]).includes(status);
}

export function resolveFirestoreDatabaseId(
  envDatabaseId: string | undefined,
  configDatabaseId: string | undefined
): string {
  const trimmedEnv = envDatabaseId?.trim();
  const trimmedConfig = configDatabaseId?.trim();
  if (trimmedEnv && trimmedEnv !== '(default)') {
    return trimmedEnv;
  }
  if (trimmedConfig && trimmedConfig !== 'remixed-firestore-database-id') {
    return trimmedConfig;
  }
  return trimmedEnv || '(default)';
}
