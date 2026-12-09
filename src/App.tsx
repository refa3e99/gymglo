import { Component, type ErrorInfo, type ReactNode, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { useCartStore } from './store/cart-store';
import { useUiStore } from './store/ui-store';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { CartDrawer } from './components/cart/CartDrawer';
import { SearchOverlay } from './components/navigation/SearchOverlay';
import { ToastRegion } from './components/ui/ToastRegion';
import { HomePage } from './pages/HomePage';
import { CollectionsIndexPage } from './pages/CollectionsIndexPage';
import { CollectionDetailPage } from './pages/CollectionDetailPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { SearchPage } from './pages/SearchPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AccountPage } from './pages/AccountPage';
import { NotFoundPage } from './pages/NotFoundPage';

class StorefrontErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Storefront error boundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center">
          <h1 className="font-display text-4xl font-bold uppercase text-[#111111]">
            Something Went Wrong
          </h1>
          <p className="text-sm text-[#666666] mt-2">
            Refresh the page or return to the Gym Glo storefront.
          </p>
          <a
            href="/"
            className="mt-6 px-6 py-3 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider"
          >
            Reload Storefront
          </a>
        </div>
      );
    }
    return this.props.children;
  }
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function StorefrontBootstrap() {
  const fetchCart = useCartStore((s) => s.fetchCart);
  const fetchCustomer = useUiStore((s) => s.fetchCustomer);

  useEffect(() => {
    fetchCart();
    fetchCustomer();
  }, [fetchCart, fetchCustomer]);

  return null;
}

export default function App() {
  return (
    <StorefrontErrorBoundary>
      <BrowserRouter>
        <ScrollToTop />
        <StorefrontBootstrap />
        <div className="min-h-screen flex flex-col bg-white text-[#222222]">
          <Header />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/collections" element={<CollectionsIndexPage />} />
              <Route path="/collections/:handle" element={<CollectionDetailPage />} />
              <Route path="/products/:handle" element={<ProductDetailPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
          <CartDrawer />
          <SearchOverlay />
          <ToastRegion />
        </div>
      </BrowserRouter>
    </StorefrontErrorBoundary>
  );
}
