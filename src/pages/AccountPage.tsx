import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LogOut, MapPin, Package, Plus, Trash2, User, ExternalLink } from 'lucide-react';
import { getShopifyAccountUrl, getShopifyConfig } from '../lib/shopify/client';
import {
  addCustomerAddress,
  deleteCustomerAddress,
  loginCustomer,
  logoutCustomer,
  registerCustomer,
} from '../lib/shopify/storefront';
import {
  addressSchema,
  loginSchema,
  registerSchema,
  type AddressInput,
  type LoginInput,
  type RegisterInput,
} from '../lib/validations/schemas';
import { formatMoney } from '../lib/utils/commerce';
import { usePageSeo } from '../lib/utils/seo';
import { useUiStore } from '../store/ui-store';

function formatCustomerAuthError(err: unknown): string {
  const message = err instanceof Error ? err.message : 'Unable to complete request.';
  if (
    message.toLowerCase().includes('unauthenticated_write_customers') ||
    message.toLowerCase().includes('access denied')
  ) {
    return 'Inline Storefront customer login requires a public Storefront token (VITE_SHOPIFY_STOREFRONT_PUBLIC_TOKEN) with Customer scopes, or sign in directly via the Shopify store account portal below.';
  }
  return message;
}

export function AccountPage() {
  const customer = useUiStore((s) => s.customer);
  const customerLoaded = useUiStore((s) => s.customerLoaded);
  const setCustomer = useUiStore((s) => s.setCustomer);
  const pushToast = useUiStore((s) => s.pushToast);

  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [authError, setAuthError] = useState<string | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);

  const hasPublicToken = Boolean(getShopifyConfig().publicToken);
  const shopifyAccountUrl = getShopifyAccountUrl();

  usePageSeo({
    title: 'Customer Account — Gym Glo',
    description: 'Manage your Gym Glo orders, shipping addresses, and athlete profile.',
    canonicalPath: '/account',
  });

  const loginForm = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const registerForm = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { acceptsMarketing: true },
  });

  const addressForm = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues: { country: 'United States' },
  });

  async function handleLogin(data: LoginInput) {
    setAuthError(null);
    try {
      const signedIn = await loginCustomer(data.email, data.password);
      setCustomer(signedIn);
      pushToast({ title: `Welcome back, ${signedIn.firstName || 'Athlete'}` });
    } catch (err) {
      setAuthError(formatCustomerAuthError(err));
    }
  }

  async function handleRegister(data: RegisterInput) {
    setAuthError(null);
    try {
      const created = await registerCustomer({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
        acceptsMarketing: Boolean(data.acceptsMarketing),
      });
      setCustomer(created);
      pushToast({ title: 'Account created', description: `Signed in as ${created.email}` });
    } catch (err) {
      setAuthError(formatCustomerAuthError(err));
    }
  }

  function handleLogout() {
    logoutCustomer();
    setCustomer(null);
    pushToast({ title: 'Signed out' });
  }

  async function handleAddAddress(data: AddressInput) {
    try {
      const updated = await addCustomerAddress(data);
      if (updated) {
        setCustomer(updated);
        addressForm.reset({ country: 'United States' });
        setShowAddressForm(false);
        pushToast({ title: 'Shipping address saved' });
      }
    } catch (err) {
      pushToast({
        title: 'Unable to save address',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      });
    }
  }

  async function handleDeleteAddress(id: string) {
    try {
      const updated = await deleteCustomerAddress(id);
      if (updated) {
        setCustomer(updated);
        pushToast({ title: 'Address removed' });
      }
    } catch (err) {
      pushToast({
        title: 'Unable to remove address',
        description: err instanceof Error ? err.message : undefined,
        variant: 'error',
      });
    }
  }

  if (!customerLoaded) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-16">
        <div className="h-48 bg-[#F5F5F5] animate-pulse" />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#666666]">
            Athlete Portal
          </p>
          <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight text-[#111111] mt-1">
            {authTab === 'login' ? 'Sign In' : 'Create Account'}
          </h1>
        </div>

        <div role="tablist" aria-label="Account authentication" className="grid grid-cols-2 border-b border-[#E5E5E5] mb-6">
          <button
            type="button"
            role="tab"
            aria-selected={authTab === 'login'}
            onClick={() => {
              setAuthTab('login');
              setAuthError(null);
            }}
            className={`py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
              authTab === 'login'
                ? 'border-[#111111] text-[#111111]'
                : 'border-transparent text-[#777777]'
            }`}
          >
            Existing Athlete
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={authTab === 'register'}
            onClick={() => {
              setAuthTab('register');
              setAuthError(null);
            }}
            className={`py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
              authTab === 'register'
                ? 'border-[#111111] text-[#111111]'
                : 'border-transparent text-[#777777]'
            }`}
          >
            Create Account
          </button>
        </div>

        {!hasPublicToken && (
          <div className="p-4 bg-[#F5F5F5] border border-[#E5E5E5] text-xs text-[#333333] space-y-3 mb-5">
            <p className="leading-relaxed">
              Manage your orders and saved addresses directly through Gym Glo&apos;s hosted Shopify customer portal, or set <code className="font-mono">VITE_SHOPIFY_STOREFRONT_PUBLIC_TOKEN</code> to enable inline Storefront login.
            </p>
            <a
              href={shopifyAccountUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-10 bg-[#111111] hover:bg-[#C6FF00] hover:text-[#111111] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
            >
              Sign In on Shopify Account
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {authError && (
          <div className="p-3 bg-red-50 border border-red-200 text-xs text-red-700 mb-5">
            {authError}
          </div>
        )}

        {authTab === 'login' ? (
          <form onSubmit={loginForm.handleSubmit(handleLogin)} noValidate className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold uppercase tracking-wider text-[#111111] mb-1.5">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                {...loginForm.register('email')}
                className="w-full h-11 px-3.5 border border-[#D4D4D4] text-sm focus:border-[#111111] focus:outline-none"
              />
              {loginForm.formState.errors.email && (
                <p className="text-xs text-red-600 mt-1">{loginForm.formState.errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold uppercase tracking-wider text-[#111111] mb-1.5">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                {...loginForm.register('password')}
                className="w-full h-11 px-3.5 border border-[#D4D4D4] text-sm focus:border-[#111111] focus:outline-none"
              />
              {loginForm.formState.errors.password && (
                <p className="text-xs text-red-600 mt-1">{loginForm.formState.errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              data-testid="account-login-submit"
              disabled={loginForm.formState.isSubmitting}
              className="w-full h-12 bg-[#111111] hover:bg-[#C6FF00] hover:text-[#111111] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Sign In to Account
            </button>
          </form>
        ) : (
          <form onSubmit={registerForm.handleSubmit(handleRegister)} noValidate className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="reg-first" className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                  First Name
                </label>
                <input
                  id="reg-first"
                  type="text"
                  {...registerForm.register('firstName')}
                  className="w-full h-11 px-3 border border-[#D4D4D4] text-sm"
                />
                {registerForm.formState.errors.firstName && (
                  <p className="text-xs text-red-600 mt-1">{registerForm.formState.errors.firstName.message}</p>
                )}
              </div>
              <div>
                <label htmlFor="reg-last" className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Last Name
                </label>
                <input
                  id="reg-last"
                  type="text"
                  {...registerForm.register('lastName')}
                  className="w-full h-11 px-3 border border-[#D4D4D4] text-sm"
                />
                {registerForm.formState.errors.lastName && (
                  <p className="text-xs text-red-600 mt-1">{registerForm.formState.errors.lastName.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                {...registerForm.register('email')}
                className="w-full h-11 px-3 border border-[#D4D4D4] text-sm"
              />
              {registerForm.formState.errors.email && (
                <p className="text-xs text-red-600 mt-1">{registerForm.formState.errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-password" className="block text-xs font-semibold uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                {...registerForm.register('password')}
                className="w-full h-11 px-3 border border-[#D4D4D4] text-sm"
              />
              {registerForm.formState.errors.password && (
                <p className="text-xs text-red-600 mt-1">{registerForm.formState.errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={registerForm.formState.isSubmitting}
              className="w-full h-12 bg-[#111111] hover:bg-[#C6FF00] hover:text-[#111111] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Create Account
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E5E5] pb-6 mb-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#666666]">
            Athlete Account
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-tight text-[#111111] mt-1">
            {customer.firstName} {customer.lastName}
          </h1>
          <p className="text-sm text-[#555555] mt-1 flex items-center gap-2">
            <User className="w-4 h-4" />
            {customer.email}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="h-10 px-5 border border-[#111111] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Order History */}
        <section className="lg:col-span-7 space-y-5">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-[#111111]" />
            <h2 className="font-display text-2xl font-bold uppercase text-[#111111]">
              Order History
            </h2>
          </div>

          {customer.orders.length === 0 ? (
            <div className="p-8 bg-[#F5F5F5] text-sm text-[#666666]">
              No past orders found for this account yet.
            </div>
          ) : (
            <div className="space-y-4">
              {customer.orders.map((order) => (
                <div key={order.id} className="border border-[#E5E5E5] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E5E5]">
                    <div>
                      <p className="text-sm font-bold text-[#111111] tabular-nums">
                        Order #{order.orderNumber}
                      </p>
                      <p className="text-xs text-[#666666]">
                        {new Date(order.processedAt).toLocaleDateString()} &middot; {order.fulfillmentStatus}
                      </p>
                    </div>
                    <div className="text-right tabular-nums">
                      <p className="text-sm font-bold text-[#111111]">
                        {formatMoney(order.totalPrice)}
                      </p>
                      <p className="text-xs text-emerald-700 font-medium">
                        {order.financialStatus}
                      </p>
                    </div>
                  </div>
                  <ul className="space-y-2">
                    {order.lineItems.map((li, idx) => (
                      <li key={idx} className="flex items-center justify-between text-xs text-[#333333]">
                        <span>
                          {li.quantity} × {li.title} ({li.variantTitle})
                        </span>
                        <span className="font-semibold tabular-nums">{formatMoney(li.price)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Addresses */}
        <section className="lg:col-span-5 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#111111]" />
              <h2 className="font-display text-2xl font-bold uppercase text-[#111111]">
                Saved Addresses
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAddressForm((v) => !v)}
              className="text-xs font-bold uppercase tracking-wider text-[#111111] inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Address
            </button>
          </div>

          {showAddressForm && (
            <form
              onSubmit={addressForm.handleSubmit(handleAddAddress)}
              noValidate
              className="p-5 bg-[#F5F5F5] space-y-3"
            >
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="First name"
                  aria-label="First name"
                  {...addressForm.register('firstName')}
                  className="h-10 px-3 bg-white border border-[#D4D4D4] text-xs"
                />
                <input
                  placeholder="Last name"
                  aria-label="Last name"
                  {...addressForm.register('lastName')}
                  className="h-10 px-3 bg-white border border-[#D4D4D4] text-xs"
                />
              </div>
              <input
                placeholder="Street address"
                aria-label="Street address"
                {...addressForm.register('address1')}
                className="w-full h-10 px-3 bg-white border border-[#D4D4D4] text-xs"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  placeholder="City"
                  aria-label="City"
                  {...addressForm.register('city')}
                  className="h-10 px-3 bg-white border border-[#D4D4D4] text-xs"
                />
                <input
                  placeholder="State"
                  aria-label="State"
                  {...addressForm.register('province')}
                  className="h-10 px-3 bg-white border border-[#D4D4D4] text-xs"
                />
                <input
                  placeholder="Postal code"
                  aria-label="Postal code"
                  {...addressForm.register('zip')}
                  className="h-10 px-3 bg-white border border-[#D4D4D4] text-xs"
                />
              </div>
              <input
                placeholder="Country"
                aria-label="Country"
                {...addressForm.register('country')}
                className="w-full h-10 px-3 bg-white border border-[#D4D4D4] text-xs"
              />
              <button
                type="submit"
                className="w-full h-10 bg-[#111111] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Save Address
              </button>
            </form>
          )}

          {customer.addresses.length === 0 ? (
            <div className="p-6 bg-[#F5F5F5] text-sm text-[#666666]">
              No saved addresses on file.
            </div>
          ) : (
            <div className="space-y-3">
              {customer.addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="border border-[#E5E5E5] p-4 flex items-start justify-between gap-3"
                >
                  <div className="text-sm text-[#333333]">
                    <p className="font-semibold text-[#111111]">
                      {addr.firstName} {addr.lastName}
                    </p>
                    <p>{addr.address1}</p>
                    <p>
                      {addr.city}, {addr.province} {addr.zip}
                    </p>
                    <p className="text-xs text-[#666666]">{addr.country}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(addr.id)}
                    aria-label="Delete address"
                    className="text-[#777777] hover:text-[#111111] p-1 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
