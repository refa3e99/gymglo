import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Check } from 'lucide-react';
import { newsletterSchema, type NewsletterInput } from '../../lib/validations/schemas';

export function Footer() {
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterInput>({
    resolver: zodResolver(newsletterSchema),
  });

  async function onSubmit(data: NewsletterInput) {
    setServerError(null);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'GymGloStorefront',
        },
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as { email?: string; error?: string };
      if (!res.ok) {
        setServerError(json.error || 'Subscription failed.');
        return;
      }
      setSubscribedEmail(json.email || data.email);
      reset();
    } catch {
      setServerError('Unable to subscribe right now.');
    }
  }

  return (
    <footer className="bg-[#111111] text-white border-t border-[#222222]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#262626]">
          <div className="md:col-span-4 space-y-4">
            <Link
              to="/"
              className="font-display text-3xl font-extrabold uppercase tracking-tight text-white inline-block"
            >
              GYM GLO
            </Link>
            <p className="text-sm text-neutral-400 max-w-xs leading-relaxed">
              Engineered compression apparel, seamless studio layers, and technical outerwear built for disciplined training.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
              Shop
            </h3>
            <ul className="space-y-2.5 text-sm text-neutral-200">
              <li><Link to="/collections/all" className="hover:text-[#C6FF00] transition-colors">Shop All</Link></li>
              <li><Link to="/collections/new-arrivals" className="hover:text-[#C6FF00] transition-colors">New Arrivals</Link></li>
              <li><Link to="/collections/best-sellers" className="hover:text-[#C6FF00] transition-colors">Best Sellers</Link></li>
              <li><Link to="/collections" className="hover:text-[#C6FF00] transition-colors">All Collections</Link></li>
              <li><Link to="/collections/sale" className="hover:text-[#C6FF00] transition-colors">Archive Sale</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
              Support
            </h3>
            <ul className="space-y-2.5 text-sm text-neutral-200">
              <li><Link to="/account" className="hover:text-[#C6FF00] transition-colors">My Account</Link></li>
              <li><Link to="/cart" className="hover:text-[#C6FF00] transition-colors">Shopping Bag</Link></li>
              <li><Link to="/collections/all" className="hover:text-[#C6FF00] transition-colors">Shipping &amp; Returns</Link></li>
              <li><Link to="/search" className="hover:text-[#C6FF00] transition-colors">Product Search</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
              Join The Training Dispatch
            </h3>
            <p className="text-sm text-neutral-300">
              Early access to seasonal drops and athlete releases. Use code <strong className="text-[#C6FF00]">GLO15</strong> for 15% off.
            </p>
            {subscribedEmail ? (
              <div className="flex items-center gap-2 p-3 bg-[#1D1D1D] border border-[#333333] text-sm text-[#C6FF00]">
                <Check className="w-4 h-4 shrink-0" />
                <span>Subscribed ({subscribedEmail}). Check your inbox.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-2">
                <div className="flex">
                  <label htmlFor="footer-newsletter-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="footer-newsletter-email"
                    type="email"
                    placeholder="Enter your email"
                    {...register('email')}
                    className="flex-1 h-11 px-3.5 bg-[#1B1B1B] border border-[#333333] text-sm text-white placeholder:text-neutral-500 focus:border-[#C6FF00] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    aria-label="Subscribe to newsletter"
                    className="h-11 px-5 bg-[#C6FF00] hover:bg-[#b5eb00] text-[#111111] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    Join
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
                {(errors.email || serverError) && (
                  <p className="text-xs text-red-400">
                    {errors.email?.message || serverError}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-400">
          <div className="flex flex-wrap items-center gap-4">
            <span>&copy; {new Date().getFullYear()} Gym Glo Athletics</span>
            <span aria-hidden="true">&middot;</span>
            <Link to="/collections/all" className="hover:text-white">Privacy Policy</Link>
            <span aria-hidden="true">&middot;</span>
            <Link to="/collections/all" className="hover:text-white">Terms of Service</Link>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-mono uppercase tracking-wider text-neutral-300">
            <span>Visa</span>
            <span aria-hidden="true">/</span>
            <span>Mastercard</span>
            <span aria-hidden="true">/</span>
            <span>Amex</span>
            <span aria-hidden="true">/</span>
            <span>Apple Pay</span>
            <span aria-hidden="true">/</span>
            <span>Shop Pay</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
