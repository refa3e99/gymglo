import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight, Tag } from 'lucide-react';
import { calculateFreeShippingProgress, formatMoney } from '../../lib/utils/commerce';
import { useCartStore } from '../../store/cart-store';
import { ResilientImage } from '../ui/ResilientImage';

export function CartDrawer() {
  const cart = useCartStore((s) => s.cart);
  const isDrawerOpen = useCartStore((s) => s.isDrawerOpen);
  const isMutating = useCartStore((s) => s.isMutating);
  const error = useCartStore((s) => s.error);
  const closeDrawer = useCartStore((s) => s.closeDrawer);
  const updateItemQuantity = useCartStore((s) => s.updateItemQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const applyDiscount = useCartStore((s) => s.applyDiscount);

  const [promoInput, setPromoInput] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!isDrawerOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') closeDrawer();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const subtotalAmount = cart?.cost.subtotalAmount.amount || '0';
  const totalAmount = cart?.cost.totalAmount.amount || '0';
  const currencyCode =
    cart?.cost.totalAmount.currencyCode || cart?.cost.subtotalAmount.currencyCode || 'USD';
  const shipping = calculateFreeShippingProgress(subtotalAmount);
  const lines = cart?.lines || [];

  async function handleApplyPromo(e: React.FormEvent) {
    e.preventDefault();
    await applyDiscount(promoInput);
  }

  function handleCheckout() {
    closeDrawer();
    if (cart?.checkoutUrl && cart.checkoutUrl.startsWith('http')) {
      window.location.href = cart.checkoutUrl;
    } else {
      navigate(cart?.checkoutUrl || '/checkout');
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div className="fixed inset-0 bg-black/50" onClick={closeDrawer} aria-hidden="true" />

      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        <div className="px-6 h-16 border-b border-[#E5E5E5] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight text-[#111111]">
              Your Bag
            </h2>
            <span className="text-sm font-medium text-[#666666] tabular-nums">
              ({cart?.totalQuantity || 0})
            </span>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close shopping bag"
            className="p-2 text-[#111111] hover:bg-[#F5F5F5] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Indicator */}
        <div className="px-6 py-3.5 bg-[#F5F5F5] border-b border-[#E5E5E5]">
          <p className="text-xs font-medium text-[#111111] mb-2">
            {shipping.qualified
              ? 'You unlocked Free Express Shipping.'
              : `Add ${formatMoney({ amount: shipping.remaining, currencyCode })} more for Free Express Shipping.`}
          </p>
          <div className="w-full h-1.5 bg-[#E0E0E0] overflow-hidden">
            <div
              className="h-full bg-[#111111] transition-all duration-300"
              style={{ width: `${shipping.percent}%` }}
            />
          </div>
        </div>

        {error && (
          <div className="px-6 py-2.5 bg-red-50 text-red-700 text-xs font-medium border-b border-red-200">
            {error}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {lines.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#999999] mb-4" aria-hidden="true" />
              <h3 className="font-display text-2xl font-bold uppercase text-[#111111]">
                Your Bag Is Empty
              </h3>
              <p className="text-sm text-[#666666] mt-1 max-w-xs">
                Build your training kit with our seamless compression and technical outerwear.
              </p>
              <Link
                to="/collections/new-arrivals"
                onClick={closeDrawer}
                className="mt-6 px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#C6FF00] hover:text-[#111111] transition-colors"
              >
                Explore New Arrivals
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#E5E5E5]">
              {lines.map((line) => (
                <li key={line.id} className="py-4 flex gap-4">
                  <Link
                    to={`/products/${line.merchandise.product.handle}`}
                    onClick={closeDrawer}
                    className="w-20 h-20 bg-[#F5F5F5] shrink-0 overflow-hidden"
                  >
                    <ResilientImage
                      src={line.merchandise.image?.url}
                      alt={line.merchandise.product.title}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/products/${line.merchandise.product.handle}`}
                        onClick={closeDrawer}
                        className="text-sm font-semibold text-[#111111] hover:underline truncate"
                      >
                        {line.merchandise.product.title}
                      </Link>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => removeItem(line.id)}
                        aria-label={`Remove ${line.merchandise.product.title}`}
                        className="text-[#777777] hover:text-[#111111] p-1 cursor-pointer disabled:opacity-40"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#666666] mt-0.5">
                      {line.merchandise.selectedOptions.map((o) => o.value).join(' · ')}
                    </p>
                    <div className="flex items-center justify-between mt-3">
                      <div className="inline-flex items-center border border-[#D4D4D4]">
                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() => updateItemQuantity(line.id, line.quantity - 1)}
                          aria-label={`Decrease quantity of ${line.merchandise.product.title}`}
                          className="w-7 h-7 flex items-center justify-center text-[#111111] hover:bg-[#F5F5F5] cursor-pointer disabled:opacity-40"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold tabular-nums">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() => updateItemQuantity(line.id, line.quantity + 1)}
                          aria-label={`Increase quantity of ${line.merchandise.product.title}`}
                          className="w-7 h-7 flex items-center justify-center text-[#111111] hover:bg-[#F5F5F5] cursor-pointer disabled:opacity-40"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-[#111111] tabular-nums">
                        {formatMoney(line.cost.totalAmount)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-[#E5E5E5] px-6 py-5 bg-white space-y-4">
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (try GLO15)"
                  aria-label="Promo code"
                  className="w-full h-9 pl-8 pr-3 border border-[#D4D4D4] text-xs focus:border-[#111111] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={isMutating}
                className="px-4 h-9 bg-[#F5F5F5] hover:bg-[#111111] hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Apply
              </button>
            </form>

            {cart?.cost.discountAmount && (
              <div className="flex items-center justify-between text-xs text-emerald-700 font-medium">
                <span>Discount ({cart.discountCodes[0]?.code})</span>
                <span className="tabular-nums">-{formatMoney(cart.cost.discountAmount)}</span>
              </div>
            )}

            <div className="flex items-center justify-between text-sm">
              <span className="text-[#666666]">Estimated Shipping</span>
              <span className="font-medium text-[#111111]">
                {shipping.qualified ? 'Free' : 'Calculated at checkout'}
              </span>
            </div>

            <div className="flex items-center justify-between text-base font-bold text-[#111111] pt-1 border-t border-[#E5E5E5]">
              <span>Total</span>
              <span className="tabular-nums" data-testid="cart-drawer-total">
                {formatMoney({ amount: totalAmount, currencyCode })}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={handleCheckout}
                className="w-full h-12 bg-[#C6FF00] hover:bg-[#b5eb00] text-[#111111] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                Proceed to Checkout
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="w-full py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-[#111111] hover:underline"
              >
                View Full Bag
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
