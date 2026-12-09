import crypto from 'node:crypto';
import type {
  CartLine,
  CustomerAddress,
  ShopifyCart,
  ShopifyCollection,
  ShopifyCustomer,
  ShopifyProduct,
} from '../src/lib/shopify/types';

const IMG_HERO = '/src/assets/images/hero_athletic_runner_1796638734173.jpg';
const IMG_EDITORIAL = '/src/assets/images/editorial_training_collection_1796638733836.jpg';
const IMG_TEE = '/src/assets/images/product_compression_tee_1796638734612.jpg';
const IMG_LEGGINGS = '/src/assets/images/product_sculpt_leggings_1796638736254.jpg';
const IMG_SHORTS = '/src/assets/images/product_training_shorts_1796638735147.jpg';
const IMG_HOODIE = '/src/assets/images/product_tech_hoodie_1796638734889.jpg';

const PREVIEW_PRODUCTS: ShopifyProduct[] = [
  {
    id: 'gid://shopify/Product/1001',
    handle: 'apex-seamless-compression-tee',
    title: 'Apex Seamless Compression Tee',
    description:
      'Second-skin engineered knit compression top with zonal mesh ventilation across the spine and underarms. Built for high-output strength and conditioning sessions.',
    vendor: 'Gym Glo',
    productType: 'Tops',
    tags: ['men', 'training', 'new-arrival', 'best-seller'],
    availableForSale: true,
    createdAt: '2026-11-28T10:00:00Z',
    featuredImage: { url: IMG_TEE, altText: 'Apex Seamless Compression Tee in Obsidian Black', width: 1200, height: 900 },
    images: [
      { url: IMG_TEE, altText: 'Apex Seamless Compression Tee in Obsidian Black', width: 1200, height: 900 },
      { url: IMG_EDITORIAL, altText: 'Apex Compression Tee worn during kettlebell training', width: 1200, height: 675 },
    ],
    colorSwatches: {
      Obsidian: '#111111',
      Charcoal: '#33363B',
    },
    options: [
      { id: 'opt-color-1001', name: 'Color', values: ['Obsidian', 'Charcoal'] },
      { id: 'opt-size-1001', name: 'Size', values: ['S', 'M', 'L', 'XL'] },
    ],
    details: {
      fabric: '78% Recycled Polyamide, 14% Polyester, 8% Elastane (210 gsm seamless knit)',
      fit: 'Second-skin compression fit. Size up for a more relaxed athletic silhouette.',
      care: 'Machine wash cold gentle cycle. Lay flat to dry. Do not iron or bleach.',
    },
    priceRange: {
      minVariantPrice: { amount: '58.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '58.00', currencyCode: 'USD' },
    },
    variants: [
      {
        id: 'gid://shopify/ProductVariant/10011',
        title: 'Obsidian / S',
        sku: 'GG-APX-OBS-S',
        availableForSale: true,
        quantityAvailable: 14,
        price: { amount: '58.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Obsidian' },
          { name: 'Size', value: 'S' },
        ],
        image: { url: IMG_TEE, altText: 'Obsidian Black Compression Tee' },
      },
      {
        id: 'gid://shopify/ProductVariant/10012',
        title: 'Obsidian / M',
        sku: 'GG-APX-OBS-M',
        availableForSale: true,
        quantityAvailable: 22,
        price: { amount: '58.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Obsidian' },
          { name: 'Size', value: 'M' },
        ],
        image: { url: IMG_TEE, altText: 'Obsidian Black Compression Tee' },
      },
      {
        id: 'gid://shopify/ProductVariant/10013',
        title: 'Obsidian / L',
        sku: 'GG-APX-OBS-L',
        availableForSale: true,
        quantityAvailable: 9,
        price: { amount: '58.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Obsidian' },
          { name: 'Size', value: 'L' },
        ],
        image: { url: IMG_TEE, altText: 'Obsidian Black Compression Tee' },
      },
      {
        id: 'gid://shopify/ProductVariant/10014',
        title: 'Obsidian / XL',
        sku: 'GG-APX-OBS-XL',
        availableForSale: false,
        quantityAvailable: 0,
        price: { amount: '58.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Obsidian' },
          { name: 'Size', value: 'XL' },
        ],
        image: { url: IMG_TEE, altText: 'Obsidian Black Compression Tee' },
      },
      {
        id: 'gid://shopify/ProductVariant/10015',
        title: 'Charcoal / S',
        sku: 'GG-APX-CHR-S',
        availableForSale: true,
        quantityAvailable: 7,
        price: { amount: '58.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Charcoal' },
          { name: 'Size', value: 'S' },
        ],
        image: { url: IMG_EDITORIAL, altText: 'Charcoal Compression Tee in motion' },
      },
      {
        id: 'gid://shopify/ProductVariant/10016',
        title: 'Charcoal / M',
        sku: 'GG-APX-CHR-M',
        availableForSale: true,
        quantityAvailable: 12,
        price: { amount: '58.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Charcoal' },
          { name: 'Size', value: 'M' },
        ],
        image: { url: IMG_EDITORIAL, altText: 'Charcoal Compression Tee in motion' },
      },
      {
        id: 'gid://shopify/ProductVariant/10017',
        title: 'Charcoal / L',
        sku: 'GG-APX-CHR-L',
        availableForSale: true,
        quantityAvailable: 5,
        price: { amount: '58.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Charcoal' },
          { name: 'Size', value: 'L' },
        ],
        image: { url: IMG_EDITORIAL, altText: 'Charcoal Compression Tee in motion' },
      },
      {
        id: 'gid://shopify/ProductVariant/10018',
        title: 'Charcoal / XL',
        sku: 'GG-APX-CHR-XL',
        availableForSale: true,
        quantityAvailable: 4,
        price: { amount: '58.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Charcoal' },
          { name: 'Size', value: 'XL' },
        ],
        image: { url: IMG_EDITORIAL, altText: 'Charcoal Compression Tee in motion' },
      },
    ],
  },
  {
    id: 'gid://shopify/Product/1002',
    handle: 'sculpt-seamless-legging-set',
    title: 'Sculpt Seamless High-Rise Legging',
    description:
      'Contoured 4-way stretch high-rise training legging engineered with zero front seam, sweat-wicking interlock knit, and supportive compressive waistband.',
    vendor: 'Gym Glo',
    productType: 'Bottoms',
    tags: ['women', 'training', 'new-arrival', 'best-seller'],
    availableForSale: true,
    createdAt: '2026-12-01T10:00:00Z',
    featuredImage: { url: IMG_LEGGINGS, altText: 'Sculpt Seamless High-Rise Legging in Slate Charcoal', width: 1200, height: 900 },
    images: [
      { url: IMG_LEGGINGS, altText: 'Sculpt Seamless High-Rise Legging in Slate Charcoal', width: 1200, height: 900 },
      { url: IMG_HERO, altText: 'Sculpt Seamless performance sprint fit', width: 1200, height: 675 },
    ],
    colorSwatches: {
      Slate: '#4A5568',
      Obsidian: '#111111',
    },
    options: [
      { id: 'opt-color-1002', name: 'Color', values: ['Slate', 'Obsidian'] },
      { id: 'opt-size-1002', name: 'Size', values: ['XS', 'S', 'M', 'L'] },
    ],
    details: {
      fabric: '75% Nylon Microfiber, 25% Lycra Sport Elastane (matte peach-soft finish)',
      fit: 'High-rise 25-inch inseam with zero front seam for squat-proof coverage.',
      care: 'Wash cold with like colors. Air dry only to preserve compression recovery.',
    },
    priceRange: {
      minVariantPrice: { amount: '88.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '88.00', currencyCode: 'USD' },
    },
    variants: [
      {
        id: 'gid://shopify/ProductVariant/10021',
        title: 'Slate / XS',
        sku: 'GG-SCP-SLT-XS',
        availableForSale: true,
        quantityAvailable: 11,
        price: { amount: '88.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Slate' },
          { name: 'Size', value: 'XS' },
        ],
        image: { url: IMG_LEGGINGS, altText: 'Slate High-Rise Legging' },
      },
      {
        id: 'gid://shopify/ProductVariant/10022',
        title: 'Slate / S',
        sku: 'GG-SCP-SLT-S',
        availableForSale: true,
        quantityAvailable: 18,
        price: { amount: '88.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Slate' },
          { name: 'Size', value: 'S' },
        ],
        image: { url: IMG_LEGGINGS, altText: 'Slate High-Rise Legging' },
      },
      {
        id: 'gid://shopify/ProductVariant/10023',
        title: 'Slate / M',
        sku: 'GG-SCP-SLT-M',
        availableForSale: true,
        quantityAvailable: 15,
        price: { amount: '88.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Slate' },
          { name: 'Size', value: 'M' },
        ],
        image: { url: IMG_LEGGINGS, altText: 'Slate High-Rise Legging' },
      },
      {
        id: 'gid://shopify/ProductVariant/10024',
        title: 'Slate / L',
        sku: 'GG-SCP-SLT-L',
        availableForSale: true,
        quantityAvailable: 6,
        price: { amount: '88.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Slate' },
          { name: 'Size', value: 'L' },
        ],
        image: { url: IMG_LEGGINGS, altText: 'Slate High-Rise Legging' },
      },
      {
        id: 'gid://shopify/ProductVariant/10025',
        title: 'Obsidian / S',
        sku: 'GG-SCP-OBS-S',
        availableForSale: true,
        quantityAvailable: 10,
        price: { amount: '88.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Obsidian' },
          { name: 'Size', value: 'S' },
        ],
        image: { url: IMG_HERO, altText: 'Obsidian Legging sprint fit' },
      },
      {
        id: 'gid://shopify/ProductVariant/10026',
        title: 'Obsidian / M',
        sku: 'GG-SCP-OBS-M',
        availableForSale: false,
        quantityAvailable: 0,
        price: { amount: '88.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Obsidian' },
          { name: 'Size', value: 'M' },
        ],
        image: { url: IMG_HERO, altText: 'Obsidian Legging sprint fit' },
      },
    ],
  },
  {
    id: 'gid://shopify/Product/1003',
    handle: 'stride-5-inch-running-short',
    title: 'Stride 5" Aero Ripstop Short',
    description:
      'Featherweight water-repellent ripstop running and conditioning shorts featuring bonded hems, laser-perforated side panels, and high-vis lime drawcord tips.',
    vendor: 'Gym Glo',
    productType: 'Shorts',
    tags: ['men', 'running', 'training', 'new-arrival', 'best-seller'],
    availableForSale: true,
    createdAt: '2026-12-03T10:00:00Z',
    featuredImage: { url: IMG_SHORTS, altText: 'Stride 5-Inch Aero Ripstop Short in Charcoal', width: 1200, height: 900 },
    images: [
      { url: IMG_SHORTS, altText: 'Stride 5-Inch Aero Ripstop Short in Charcoal', width: 1200, height: 900 },
      { url: IMG_EDITORIAL, altText: 'Stride Short worn during studio kettlebell workout', width: 1200, height: 675 },
    ],
    colorSwatches: {
      Charcoal: '#2A2D32',
      Olive: '#4B5340',
    },
    options: [
      { id: 'opt-color-1003', name: 'Color', values: ['Charcoal', 'Olive'] },
      { id: 'opt-size-1003', name: 'Size', values: ['S', 'M', 'L', 'XL'] },
    ],
    details: {
      fabric: '88% Recycled Ripstop Polyester, 12% Elastane with DWR water-repellent finish',
      fit: '5-inch athletic inseam with split hem and zip phone pocket.',
      care: 'Machine wash cold. Tumble dry low.',
    },
    priceRange: {
      minVariantPrice: { amount: '64.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '64.00', currencyCode: 'USD' },
    },
    variants: [
      {
        id: 'gid://shopify/ProductVariant/10031',
        title: 'Charcoal / S',
        sku: 'GG-STR-CHR-S',
        availableForSale: true,
        quantityAvailable: 12,
        price: { amount: '64.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Charcoal' },
          { name: 'Size', value: 'S' },
        ],
        image: { url: IMG_SHORTS, altText: 'Charcoal Aero Ripstop Short' },
      },
      {
        id: 'gid://shopify/ProductVariant/10032',
        title: 'Charcoal / M',
        sku: 'GG-STR-CHR-M',
        availableForSale: true,
        quantityAvailable: 20,
        price: { amount: '64.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Charcoal' },
          { name: 'Size', value: 'M' },
        ],
        image: { url: IMG_SHORTS, altText: 'Charcoal Aero Ripstop Short' },
      },
      {
        id: 'gid://shopify/ProductVariant/10033',
        title: 'Charcoal / L',
        sku: 'GG-STR-CHR-L',
        availableForSale: true,
        quantityAvailable: 14,
        price: { amount: '64.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Charcoal' },
          { name: 'Size', value: 'L' },
        ],
        image: { url: IMG_SHORTS, altText: 'Charcoal Aero Ripstop Short' },
      },
      {
        id: 'gid://shopify/ProductVariant/10034',
        title: 'Olive / M',
        sku: 'GG-STR-OLV-M',
        availableForSale: true,
        quantityAvailable: 9,
        price: { amount: '64.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Olive' },
          { name: 'Size', value: 'M' },
        ],
        image: { url: IMG_EDITORIAL, altText: 'Olive training short' },
      },
      {
        id: 'gid://shopify/ProductVariant/10035',
        title: 'Olive / L',
        sku: 'GG-STR-OLV-L',
        availableForSale: true,
        quantityAvailable: 8,
        price: { amount: '64.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Olive' },
          { name: 'Size', value: 'L' },
        ],
        image: { url: IMG_EDITORIAL, altText: 'Olive training short' },
      },
    ],
  },
  {
    id: 'gid://shopify/Product/1004',
    handle: 'velocity-tech-fleece-zip',
    title: 'Velocity Tech-Fleece Funnel Zip',
    description:
      'Structured 380 gsm double-knit thermal funnel jacket with articulated raglan sleeves, matte storm zippers, and sculpted athletic drape.',
    vendor: 'Gym Glo',
    productType: 'Outerwear',
    tags: ['men', 'women', 'training', 'sale', 'best-seller'],
    availableForSale: true,
    createdAt: '2026-10-12T10:00:00Z',
    featuredImage: { url: IMG_HOODIE, altText: 'Velocity Tech-Fleece Funnel Zip in Heather Charcoal', width: 1200, height: 900 },
    images: [
      { url: IMG_HOODIE, altText: 'Velocity Tech-Fleece Funnel Zip in Heather Charcoal', width: 1200, height: 900 },
    ],
    colorSwatches: {
      Charcoal: '#3A3D42',
      Obsidian: '#111111',
    },
    options: [
      { id: 'opt-color-1004', name: 'Color', values: ['Charcoal', 'Obsidian'] },
      { id: 'opt-size-1004', name: 'Size', values: ['XS', 'S', 'M', 'L', 'XL'] },
    ],
    details: {
      fabric: '66% Organic Cotton, 34% Recycled Polyester Scuba Interlock (380 gsm)',
      fit: 'Structured athletic cut with dropped shoulder mobility.',
      care: 'Machine wash cold inside out. Hang dry.',
    },
    priceRange: {
      minVariantPrice: { amount: '112.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '112.00', currencyCode: 'USD' },
    },
    compareAtPriceRange: {
      minVariantPrice: { amount: '140.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '140.00', currencyCode: 'USD' },
    },
    variants: [
      {
        id: 'gid://shopify/ProductVariant/10041',
        title: 'Charcoal / S',
        sku: 'GG-VEL-CHR-S',
        availableForSale: true,
        quantityAvailable: 8,
        price: { amount: '112.00', currencyCode: 'USD' },
        compareAtPrice: { amount: '140.00', currencyCode: 'USD' },
        selectedOptions: [
          { name: 'Color', value: 'Charcoal' },
          { name: 'Size', value: 'S' },
        ],
        image: { url: IMG_HOODIE, altText: 'Charcoal Velocity Funnel Zip' },
      },
      {
        id: 'gid://shopify/ProductVariant/10042',
        title: 'Charcoal / M',
        sku: 'GG-VEL-CHR-M',
        availableForSale: true,
        quantityAvailable: 14,
        price: { amount: '112.00', currencyCode: 'USD' },
        compareAtPrice: { amount: '140.00', currencyCode: 'USD' },
        selectedOptions: [
          { name: 'Color', value: 'Charcoal' },
          { name: 'Size', value: 'M' },
        ],
        image: { url: IMG_HOODIE, altText: 'Charcoal Velocity Funnel Zip' },
      },
      {
        id: 'gid://shopify/ProductVariant/10043',
        title: 'Charcoal / L',
        sku: 'GG-VEL-CHR-L',
        availableForSale: true,
        quantityAvailable: 10,
        price: { amount: '112.00', currencyCode: 'USD' },
        compareAtPrice: { amount: '140.00', currencyCode: 'USD' },
        selectedOptions: [
          { name: 'Color', value: 'Charcoal' },
          { name: 'Size', value: 'L' },
        ],
        image: { url: IMG_HOODIE, altText: 'Charcoal Velocity Funnel Zip' },
      },
      {
        id: 'gid://shopify/ProductVariant/10044',
        title: 'Obsidian / M',
        sku: 'GG-VEL-OBS-M',
        availableForSale: true,
        quantityAvailable: 5,
        price: { amount: '112.00', currencyCode: 'USD' },
        compareAtPrice: { amount: '140.00', currencyCode: 'USD' },
        selectedOptions: [
          { name: 'Color', value: 'Obsidian' },
          { name: 'Size', value: 'M' },
        ],
        image: { url: IMG_HOODIE, altText: 'Obsidian Velocity Funnel Zip' },
      },
    ],
  },
  {
    id: 'gid://shopify/Product/1005',
    handle: 'pulse-high-impact-bra',
    title: 'Pulse Seamless High-Impact Bra',
    description:
      'Engineered racerback support bra with bonded chest band, breathable micro-rib knitting, and moisture-wicking lining for sprint and HIIT training.',
    vendor: 'Gym Glo',
    productType: 'Tops',
    tags: ['women', 'running', 'training', 'new-arrival'],
    availableForSale: true,
    createdAt: '2026-12-04T10:00:00Z',
    featuredImage: { url: IMG_LEGGINGS, altText: 'Pulse Seamless High-Impact Bra in Slate', width: 1200, height: 900 },
    images: [
      { url: IMG_LEGGINGS, altText: 'Pulse Seamless High-Impact Bra in Slate', width: 1200, height: 900 },
    ],
    colorSwatches: {
      Slate: '#4A5568',
      Obsidian: '#111111',
    },
    options: [
      { id: 'opt-color-1005', name: 'Color', values: ['Slate', 'Obsidian'] },
      { id: 'opt-size-1005', name: 'Size', values: ['XS', 'S', 'M', 'L'] },
    ],
    details: {
      fabric: '76% Recycled Nylon, 24% Elastane high-recovery power mesh',
      fit: 'High-support racerback compression with removable cups.',
      care: 'Machine wash cold in laundry bag. Lay flat to dry.',
    },
    priceRange: {
      minVariantPrice: { amount: '48.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '48.00', currencyCode: 'USD' },
    },
    variants: [
      {
        id: 'gid://shopify/ProductVariant/10051',
        title: 'Slate / XS',
        sku: 'GG-PLS-SLT-XS',
        availableForSale: true,
        quantityAvailable: 9,
        price: { amount: '48.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Slate' },
          { name: 'Size', value: 'XS' },
        ],
      },
      {
        id: 'gid://shopify/ProductVariant/10052',
        title: 'Slate / S',
        sku: 'GG-PLS-SLT-S',
        availableForSale: true,
        quantityAvailable: 16,
        price: { amount: '48.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Slate' },
          { name: 'Size', value: 'S' },
        ],
      },
      {
        id: 'gid://shopify/ProductVariant/10053',
        title: 'Slate / M',
        sku: 'GG-PLS-SLT-M',
        availableForSale: true,
        quantityAvailable: 11,
        price: { amount: '48.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Slate' },
          { name: 'Size', value: 'M' },
        ],
      },
      {
        id: 'gid://shopify/ProductVariant/10054',
        title: 'Obsidian / S',
        sku: 'GG-PLS-OBS-S',
        availableForSale: true,
        quantityAvailable: 10,
        price: { amount: '48.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Obsidian' },
          { name: 'Size', value: 'S' },
        ],
      },
    ],
  },
  {
    id: 'gid://shopify/Product/1006',
    handle: 'kinetix-transit-duffel-32l',
    title: 'Kinetix 32L Ballistic Gym Duffel',
    description:
      'Water-resistant 1680D ballistic nylon training duffel featuring a ventilated footwear tunnel, padded 16" laptop sleeve, and anodized aluminum hardware.',
    vendor: 'Gym Glo',
    productType: 'Accessories',
    tags: ['accessories', 'training', 'running', 'best-seller', 'new-arrival'],
    availableForSale: true,
    createdAt: '2026-11-22T10:00:00Z',
    featuredImage: { url: IMG_HOODIE, altText: 'Kinetix 32L Ballistic Gym Duffel in Matte Black', width: 1200, height: 900 },
    images: [
      { url: IMG_HOODIE, altText: 'Kinetix 32L Ballistic Gym Duffel in Matte Black', width: 1200, height: 900 },
    ],
    colorSwatches: {
      Obsidian: '#111111',
    },
    options: [
      { id: 'opt-color-1006', name: 'Color', values: ['Obsidian'] },
      { id: 'opt-size-1006', name: 'Size', values: ['One Size'] },
    ],
    details: {
      fabric: '1680D Ballistic Cordura Nylon with waterproof TPU base coating',
      fit: '32L cabin-compliant dimensions (52cm x 28cm x 24cm).',
      care: 'Spot clean with damp cloth. Air dry.',
    },
    priceRange: {
      minVariantPrice: { amount: '128.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '128.00', currencyCode: 'USD' },
    },
    variants: [
      {
        id: 'gid://shopify/ProductVariant/10061',
        title: 'Obsidian / One Size',
        sku: 'GG-KNX-OBS-OS',
        availableForSale: true,
        quantityAvailable: 19,
        price: { amount: '128.00', currencyCode: 'USD' },
        compareAtPrice: null,
        selectedOptions: [
          { name: 'Color', value: 'Obsidian' },
          { name: 'Size', value: 'One Size' },
        ],
      },
    ],
  },
  {
    id: 'gid://shopify/Product/1007',
    handle: 'sprint-pro-compression-short',
    title: 'Sprint Pro 6" Compression Short',
    description:
      'High-output track and sprint compression liner short with silicone leg grippers, chafe-free flatlock seams, and drop-in thigh pocket.',
    vendor: 'Gym Glo',
    productType: 'Shorts',
    tags: ['women', 'men', 'running', 'sale'],
    availableForSale: true,
    createdAt: '2026-09-18T10:00:00Z',
    featuredImage: { url: IMG_HERO, altText: 'Sprint Pro Compression Short worn on track', width: 1200, height: 675 },
    images: [
      { url: IMG_HERO, altText: 'Sprint Pro Compression Short worn on track', width: 1200, height: 675 },
      { url: IMG_SHORTS, altText: 'Sprint Pro Compression Short flatlay', width: 1200, height: 900 },
    ],
    colorSwatches: {
      Obsidian: '#111111',
      Charcoal: '#33363B',
    },
    options: [
      { id: 'opt-color-1007', name: 'Color', values: ['Obsidian', 'Charcoal'] },
      { id: 'opt-size-1007', name: 'Size', values: ['XS', 'S', 'M', 'L'] },
    ],
    details: {
      fabric: '72% Recycled Polyamide, 28% Elastane high-gauge warp knit',
      fit: 'Locked-in 6-inch mid-thigh compression fit.',
      care: 'Machine wash cold. Hang dry.',
    },
    priceRange: {
      minVariantPrice: { amount: '44.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '44.00', currencyCode: 'USD' },
    },
    compareAtPriceRange: {
      minVariantPrice: { amount: '56.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '56.00', currencyCode: 'USD' },
    },
    variants: [
      {
        id: 'gid://shopify/ProductVariant/10071',
        title: 'Obsidian / XS',
        sku: 'GG-SPR-OBS-XS',
        availableForSale: true,
        quantityAvailable: 6,
        price: { amount: '44.00', currencyCode: 'USD' },
        compareAtPrice: { amount: '56.00', currencyCode: 'USD' },
        selectedOptions: [
          { name: 'Color', value: 'Obsidian' },
          { name: 'Size', value: 'XS' },
        ],
      },
      {
        id: 'gid://shopify/ProductVariant/10072',
        title: 'Obsidian / S',
        sku: 'GG-SPR-OBS-S',
        availableForSale: true,
        quantityAvailable: 14,
        price: { amount: '44.00', currencyCode: 'USD' },
        compareAtPrice: { amount: '56.00', currencyCode: 'USD' },
        selectedOptions: [
          { name: 'Color', value: 'Obsidian' },
          { name: 'Size', value: 'S' },
        ],
      },
      {
        id: 'gid://shopify/ProductVariant/10073',
        title: 'Obsidian / M',
        sku: 'GG-SPR-OBS-M',
        availableForSale: true,
        quantityAvailable: 11,
        price: { amount: '44.00', currencyCode: 'USD' },
        compareAtPrice: { amount: '56.00', currencyCode: 'USD' },
        selectedOptions: [
          { name: 'Color', value: 'Obsidian' },
          { name: 'Size', value: 'M' },
        ],
      },
      {
        id: 'gid://shopify/ProductVariant/10074',
        title: 'Charcoal / M',
        sku: 'GG-SPR-CHR-M',
        availableForSale: true,
        quantityAvailable: 7,
        price: { amount: '44.00', currencyCode: 'USD' },
        compareAtPrice: { amount: '56.00', currencyCode: 'USD' },
        selectedOptions: [
          { name: 'Color', value: 'Charcoal' },
          { name: 'Size', value: 'M' },
        ],
      },
    ],
  },
  {
    id: 'gid://shopify/Product/1008',
    handle: 'carbon-knit-training-tee',
    title: 'Carbon Knit Heavyweight Tee',
    description:
      'Relaxed drop-shoulder training tee woven from antimicrobial silver-ion cotton-poly jersey with laser-cut hem vents for heavy lifting days.',
    vendor: 'Gym Glo',
    productType: 'Tops',
    tags: ['men', 'training', 'sale'],
    availableForSale: true,
    createdAt: '2026-09-02T10:00:00Z',
    featuredImage: { url: IMG_EDITORIAL, altText: 'Carbon Knit Heavyweight Tee in Charcoal', width: 1200, height: 675 },
    images: [
      { url: IMG_EDITORIAL, altText: 'Carbon Knit Heavyweight Tee in Charcoal', width: 1200, height: 675 },
      { url: IMG_TEE, altText: 'Carbon Knit Tee fabric detail', width: 1200, height: 900 },
    ],
    colorSwatches: {
      Charcoal: '#33363B',
      Obsidian: '#111111',
    },
    options: [
      { id: 'opt-color-1008', name: 'Color', values: ['Charcoal', 'Obsidian'] },
      { id: 'opt-size-1008', name: 'Size', values: ['S', 'M', 'L', 'XL'] },
    ],
    details: {
      fabric: '60% Combed Organic Cotton, 40% Silver-Ion Polyester (260 gsm)',
      fit: 'Boxy athletic fit with extended shoulder seam.',
      care: 'Machine wash cold. Tumble dry low.',
    },
    priceRange: {
      minVariantPrice: { amount: '46.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '46.00', currencyCode: 'USD' },
    },
    compareAtPriceRange: {
      minVariantPrice: { amount: '62.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '62.00', currencyCode: 'USD' },
    },
    variants: [
      {
        id: 'gid://shopify/ProductVariant/10081',
        title: 'Charcoal / S',
        sku: 'GG-CRB-CHR-S',
        availableForSale: true,
        quantityAvailable: 12,
        price: { amount: '46.00', currencyCode: 'USD' },
        compareAtPrice: { amount: '62.00', currencyCode: 'USD' },
        selectedOptions: [
          { name: 'Color', value: 'Charcoal' },
          { name: 'Size', value: 'S' },
        ],
      },
      {
        id: 'gid://shopify/ProductVariant/10082',
        title: 'Charcoal / M',
        sku: 'GG-CRB-CHR-M',
        availableForSale: true,
        quantityAvailable: 15,
        price: { amount: '46.00', currencyCode: 'USD' },
        compareAtPrice: { amount: '62.00', currencyCode: 'USD' },
        selectedOptions: [
          { name: 'Color', value: 'Charcoal' },
          { name: 'Size', value: 'M' },
        ],
      },
      {
        id: 'gid://shopify/ProductVariant/10083',
        title: 'Obsidian / L',
        sku: 'GG-CRB-OBS-L',
        availableForSale: true,
        quantityAvailable: 9,
        price: { amount: '46.00', currencyCode: 'USD' },
        compareAtPrice: { amount: '62.00', currencyCode: 'USD' },
        selectedOptions: [
          { name: 'Color', value: 'Obsidian' },
          { name: 'Size', value: 'L' },
        ],
      },
    ],
  },
];

const PREVIEW_COLLECTIONS: ShopifyCollection[] = [
  {
    id: 'gid://shopify/Collection/2001',
    handle: 'all',
    title: 'All Performance Gear',
    description: 'Complete Gym Glo engineering across compression, training, running, and transit equipment.',
    image: { url: IMG_HERO, altText: 'All Performance Gear' },
  },
  {
    id: 'gid://shopify/Collection/2002',
    handle: 'new-arrivals',
    title: 'New Arrivals',
    description: 'Latest seasonal drop engineered with 4-way recovery knit and featherweight ripstop.',
    image: { url: IMG_HERO, altText: 'Gym Glo New Arrivals' },
  },
  {
    id: 'gid://shopify/Collection/2003',
    handle: 'men',
    title: "Men's Clothing",
    description: 'Compression tops, ripstop training shorts, and heavyweight studio layers built for men.',
    image: { url: IMG_EDITORIAL, altText: "Men's Clothing" },
  },
  {
    id: 'gid://shopify/Collection/2004',
    handle: 'women',
    title: "Women's Clothing",
    description: 'Sculpt seamless leggings, high-impact racerback bras, and technical studio layers.',
    image: { url: IMG_LEGGINGS, altText: "Women's Clothing" },
  },
  {
    id: 'gid://shopify/Collection/2005',
    handle: 'training',
    title: 'Training',
    description: 'Abrasion-resistant seamless knitwear and structured outerwear built for heavy iron and metcon.',
    image: { url: IMG_EDITORIAL, altText: 'Training Collection' },
  },
  {
    id: 'gid://shopify/Collection/2006',
    handle: 'running',
    title: 'Running',
    description: 'Zero-distraction aero ripstop shorts and locked-in track compression layers.',
    image: { url: IMG_SHORTS, altText: 'Running Collection' },
  },
  {
    id: 'gid://shopify/Collection/2007',
    handle: 'accessories',
    title: 'Accessories',
    description: 'Ballistic nylon gym duffels and transit gear engineered for locker room to street.',
    image: { url: IMG_HOODIE, altText: 'Accessories Collection' },
  },
  {
    id: 'gid://shopify/Collection/2008',
    handle: 'sale',
    title: 'Archive & Sale',
    description: 'Limited-run seasonal colorways and technical layers at archival pricing.',
    image: { url: IMG_HOODIE, altText: 'Archive & Sale' },
  },
];

function getProductsForCollectionHandle(handle: string): ShopifyProduct[] {
  switch (handle) {
    case 'all':
      return PREVIEW_PRODUCTS;
    case 'new-arrivals':
      return PREVIEW_PRODUCTS.filter((p) => p.tags.includes('new-arrival'));
    case 'men':
      return PREVIEW_PRODUCTS.filter((p) => p.tags.includes('men'));
    case 'women':
      return PREVIEW_PRODUCTS.filter((p) => p.tags.includes('women'));
    case 'training':
      return PREVIEW_PRODUCTS.filter((p) => p.tags.includes('training'));
    case 'running':
      return PREVIEW_PRODUCTS.filter((p) => p.tags.includes('running'));
    case 'accessories':
      return PREVIEW_PRODUCTS.filter((p) => p.productType === 'Accessories' || p.tags.includes('accessories'));
    case 'sale':
      return PREVIEW_PRODUCTS.filter(
        (p) => p.tags.includes('sale') || p.variants.some((v) => v.compareAtPrice !== null)
      );
    default:
      return [];
  }
}

interface InternalCartState {
  id: string;
  items: Array<{ lineId: string; variantId: string; quantity: number }>;
  discountCodes: string[];
}

const previewCarts = new Map<string, InternalCartState>();
const newsletterSubscribers = new Set<string>();

interface InternalCustomerRecord {
  id: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  acceptsMarketing: boolean;
  addresses: CustomerAddress[];
  orders: ShopifyCustomer['orders'];
}

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { hash, salt: actualSalt };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const { hash } = hashPassword(password, salt);
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(expectedHash, 'hex'));
}

const previewCustomersByEmail = new Map<string, InternalCustomerRecord>();
const previewSessions = new Map<string, string>(); // token -> email

// Seed one demo customer account for immediate testing
(() => {
  const { hash, salt } = hashPassword('GymGlo2026!');
  previewCustomersByEmail.set('alex@gymglo.fit', {
    id: 'gid://shopify/Customer/9001',
    email: 'alex@gymglo.fit',
    passwordHash: hash,
    passwordSalt: salt,
    firstName: 'Alex',
    lastName: 'Mercer',
    phone: '+1 (503) 555-0194',
    acceptsMarketing: true,
    addresses: [
      {
        id: 'gid://shopify/MailingAddress/1',
        firstName: 'Alex',
        lastName: 'Mercer',
        address1: '742 Concrete Ave',
        address2: 'Suite 4B',
        city: 'Portland',
        province: 'OR',
        zip: '97209',
        country: 'United States',
        phone: '+1 503 555 0194',
        isDefault: true,
      },
    ],
    orders: [
      {
        id: 'gid://shopify/Order/5042',
        orderNumber: 5042,
        processedAt: '2026-11-19T14:32:00Z',
        financialStatus: 'PAID',
        fulfillmentStatus: 'FULFILLED',
        totalPrice: { amount: '146.00', currencyCode: 'USD' },
        lineItems: [
          {
            title: 'Apex Seamless Compression Tee',
            quantity: 1,
            variantTitle: 'Obsidian / M',
            price: { amount: '58.00', currencyCode: 'USD' },
            imageUrl: IMG_TEE,
          },
          {
            title: 'Sculpt Seamless High-Rise Legging',
            quantity: 1,
            variantTitle: 'Slate / S',
            price: { amount: '88.00', currencyCode: 'USD' },
            imageUrl: IMG_LEGGINGS,
          },
        ],
      },
    ],
  });
})();

function buildShopifyCartFromState(state: InternalCartState): ShopifyCart {
  const lines: CartLine[] = [];
  let totalQuantity = 0;
  let subtotal = 0;

  for (const item of state.items) {
    let foundProduct: ShopifyProduct | undefined;
    let foundVariant: ShopifyProduct['variants'][number] | undefined;

    for (const p of PREVIEW_PRODUCTS) {
      const v = p.variants.find((variant) => variant.id === item.variantId);
      if (v) {
        foundProduct = p;
        foundVariant = v;
        break;
      }
    }

    if (!foundProduct || !foundVariant) continue;

    const unitPrice = parseFloat(foundVariant.price.amount);
    const lineTotal = unitPrice * item.quantity;
    subtotal += lineTotal;
    totalQuantity += item.quantity;

    lines.push({
      id: item.lineId,
      quantity: item.quantity,
      merchandise: {
        id: foundVariant.id,
        title: foundVariant.title,
        sku: foundVariant.sku,
        availableForSale: foundVariant.availableForSale,
        selectedOptions: foundVariant.selectedOptions,
        price: foundVariant.price,
        compareAtPrice: foundVariant.compareAtPrice,
        image: foundVariant.image || foundProduct.featuredImage,
        product: {
          id: foundProduct.id,
          handle: foundProduct.handle,
          title: foundProduct.title,
          vendor: foundProduct.vendor,
          productType: foundProduct.productType,
        },
      },
      cost: {
        subtotalAmount: { amount: lineTotal.toFixed(2), currencyCode: 'USD' },
        totalAmount: { amount: lineTotal.toFixed(2), currencyCode: 'USD' },
      },
    });
  }

  const activePromo = state.discountCodes.find((c) => c.toUpperCase() === 'GLO15');
  const discountValue = activePromo ? Number((subtotal * 0.15).toFixed(2)) : 0;
  const total = Math.max(0, subtotal - discountValue);

  return {
    id: state.id,
    checkoutUrl: `/checkout?cart=${encodeURIComponent(state.id)}`,
    totalQuantity,
    lines,
    discountCodes: state.discountCodes.map((code) => ({
      code,
      applicable: code.toUpperCase() === 'GLO15',
    })),
    cost: {
      subtotalAmount: { amount: subtotal.toFixed(2), currencyCode: 'USD' },
      discountAmount: discountValue > 0 ? { amount: discountValue.toFixed(2), currencyCode: 'USD' } : null,
      totalAmount: { amount: total.toFixed(2), currencyCode: 'USD' },
      totalTaxAmount: { amount: '0.00', currencyCode: 'USD' },
    },
  };
}

export const previewStore = {
  getCollections(): ShopifyCollection[] {
    return PREVIEW_COLLECTIONS.map((c) => ({
      ...c,
      productsCount: getProductsForCollectionHandle(c.handle).length,
    }));
  },

  getCollectionByHandle(handle: string): ShopifyCollection | null {
    const col = PREVIEW_COLLECTIONS.find((c) => c.handle === handle);
    if (!col) return null;
    const products = getProductsForCollectionHandle(handle);
    return {
      ...col,
      productsCount: products.length,
      products,
    };
  },

  getAllProducts(): ShopifyProduct[] {
    return PREVIEW_PRODUCTS;
  },

  getProductByHandle(handle: string): ShopifyProduct | null {
    return PREVIEW_PRODUCTS.find((p) => p.handle === handle) || null;
  },

  getRelatedProducts(product: ShopifyProduct): ShopifyProduct[] {
    return PREVIEW_PRODUCTS.filter((p) => p.id !== product.id).slice(0, 4);
  },

  searchProducts(query: string): ShopifyProduct[] {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return PREVIEW_PRODUCTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.productType.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  },

  getCart(cartId?: string | null): ShopifyCart | null {
    if (!cartId) return null;
    const state = previewCarts.get(cartId);
    if (!state) return null;
    return buildShopifyCartFromState(state);
  },

  createCart(): ShopifyCart {
    const id = `gid://shopify/Cart/preview_${crypto.randomUUID()}`;
    const state: InternalCartState = { id, items: [], discountCodes: [] };
    previewCarts.set(id, state);
    return buildShopifyCartFromState(state);
  },

  addCartLine(cartId: string | null | undefined, variantId: string, quantity: number): ShopifyCart {
    let state = cartId ? previewCarts.get(cartId) : undefined;
    if (!state) {
      const id = `gid://shopify/Cart/preview_${crypto.randomUUID()}`;
      state = { id, items: [], discountCodes: [] };
      previewCarts.set(id, state);
    }

    const existing = state.items.find((item) => item.variantId === variantId);
    if (existing) {
      existing.quantity = Math.min(20, existing.quantity + quantity);
    } else {
      state.items.push({
        lineId: `gid://shopify/CartLine/${crypto.randomUUID()}`,
        variantId,
        quantity,
      });
    }

    return buildShopifyCartFromState(state);
  },

  updateCartLine(cartId: string, lineId: string, quantity: number): ShopifyCart | null {
    const state = previewCarts.get(cartId);
    if (!state) return null;

    if (quantity <= 0) {
      state.items = state.items.filter((i) => i.lineId !== lineId);
    } else {
      const line = state.items.find((i) => i.lineId === lineId);
      if (line) {
        line.quantity = Math.min(20, quantity);
      }
    }

    return buildShopifyCartFromState(state);
  },

  removeCartLines(cartId: string, lineIds: string[]): ShopifyCart | null {
    const state = previewCarts.get(cartId);
    if (!state) return null;
    state.items = state.items.filter((i) => !lineIds.includes(i.lineId));
    return buildShopifyCartFromState(state);
  },

  applyDiscountCode(cartId: string, code: string): ShopifyCart | null {
    const state = previewCarts.get(cartId);
    if (!state) return null;
    const trimmed = code.trim().toUpperCase();
    state.discountCodes = trimmed ? [trimmed] : [];
    return buildShopifyCartFromState(state);
  },

  subscribeNewsletter(email: string): { email: string; subscribed: boolean } {
    newsletterSubscribers.add(email.toLowerCase());
    return { email: email.toLowerCase(), subscribed: true };
  },

  loginCustomer(email: string, password: string): { token: string; customer: ShopifyCustomer } | null {
    const record = previewCustomersByEmail.get(email.toLowerCase());
    if (!record) return null;
    if (!verifyPassword(password, record.passwordSalt, record.passwordHash)) {
      return null;
    }

    const token = crypto.randomBytes(24).toString('hex');
    previewSessions.set(token, record.email);
    return { token, customer: toPublicCustomer(record) };
  },

  registerCustomer(input: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    acceptsMarketing: boolean;
  }): { token: string; customer: ShopifyCustomer } | { error: string } {
    const normalizedEmail = input.email.toLowerCase();
    if (previewCustomersByEmail.has(normalizedEmail)) {
      return { error: 'An account with this email already exists.' };
    }

    const { hash, salt } = hashPassword(input.password);
    const record: InternalCustomerRecord = {
      id: `gid://shopify/Customer/${Date.now()}`,
      email: normalizedEmail,
      passwordHash: hash,
      passwordSalt: salt,
      firstName: input.firstName,
      lastName: input.lastName,
      phone: null,
      acceptsMarketing: input.acceptsMarketing,
      addresses: [],
      orders: [],
    };
    previewCustomersByEmail.set(normalizedEmail, record);
    const token = crypto.randomBytes(24).toString('hex');
    previewSessions.set(token, normalizedEmail);
    return { token, customer: toPublicCustomer(record) };
  },

  getCustomerByToken(token?: string | null): ShopifyCustomer | null {
    if (!token) return null;
    const email = previewSessions.get(token);
    if (!email) return null;
    const record = previewCustomersByEmail.get(email);
    return record ? toPublicCustomer(record) : null;
  },

  logoutCustomer(token?: string | null): void {
    if (token) previewSessions.delete(token);
  },

  addCustomerAddress(token: string, address: Omit<CustomerAddress, 'id'>): ShopifyCustomer | null {
    const email = previewSessions.get(token);
    if (!email) return null;
    const record = previewCustomersByEmail.get(email);
    if (!record) return null;
    const created: CustomerAddress = {
      ...address,
      id: `gid://shopify/MailingAddress/${Date.now()}`,
      isDefault: record.addresses.length === 0,
    };
    record.addresses.push(created);
    return toPublicCustomer(record);
  },

  deleteCustomerAddress(token: string, addressId: string): ShopifyCustomer | null {
    const email = previewSessions.get(token);
    if (!email) return null;
    const record = previewCustomersByEmail.get(email);
    if (!record) return null;
    record.addresses = record.addresses.filter((a) => a.id !== addressId);
    return toPublicCustomer(record);
  },
};

function toPublicCustomer(record: InternalCustomerRecord): ShopifyCustomer {
  return {
    id: record.id,
    firstName: record.firstName,
    lastName: record.lastName,
    email: record.email,
    phone: record.phone,
    acceptsMarketing: record.acceptsMarketing,
    defaultAddress: record.addresses[0] || null,
    addresses: record.addresses,
    orders: record.orders,
  };
}
