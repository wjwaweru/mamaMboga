import { ArrowRight } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import type { AppRoute, Product } from '../types';

interface HomePageProps {
  featuredProducts: Product[];
  loading: boolean;
  error: string | null;
  onNavigate: (route: AppRoute) => void;
  onAddToCart: (product: Product) => void;
}

export function HomePage({
  featuredProducts,
  loading,
  error,
  onNavigate,
  onAddToCart,
}: HomePageProps) {
  return (
    <div>
      {/* Section 1: Storefront Hero Split */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-[#E2DDD3] rounded-2xl p-8 sm:p-10">
            <div>
              <p className="text-xs font-medium text-[#546158] tracking-wide">
                Limuru, Loitoktok &amp; Muranga Morning Harvest
              </p>

              <h1 className="mt-4 text-[clamp(2.2rem,4vw,3.4rem)] font-semibold leading-[1.08] tracking-tight text-[#16211A]">
                Your neighborhood Mama Mboga, freshly digital.
              </h1>

              <p className="mt-5 text-base text-[#546158] leading-relaxed max-w-xl">
                Hand-sorted sukuma wiki, vine-ripened tomatoes, creamy Hass avocados, and aromatic kitchen herbs harvested before dawn and delivered to your doorstep with pay-on-delivery convenience.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate({ name: 'catalogue' })}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1F4D36] hover:bg-[#163827] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Browse Catalogue</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate({ name: 'account' })}
                className="px-5 py-3 text-sm font-medium text-[#16211A] border border-[#E2DDD3] hover:bg-[#EFECE4] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Create Account
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-[#E2DDD3] bg-[#EFECE4] min-h-[280px]">
            <img
              src="/src/assets/images/hero_mama_mboga_harvest_1797357215770.jpg"
              alt="Woven kikapu basket and wooden market crate overflowing with fresh Kenyan sukuma wiki, tomatoes, avocados, and red onions"
              referrerPolicy="no-referrer"
              className="w-full h-full lg:h-full object-cover"
            />
          </div>
        </div>

        {/* Full-Width 4-Column Provenance Strip */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 border border-[#E2DDD3] rounded-xl bg-white divide-y lg:divide-y-0 lg:divide-x divide-[#E2DDD3]">
          <div className="p-5">
            <p className="font-mono-tabular text-sm font-semibold text-[#16211A]">5:30 AM</p>
            <p className="mt-1 text-xs text-[#546158]">Dawn farm &amp; market sorting</p>
          </div>
          <div className="p-5">
            <p className="font-mono-tabular text-sm font-semibold text-[#16211A]">100% Fresh</p>
            <p className="mt-1 text-xs text-[#546158]">Highland &amp; Rift Valley growers</p>
          </div>
          <div className="p-5">
            <p className="font-mono-tabular text-sm font-semibold text-[#16211A]">KES 1,500+</p>
            <p className="mt-1 text-xs text-[#546158]">Free neighborhood delivery</p>
          </div>
          <div className="p-5">
            <p className="font-mono-tabular text-sm font-semibold text-[#16211A]">Pay on Delivery</p>
            <p className="mt-1 text-xs text-[#546158]">Cash or mobile transfer at door</p>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Produce Collection */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2DDD3]">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#16211A]">
              Today&apos;s Market Picks
            </h2>
            <p className="mt-1.5 text-sm text-[#546158]">
              Hover any item to inspect harvest notes, or select a bundle for full details.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ name: 'catalogue' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1F4D36] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View Full Catalogue</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        {loading ? (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-80 rounded-xl bg-[#EFECE4]/70 border border-[#E2DDD3] animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 p-6 rounded-xl bg-white border border-[#E2DDD3] text-sm text-[#B6462C]">
            {error}
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelectProduct={(id) => onNavigate({ name: 'product', id })}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Neighborhood Stall Transition Story */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white border border-[#E2DDD3] rounded-2xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#16211A]">
              From roadside kibanda to reliable home dispatch.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#546158] leading-relaxed">
              Busy households should not have to rush through evening traffic just to find firm tomatoes or clean sukuma wiki. We keep the personal care of your local Mama Mboga—hand-checking every avocado and tying generous green bundles—while letting you reserve your basket online and pay only when your rider arrives.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 border-t lg:border-t-0 lg:border-l border-[#E2DDD3] pt-6 lg:pt-0 lg:pl-8">
            <div>
              <p className="text-sm font-semibold text-[#16211A]">01. Live Stock Visibility</p>
              <p className="mt-1 text-xs text-[#546158] leading-relaxed">
                Every bundle count comes straight from our morning market inventory table.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-[#16211A]">02. Zero Pre-Payment Friction</p>
              <p className="mt-1 text-xs text-[#546158] leading-relaxed">
                Confirm your basket online and inspect your produce before paying at the gate.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
