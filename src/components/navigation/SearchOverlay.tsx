import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import { searchProducts } from '../../lib/shopify/storefront';
import type { ShopifyProduct } from '../../lib/shopify/types';
import { formatMoney } from '../../lib/utils/commerce';
import { useUiStore } from '../../store/ui-store';
import { ResilientImage } from '../ui/ResilientImage';

export function SearchOverlay() {
  const isSearchOpen = useUiStore((s) => s.isSearchOpen);
  const closeSearch = useUiStore((s) => s.closeSearch);
  const recentSearches = useUiStore((s) => s.recentSearches);
  const addRecentSearch = useUiStore((s) => s.addRecentSearch);

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ShopifyProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isSearchOpen) return;
    setTimeout(() => inputRef.current?.focus(), 40);

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') closeSearch();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, closeSearch]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }

    let active = true;
    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const products = await searchProducts(trimmed);
        if (active) setResults(products);
      } catch {
        if (active) setResults([]);
      } finally {
        if (active) setIsLoading(false);
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, isSearchOpen]);

  if (!isSearchOpen) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = query.trim();
    if (!clean) return;
    addRecentSearch(clean);
    closeSearch();
    navigate(`/search?q=${encodeURIComponent(clean)}`);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search store"
      className="fixed inset-0 z-50 flex flex-col"
    >
      <div className="fixed inset-0 bg-black/50" onClick={closeSearch} aria-hidden="true" />
      <div className="relative z-10 bg-white border-b border-[#E5E5E5] shadow-xl">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6">
          <form onSubmit={handleSubmit} className="flex items-center gap-3 border-b border-[#111111] pb-3">
            <Search className="w-5 h-5 text-[#111111] shrink-0" aria-hidden="true" />
            <label htmlFor="gg-search-input" className="sr-only">
              Search Gym Glo products
            </label>
            <input
              ref={inputRef}
              id="gg-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search compression tops, leggings, running shorts..."
              className="w-full text-base sm:text-lg text-[#111111] placeholder:text-[#777777] focus:outline-none bg-transparent"
            />
            {query && (
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#C6FF00] hover:text-[#111111] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Search
              </button>
            )}
            <button
              type="button"
              onClick={closeSearch}
              aria-label="Close search"
              className="p-2 text-[#111111] hover:bg-[#F5F5F5] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </form>

          {!query.trim() ? (
            <div className="pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#666666] mb-3">
                Popular &amp; Recent Searches
              </p>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQuery(term);
                    }}
                    className="px-3.5 py-1.5 bg-[#F5F5F5] hover:bg-[#111111] hover:text-white text-xs font-medium text-[#111111] transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="pt-5">
              {isLoading ? (
                <p className="text-sm text-[#666666]">Searching catalog...</p>
              ) : results.length === 0 ? (
                <div className="py-4">
                  <p className="text-sm text-[#111111] font-medium">
                    No gear found matching &ldquo;{query}&rdquo;.
                  </p>
                  <p className="text-xs text-[#666666] mt-1">
                    Try searching for Compression, Legging, Short, Hoodie, or Duffel.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#666666]">
                      Suggestions ({results.length})
                    </p>
                    <Link
                      to={`/search?q=${encodeURIComponent(query.trim())}`}
                      onClick={() => {
                        addRecentSearch(query.trim());
                        closeSearch();
                      }}
                      className="text-xs font-semibold text-[#111111] flex items-center gap-1 hover:underline"
                    >
                      View all results <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {results.slice(0, 4).map((product) => (
                      <Link
                        key={product.id}
                        to={`/products/${product.handle}`}
                        onClick={() => {
                          addRecentSearch(query.trim());
                          closeSearch();
                        }}
                        className="flex items-center gap-3 p-2 hover:bg-[#F5F5F5] transition-colors"
                      >
                        <div className="w-16 h-16 bg-[#F5F5F5] shrink-0 overflow-hidden">
                          <ResilientImage
                            src={product.featuredImage?.url}
                            alt={product.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs uppercase text-[#666666]">{product.productType}</p>
                          <p className="text-sm font-semibold text-[#111111] truncate">
                            {product.title}
                          </p>
                          <p className="text-sm font-medium text-[#111111] tabular-nums">
                            {formatMoney(product.priceRange.minVariantPrice)}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
