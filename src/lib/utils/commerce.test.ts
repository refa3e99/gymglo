import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDiscountPercent,
  calculateFreeShippingProgress,
  extractCollectionFacets,
  filterAndSortProducts,
  findMatchingVariant,
  formatMoney,
  isOptionValueAvailable,
  resolveProductImageForColor,
} from './commerce';
import type { ProductVariant, ShopifyProduct } from '../shopify/types';

const sampleVariants: ProductVariant[] = [
  {
    id: 'v1',
    title: 'Obsidian / S',
    sku: 'GG-01-OBS-S',
    availableForSale: true,
    price: { amount: '58.00', currencyCode: 'USD' },
    compareAtPrice: { amount: '72.00', currencyCode: 'USD' },
    selectedOptions: [
      { name: 'Color', value: 'Obsidian' },
      { name: 'Size', value: 'S' },
    ],
  },
  {
    id: 'v2',
    title: 'Obsidian / M',
    sku: 'GG-01-OBS-M',
    availableForSale: false,
    price: { amount: '58.00', currencyCode: 'USD' },
    compareAtPrice: { amount: '72.00', currencyCode: 'USD' },
    selectedOptions: [
      { name: 'Color', value: 'Obsidian' },
      { name: 'Size', value: 'M' },
    ],
  },
  {
    id: 'v3',
    title: 'Charcoal / M',
    sku: 'GG-01-CHR-M',
    availableForSale: true,
    price: { amount: '62.00', currencyCode: 'USD' },
    compareAtPrice: null,
    selectedOptions: [
      { name: 'Color', value: 'Charcoal' },
      { name: 'Size', value: 'M' },
    ],
  },
];

