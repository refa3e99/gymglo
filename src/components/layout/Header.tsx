import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Search, ShoppingBag, User, X, ChevronDown } from 'lucide-react';
import { useCartStore } from '../../store/cart-store';
import { useUiStore } from '../../store/ui-store';

interface NavItem {
  label: string;
  to: string;
  megaLinks: Array<{ label: string; to: string }> | null;
}

const PREVIEW_NAV_ITEMS: NavItem[] = [
  {
    label: 'New Arrivals',
    to: '/collections/new-arrivals',
    megaLinks: [
      { label: 'Latest Seasonal Drop', to: '/collections/new-arrivals' },
      { label: 'Apex Compression Series', to: '/collections/training' },
      { label: 'Aero Running Kit', to: '/collections/running' },
    ],
  },
  {
    label: 'Men',
    to: '/collections/men',
    megaLinks: [
      { label: 'Compression & Tops', to: '/collections/men?category=Tops' },
      { label: 'Running & Training Shorts', to: '/collections/men?category=Shorts' },
      { label: 'Tech Outerwear', to: '/collections/men?category=Outerwear' },
    ],
  },
  {
    label: 'Women',
    to: '/collections/women',
    megaLinks: [
      { label: 'Sculpt Seamless Leggings', to: '/collections/women?category=Bottoms' },
      { label: 'High-Impact Sports Bras', to: '/collections/women?category=Tops' },
      { label: 'Studio Layers', to: '/collections/women?category=Outerwear' },
    ],
  },
  {
    label: 'Collections',
    to: '/collections',
    megaLinks: [
      { label: 'All Performance Gear', to: '/collections/all' },
      { label: 'Strength & Training', to: '/collections/training' },
      { label: 'Distance & Track Running', to: '/collections/running' },
      { label: 'Ballistic Transit Bags', to: '/collections/accessories' },
    ],
  },
  {
    label: 'Sale',
    to: '/collections/sale',
    megaLinks: null,
  },
];

