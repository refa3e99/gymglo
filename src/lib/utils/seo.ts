import { useEffect } from 'react';
import type { ShopifyProduct } from '../shopify/types';

interface SeoOptions {
  title: string;
  description: string;
  canonicalPath?: string;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

export function usePageSeo({ title, description, canonicalPath, jsonLd }: SeoOptions) {
  useEffect(() => {
    document.title = title;

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', description);

    const origin = window.location.origin;
    const url = `${origin}${canonicalPath || window.location.pathname}`;
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;

    const existingScript = document.getElementById('gg-jsonld');
    if (existingScript) existingScript.remove();

    if (jsonLd) {
      const script = document.createElement('script');
      script.id = 'gg-jsonld';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }
  }, [title, description, canonicalPath, jsonLd]);
}

export function buildProductJsonLd(product: ShopifyProduct, origin: string) {
  const firstVariant = product.variants[0];
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description,
    image: product.images.map((i) => (i.url.startsWith('http') ? i.url : `${origin}${i.url}`)),
    sku: firstVariant?.sku || product.handle,
    brand: {
      '@type': 'Brand',
      name: product.vendor || 'Gym Glo',
    },
    offers: {
      '@type': 'Offer',
      url: `${origin}/products/${product.handle}`,
      priceCurrency: product.priceRange.minVariantPrice.currencyCode || 'USD',
      price: product.priceRange.minVariantPrice.amount,
      availability: product.availableForSale
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>, origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${origin}${item.path}`,
    })),
  };
}
