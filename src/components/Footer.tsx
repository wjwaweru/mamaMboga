import type { AppRoute } from '../types';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#E2DDD3] bg-[#EFECE4]/60 mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <p className="font-display text-lg font-semibold text-[#16211A]">Mama Mboga Fresh</p>
          <p className="mt-2 text-sm text-[#546158] leading-relaxed max-w-xs">
            Daily highland greens, vine tomatoes, and orchard fruits sorted at dawn and delivered straight to your doorstep with pay-on-delivery convenience.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-[#16211A]">Market Navigation</p>
          <ul className="mt-3 space-y-2 text-sm text-[#546158]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'home' })}
                className="hover:text-[#1F4D36] transition-colors cursor-pointer"
              >
                Home Showcase
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'catalogue' })}
                className="hover:text-[#1F4D36] transition-colors cursor-pointer"
              >
                Produce Catalogue
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'cart' })}
                className="hover:text-[#1F4D36] transition-colors cursor-pointer"
              >
                Shopping Basket
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'checkout' })}
                className="hover:text-[#1F4D36] transition-colors cursor-pointer"
              >
                Pay-on-Delivery Checkout
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate({ name: 'account' })}
                className="hover:text-[#1F4D36] transition-colors cursor-pointer"
              >
                Customer Registration &amp; Login
              </button>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-[#16211A]">Market Hours &amp; Delivery</p>
          <p className="mt-3 text-sm text-[#546158] leading-relaxed">
            Morning Dispatch: 7:00 AM – 11:30 AM
            <br />
            Afternoon Dispatch: 2:00 PM – 6:30 PM
            <br />
            Free delivery on baskets of KES 1,500 and above.
          </p>
          <p className="mt-3 text-xs text-[#546158]">
            Payment: Cash or mobile transfer upon delivery. No online card payment required.
          </p>
        </div>
      </div>
      <div className="border-t border-[#E2DDD3] py-5 px-4 sm:px-6 max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#546158]">
        <span>© {new Date().getFullYear()} Mama Mboga Fresh Market. Nairobi &amp; Environs.</span>
        <a
          href="/legacy/index.html"
          target="_blank"
          rel="noreferrer"
          className="underline hover:text-[#1F4D36]"
        >
          Open Standalone HTML/PHP Prototype View
        </a>
      </div>
    </footer>
  );
}
