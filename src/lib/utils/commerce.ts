import type {
  CollectionFacets,
  CollectionFilterParams,
  MoneyV2,
  ProductVariant,
  ShopifyProduct,
} from '../shopify/types';

export const FREE_SHIPPING_THRESHOLD = 120;

export function formatMoney(money: MoneyV2 | { amount: string | number; currencyCode?: string }): string {
  const numeric = typeof money.amount === 'string' ? parseFloat(money.amount) : money.amount;
  const safeValue = Number.isFinite(numeric) ? numeric : 0;
  const currency = money.currencyCode || 'USD';

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: safeValue % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(safeValue);
}

export function calculateDiscountPercent(
  priceAmount: string | number,
  compareAtAmount?: string | number | null
): number | null {
  if (compareAtAmount === null || compareAtAmount === undefined) return null;
  const price = typeof priceAmount === 'string' ? parseFloat(priceAmount) : priceAmount;
  const compare = typeof compareAtAmount === 'string' ? parseFloat(compareAtAmount) : compareAtAmount;

  if (!Number.isFinite(price) || !Number.isFinite(compare) || compare <= price || compare <= 0) {
    return null;
  }

  return Math.round(((compare - price) / compare) * 100);
}

export interface FreeShippingStatus {
  threshold: number;
  current: number;
  remaining: number;
  percent: number;
  qualified: boolean;
}

export function calculateFreeShippingProgress(
  subtotalAmount: string | number,
  threshold = FREE_SHIPPING_THRESHOLD
): FreeShippingStatus {
  const current = Math.max(
    0,
    typeof subtotalAmount === 'string' ? parseFloat(subtotalAmount) || 0 : subtotalAmount || 0
  );
  const remaining = Math.max(0, Number((threshold - current).toFixed(2)));
  const percent = threshold > 0 ? Math.min(100, Math.round((current / threshold) * 100)) : 100;

  return {
    threshold,
    current,
    remaining,
    percent,
    qualified: current >= threshold,
  };
}

export function findMatchingVariant(
  variants: ProductVariant[],
  selectedOptions: Record<string, string>
): ProductVariant | undefined {
  return variants.find((variant) =>
    variant.selectedOptions.every((opt) => {
      const target = selectedOptions[opt.name];
      return target === undefined || opt.value === target;
    })
  );
}

export function isOptionValueAvailable(
  variants: ProductVariant[],
  optionName: string,
  optionValue: string,
  currentSelection: Record<string, string>
): boolean {
  const candidateSelection = { ...currentSelection, [optionName]: optionValue };
  const exactMatch = variants.find((variant) =>
    variant.selectedOptions.every((opt) => candidateSelection[opt.name] === opt.value)
  );
  if (exactMatch) {
    return exactMatch.availableForSale;
  }

  return variants.some(
    (variant) =>
      variant.availableForSale &&
      variant.selectedOptions.some((opt) => opt.name === optionName && opt.value === optionValue)
  );
}

export function extractProductGender(product: ShopifyProduct): string {
  const lowerTags = product.tags.map((t) => t.toLowerCase());
  if (lowerTags.includes('men') || lowerTags.includes("men's")) return 'Men';
  if (lowerTags.includes('women') || lowerTags.includes("women's")) return 'Women';
  return 'Unisex';
}

