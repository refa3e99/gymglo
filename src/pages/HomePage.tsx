import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, RotateCcw, Truck, Layers } from 'lucide-react';
import type { ShopifyCollection, ShopifyProduct } from '../lib/shopify/types';
import { usePageSeo } from '../lib/utils/seo';
import { ProductCard } from '../components/product/ProductCard';
import { ProductGridSkeleton } from '../components/ui/Skeleton';
import { ResilientImage } from '../components/ui/ResilientImage';

import { formatMoney } from '../lib/utils/commerce';

interface HomePayload {
  mode?: 'shopify' | 'preview';
  collections: ShopifyCollection[];
  newArrivals: ShopifyProduct[];
  bestSellers: ShopifyProduct[];
  featuredCollection: ShopifyCollection | null;
}

const HERO_IMG = '/src/assets/images/hero_athletic_runner_1796638734173.jpg';
const EDITORIAL_IMG = '/src/assets/images/editorial_training_collection_1796638733836.jpg';

const FEATURED_CATEGORIES = [
  {
    title: "Men's Clothing",
    handle: 'men',
    subtitle: 'Compression & Tops',
    image: '/src/assets/images/product_compression_tee_1796638734612.jpg',
  },
  {
    title: "Women's Clothing",
    handle: 'women',
    subtitle: 'Sculpt & Seamless',
    image: '/src/assets/images/product_sculpt_leggings_1796638736254.jpg',
  },
  {
    title: 'Training',
    handle: 'training',
    subtitle: 'Metcon & Strength',
    image: '/src/assets/images/editorial_training_collection_1796638733836.jpg',
  },
  {
    title: 'Running',
    handle: 'running',
    subtitle: 'Aero Ripstop',
    image: '/src/assets/images/product_training_shorts_1796638735147.jpg',
  },
  {
    title: 'Accessories',
    handle: 'accessories',
    subtitle: 'Transit & Duffels',
    image: '/src/assets/images/product_tech_hoodie_1796638734889.jpg',
  },
];

