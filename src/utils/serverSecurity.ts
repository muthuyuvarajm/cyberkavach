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

export function isOriginAllowed(
  originHeader: string | undefined,
  hostHeader: string | undefined,
  config: CorsOriginConfig
): boolean {
  // Same-origin / non-browser requests without an Origin header are permitted by standard CORS semantics
  if (!originHeader) return true;
  const normalizedOrigin = normalizeOrigin(originHeader);
  if (!normalizedOrigin) return false;

  const allowed = buildAllowedOrigins(config);
  if (allowed.has(normalizedOrigin)) return true;

  // Also allow exact match to the request Host header (useful behind Cloud Run / reverse proxy)
  if (hostHeader) {
    const cleanHost = hostHeader.trim().toLowerCase();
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