const COLOR_NAME_KEYWORDS = [
  ['black', '#111111'],
  ['obsidian', '#111111'],
  ['charcoal', '#33363B'],
  ['graphite', '#3F444A'],
  ['white', '#F7F7F7'],
  ['chalk', '#EAEAEA'],
  ['ivory', '#F5F2EB'],
  ['cream', '#EFE8D8'],
  ['oat', '#DFD3C3'],
  ['beige', '#D6C7B2'],
  ['sand', '#CBB89D'],
  ['taupe', '#8F8173'],
  ['espresso', '#3B2820'],
  ['chocolate', '#4A3228'],
  ['mocha', '#6B4F3B'],
  ['brown', '#5C4033'],
  ['burgundy', '#5B1B29'],
  ['burgendy', '#5B1B29'],
  ['maroon', '#631D2B'],
  ['wine', '#6D2134'],
  ['cherry', '#8B1E2F'],
  ['red', '#B91C1C'],
  ['rose', '#C06C84'],
  ['pink', '#D98FA6'],
  ['blush', '#E8B4BC'],
  ['olive', '#4B5340'],
  ['sage', '#7A8B74'],
  ['forest', '#243E36'],
  ['green', '#2E5A44'],
  ['lime', '#C6FF00'],
  ['navy', '#1C2838'],
  ['cobalt', '#1E40AF'],
  ['sky', '#60A5FA'],
  ['blue', '#2563EB'],
  ['slate', '#4A5568'],
  ['grey', '#737373'],
  ['gray', '#737373'],
  ['silver', '#A3A3A3'],
  ['plum', '#581C87'],
  ['purple', '#6B21A8'],
  ['lavender', '#A78BFA'],
];

export function resolveColorHex(
  colorName: string,
  swatches?: Record<string, string>
): string {
  if (swatches?.[colorName]) return swatches[colorName];
  const lower = colorName.toLowerCase();
  for (const [keyword, hex] of COLOR_NAME_KEYWORDS) {
    if (lower.includes(keyword)) return hex;
  }
  return '#444444';
}

export function isColorOption(optionName: string, values?: string[]): boolean {
  const lower = optionName.trim().toLowerCase();
  if (lower === 'color' || lower === 'colour' || lower.includes('color')) {
    return true;
  }
  if (lower === 'size' || lower === 'title') {
    return false;
  }
  if (!values || values.length === 0) return false;
  return values.some((val) => {
    const vLower = val.toLowerCase();
    return COLOR_NAME_KEYWORDS.some(([kw]) => vLower.includes(kw));
  });
}

function normalizeImageKey(url: string): string {
  return url.split('?')[0];
}

export function resolveProductImageForColor(
  product: ShopifyProduct,
  colorOptionName: string | undefined,
  selectedColor: string | null | undefined,
  matchedVariant?: ProductVariant
): string | undefined {
  if (!selectedColor || !colorOptionName) {
    return matchedVariant?.image?.url || product.featuredImage?.url || product.images[0]?.url;
  }

  const distinctVariantImages = new Set(
    product.variants
      .map((v) => v.image?.url)
      .filter((u): u is string => Boolean(u))
      .map(normalizeImageKey)
  );

  const colorMatchingVariants = product.variants.filter((v) =>
    v.selectedOptions.some((so) => so.name === colorOptionName && so.value === selectedColor)
  );

  // 1. If variants have distinct assigned images in Shopify, prefer the matching variant's image
  if (distinctVariantImages.size > 1) {
    const directUrl =
      matchedVariant?.image?.url ||
      colorMatchingVariants.find((v) => v.image?.url)?.image?.url;
    if (directUrl) return directUrl;
  }

  // 2. Check if any product gallery image has matching color altText
  const lowerColor = selectedColor.trim().toLowerCase();
  const altMatch = product.images.find(
    (img) => img.altText && img.altText.toLowerCase().includes(lowerColor)
  );
  if (altMatch?.url) return altMatch.url;

  // 3. When Shopify variants all fall back to the same featuredImage, map color index to gallery order
  const colorOpt = product.options.find((o) => o.name === colorOptionName);
  if (colorOpt && product.images.length > 1) {
    const colorIndex = colorOpt.values.findIndex((v) => v === selectedColor);
    if (colorIndex >= 0) {
      const mapped = product.images[colorIndex % product.images.length];
      if (mapped?.url) return mapped.url;
    }
  }

  return matchedVariant?.image?.url || product.featuredImage?.url || product.images[0]?.url;
}

