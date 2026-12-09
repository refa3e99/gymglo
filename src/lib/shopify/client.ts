import fs from 'node:fs';
import path from 'node:path';

export interface ShopifyConfig {
  storeDomain: string;
  token: string;
  tokenType: 'private' | 'public';
  apiVersion: string;
}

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

function isValidDomain(domain: string): boolean {
  return (
    Boolean(domain) &&
    DOMAIN_REGEX.test(domain) &&
    domain !== 'example.com' &&
    !domain.startsWith('my_')
  );
}

function isValidApiVersion(version: string): boolean {
  return API_VERSION_REGEX.test(version.trim());
}

function isValidToken(token: string): boolean {
  const lower = token.toLowerCase();
  return (
    token.length >= 8 &&
    !PLACEHOLDER_TOKENS.has(lower) &&
    !lower.startsWith('my_')
  );
}

function readPublicDomainConfigFromEnvFiles(): { domain?: string; apiVersion?: string } {
  let resolvedDomain: string | undefined;
  let resolvedApiVersion: string | undefined;

  for (const filename of ['.env', '.env.example']) {
    try {
      const filePath = path.resolve(process.cwd(), filename);
      if (!fs.existsSync(filePath)) continue;
      const content = fs.readFileSync(filePath, 'utf-8');
      for (const line of content.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eq = trimmed.indexOf('=');
        if (eq === -1) continue;
        const key = trimmed.slice(0, eq).trim();
        const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
        if (!resolvedDomain && key === 'SHOPIFY_STORE_DOMAIN' && val) {
          const norm = normalizeStoreDomain(val);
          if (isValidDomain(norm)) resolvedDomain = norm;
        } else if (!resolvedApiVersion && key === 'SHOPIFY_STOREFRONT_API_VERSION' && val) {
          if (isValidApiVersion(val)) resolvedApiVersion = val.trim();
        }
      }
    } catch {
      // ignore file read errors
    }
  }
  return { domain: resolvedDomain, apiVersion: resolvedApiVersion };
}

export function getShopifyConfig(): ShopifyConfig | null {
  const rawEnvDomain = normalizeStoreDomain(process.env.SHOPIFY_STORE_DOMAIN || '');
  const rawEnvApiVersion = (process.env.SHOPIFY_STOREFRONT_API_VERSION || '').trim();
  const fileDefaults =
    isValidDomain(rawEnvDomain) && isValidApiVersion(rawEnvApiVersion)
      ? {}
      : readPublicDomainConfigFromEnvFiles();

  const storeDomain = isValidDomain(rawEnvDomain)
    ? rawEnvDomain
    : fileDefaults.domain || '';

  const privateToken = (process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN || '').trim();
  const publicToken = (
    process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN ||
    process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_PUBLIC_TOKEN ||
    ''
  ).trim();
  const apiVersion = isValidApiVersion(rawEnvApiVersion)
    ? rawEnvApiVersion
    : fileDefaults.apiVersion || '2026-10';

  if (!isValidDomain(storeDomain)) {
    return null;
  }

  if (privateToken && isValidToken(privateToken)) {
    return {
      storeDomain,
      token: privateToken,
      tokenType: 'private',
      apiVersion,
    };
  }

  if (publicToken && isValidToken(publicToken)) {
    return {
      storeDomain,
      token: publicToken,
      tokenType: 'public',
      apiVersion,
    };
  }

  return null;
}

export function isShopifyConfigured(): boolean {
  return getShopifyConfig() !== null;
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
  if (!config) {
    throw new ShopifyApiError('Shopify Storefront API credentials are not configured.', 503);
  }

  const endpoint = `https://${config.storeDomain}/api/${config.apiVersion}/graphql.json`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (config.tokenType === 'private') {
    headers['Shopify-Storefront-Private-Token'] = config.token;
  } else {
    headers['X-Shopify-Storefront-Access-Token'] = config.token;
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(8000),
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
    errors?: Array<{ message: string }>;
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
