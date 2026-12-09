import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import type {
  CollectionFacets,
  CollectionSortKey,
  ShopifyCollection,
} from '../lib/shopify/types';
import { applyCollectionFilters, getRawCollectionByHandle } from '../lib/shopify/storefront';
import { buildBreadcrumbJsonLd, usePageSeo } from '../lib/utils/seo';
import { ProductCard } from '../components/product/ProductCard';
import { ProductGridSkeleton } from '../components/ui/Skeleton';
import { ResilientImage } from '../components/ui/ResilientImage';

interface CollectionApiResponse {
  collection: ShopifyCollection;
  facets: CollectionFacets;
  totalUnfilteredCount: number;
}

const SORT_OPTIONS: Array<{ value: CollectionSortKey; label: string }> = [
  { value: 'featured', label: 'Featured' },
  { value: 'best-selling', label: 'Best Selling' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest' },
];

export function CollectionDetailPage() {
  const { handle = 'all' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [rawCollection, setRawCollection] = useState<ShopifyCollection | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(8);

  const selectedCategories = useMemo(
    () => (searchParams.get('category') || '').split(',').filter(Boolean),
    [searchParams]
  );
  const selectedSizes = useMemo(
    () => (searchParams.get('size') || '').split(',').filter(Boolean),
    [searchParams]
  );
  const selectedColors = useMemo(
    () => (searchParams.get('color') || '').split(',').filter(Boolean),
    [searchParams]
  );
  const selectedGenders = useMemo(
    () => (searchParams.get('gender') || '').split(',').filter(Boolean),
    [searchParams]
  );
  const availability = searchParams.get('availability') === 'in-stock' ? 'in-stock' : 'all';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = (searchParams.get('sort') as CollectionSortKey) || 'featured';

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setNotFound(false);

    getRawCollectionByHandle(handle)
      .then((col) => {
        if (!active) return;
        if (!col) {
          setNotFound(true);
          setRawCollection(null);
        } else {
          setRawCollection(col);
        }
        setIsLoading(false);
      })
      .catch(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [handle]);

  const data: CollectionApiResponse | null = useMemo(() => {
    if (!rawCollection) return null;
    const maxPriceNum = maxPrice ? Number(maxPrice) : undefined;
    return applyCollectionFilters(rawCollection, {
      category: selectedCategories,
      size: selectedSizes,
      color: selectedColors,
      gender: selectedGenders,
      availability,
      maxPrice: Number.isFinite(maxPriceNum) ? maxPriceNum : undefined,
      sort,
    });
  }, [
    rawCollection,
    selectedCategories,
    selectedSizes,
    selectedColors,
    selectedGenders,
    availability,
    maxPrice,
    sort,
  ]);

  const title = data?.collection?.title || 'Collection';
  const jsonLd = useMemo(
    () =>
      typeof window !== 'undefined'
        ? buildBreadcrumbJsonLd(
            [
              { name: 'Home', path: '/' },
              { name: 'Collections', path: '/collections' },
              { name: title, path: `/collections/${handle}` },
            ],
            window.location.origin
          )
        : undefined,
    [title, handle]
  );

  usePageSeo({
    title: `${title} — Gym Glo`,
    description: data?.collection?.description || 'Shop Gym Glo technical sportswear.',
    canonicalPath: `/collections/${handle}`,
    jsonLd,
  });

  function toggleArrayParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams);
    const current = (next.get(key) || '').split(',').filter(Boolean);
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];

    if (updated.length > 0) {
      next.set(key, updated.join(','));
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  }

  function setSingleParam(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  }

  function clearAllFilters() {
    const next = new URLSearchParams();
    if (sort !== 'featured') next.set('sort', sort);
    setSearchParams(next);
  }

  const activeCurrency =
    data?.collection?.products?.[0]?.priceRange.minVariantPrice.currencyCode || 'USD';

  const activeFiltersList: Array<{ label: string; onRemove: () => void }> = [
    ...selectedCategories.map((c) => ({
      label: `Category: ${c}`,
      onRemove: () => toggleArrayParam('category', c),
    })),
    ...selectedGenders.map((g) => ({
      label: `Gender: ${g}`,
      onRemove: () => toggleArrayParam('gender', g),
    })),
    ...selectedSizes.map((s) => ({
      label: `Size: ${s}`,
      onRemove: () => toggleArrayParam('size', s),
    })),
    ...selectedColors.map((c) => ({
      label: `Color: ${c}`,
      onRemove: () => toggleArrayParam('color', c),
    })),
    ...(availability === 'in-stock'
      ? [{ label: 'In Stock Only', onRemove: () => setSingleParam('availability', null) }]
      : []),
    ...(maxPrice
      ? [{ label: `Max ${maxPrice} ${activeCurrency}`, onRemove: () => setSingleParam('maxPrice', null) }]
      : []),
  ];

  if (notFound) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-24 text-center">
        <h1 className="font-display text-4xl font-bold uppercase text-[#111111]">
          Collection Not Found
        </h1>
        <p className="text-sm text-[#666666] mt-2">
          The requested collection could not be located in our catalog.
        </p>
        <Link
          to="/collections/all"
          className="inline-block mt-6 px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider"
        >
          Browse All Products
        </Link>
      </div>
    );
  }

  const products = data?.collection?.products || [];
  const displayedProducts = products.slice(0, visibleCount);
  const facets = data?.facets;

  const filterPanelContent = (
    <div className="space-y-7">
      {facets && facets.categories.length > 0 && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#111111] mb-3">
            Category
          </h3>
          <div className="space-y-2">
            {facets.categories.map((cat) => {
              const checked = selectedCategories.includes(cat);
              return (
                <label key={cat} className="flex items-center gap-2.5 text-sm text-[#333333] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleArrayParam('category', cat)}
                    className="w-4 h-4 accent-[#111111]"
                  />
                  <span>{cat}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {facets && facets.genders.length > 0 && (
        <div className="pt-5 border-t border-[#E5E5E5]">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#111111] mb-3">
            Gender
          </h3>
          <div className="space-y-2">
            {facets.genders.map((g) => {
              const checked = selectedGenders.includes(g);
              return (
                <label key={g} className="flex items-center gap-2.5 text-sm text-[#333333] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleArrayParam('gender', g)}
                    className="w-4 h-4 accent-[#111111]"
                  />
                  <span>{g}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {facets && facets.sizes.length > 0 && (
        <div className="pt-5 border-t border-[#E5E5E5]">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#111111] mb-3">
            Size
          </h3>
          <div className="flex flex-wrap gap-2">
            {facets.sizes.map((size) => {
              const active = selectedSizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleArrayParam('size', size)}
                  aria-pressed={active}
                  className={`min-w-[42px] h-9 px-2.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[#111111] border-[#D4D4D4] hover:border-[#111111]'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {facets && facets.colors.length > 0 && (
        <div className="pt-5 border-t border-[#E5E5E5]">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#111111] mb-3">
            Color
          </h3>
          <div className="flex flex-wrap gap-2.5">
            {facets.colors.map((color) => {
              const active = selectedColors.includes(color.name);
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => toggleArrayParam('color', color.name)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-2 px-2.5 py-1.5 text-xs border transition-colors cursor-pointer ${
                    active
                      ? 'border-[#111111] bg-[#111111] text-white'
                      : 'border-[#D4D4D4] text-[#111111] hover:border-[#111111]'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-black/20"
                    style={{ backgroundColor: color.hex }}
                  />
                  <span>{color.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="pt-5 border-t border-[#E5E5E5]">
        <h3 className="text-xs font-bold uppercase tracking-widest text-[#111111] mb-3">
          Price Ceiling
        </h3>
        <select
          aria-label="Maximum price"
          value={maxPrice}
          onChange={(e) => setSingleParam('maxPrice', e.target.value || null)}
          className="w-full h-10 px-3 border border-[#D4D4D4] bg-white text-sm text-[#111111]"
        >
          <option value="">Any Price</option>
          <option value="25">Under 25 {activeCurrency}</option>
          <option value="40">Under 40 {activeCurrency}</option>
          <option value="60">Under 60 {activeCurrency}</option>
          <option value="100">Under 100 {activeCurrency}</option>
          <option value="150">Under 150 {activeCurrency}</option>
        </select>
      </div>

      <div className="pt-5 border-t border-[#E5E5E5]">
        <label className="flex items-center gap-2.5 text-sm text-[#111111] font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={availability === 'in-stock'}
            onChange={(e) =>
              setSingleParam('availability', e.target.checked ? 'in-stock' : null)
            }
            className="w-4 h-4 accent-[#111111]"
          />
          <span>In Stock Only</span>
        </label>
      </div>
    </div>
  );

  return (
    <div>
      {/* Collection Banner */}
      <section className="relative bg-[#111111] text-white h-56 sm:h-64 overflow-hidden">
        <ResilientImage
          src={data?.collection?.image?.url || products[0]?.featuredImage?.url}
          alt={title}
          loading="eager"
          className="w-full h-full object-cover opacity-55"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent"
          aria-hidden="true"
        />
        <div className="absolute inset-0 flex items-end">
          <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 pb-8">
            <nav aria-label="Breadcrumb" className="text-xs text-neutral-300 mb-2 flex items-center gap-2">
              <Link to="/" className="hover:text-white">Home</Link>
              <span aria-hidden="true">/</span>
              <Link to="/collections" className="hover:text-white">Collections</Link>
              <span aria-hidden="true">/</span>
              <span className="text-white">{title}</span>
            </nav>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight">
              {title}
            </h1>
            {data?.collection?.description && (
              <p className="text-sm text-neutral-200 mt-1.5 max-w-2xl">
                {data.collection.description}
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 sm:py-10">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E5E5E5]">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden h-10 px-4 border border-[#111111] text-xs font-semibold uppercase tracking-wider flex items-center gap-2 cursor-pointer"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters {activeFiltersList.length > 0 ? `(${activeFiltersList.length})` : ''}
            </button>
            <p className="text-sm text-[#555555] tabular-nums" data-testid="collection-product-count">
              {isLoading ? 'Loading products...' : `${products.length} ${products.length === 1 ? 'Product' : 'Products'}`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="collection-sort" className="text-xs font-semibold uppercase tracking-wider text-[#666666]">
              Sort
            </label>
            <select
              id="collection-sort"
              value={sort}
              onChange={(e) => setSingleParam('sort', e.target.value)}
              className="h-10 px-3 border border-[#D4D4D4] bg-white text-sm font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filter Indicators */}
        {activeFiltersList.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 py-4 border-b border-[#E5E5E5]">
            {activeFiltersList.map((f) => (
              <button
                key={f.label}
                type="button"
                onClick={f.onRemove}
                className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F5F5F5] hover:bg-[#E5E5E5] text-xs font-medium text-[#111111] cursor-pointer"
              >
                <span>{f.label}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearAllFilters}
              className="text-xs font-semibold text-[#111111] underline underline-offset-4 ml-2 cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 pr-4 border-r border-[#E5E5E5]">
            {filterPanelContent}
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            {isLoading ? (
              <ProductGridSkeleton count={6} />
            ) : products.length === 0 ? (
              <div className="py-16 text-center bg-[#F5F5F5] px-6">
                <h2 className="font-display text-2xl font-bold uppercase text-[#111111]">
                  No Matching Gear Found
                </h2>
                <p className="text-sm text-[#666666] mt-1">
                  Adjust or clear your active filters to view available silhouettes.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-5 px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {displayedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {visibleCount < products.length && (
                  <div className="mt-10 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + 6)}
                      className="px-8 py-3 border border-[#111111] text-xs font-bold uppercase tracking-wider text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                    >
                      Load More ({products.length - visibleCount} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
          className="fixed inset-0 z-50 lg:hidden flex"
        >
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileFilterOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full flex flex-col">
            <div className="px-5 h-16 border-b border-[#E5E5E5] flex items-center justify-between">
              <span className="font-display text-xl font-bold uppercase text-[#111111]">
                Filters
              </span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="p-2"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{filterPanelContent}</div>
            <div className="p-4 border-t border-[#E5E5E5] flex gap-2">
              <button
                type="button"
                onClick={clearAllFilters}
                className="flex-1 py-3 border border-[#D4D4D4] text-xs font-semibold uppercase"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="flex-1 py-3 bg-[#111111] text-white text-xs font-semibold uppercase"
              >
                Show ({products.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
