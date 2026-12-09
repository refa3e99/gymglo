import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { searchProducts } from '../lib/shopify/storefront';
import type { ShopifyProduct } from '../lib/shopify/types';
import { usePageSeo } from '../lib/utils/seo';
import { useUiStore } from '../store/ui-store';
import { ProductCard } from '../components/product/ProductCard';
import { ProductGridSkeleton } from '../components/ui/Skeleton';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';
  const [inputValue, setInputValue] = useState(urlQuery);
  const [results, setResults] = useState<ShopifyProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const recentSearches = useUiStore((s) => s.recentSearches);
  const addRecentSearch = useUiStore((s) => s.addRecentSearch);

  usePageSeo({
    title: urlQuery ? `Search: ${urlQuery} — Gym Glo` : 'Search Catalog — Gym Glo',
    description: 'Search Gym Glo compression wear, seamless leggings, running shorts, and training gear.',
    canonicalPath: '/search',
  });

  useEffect(() => {
    setInputValue(urlQuery);
    if (!urlQuery.trim()) {
      setResults([]);
      return;
    }

    let active = true;
    setIsLoading(true);
    searchProducts(urlQuery.trim())
      .then((products) => {
        if (active) {
          setResults(products);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setResults([]);
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [urlQuery]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) {
      setSearchParams({});
      return;
    }
    addRecentSearch(trimmed);
    setSearchParams({ q: trimmed });
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12">
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#666666]">
          Storefront Search
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-[#111111] mt-1">
          Find Your Kit
        </h1>
        <form onSubmit={handleSubmit} className="mt-5 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#666666] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <label htmlFor="search-page-input" className="sr-only">
              Search catalog
            </label>
            <input
              id="search-page-input"
              type="search"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Search compression, leggings, shorts, duffel..."
              className="w-full h-12 pl-10 pr-4 border border-[#111111] text-sm text-[#111111] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="h-12 px-6 bg-[#111111] hover:bg-[#C6FF00] hover:text-[#111111] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Search
          </button>
        </form>

        {recentSearches.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <span className="text-xs text-[#666666]">Recent:</span>
            {recentSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setSearchParams({ q: term })}
                className="px-3 py-1 bg-[#F5F5F5] hover:bg-[#111111] hover:text-white text-xs font-medium text-[#111111] transition-colors cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>
        )}
      </div>

      {!urlQuery.trim() ? (
        <div className="p-12 bg-[#F5F5F5] text-center">
          <p className="text-sm text-[#555555]">
            Enter a product name, fabric, or category above to search the Gym Glo catalog.
          </p>
        </div>
      ) : isLoading ? (
        <ProductGridSkeleton count={4} />
      ) : results.length === 0 ? (
        <div className="p-12 bg-[#F5F5F5] text-center">
          <h2 className="font-display text-2xl font-bold uppercase text-[#111111]">
            No Results For &ldquo;{urlQuery}&rdquo;
          </h2>
          <p className="text-sm text-[#666666] mt-1">
            Try another keyword or browse our complete performance lineup.
          </p>
          <Link
            to="/collections/all"
            className="inline-block mt-5 px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider"
          >
            Browse All Products
          </Link>
        </div>
      ) : (
        <>
          <p className="text-sm text-[#555555] mb-6 tabular-nums">
            Showing {results.length} {results.length === 1 ? 'result' : 'results'} for &ldquo;{urlQuery}&rdquo;
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {results.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
