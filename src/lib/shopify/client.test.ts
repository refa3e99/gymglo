import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getShopifyConfig,
  getShopifyEndpoint,
  isValidPublicToken,
  normalizeStoreDomain,
} from './client';

test('normalizeStoreDomain strips protocol and path', () => {
  assert.equal(normalizeStoreDomain('https://shopgymglo.com/'), 'shopgymglo.com');
  assert.equal(normalizeStoreDomain('http://my-brand.myshopify.com/store'), 'my-brand.myshopify.com');
  assert.equal(normalizeStoreDomain('test'), 'test');
});

test('getShopifyConfig resolves browser public env vars cleanly and rejects test placeholders', () => {
  const fallbackCfg = getShopifyConfig({
    VITE_SHOPIFY_STORE_DOMAIN: 'test',
    VITE_SHOPIFY_STOREFRONT_API_VERSION: 'test',
    VITE_SHOPIFY_STOREFRONT_PUBLIC_TOKEN: 'test',
  });
  assert.equal(fallbackCfg.storeDomain, 'prq6a4-gj.myshopify.com');
  assert.equal(fallbackCfg.apiVersion, '2026-10');
  assert.equal(fallbackCfg.publicToken, null);

  const customCfg = getShopifyConfig({
    VITE_SHOPIFY_STORE_DOMAIN: 'https://shopgymglo.com/',
    VITE_SHOPIFY_STOREFRONT_API_VERSION: '2026-01',
    NEXT_PUBLIC_SHOPIFY_STOREFRONT_PUBLIC_TOKEN: '4b732a62ab005b9ecaa96c5459b16844',
  });
  assert.equal(customCfg.storeDomain, 'shopgymglo.com');
  assert.equal(customCfg.apiVersion, '2026-01');
  assert.equal(customCfg.publicToken, '4b732a62ab005b9ecaa96c5459b16844');
  assert.equal(
    getShopifyEndpoint({
      VITE_SHOPIFY_STORE_DOMAIN: 'shopgymglo.com',
      VITE_SHOPIFY_STOREFRONT_API_VERSION: '2026-01',
    }),
    'https://shopgymglo.com/api/2026-01/graphql.json'
  );
});

test('isValidPublicToken rejects private shpat_ tokens and placeholders', () => {
  assert.equal(isValidPublicToken('shpat_1234567890abcdef'), false);
  assert.equal(isValidPublicToken('test'), false);
  assert.equal(isValidPublicToken('4b732a62ab005b9ecaa96c5459b16844'), true);
});