export function HomePage() {
  const [data, setData] = useState<HomePayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  usePageSeo({
    title: 'Gym Glo — Technical Sportswear & Athletic Apparel',
    description:
      'Engineered compression wear, seamless training essentials, and technical running apparel designed for peak athletic performance.',
    canonicalPath: '/',
  });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch('/api/storefront/home');
        if (!res.ok) throw new Error('Unable to load storefront catalog.');
        const json = (await res.json()) as HomePayload;
        if (active) {
          setData(json);
          setIsLoading(false);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load catalog.');
          setIsLoading(false);
        }
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const activeCurrency =
    data?.newArrivals?.[0]?.priceRange.minVariantPrice.currencyCode ||
    data?.bestSellers?.[0]?.priceRange.minVariantPrice.currencyCode ||
    'USD';

  const categoryCards = (() => {
    if (!data?.collections || data.collections.length === 0) {
      return FEATURED_CATEGORIES;
    }
    const isPreviewCatalog = data.collections.some((c) => c.handle === 'men' || c.handle === 'women');
    if (isPreviewCatalog) {
      return FEATURED_CATEGORIES;
    }

    const cards: Array<{ title: string; handle: string; subtitle: string; image: string }> =
      data.collections
        .filter((c) => c.handle !== 'frontpage')
        .map((c) => ({
          title: c.title,
          handle: c.handle,
          subtitle: 'Curated Collection',
          image: c.image?.url || data.newArrivals[0]?.featuredImage?.url || EDITORIAL_IMG,
        }));

    cards.push(
      {
        title: 'All Gear',
        handle: 'all',
        subtitle: 'Complete Catalog',
        image: data.newArrivals[0]?.featuredImage?.url || HERO_IMG,
      },
      {
        title: 'New Arrivals',
        handle: 'new-arrivals',
        subtitle: 'Latest Drops',
        image: data.newArrivals[1]?.featuredImage?.url || data.newArrivals[0]?.featuredImage?.url || HERO_IMG,
      },
      {
        title: 'Best Sellers',
        handle: 'best-sellers',
        subtitle: 'Most Requested',
        image: data.bestSellers[0]?.featuredImage?.url || EDITORIAL_IMG,
      }
    );

    return cards.slice(0, 5);
  })();

  const featuredImageUrl =
    data?.featuredCollection?.image?.url ||
    data?.featuredCollection?.products?.[0]?.featuredImage?.url ||
    EDITORIAL_IMG;
  const featuredHandle = data?.featuredCollection?.handle || 'all';

  return (
    <div>
      {/* 1. Storefront Hero */}
      <section className="relative bg-[#111111] text-white overflow-hidden">
        <div className="relative h-[520px] sm:h-[600px] lg:h-[660px] w-full">
          <ResilientImage
            src={HERO_IMG}
            alt="Athlete sprinting in Gym Glo matte black seamless compression gear"
            loading="eager"
            className="w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20"
            aria-hidden="true"
          />

          <div className="absolute inset-0 flex items-end">
            <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 pb-12 sm:pb-16">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C6FF00] mb-3">
                  Winter Performance Series
                </p>
                <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight leading-[0.95] text-white text-balance">
                  Engineered For Zero Distraction
                </h1>
                <p className="text-base sm:text-lg text-neutral-200 mt-4 max-w-xl leading-relaxed">
                  High-compression seamless knitwear and featherweight ripstop layers built to hold tension from first warm-up to final sprint.
                </p>
                <div className="flex flex-wrap items-center gap-4 mt-7">
                  <Link
                    to="/collections/all"
                    className="px-7 py-3.5 bg-[#C6FF00] hover:bg-[#b5eb00] text-[#111111] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                  >
                    Shop Now
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/collections/new-arrivals"
                    className="px-7 py-3.5 bg-white/10 hover:bg-white hover:text-[#111111] text-white border border-white/40 text-xs font-bold uppercase tracking-wider transition-colors backdrop-blur-sm whitespace-nowrap"
                  >
                    Explore Collection
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Categories */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 sm:py-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#666666]">
              Disciplines
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#111111] mt-1">
              Shop By Category
            </h2>
          </div>
          <Link
            to="/collections"
            className="text-xs font-semibold uppercase tracking-wider text-[#111111] hover:underline underline-offset-4 inline-flex items-center gap-1 whitespace-nowrap"
          >
            All Collections <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div
          className={`grid grid-cols-2 gap-4 sm:gap-5 ${
            categoryCards.length >= 5
              ? 'sm:grid-cols-3 lg:grid-cols-5'
              : categoryCards.length === 4
              ? 'sm:grid-cols-2 lg:grid-cols-4'
              : 'sm:grid-cols-3'
          }`}
        >
          {categoryCards.map((cat, idx) => (
            <Link
              key={cat.handle}
              to={`/collections/${cat.handle}`}
              className={`group relative bg-[#F5F5F5] overflow-hidden block ${
                categoryCards.length % 2 === 1 && idx === categoryCards.length - 1
                  ? 'col-span-2 sm:col-span-1 aspect-[16/9] sm:aspect-[3/4]'
                  : 'aspect-[3/4]'
              }`}
            >
              <ResilientImage
                src={cat.image}
                alt={cat.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <p className="text-[11px] uppercase tracking-wider text-neutral-300">
                  {cat.subtitle}
                </p>
                <p className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight mt-0.5">
                  {cat.title}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. New Arrivals Grid */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 border-t border-[#E5E5E5]">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#666666]">
              Fresh Drop
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#111111] mt-1">
              New Arrivals
            </h2>
          </div>
          <Link
            to="/collections/new-arrivals"
            className="text-xs font-semibold uppercase tracking-wider text-[#111111] hover:underline underline-offset-4 inline-flex items-center gap-1 whitespace-nowrap"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {error ? (
          <div className="p-8 bg-[#F5F5F5] text-center">
            <p className="text-sm text-[#111111] font-medium">{error}</p>
          </div>
        ) : isLoading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(data?.newArrivals || []).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Featured Collection Editorial Split */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-[#111111] text-white items-stretch">
          <div className="lg:col-span-7 relative min-h-[360px] lg:min-h-[480px]">
            <ResilientImage
              src={featuredImageUrl}
              alt={data?.featuredCollection?.title || 'Gym Glo Featured Collection'}
              className="w-full h-full lg:h-full object-cover"
            />
          </div>
          <div className="lg:col-span-5 p-8 sm:p-12 flex flex-col justify-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C6FF00]">
              Featured Collection
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight mt-2 text-balance">
              {data?.featuredCollection?.title || 'Strength & Conditioning'}
            </h2>
            <p className="text-sm sm:text-base text-neutral-300 mt-4 leading-relaxed">
              {data?.featuredCollection?.description ||
                'Abrasion-resistant seamless knitwear and reinforced ripstop fabrics tested under barbell knurling and high-volume metabolic circuits.'}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to={`/collections/${featuredHandle}`}
                className="px-6 py-3.5 bg-[#C6FF00] hover:bg-[#b5eb00] text-[#111111] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                Shop Collection
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/collections/all"
                className="px-6 py-3.5 border border-neutral-600 hover:border-white text-white text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
              >
                Shop All Gear
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Best Sellers & Brand Pillars */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#666666]">
              Most Requested
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-[#111111] mt-1">
              Best Sellers
            </h2>
          </div>
          <Link
            to="/collections/best-sellers"
            className="text-xs font-semibold uppercase tracking-wider text-[#111111] hover:underline underline-offset-4 inline-flex items-center gap-1 whitespace-nowrap"
          >
            Shop Best Sellers <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <ProductGridSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(data?.bestSellers || []).map((product) => (
              <ProductCard key={product.id} product={product} badgeText="Best Seller" />
            ))}
          </div>
        )}

        {/* Brand Benefits Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-16 pt-12 border-t border-[#E5E5E5]">
          <div className="flex items-start gap-3.5">
            <Truck className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-[#111111]">Free Express Shipping</h3>
              <p className="text-xs text-[#666666] mt-1">
                Complimentary tracked express delivery on orders over {formatMoney({ amount: 120, currencyCode: activeCurrency })}.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <RotateCcw className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-[#111111]">30-Day Sweat Guarantee</h3>
              <p className="text-xs text-[#666666] mt-1">
                Train in it. If fit or recovery falls short, return within 30 days.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <ShieldCheck className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-[#111111]">Shopify Secure Checkout</h3>
              <p className="text-xs text-[#666666] mt-1">
                Encrypted hosted checkout with Shop Pay, Apple Pay, and major cards.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Layers className="w-5 h-5 text-[#111111] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-[#111111]">Recycled Technical Knit</h3>
              <p className="text-xs text-[#666666] mt-1">
                High-gauge Italian polyamide spun for 4-way retention and durability.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