const sampleProducts: ShopifyProduct[] = [
  {
    id: 'p1',
    handle: 'apex-compression-tee',
    title: 'Apex Seamless Compression Tee',
    description: 'Compression training shirt',
    vendor: 'Gym Glo',
    productType: 'Tops',
    tags: ['men', 'training', 'best-seller'],
    availableForSale: true,
    createdAt: '2026-10-01T00:00:00Z',
    featuredImage: null,
    images: [],
    options: [
      { id: 'o1', name: 'Color', values: ['Obsidian', 'Charcoal'] },
      { id: 'o2', name: 'Size', values: ['S', 'M'] },
    ],
    variants: sampleVariants,
    priceRange: {
      minVariantPrice: { amount: '58.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '62.00', currencyCode: 'USD' },
    },
  },
  {
    id: 'p2',
    handle: 'sculpt-leggings',
    title: 'Sculpt High-Rise Legging',
    description: 'Seamless high-rise leggings',
    vendor: 'Gym Glo',
    productType: 'Bottoms',
    tags: ['women', 'training'],
    availableForSale: true,
    createdAt: '2026-11-15T00:00:00Z',
    featuredImage: null,
    images: [],
    options: [
      { id: 'o3', name: 'Color', values: ['Slate'] },
      { id: 'o4', name: 'Size', values: ['XS', 'S'] },
    ],
    variants: [
      {
        id: 'v4',
        title: 'Slate / XS',
        sku: 'GG-02-SLT-XS',
        availableForSale: true,
        price: { amount: '88.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Slate' },
          { name: 'Size', value: 'XS' },
        ],
      },
    ],
    priceRange: {
      minVariantPrice: { amount: '88.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '88.00', currencyCode: 'USD' },
    },
  },
];

test('formatMoney formats whole and fractional USD values cleanly', () => {
  assert.equal(formatMoney({ amount: '58.00', currencyCode: 'USD' }), '$58');
  assert.equal(formatMoney({ amount: '58.50', currencyCode: 'USD' }), '$58.50');
});

test('calculateDiscountPercent returns rounded percentage or null', () => {
  assert.equal(calculateDiscountPercent('54.00', '72.00'), 25);
  assert.equal(calculateDiscountPercent('72.00', '72.00'), null);
  assert.equal(calculateDiscountPercent('72.00', null), null);
});

test('calculateFreeShippingProgress tracks remaining amount and qualification', () => {
  const under = calculateFreeShippingProgress('75.00', 120);
  assert.equal(under.remaining, 45);
  assert.equal(under.qualified, false);
  assert.equal(under.percent, 63);

  const over = calculateFreeShippingProgress('145.00', 120);
  assert.equal(over.remaining, 0);
  assert.equal(over.qualified, true);
  assert.equal(over.percent, 100);
});

test('variant selection resolves matching variant and detects unavailable options', () => {
  const v = findMatchingVariant(sampleVariants, { Color: 'Obsidian', Size: 'M' });
  assert.equal(v?.id, 'v2');
  assert.equal(v?.availableForSale, false);

  assert.equal(
    isOptionValueAvailable(sampleVariants, 'Size', 'M', { Color: 'Obsidian' }),
    false
  );
  assert.equal(
    isOptionValueAvailable(sampleVariants, 'Size', 'M', { Color: 'Charcoal' }),
    true
  );
});

test('filterAndSortProducts filters by gender, category, and sorts by price', () => {
  const facets = extractCollectionFacets(sampleProducts);
  assert.deepEqual(facets.categories, ['Bottoms', 'Tops']);
  assert.deepEqual(facets.sizes, ['XS', 'S', 'M']);

  const womenOnly = filterAndSortProducts(sampleProducts, { gender: ['Women'] });
  assert.equal(womenOnly.length, 1);
  assert.equal(womenOnly[0].handle, 'sculpt-leggings');

  const desc = filterAndSortProducts(sampleProducts, { sort: 'price-desc' });
  assert.equal(desc[0].handle, 'sculpt-leggings');
  assert.equal(desc[1].handle, 'apex-compression-tee');
});

test('resolveProductImageForColor handles distinct variant images and shared-image gallery fallback', () => {
  const sharedUrl = 'https://cdn.example.com/featured.png';
  const productSharedVariants: ShopifyProduct = {
    ...sampleProducts[0],
    featuredImage: { url: sharedUrl, altText: null },
    images: [
      { url: 'https://cdn.example.com/baby-blue.png', altText: null },
      { url: 'https://cdn.example.com/brown.png', altText: null },
      { url: 'https://cdn.example.com/black.png', altText: null },
    ],
    options: [
      { id: 'o1', name: 'Color', values: ['Baby Blue', 'Brown', 'Black'] },
      { id: 'o2', name: 'Size', values: ['S'] },
    ],
    variants: [
      {
        id: 'v-blue',
        title: 'Baby Blue / S',
        sku: '1',
        availableForSale: true,
        price: { amount: '35', currencyCode: 'JOD' },
        compareAtPrice: null,
        selectedOptions: [{ name: 'Color', value: 'Baby Blue' }, { name: 'Size', value: 'S' }],
        image: { url: sharedUrl, altText: null },
      },
      {
        id: 'v-brown',
        title: 'Brown / S',
        sku: '2',
        availableForSale: true,
        price: { amount: '35', currencyCode: 'JOD' },
        compareAtPrice: null,
        selectedOptions: [{ name: 'Color', value: 'Brown' }, { name: 'Size', value: 'S' }],
        image: { url: sharedUrl, altText: null },
      },
      {
        id: 'v-black',
        title: 'Black / S',
        sku: '3',
        availableForSale: false,
        price: { amount: '35', currencyCode: 'JOD' },
        compareAtPrice: null,
        selectedOptions: [{ name: 'Color', value: 'Black' }, { name: 'Size', value: 'S' }],
        image: { url: sharedUrl, altText: null },
      },
    ],
  };

  assert.equal(
    resolveProductImageForColor(productSharedVariants, 'Color', 'Brown', productSharedVariants.variants[1]),
    'https://cdn.example.com/brown.png'
  );
  assert.equal(
    resolveProductImageForColor(productSharedVariants, 'Color', 'Black', productSharedVariants.variants[2]),
    'https://cdn.example.com/black.png'
  );

  const productDistinctVariants: ShopifyProduct = {
    ...productSharedVariants,
    variants: [
      { ...productSharedVariants.variants[0], image: { url: 'https://cdn.example.com/v-blue.png', altText: null } },
      { ...productSharedVariants.variants[1], image: { url: 'https://cdn.example.com/v-brown.png', altText: null } },
      { ...productSharedVariants.variants[2], image: { url: 'https://cdn.example.com/v-black.png', altText: null } },
    ],
  };
  assert.equal(
    resolveProductImageForColor(productDistinctVariants, 'Color', 'Brown', productDistinctVariants.variants[1]),
    'https://cdn.example.com/v-brown.png'
  );
});
