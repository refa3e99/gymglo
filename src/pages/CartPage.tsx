import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { calculateFreeShippingProgress, formatMoney } from '../lib/utils/commerce';
import { usePageSeo } from '../lib/utils/seo';
import { useCartStore } from '../store/cart-store';
import { ResilientImage } from '../components/ui/ResilientImage';

export function CartPage() {
  const cart = useCartStore((s) => s.cart);
  const isMutating = useCartStore((s) => s.isMutating);
  const updateItemQuantity = useCartStore((s) => s.updateItemQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const applyDiscount = useCartStore((s) => s.applyDiscount);
  const [promoCode, setPromoCode] = useState('');
  const navigate = useNavigate();

  usePageSeo({
    title: 'Shopping Bag — Gym Glo',
    description: 'Review your Gym Glo performance bag and proceed to secure Shopify checkout.',
    canonicalPath: '/cart',
  });

  const lines = cart?.lines || [];
  const subtotal = cart?.cost.subtotalAmount.amount || '0';
  const total = cart?.cost.totalAmount.amount || '0';
  const currencyCode =
    cart?.cost.totalAmount.currencyCode || cart?.cost.subtotalAmount.currencyCode || 'USD';
  const shipping = calculateFreeShippingProgress(subtotal);

  function handleCheckout() {
    if (cart?.checkoutUrl && cart.checkoutUrl.startsWith('http')) {
      window.location.href = cart.checkoutUrl;
    } else {
      navigate(cart?.checkoutUrl || '/checkout');
    }
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12">
      <div className="border-b border-[#E5E5E5] pb-6 mb-8 flex items-end justify-between">
        <div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-[#111111]">
            Shopping Bag
          </h1>
          <p className="text-sm text-[#666666] mt-1 tabular-nums">
            {cart?.totalQuantity || 0} {cart?.totalQuantity === 1 ? 'item' : 'items'}
          </p>
        </div>
        <Link
          to="/collections/all"
          className="text-xs font-semibold uppercase tracking-wider text-[#111111] underline underline-offset-4"
        >
          Continue Shopping
        </Link>
      </div>

      {lines.length === 0 ? (
        <div className="py-20 bg-[#F5F5F5] text-center px-6">
          <ShoppingBag className="w-10 h-10 text-[#888888] mx-auto mb-4" />
          <h2 className="font-display text-3xl font-bold uppercase text-[#111111]">
            Your Bag Is Empty
          </h2>
          <p className="text-sm text-[#666666] mt-1 max-w-md mx-auto">
            Explore our latest compression tops, seamless leggings, and ripstop running shorts.
          </p>
          <Link
            to="/collections/all"
            className="inline-block mt-6 px-7 py-3.5 bg-[#111111] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#C6FF00] hover:text-[#111111] transition-colors"
          >
            Shop All Gear
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 divide-y divide-[#E5E5E5] border-t border-b border-[#E5E5E5]">
            {lines.map((line) => (
              <div key={line.id} className="py-6 flex gap-5">
                <Link
                  to={`/products/${line.merchandise.product.handle}`}
                  className="w-28 h-24 bg-[#F5F5F5] shrink-0 overflow-hidden"
                >
                  <ResilientImage
                    src={line.merchandise.image?.url}
                    alt={line.merchandise.product.title}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase text-[#666666]">
                      {line.merchandise.product.productType}
                    </p>
                    <Link
                      to={`/products/${line.merchandise.product.handle}`}
                      className="text-base font-semibold text-[#111111] hover:underline"
                    >
                      {line.merchandise.product.title}
                    </Link>
                    <p className="text-xs text-[#666666] mt-1">
                      {line.merchandise.selectedOptions.map((o) => `${o.name}: ${o.value}`).join(' · ')}
                    </p>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="inline-flex items-center border border-[#D4D4D4]">
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => updateItemQuantity(line.id, line.quantity - 1)}
                        aria-label={`Decrease quantity of ${line.merchandise.product.title}`}
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#F5F5F5] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center text-sm font-semibold tabular-nums">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => updateItemQuantity(line.id, line.quantity + 1)}
                        aria-label={`Increase quantity of ${line.merchandise.product.title}`}
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#F5F5F5] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <span className="text-base font-bold text-[#111111] tabular-nums w-20 text-right">
                      {formatMoney(line.cost.totalAmount)}
                    </span>

                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => removeItem(line.id)}
                      aria-label={`Remove ${line.merchandise.product.title}`}
                      className="text-[#777777] hover:text-[#111111] p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4 bg-[#F5F5F5] p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-bold uppercase text-[#111111]">
              Order Summary
            </h2>

            <div>
              <p className="text-xs font-medium text-[#111111] mb-2">
                {shipping.qualified
                  ? 'Free Express Shipping unlocked.'
                  : `Add ${formatMoney({ amount: shipping.remaining, currencyCode })} more for Free Express Shipping.`}
              </p>
              <div className="w-full h-1.5 bg-[#E0E0E0]">
                <div
                  className="h-full bg-[#111111] transition-all"
                  style={{ width: `${shipping.percent}%` }}
                />
              </div>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await applyDiscount(promoCode);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Promo code (GLO15)"
                aria-label="Promo code"
                className="flex-1 h-10 px-3 bg-white border border-[#D4D4D4] text-xs"
              />
              <button
                type="submit"
                disabled={isMutating}
                className="px-4 h-10 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Apply
              </button>
            </form>

            <div className="space-y-2.5 text-sm border-t border-[#E0E0E0] pt-4">
              <div className="flex justify-between">
                <span className="text-[#666666]">Subtotal</span>
                <span className="font-semibold tabular-nums">
                  {formatMoney({ amount: subtotal, currencyCode })}
                </span>
              </div>
              {cart?.cost.discountAmount && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount ({cart.discountCodes[0]?.code})</span>
                  <span className="font-semibold tabular-nums">
                    -{formatMoney(cart.cost.discountAmount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#666666]">Shipping</span>
                <span className="font-medium">
                  {shipping.qualified ? 'Free' : 'Calculated at checkout'}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#111111] pt-3 border-t border-[#E0E0E0]">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatMoney({ amount: total, currencyCode })}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full h-12 bg-[#C6FF00] hover:bg-[#b5eb00] text-[#111111] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              Proceed to Shopify Checkout
              <ArrowRight className="w-4 h-4" />
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
