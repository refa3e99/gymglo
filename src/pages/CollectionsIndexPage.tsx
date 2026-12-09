import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { ShopifyCollection } from '../lib/shopify/types';
import { getCollections } from '../lib/shopify/storefront';
import { usePageSeo } from '../lib/utils/seo';
import { ResilientImage } from '../components/ui/ResilientImage';

export function CollectionsIndexPage() {
  const [collections, setCollections] = useState<ShopifyCollection[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  usePageSeo({
    title: 'Collections — Gym Glo Technical Sportswear',
    description: 'Browse Gym Glo performance collections including Training, Running, Men, Women, and Accessories.',
    canonicalPath: '/collections',
  });

  useEffect(() => {
    let active = true;
    getCollections()
      .then((cols) => {
        if (active) {
          setCollections(cols);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12">
      <div className="border-b border-[#E5E5E5] pb-8 mb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#666666]">
          Catalog
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-[#111111] mt-1">
          All Collections
        </h1>
        <p className="text-sm sm:text-base text-[#555555] mt-2 max-w-2xl">
          Engineered silhouettes organized by discipline, intensity, and technical fabric construction.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-[4/3] bg-[#F5F5F5] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((col) => (
            <Link
              key={col.id}
              to={`/collections/${col.handle}`}
              className="group relative aspect-[4/3] bg-[#F5F5F5] overflow-hidden block"
            >
              <ResilientImage
                src={col.image?.url}
                alt={col.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute bottom-5 left-5 right-5 text-white flex items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight">
                    {col.title}
                  </h2>
                  <p className="text-xs text-neutral-300 mt-1 line-clamp-2">
                    {col.description}
                  </p>
                </div>
                <span className="w-9 h-9 bg-[#C6FF00] text-[#111111] flex items-center justify-center shrink-0 transition-transform group-hover:translate-x-1">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
