import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Lock, ShieldCheck, ArrowLeft, ExternalLink } from 'lucide-react';
import { formatMoney } from '../lib/utils/commerce';
import { usePageSeo } from '../lib/utils/seo';
import { useCartStore } from '../store/cart-store';

export function CheckoutPage() {
  const cart = useCartStore((s) => s.cart);

  usePageSeo({
    title: 'Checkout Handoff — Gym Glo',
    description: 'Secure Shopify-hosted checkout handoff for your Gym Glo order.',
    canonicalPath: '/checkout',
  });

  useEffect(() => {
    if (cart?.checkoutUrl && cart.checkoutUrl.startsWith('https://')) {
      window.location.href = cart.checkoutUrl;
    }
  }, [cart?.checkoutUrl]);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-8 py-14">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#555555] hover:text-[#111111] mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Bag
      </Link>

      <div className="border border-[#E5E5E5] bg-white p-6 sm:p-10 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#E5E5E5] pb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111111] mb-2">
              <Lock className="w-3.5 h-3.5" />
              Shopify Hosted Checkout
            </div>
            <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight text-[#111111]">
              Checkout Ready
            </h1>
            <p className="text-sm text-[#555555] mt-1">
              Payment cards, taxes, and shipping rates are handled exclusively on Shopify&apos;s encrypted checkout domain.
            </p>
          </div>
          <ShieldCheck className="w-8 h-8 text-[#111111] shrink-0" />
        </div>

        {!cart || cart.lines.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-[#666666]">Your bag is currently empty.</p>
            <Link
              to="/collections/all"
              className="inline-block mt-4 px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider"
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#666666]">
                Items Preserved In Cart ({cart.totalQuantity})
              </h2>
              <ul className="divide-y divide-[#E5E5E5] border-t border-b border-[#E5E5E5]">
                {cart.lines.map((line) => (
                  <li key={line.id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-semibold text-[#111111]">
                        {line.quantity} × {line.merchandise.product.title}
                      </p>
                      <p className="text-xs text-[#666666]">
                        {line.merchandise.selectedOptions.map((o) => o.value).join(' · ')}
                      </p>
                    </div>
                    <span className="font-semibold tabular-nums">
                      {formatMoney(line.cost.totalAmount)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex items-center justify-between text-base font-bold text-[#111111] pt-2">
                <span>Order Total</span>
                <span className="tabular-nums">{formatMoney(cart.cost.totalAmount)}</span>
              </div>
            </div>

            {cart.checkoutUrl && cart.checkoutUrl.startsWith('https://') ? (
              <div className="flex flex-wrap gap-3">
                <a
                  href={cart.checkoutUrl}
                  className="px-6 py-3.5 bg-[#C6FF00] hover:bg-[#b5eb00] text-[#111111] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
                >
                  Continue to Shopify Checkout
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <Link
                  to="/collections/all"
                  className="px-6 py-3.5 border border-[#111111] text-[#111111] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
                >
                  Continue Shopping
                </Link>
              </div>
            ) : (
              <>
                <div className="p-4 bg-[#F5F5F5] text-xs text-[#333333] leading-relaxed">
                  <strong>Preview Mode Active:</strong> Add <code className="font-mono">SHOPIFY_STORE_DOMAIN</code> and{' '}
                  <code className="font-mono">SHOPIFY_STOREFRONT_PRIVATE_TOKEN</code> to your environment secrets to redirect customers directly to your live <code className="font-mono">*.myshopify.com/checkouts/...</code> URL.
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/collections/all"
                    className="px-6 py-3.5 bg-[#111111] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
                  >
                    Continue Shopping
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