export function extractCollectionFacets(products: ShopifyProduct[]): CollectionFacets {
  const categories = new Set<string>();
  const sizes = new Set<string>();
  const colorHexMap = new Map<string, string>();
  const genders = new Set<string>();
  let min = Infinity;
  let max = 0;

  const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'];

  for (const product of products) {
    if (product.productType) categories.add(product.productType);
    genders.add(extractProductGender(product));

    const price = parseFloat(product.priceRange.minVariantPrice.amount);
    if (Number.isFinite(price)) {
      min = Math.min(min, price);
      max = Math.max(max, price);
    }

    for (const opt of product.options) {
      if (opt.name.toLowerCase() === 'size') {
        opt.values.forEach((v) => sizes.add(v));
      } else if (isColorOption(opt.name, opt.values)) {
        opt.values.forEach((v) => {
          colorHexMap.set(v, resolveColorHex(v, product.colorSwatches));
        });
      }
    }
  }

  return {
    categories: Array.from(categories).sort(),
    sizes: Array.from(sizes).sort((a, b) => {
      const idxA = sizeOrder.indexOf(a);
      const idxB = sizeOrder.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    }),
    colors: Array.from(colorHexMap.entries()).map(([name, hex]) => ({ name, hex })),
    genders: Array.from(genders).sort(),
    priceBounds: {
      min: min === Infinity ? 0 : Math.floor(min),
      max: max === 0 ? 250 : Math.ceil(max),
    },
  };
}

export function filterAndSortProducts(
  products: ShopifyProduct[],
  filters: CollectionFilterParams
): ShopifyProduct[] {
  let result = products.filter((product) => {
    if (filters.category && filters.category.length > 0) {
      if (!filters.category.includes(product.productType)) return false;
    }

    if (filters.gender && filters.gender.length > 0) {
      const gender = extractProductGender(product);
      if (!filters.gender.includes(gender)) return false;
    }

    if (filters.availability === 'in-stock' && !product.availableForSale) {
      return false;
    }

    const price = parseFloat(product.priceRange.minVariantPrice.amount);
    if (filters.minPrice !== undefined && price < filters.minPrice) return false;
    if (filters.maxPrice !== undefined && price > filters.maxPrice) return false;

    if (filters.size && filters.size.length > 0) {
      const sizeOpt = product.options.find((o) => o.name.toLowerCase() === 'size');
      if (!sizeOpt || !filters.size.some((s) => sizeOpt.values.includes(s))) {
        return false;
      }
      const hasMatchingVariant = product.variants.some(
        (v) =>
          (filters.availability !== 'in-stock' || v.availableForSale) &&
          v.selectedOptions.some((so) => so.name.toLowerCase() === 'size' && filters.size!.includes(so.value))
      );
      if (!hasMatchingVariant) return false;
    }

    if (filters.color && filters.color.length > 0) {
      const colorOpt = product.options.find((o) => isColorOption(o.name, o.values));
      if (!colorOpt || !filters.color.some((c) => colorOpt.values.includes(c))) {
        return false;
      }
    }

    return true;
  });

  const sort = filters.sort || 'featured';
  if (sort === 'price-asc') {
    result = [...result].sort(
      (a, b) =>
        parseFloat(a.priceRange.minVariantPrice.amount) -
        parseFloat(b.priceRange.minVariantPrice.amount)
    );
  } else if (sort === 'price-desc') {
    result = [...result].sort(
      (a, b) =>
        parseFloat(b.priceRange.minVariantPrice.amount) -
        parseFloat(a.priceRange.minVariantPrice.amount)
    );
  } else if (sort === 'newest') {
    result = [...result].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } else if (sort === 'best-selling') {
    result = [...result].sort((a, b) => {
      const aBest = a.tags.includes('best-seller') ? 1 : 0;
      const bBest = b.tags.includes('best-seller') ? 1 : 0;
      return bBest - aBest;
    });
  }

  return result;
}
