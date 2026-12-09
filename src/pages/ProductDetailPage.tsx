import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ChevronDown,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  Truck,
  X,
  Check,
  AlertTriangle,
} from 'lucide-react';
import type { ShopifyProduct } from '../lib/shopify/types';
import {
  calculateDiscountPercent,
  findMatchingVariant,
  formatMoney,
  isColorOption,
  isOptionValueAvailable,
  resolveColorHex,
  resolveProductImageForColor,
} from '../lib/utils/commerce';
import { buildBreadcrumbJsonLd, buildProductJsonLd, usePageSeo } from '../lib/utils/seo';
import { useCartStore } from '../store/cart-store';
import { useUiStore } from '../store/ui-store';
import { ProductCard } from '../components/product/ProductCard';
import { ResilientImage } from '../components/ui/ResilientImage';

export function ProductDetailPage() {
  const { handle = '' } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState<ShopifyProduct | null>(null);
  const [related, setRelated] = useState<ShopifyProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [activeImageUrl, setActiveImageUrl] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string>('details');

  const addItem = useCartStore((s) => s.addItem);
  const isMutating = useCartStore((s) => s.isMutating);
  const pushToast = useUiStore((s) => s.pushToast);
  const recentlyViewed = useUiStore((s) => s.recentlyViewed);
  const addRecentlyViewed = useUiStore((s) => s.addRecentlyViewed);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setNotFound(false);

    fetch(`/api/storefront/products/${encodeURIComponent(handle)}`)
      .then(async (res) => {
        if (res.status === 404) {
          if (active) {
            setNotFound(true);
            setIsLoading(false);
          }
          return;
        }
        const json = (await res.json()) as {
          product: ShopifyProduct;
          related: ShopifyProduct[];
        };
        if (active && json.product) {
          setProduct(json.product);
          setRelated(json.related || []);
          const firstAvailable =
            json.product.variants.find((v) => v.availableForSale) || json.product.variants[0];
          const defaults: Record<string, string> = {};
          firstAvailable?.selectedOptions.forEach((o) => {
            defaults[o.name] = o.value;
          });
          setSelectedOptions(defaults);
          const colorOpt = json.product.options.find((o) => isColorOption(o.name, o.values));
          const initialColor = colorOpt ? defaults[colorOpt.name] : undefined;
          setActiveImageUrl(
            resolveProductImageForColor(
              json.product,
              colorOpt?.name,
              initialColor,
              firstAvailable
            ) || null
          );
          setQuantity(1);
          addRecentlyViewed(json.product);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [handle, addRecentlyViewed]);

  const jsonLd = useMemo(() => {
    if (!product || typeof window === 'undefined') return undefined;
    return [
      buildProductJsonLd(product, window.location.origin),
      buildBreadcrumbJsonLd(
        [
          { name: 'Home', path: '/' },
          { name: 'Catalog', path: '/collections/all' },
          { name: product.title, path: `/products/${product.handle}` },
        ],
        window.location.origin
      ),
    ];
  }, [product]);

  usePageSeo({
    title: product ? `${product.title} — Gym Glo` : 'Product — Gym Glo',
    description: product?.description || 'Gym Glo performance apparel.',
    canonicalPath: `/products/${handle}`,
    jsonLd,
  });

  if (isLoading) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
        <div className="lg:col-span-7 aspect-[4/3] bg-[#F5F5F5]" />
        <div className="lg:col-span-5 space-y-4">
          <div className="h-4 w-24 bg-[#EAEAEA]" />
          <div className="h-10 w-3/4 bg-[#E5E5E5]" />
          <div className="h-6 w-20 bg-[#EAEAEA]" />
          <div className="h-24 w-full bg-[#F5F5F5]" />
        </div>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-24 text-center">
        <h1 className="font-display text-4xl font-bold uppercase text-[#111111]">
          Product Not Found
        </h1>
        <p className="text-sm text-[#666666] mt-2">
          This piece may have moved or sold out.
        </p>
        <Link
          to="/collections/all"
          className="inline-block mt-6 px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider"
        >
          Back To Catalog
        </Link>
      </div>
    );
  }

  const selectedVariant =
    findMatchingVariant(product.variants, selectedOptions) || product.variants[0];
  const price = selectedVariant?.price || product.priceRange.minVariantPrice;
  const compareAt = selectedVariant?.compareAtPrice || null;
  const discountPct = calculateDiscountPercent(price.amount, compareAt?.amount);
  const isAvailable = Boolean(selectedVariant?.availableForSale);

  function handleOptionSelect(optionName: string, value: string) {
    const next = { ...selectedOptions, [optionName]: value };
    setSelectedOptions(next);
    const matched = findMatchingVariant(product!.variants, next);
    const colorOpt = product!.options.find((o) => isColorOption(o.name, o.values));
    const selectedColor = colorOpt ? next[colorOpt.name] : undefined;
    const nextImageUrl = resolveProductImageForColor(
      product!,
      colorOpt?.name,
      selectedColor,
      matched
    );
    if (nextImageUrl) {
      setActiveImageUrl(nextImageUrl);
    }
  }

  async function handleAddToCart() {
    if (!selectedVariant || !isAvailable) return;
    const ok = await addItem(selectedVariant.id, quantity, true);
    if (ok) {
      pushToast({
        title: 'Added to bag',
        description: `${quantity} × ${product!.title} (${selectedVariant.title})`,
      });
    }
  }

  async function handleBuyNow() {
    if (!selectedVariant || !isAvailable) return;
    const ok = await addItem(selectedVariant.id, quantity, false);
    if (ok) {
      navigate('/checkout');
    }
  }

  const otherRecentlyViewed = recentlyViewed.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="text-xs text-[#666666] mb-6 flex items-center gap-2">
        <Link to="/" className="hover:text-[#111111]">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to="/collections/all" className="hover:text-[#111111]">All Gear</Link>
        <span aria-hidden="true">/</span>
        <span className="text-[#111111] font-medium">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left: Sticky Gallery */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
          <div className="aspect-[4/3] bg-[#F5F5F5] overflow-hidden">
            <ResilientImage
              src={activeImageUrl || product.featuredImage?.url}
              alt={product.title}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, i) => {
                const isSelected = activeImageUrl === img.url;
                return (
                  <button
                    key={img.url + i}
                    type="button"
                    onClick={() => setActiveImageUrl(img.url)}
                    aria-label={`View image ${i + 1} of ${product.title}`}
                    className={`aspect-[4/3] bg-[#F5F5F5] overflow-hidden border-2 transition-colors cursor-pointer ${
                      isSelected ? 'border-[#111111]' : 'border-transparent hover:border-[#CCCCCC]'
                    }`}
                  >
                    <ResilientImage
                      src={img.url}
                      alt={img.altText || `${product.title} view ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-[#666666]">
              <span>{product.productType}</span>
              {selectedVariant?.sku && (
                <span className="font-mono text-[11px]">SKU: {selectedVariant.sku}</span>
              )}
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-[#111111] mt-1">
              {product.title}
            </h1>

            <div className="flex items-center gap-3 mt-3 tabular-nums">
              <span className="text-2xl font-bold text-[#111111]" data-testid="pdp-price">
                {formatMoney(price)}
              </span>
              {compareAt && (
                <span className="text-base text-[#777777] line-through">
                  {formatMoney(compareAt)}
                </span>
              )}
              {discountPct && (
                <span className="px-2 py-0.5 bg-[#C6FF00] text-[#111111] text-xs font-bold uppercase tracking-wider">
                  Save {discountPct}%
                </span>
              )}
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#444444] leading-relaxed">
            {product.description}
          </p>

          {/* Options (Color & Size) */}
          <div className="space-y-5 pt-2 border-t border-[#E5E5E5]">
            {product.options
              .filter(
                (opt) =>
                  !(
                    opt.name === 'Title' &&
                    opt.values.length === 1 &&
                    opt.values[0] === 'Default Title'
                  )
              )
              .map((opt) => {
                const isColor = isColorOption(opt.name, opt.values);
                const isSize = opt.name.toLowerCase() === 'size';
                const currentValue = selectedOptions[opt.name];
                const displayOptionName =
                  isColor && opt.name.toLowerCase() !== 'color' && opt.name.toLowerCase() !== 'colour'
                    ? 'Color'
                    : opt.name;

                return (
                  <div key={opt.id}>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#111111]">
                        {displayOptionName}:{' '}
                        <span className="font-medium text-[#555555]">{currentValue}</span>
                      </span>
                      {isSize && (
                        <button
                          type="button"
                          onClick={() => setIsSizeGuideOpen(true)}
                          className="text-xs font-semibold text-[#111111] underline underline-offset-4 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Ruler className="w-3.5 h-3.5" />
                          Size Guide
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      {opt.values.map((val) => {
                        const active = currentValue === val;
                        const available = isOptionValueAvailable(
                          product.variants,
                          opt.name,
                          val,
                          selectedOptions
                        );

                        if (isColor) {
                          const hex = resolveColorHex(val, product.colorSwatches);
                          return (
                            <button
                              key={val}
                              type="button"
                              onClick={() => handleOptionSelect(opt.name, val)}
                              aria-label={`Select color ${val}`}
                              aria-pressed={active}
                              className={`inline-flex items-center gap-2 px-3 py-2 border text-xs font-semibold transition-colors cursor-pointer ${
                                active
                                  ? 'border-[#111111] bg-[#111111] text-white'
                                  : 'border-[#D4D4D4] bg-white text-[#111111] hover:border-[#111111]'
                              }`}
                            >
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-white/30"
                                style={{ backgroundColor: hex }}
                              />
                              <span>{val}</span>
                            </button>
                          );
                        }

                        return (
                          <button
                            key={val}
                            type="button"
                            disabled={!available}
                            onClick={() => handleOptionSelect(opt.name, val)}
                            aria-pressed={active}
                            aria-label={`Select ${displayOptionName} ${val}${!available ? ' (Out of stock)' : ''}`}
                            className={`min-w-[52px] h-11 px-3 border text-xs font-bold uppercase tracking-wider transition-colors ${
                              !available
                                ? 'border-[#E5E5E5] bg-[#F5F5F5] text-[#AAAAAA] line-through cursor-not-allowed'
                                : active
                                ? 'border-[#111111] bg-[#111111] text-white cursor-pointer'
                                : 'border-[#D4D4D4] bg-white text-[#111111] hover:border-[#111111] cursor-pointer'
                            }`}
                          >
                            {val}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Availability Status */}
          <div className="flex items-center gap-2 text-xs font-semibold">
            {isAvailable ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700">
                <Check className="w-4 h-4" />
                In Stock — Ready to ship
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-red-600">
                <AlertTriangle className="w-4 h-4" />
                Out of Stock for selected variant
              </span>
            )}
          </div>

          {/* Quantity & Primary Purchase Actions */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-[#D4D4D4] h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-full flex items-center justify-center hover:bg-[#F5F5F5] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-full flex items-center justify-center hover:bg-[#F5F5F5] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={!isAvailable || isMutating}
                onClick={handleAddToCart}
                data-testid="pdp-add-to-cart"
                className="flex-1 h-12 bg-[#111111] hover:bg-[#222222] text-white text-xs font-bold uppercase tracking-wider transition-colors disabled:bg-[#CCCCCC] disabled:text-[#666666] disabled:cursor-not-allowed cursor-pointer"
              >
                {isAvailable ? 'Add to Bag' : 'Unavailable'}
              </button>
            </div>

            <button
              type="button"
              disabled={!isAvailable || isMutating}
              onClick={handleBuyNow}
              className="w-full h-12 bg-[#C6FF00] hover:bg-[#b5eb00] text-[#111111] text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              Buy Now — Express Checkout
            </button>
          </div>

          {/* Shipping & Trust Line */}
          <div className="grid grid-cols-2 gap-3 p-4 bg-[#F5F5F5] text-xs text-[#333333]">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#111111] shrink-0" />
              <span>Free shipping over {formatMoney({ amount: 120, currencyCode: price.currencyCode })}</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#111111] shrink-0" />
              <span>30-day performance returns</span>
            </div>
          </div>

          {/* Accordions */}
          <div className="divide-y divide-[#E5E5E5] border-t border-b border-[#E5E5E5]">
            {[
              {
                key: 'details',
                title: 'Fit & Design Architecture',
                body:
                  product.details?.fit ||
                  'Engineered athletic silhouette tested across high-volume training sessions.',
              },
              {
                key: 'materials',
                title: 'Materials & Care Instructions',
                body: `${
                  product.details?.fabric || 'Technical moisture-wicking performance blend.'
                } ${product.details?.care || 'Machine wash cold. Lay flat to dry.'}`,
              },
              {
                key: 'shipping',
                title: 'Shipping & Returns',
                body: 'Orders ship within 24 hours via tracked express courier. Complimentary returns and size exchanges within 30 days of delivery.',
              },
            ].map((item) => {
              const isOpen = openAccordion === item.key;
              return (
                <div key={item.key}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenAccordion(isOpen ? '' : item.key)}
                    className="w-full py-4 flex items-center justify-between text-left text-xs font-bold uppercase tracking-wider text-[#111111] cursor-pointer"
                  >
                    <span>{item.title}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-4 text-sm text-[#555555] leading-relaxed">
                      {item.body}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20 pt-12 border-t border-[#E5E5E5]">
          <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-[#111111] mb-8">
            Complete The Kit
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {otherRecentlyViewed.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#E5E5E5]">
          <h2 className="font-display text-3xl font-bold uppercase tracking-tight text-[#111111] mb-8">
            Recently Viewed
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {otherRecentlyViewed.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      {isSizeGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Size Guide"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setIsSizeGuideOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 bg-white max-w-lg w-full p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#E5E5E5]">
              <h2 className="font-display text-2xl font-bold uppercase text-[#111111]">
                Gym Glo Size Guide
              </h2>
              <button
                type="button"
                onClick={() => setIsSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="p-1.5 hover:bg-[#F5F5F5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#666666] mt-3">
              Compression garments are engineered for a locked-in second-skin fit. Measurements in inches.
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs tabular-nums border-collapse">
                <thead>
                  <tr className="border-b border-[#111111] text-[#111111] uppercase">
                    <th className="py-2 pr-4">Size</th>
                    <th className="py-2 pr-4">Chest</th>
                    <th className="py-2 pr-4">Waist</th>
                    <th className="py-2">Hip</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5E5] text-[#333333]">
                  <tr><td className="py-2.5 font-semibold">XS</td><td>32 - 34&quot;</td><td>25 - 27&quot;</td><td>34 - 36&quot;</td></tr>
                  <tr><td className="py-2.5 font-semibold">S</td><td>35 - 37&quot;</td><td>28 - 30&quot;</td><td>37 - 39&quot;</td></tr>
                  <tr><td className="py-2.5 font-semibold">M</td><td>38 - 40&quot;</td><td>31 - 33&quot;</td><td>40 - 42&quot;</td></tr>
                  <tr><td className="py-2.5 font-semibold">L</td><td>41 - 43&quot;</td><td>34 - 36&quot;</td><td>43 - 45&quot;</td></tr>
                  <tr><td className="py-2.5 font-semibold">XL</td><td>44 - 46&quot;</td><td>37 - 40&quot;</td><td>46 - 48&quot;</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
