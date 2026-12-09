import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LogOut, MapPin, Package, Plus, Trash2, User } from 'lucide-react';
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

const MUTATION_HEADERS = {
  'Content-Type': 'application/json',
  'X-Requested-With': 'GymGloStorefront',
};

export function AccountPage() {
  const customer = useUiStore((s) => s.customer);
  const customerLoaded = useUiStore((s) => s.customerLoaded);
  const setCustomer = useUiStore((s) => s.setCustomer);
  const pushToast = useUiStore((s) => s.pushToast);

  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [authError, setAuthError] = useState<string | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);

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
    const res = await fetch('/api/account/login', {
      method: 'POST',
      credentials: 'include',
      headers: MUTATION_HEADERS,
      body: JSON.stringify(data),
    });
    const json = (await res.json()) as { customer?: typeof customer; error?: string };
    if (!res.ok || !json.customer) {
      setAuthError(json.error || 'Unable to sign in.');
      return;
    }
    setCustomer(json.customer);
    pushToast({ title: `Welcome back, ${json.customer.firstName}` });
  }

  async function handleRegister(data: RegisterInput) {
    setAuthError(null);
    const res = await fetch('/api/account/register', {
      method: 'POST',
      credentials: 'include',
      headers: MUTATION_HEADERS,
      body: JSON.stringify(data),
    });
    const json = (await res.json()) as { customer?: typeof customer; error?: string };
    if (!res.ok || !json.customer) {
      setAuthError(json.error || 'Unable to register.');
      return;
    }
    setCustomer(json.customer);
    pushToast({ title: 'Account created', description: `Signed in as ${json.customer.email}` });
  }

  async function handleLogout() {
    await fetch('/api/account/logout', {
      method: 'POST',
      credentials: 'include',
      headers: MUTATION_HEADERS,
    });
    setCustomer(null);
    pushToast({ title: 'Signed out' });
  }

  async function handleAddAddress(data: AddressInput) {
    const res = await fetch('/api/account/addresses', {
      method: 'POST',
      credentials: 'include',
      headers: MUTATION_HEADERS,
      body: JSON.stringify(data),
    });
    const json = (await res.json()) as { customer?: typeof customer; error?: string };
    if (res.ok && json.customer) {
      setCustomer(json.customer);
      addressForm.reset({ country: 'United States' });
      setShowAddressForm(false);
      pushToast({ title: 'Shipping address saved' });
    }
  }

  async function handleDeleteAddress(id: string) {
    const res = await fetch(`/api/account/addresses/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: MUTATION_HEADERS,
    });
    const json = (await res.json()) as { customer?: typeof customer };
    if (res.ok && json.customer) {
      setCustomer(json.customer);
      pushToast({ title: 'Address removed' });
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

            <div className="pt-4 border-t border-[#E5E5E5]">
              <button
                type="button"
                onClick={() => {
                  loginForm.setValue('email', 'alex@gymglo.fit');
                  loginForm.setValue('password', 'GymGlo2026!');
                }}
                className="w-full py-2.5 bg-[#F5F5F5] hover:bg-[#EAEAEA] text-xs font-medium text-[#111111] cursor-pointer"
              >
                Fill Preview Athlete Credentials (alex@gymglo.fit)
              </button>
            </div>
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
