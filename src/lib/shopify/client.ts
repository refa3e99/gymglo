export interface ShopifyClientConfig {
  storeDomain: string;
  publicToken: string | null;
  apiVersion: string;
}

const DEFAULT_STORE_DOMAIN = 'prq6a4-gj.myshopify.com';
const DEFAULT_API_VERSION = '2026-10';

const PLACEHOLDER_TOKENS = new Set(['test', 'placeholder', 'changeme', 'your_token']);
const DOMAIN_REGEX = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i;
const API_VERSION_REGEX = /^(?:\d{4}-\d{2}|unstable)$/;

export function normalizeStoreDomain(raw: string): string {
  const trimmed = raw.trim().replace(/^["']|["']$/g, '');
  if (!trimmed) return '';
  const withoutProto = trimmed.replace(/^https?:\/\//i, '');
  const hostOnly = withoutProto.split('/')[0]?.trim() || '';
  return hostOnly.toLowerCase();
}

export function isValidStoreDomain(domain: string): boolean {
  return (
    Boolean(domain) &&
    DOMAIN_REGEX.test(domain) &&
    domain !== 'example.com' &&
    !domain.startsWith('my_')
  );
}

export function isValidApiVersion(version: string): boolean {
  return API_VERSION_REGEX.test(version.trim());
}

export function isValidPublicToken(token: string): boolean {
  const clean = token.trim();
  const lower = clean.toLowerCase();
  return (
    clean.length >= 8 &&
    !PLACEHOLDER_TOKENS.has(lower) &&
    !lower.startsWith('my_') &&
    !lower.startsWith('shpat_')
  );
}

function readEnvMap(override?: Record<string, string | undefined>): Record<string, string | undefined> {
  if (override) return override;
  const metaEnv =
    typeof import.meta !== 'undefined' &&
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ? (import.meta as unknown as { env: Record<string, string | undefined> }).env
      : {};
  const procEnv = typeof process !== 'undefined' && process.env ? process.env : {};
  return { ...procEnv, ...metaEnv };
}

export function getShopifyConfig(
  envOverride?: Record<string, string | undefined>
): ShopifyClientConfig {
  const env = readEnvMap(envOverride);

  const rawDomain = normalizeStoreDomain(
    env.VITE_SHOPIFY_STORE_DOMAIN ||
      env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN ||
      env.SHOPIFY_STORE_DOMAIN ||
      ''
  );
  const storeDomain = isValidStoreDomain(rawDomain) ? rawDomain : DEFAULT_STORE_DOMAIN;

  const rawVersion = (
    env.VITE_SHOPIFY_STOREFRONT_API_VERSION ||
    env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_API_VERSION ||
    env.SHOPIFY_STOREFRONT_API_VERSION ||
    ''
  ).trim();
  const apiVersion = isValidApiVersion(rawVersion) ? rawVersion : DEFAULT_API_VERSION;

  const rawPublicToken = (
    env.VITE_SHOPIFY_STOREFRONT_PUBLIC_TOKEN ||
    env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_PUBLIC_TOKEN ||
    env.VITE_SHOPIFY_STOREFRONT_ACCESS_TOKEN ||
    ''
  ).trim();

  const publicToken = isValidPublicToken(rawPublicToken) ? rawPublicToken : null;

  return {
    storeDomain,
    publicToken,
    apiVersion,
  };
}

export function getShopifyEndpoint(
  envOverride?: Record<string, string | undefined>
): string {
  const config = getShopifyConfig(envOverride);
  return `https://${config.storeDomain}/api/${config.apiVersion}/graphql.json`;
}

export function getShopifyAccountUrl(
  envOverride?: Record<string, string | undefined>
): string {
  const config = getShopifyConfig(envOverride);
  return `https://${config.storeDomain}/account`;
}

export class ShopifyApiError extends Error {
  status: number;
  errors?: unknown;

  constructor(message: string, status = 502, errors?: unknown) {
    super(message);
    this.name = 'ShopifyApiError';
    this.status = status;
    this.errors = errors;
  }
}

export async function shopifyFetch<T>({
  query,
  variables = {},
}: {
  query: string;
  variables?: Record<string, unknown>;
}): Promise<T> {
  const config = getShopifyConfig();
  const endpoint = `https://${config.storeDomain}/api/${config.apiVersion}/graphql.json`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (config.publicToken) {
    headers['X-Shopify-Storefront-Access-Token'] = config.publicToken;
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    let detail = '';
    try {
      const text = (await response.text()).trim();
      if (text) detail = `: ${text.slice(0, 180)}`;
    } catch {
      // ignore body read error
    }
    throw new ShopifyApiError(
      `Shopify Storefront API HTTP ${response.status}${detail}`,
      response.status
    );
  }

  const payload = (await response.json()) as {
    data?: T;
    errors?: Array<{ message: string; extensions?: { code?: string } }>;
  };

  if (payload.errors && payload.errors.length > 0) {
    throw new ShopifyApiError(
      payload.errors.map((e) => e.message).join('; '),
      502,
      payload.errors
    );
  }

  if (!payload.data) {
    throw new ShopifyApiError('Shopify returned an empty GraphQL payload.', 502);
  }

  return payload.data;
}
