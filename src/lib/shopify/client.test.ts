import test from 'node:test';
import assert from 'node:assert/strict';
import { getShopifyConfig, isShopifyConfigured, normalizeStoreDomain } from './client';

test('normalizeStoreDomain strips protocol and path', () => {
  assert.equal(normalizeStoreDomain('https://shopgymglo.com/'), 'shopgymglo.com');
  assert.equal(normalizeStoreDomain('http://my-brand.myshopify.com/store'), 'my-brand.myshopify.com');
  assert.equal(normalizeStoreDomain('test'), 'test');
});

test('getShopifyConfig rejects test/placeholder credentials and supports private or public tokens', () => {
  const prevDomain = process.env.SHOPIFY_STORE_DOMAIN;
  const prevPublic = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
  const prevPrivate = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
  const prevVersion = process.env.SHOPIFY_STOREFRONT_API_VERSION;

  try {
    delete process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
    delete process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;

    process.env.SHOPIFY_STORE_DOMAIN = 'test';
    process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN = 'test';
    process.env.SHOPIFY_STOREFRONT_API_VERSION = 'test';
    assert.equal(getShopifyConfig(), null);
    assert.equal(isShopifyConfigured(), false);

    process.env.SHOPIFY_STORE_DOMAIN = 'prq6a4-gj.myshopify.com';
    process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN = 'shpat_private_headlesstoken_123';
    const privateCfg = getShopifyConfig();
    assert.ok(privateCfg);
    assert.equal(privateCfg.storeDomain, 'prq6a4-gj.myshopify.com');
    assert.equal(privateCfg.tokenType, 'private');
    assert.match(privateCfg.apiVersion, /^(?:\d{4}-\d{2}|unstable)$/);

    process.env.SHOPIFY_STORE_DOMAIN = 'test';
    const fallbackDomainCfg = getShopifyConfig();
    assert.ok(fallbackDomainCfg);
    assert.equal(fallbackDomainCfg.storeDomain, 'prq6a4-gj.myshopify.com');
    assert.equal(fallbackDomainCfg.apiVersion, '2026-10');

    delete process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
    process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN = '4b732a62ab005b9ecaa96c5459b16844';
    const publicCfg = getShopifyConfig();
    assert.ok(publicCfg);
    assert.equal(publicCfg.tokenType, 'public');
    assert.equal(isShopifyConfigured(), true);
  } finally {
    if (prevDomain === undefined) delete process.env.SHOPIFY_STORE_DOMAIN;
    else process.env.SHOPIFY_STORE_DOMAIN = prevDomain;

    if (prevPublic === undefined) delete process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
    else process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN = prevPublic;

    if (prevPrivate === undefined) delete process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
    else process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN = prevPrivate;

    if (prevVersion === undefined) delete process.env.SHOPIFY_STOREFRONT_API_VERSION;
    else process.env.SHOPIFY_STOREFRONT_API_VERSION = prevVersion;
  }
});
