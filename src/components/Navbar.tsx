import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import type { AppRoute, User } from '../types';

interface NavbarProps {
  currentRoute: AppRoute;
  cartCount: number;
  user: User | null;
  onNavigate: (route: AppRoute) => void;
  onOpenCartDrawer: () => void;
}

export function Navbar({
  currentRoute,
  cartCount,
  user,
  onNavigate,
  onOpenCartDrawer,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigateAndClose = (route: AppRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  const navLinkClass = (isActive: boolean) =>
    `text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 py-1 border-b-2 ${
      isActive
        ? 'text-[#1F4D36] border-[#1F4D36]'
        : 'text-[#546158] border-transparent hover:text-[#16211A] hover:border-[#D4CFC3]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#F8F7F4]/95 backdrop-blur-sm border-b border-[#E2DDD3]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            navigateAndClose({ name: 'home' });
          }}
          className="font-display text-xl font-semibold tracking-tight text-[#16211A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F4D36]"
        >
          Mama Mboga Fresh
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary Navigation">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              navigateAndClose({ name: 'home' });
            }}
            className={navLinkClass(currentRoute.name === 'home')}
          >
            Home
          </a>
          <a
            href="#catalogue"
            onClick={(e) => {
              e.preventDefault();
              navigateAndClose({ name: 'catalogue' });
            }}
            className={navLinkClass(
              currentRoute.name === 'catalogue' || currentRoute.name === 'product'
            )}
          >
            Catalogue
          </a>
          <a
            href="#cart"
            onClick={(e) => {
              e.preventDefault();
              navigateAndClose({ name: 'cart' });
            }}
            className={navLinkClass(currentRoute.name === 'cart')}
          >
            Cart
          </a>
          <a
            href="#checkout"
            onClick={(e) => {
              e.preventDefault();
              navigateAndClose({ name: 'checkout' });
            }}
            className={navLinkClass(currentRoute.name === 'checkout')}
          >
            Checkout
          </a>
          <a
            href="#account"
            onClick={(e) => {
              e.preventDefault();
              navigateAndClose({ name: 'account' });
            }}
            className={navLinkClass(currentRoute.name === 'account')}
          >
            {user ? user.full_name.split(' ')[0] : 'Account'}
          </a>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCartDrawer}
            aria-label={`Open shopping basket with ${cartCount} items`}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1F4D36] hover:bg-[#163827] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4D36]"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Basket</span>
            <span className="font-mono-tabular text-xs opacity-90">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E2DDD3] text-[#16211A] hover:bg-[#EFECE4] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile drawer navigation */}
      {mobileMenuOpen && (
        <nav
          className="md:hidden border-t border-[#E2DDD3] bg-[#F8F7F4] px-4 py-3 flex flex-col gap-1"
          aria-label="Mobile Navigation"
        >
          {(
            [
              { label: 'Home', route: { name: 'home' } },
              { label: 'Catalogue', route: { name: 'catalogue' } },
              { label: `Cart (${cartCount})`, route: { name: 'cart' } },
              { label: 'Checkout', route: { name: 'checkout' } },
              { label: user ? `Account (${user.full_name.split(' ')[0]})` : 'Sign In / Register', route: { name: 'account' } },
            ] as Array<{ label: string; route: AppRoute }>
          ).map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => navigateAndClose(item.route)}
              className="text-left px-3 py-2.5 text-sm font-medium text-[#16211A] hover:bg-[#EFECE4] rounded-md cursor-pointer"
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