export function Header() {
  const cart = useCartStore((s) => s.cart);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const openSearch = useUiStore((s) => s.openSearch);
  const isMobileMenuOpen = useUiStore((s) => s.isMobileMenuOpen);
  const openMobileMenu = useUiStore((s) => s.openMobileMenu);
  const closeMobileMenu = useUiStore((s) => s.closeMobileMenu);
  const customer = useUiStore((s) => s.customer);
  const collections = useUiStore((s) => s.collections);
  const storeMode = useUiStore((s) => s.storeMode);
  const fetchCollections = useUiStore((s) => s.fetchCollections);

  const [activeMega, setActiveMega] = useState<string | null>(null);
  const [expandedMobileSection, setExpandedMobileSection] = useState<string | null>('Collections');

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  const navItems: NavItem[] = useMemo(() => {
    if (storeMode === 'preview' && collections.some((c) => c.handle === 'men')) {
      return PREVIEW_NAV_ITEMS;
    }

    const customCollections = collections.filter((c) => c.handle !== 'frontpage');
    return [
      {
        label: 'Shop All',
        to: '/collections/all',
        megaLinks: [
          { label: 'Complete Catalog', to: '/collections/all' },
          { label: 'New Arrivals', to: '/collections/new-arrivals' },
          { label: 'Best Sellers', to: '/collections/best-sellers' },
        ],
      },
      {
        label: 'New Arrivals',
        to: '/collections/new-arrivals',
        megaLinks: null,
      },
      ...customCollections.slice(0, 3).map((col) => ({
        label: col.title,
        to: `/collections/${col.handle}`,
        megaLinks: null,
      })),
      {
        label: 'Best Sellers',
        to: '/collections/best-sellers',
        megaLinks: null,
      },
      {
        label: 'Collections',
        to: '/collections',
        megaLinks: [
          { label: 'All Collections', to: '/collections' },
          ...collections.map((c) => ({ label: c.title, to: `/collections/${c.handle}` })),
        ],
      },
    ];
  }, [collections, storeMode]);

  const bagCount = cart?.totalQuantity || 0;
  const activeNavObj = navItems.find((n) => n.label === activeMega && n.megaLinks);

  return (
    <>
      <header
        className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E5E5E5]"
        onMouseLeave={() => setActiveMega(null)}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={openMobileMenu}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-[#111111] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link
              to="/"
              className="font-display text-2xl font-extrabold tracking-tight uppercase text-[#111111] whitespace-nowrap shrink-0"
            >
              GYM GLO
            </Link>
          </div>

          {/* Zone 2: Primary Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onMouseEnter={() => setActiveMega(item.megaLinks ? item.label : null)}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-5 border-b-2 ${
                  activeMega === item.label
                    ? 'border-[#111111] text-[#111111]'
                    : 'border-transparent text-[#444444] hover:text-[#111111]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Zone 3: Utility & Shopping Actions */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search products"
              className="h-10 w-10 flex items-center justify-center text-[#111111] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>

            <Link
              to="/account"
              aria-label={customer ? `Account (${customer.firstName})` : 'Account'}
              className="h-10 w-10 flex items-center justify-center text-[#111111] hover:bg-[#F5F5F5] transition-colors relative"
            >
              <User className="w-[18px] h-[18px]" />
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Shopping bag, ${bagCount} ${bagCount === 1 ? 'item' : 'items'}`}
              data-testid="header-bag-button"
              className="h-10 px-2.5 flex items-center gap-2 text-[#111111] hover:bg-[#F5F5F5] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-[18px] h-[18px]" />
              <span
                data-testid="header-bag-count"
                className={`min-w-[20px] h-5 px-1.5 text-[11px] font-bold tabular-nums flex items-center justify-center ${
                  bagCount > 0 ? 'bg-[#C6FF00] text-[#111111]' : 'bg-[#F5F5F5] text-[#444444]'
                }`}
              >
                {bagCount}
              </span>
            </button>
          </div>
        </div>

        {/* Desktop Mega Menu Dropdown */}
        {activeNavObj && activeNavObj.megaLinks && (
          <div className="hidden lg:block absolute left-0 right-0 bg-white border-b border-[#E5E5E5] shadow-sm">
            <div className="max-w-[1440px] mx-auto px-8 py-6 grid grid-cols-12 gap-8 items-center">
              <div className="col-span-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#666666] mb-3">
                  {activeNavObj.label}
                </p>
                <ul className="space-y-2.5">
                  {activeNavObj.megaLinks.map((sub) => (
                    <li key={sub.to}>
                      <Link
                        to={sub.to}
                        onClick={() => setActiveMega(null)}
                        className="text-sm font-medium text-[#111111] hover:underline underline-offset-4"
                      >
                        {sub.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="col-span-8 flex items-center justify-between bg-[#F5F5F5] p-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#666666]">
                    Performance Standard
                  </p>
                  <p className="font-display text-2xl font-bold uppercase text-[#111111] mt-1">
                    Free Express Shipping Available
                  </p>
                </div>
                <Link
                  to={activeNavObj.to}
                  onClick={() => setActiveMega(null)}
                  className="px-5 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#C6FF00] hover:text-[#111111] transition-colors whitespace-nowrap"
                >
                  Shop {activeNavObj.label}
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 lg:hidden flex"
        >
          <div
            className="fixed inset-0 bg-black/50"
            onClick={closeMobileMenu}
            aria-hidden="true"
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full flex flex-col overflow-y-auto">
            <div className="flex items-center justify-between px-5 h-16 border-b border-[#E5E5E5]">
              <span className="font-display text-xl font-extrabold uppercase tracking-tight text-[#111111]">
                GYM GLO
              </span>
              <button
                type="button"
                onClick={closeMobileMenu}
                aria-label="Close navigation menu"
                className="p-2 text-[#111111] hover:bg-[#F5F5F5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 divide-y divide-[#E5E5E5]">
              {navItems.map((item) => {
                const isExpanded = expandedMobileSection === item.label;
                return (
                  <div key={item.label} className="px-5 py-3">
                    {item.megaLinks ? (
                      <>
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() =>
                            setExpandedMobileSection(isExpanded ? null : item.label)
                          }
                          className="w-full flex items-center justify-between py-2 text-base font-semibold text-[#111111]"
                        >
                          <span>{item.label}</span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isExpanded && (
                          <ul className="pl-3 pb-2 space-y-2.5">
                            <li>
                              <Link
                                to={item.to}
                                onClick={closeMobileMenu}
                                className="block text-sm font-medium text-[#111111]"
                              >
                                Shop All {item.label}
                              </Link>
                            </li>
                            {item.megaLinks.map((sub) => (
                              <li key={sub.to}>
                                <Link
                                  to={sub.to}
                                  onClick={closeMobileMenu}
                                  className="block text-sm text-[#555555]"
                                >
                                  {sub.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </>
                    ) : (
                      <Link
                        to={item.to}
                        onClick={closeMobileMenu}
                        className="block py-2 text-base font-semibold text-[#111111]"
                      >
                        {item.label}
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="p-5 border-t border-[#E5E5E5] space-y-3 bg-[#F5F5F5]">
              <Link
                to="/account"
                onClick={closeMobileMenu}
                className="block w-full py-3 text-center bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider"
              >
                {customer ? `Account (${customer.firstName})` : 'Sign In / Account'}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
