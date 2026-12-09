import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Check } from 'lucide-react';
import type { ShopifyProduct } from '../../lib/shopify/types';
import {
  calculateDiscountPercent,
  formatMoney,
  isColorOption,
  resolveColorHex,
  resolveProductImageForColor,
} from '../../lib/utils/commerce';
import { useCartStore } from '../../store/cart-store';
import { useUiStore } from '../../store/ui-store';
import { ResilientImage } from '../ui/ResilientImage';

interface ProductCardProps {
  product: ShopifyProduct;
  badgeText?: string;
}

export function ProductCard({ product, badgeText }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);
  const pushToast = useUiStore((s) => s.pushToast);

  const colorOption = product.options.find((o) => isColorOption(o.name, o.values));
  const [selectedColor, setSelectedColor] = useState<string | null>(
    colorOption?.values[0] || null
  );
  const [justAdded, setJustAdded] = useState(false);

  const colorMatchingVariants =
    selectedColor && colorOption
      ? product.variants.filter((v) =>
          v.selectedOptions.some((so) => so.name === colorOption.name && so.value === selectedColor)
        )
      : product.variants;

  const activeVariant =
    colorMatchingVariants.find((v) => v.availableForSale) ||
    colorMatchingVariants[0] ||
    product.variants.find((v) => v.availableForSale) ||
    product.variants[0];

  const displayImage = resolveProductImageForColor(
    product,
    colorOption?.name,
    selectedColor,
    activeVariant
  );
  const price = activeVariant?.price || product.priceRange.minVariantPrice;
  const compareAt = activeVariant?.compareAtPrice || null;
  const discountPct = calculateDiscountPercent(price.amount, compareAt?.amount);

  const topLabel = discountPct
    ? `Save ${discountPct}%`
    : badgeText || (product.tags.includes('new-arrival') ? 'New' : null);

  async function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!activeVariant || !activeVariant.availableForSale) return;

    const ok = await addItem(activeVariant.id, 1, true);
    if (ok) {
      setJustAdded(true);
      pushToast({
        title: 'Added to bag',
        description: `${product.title} — ${activeVariant.title}`,
      });
      setTimeout(() => setJustAdded(false), 1400);
    }
  }

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/3] bg-[#F5F5F5] overflow-hidden mb-3 transition-transform duration-200 group-hover:-translate-y-0.5">
        <Link
          to={`/products/${product.handle}`}
          className="block w-full h-full focus-visible:outline-2 focus-visible:outline-[#111111]"
          aria-label={`View ${product.title}`}
        >
          <ResilientImage
            src={displayImage}
            alt={product.featuredImage?.altText || product.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        {topLabel && (
          <span
            className={`absolute top-3 left-3 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
              discountPct
                ? 'bg-[#C6FF00] text-[#111111]'
                : 'bg-[#111111] text-white'
            }`}
          >
            {topLabel}
          </span>
        )}

        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={!activeVariant?.availableForSale}
          aria-label={`Quick add ${product.title}`}
          className="absolute bottom-3 right-3 h-9 px-3 bg-white/95 hover:bg-[#C6FF00] text-[#111111] text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 border border-[#E5E5E5] transition-colors duration-150 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 focus-visible:opacity-100 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
        >
          {justAdded ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              Added
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Quick Add
            </>
          )}
        </button>
      </div>

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium uppercase tracking-wider text-[#666666]">
            {product.productType || product.vendor || 'Gym Glo'}
          </p>
          <Link
            to={`/products/${product.handle}`}
            className="block text-[15px] font-semibold text-[#111111] hover:underline underline-offset-4 truncate mt-0.5"
          >
            {product.title}
          </Link>
        </div>
        <div className="text-right shrink-0 tabular-nums">
          <span className="text-[15px] font-semibold text-[#111111]">
            {formatMoney(price)}
          </span>
          {compareAt && (
            <span className="block text-xs text-[#777777] line-through">
              {formatMoney(compareAt)}
            </span>
          )}
        </div>
      </div>

      {colorOption && colorOption.values.length > 0 && (
        <div className="flex items-center gap-2 mt-2" role="group" aria-label="Color options">
          {colorOption.values.slice(0, 5).map((color) => {
            const hex = resolveColorHex(color, product.colorSwatches);
            const isSelected = selectedColor === color;
            return (
              <button
                key={color}
                type="button"
                onClick={() => setSelectedColor(color)}
                aria-label={`Select ${color} for ${product.title}`}
                aria-pressed={isSelected}
                title={color}
                className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                  isSelected
                    ? 'border-[#111111] ring-1 ring-[#111111] ring-offset-2 scale-105'
                    : 'border-neutral-300 hover:scale-110'
                }`}
                style={{ backgroundColor: hex }}
              />
            );
          })}
          {colorOption.values.length > 5 && (
            <span className="text-[11px] text-[#666666] font-medium tabular-nums">
              +{colorOption.values.length - 5}
            </span>
          )}
        </div>
      )}
    </article>
  );
}
