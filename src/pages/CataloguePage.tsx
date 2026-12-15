import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchProducts } from '../api/client';
import { ProductCard } from '../components/ProductCard';
import type { AppRoute, Product } from '../types';

interface CataloguePageProps {
  initialCategory?: string;
  onNavigate: (route: AppRoute) => void;
  onAddToCart: (product: Product) => void;
}

export function CataloguePage({
  initialCategory,
  onNavigate,
  onAddToCart,
}: CataloguePageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const timer = window.setTimeout(() => {
      fetchProducts({
        category: selectedCategory === 'All' ? undefined : selectedCategory,
        search: searchQuery.trim() || undefined,
      })
        .then((res) => {
          if (!active) return;
          setProducts(res.products);
          if (res.categories.length > 0) {
            setCategories(res.categories);
          }
          setLoading(false);
        })
        .catch((err: Error) => {
          if (!active) return;
          setError(err.message || 'Unable to load catalogue.');
          setLoading(false);
        });
    }, 140);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [selectedCategory, searchQuery]);

  const allCategoryTabs = ['All', ...categories];

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="pb-6 border-b border-[#E2DDD3] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#16211A]">
            Fresh Produce Catalogue
          </h1>
          <p className="mt-2 text-sm text-[#546158]">
            Sorted every morning by origin and ripeness. Move your pointer over any produce card to preview harvest details.
          </p>
        </div>

        {/* Search Field */}
        <div className="relative w-full md:w-72 shrink-0">
          <Search
            className="w-4 h-4 text-[#546158] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search greens, fruits, origin..."
            aria-label="Search produce catalogue"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E2DDD3] rounded-lg text-[#16211A] placeholder:text-[#546158]/70 focus:outline-none focus:border-[#1F4D36]"
          />
        </div>
      </div>

      {/* Interactive Category Segmented Filter */}
      <div className="mt-6 flex items-center gap-1.5 flex-wrap" role="tablist" aria-label="Produce Categories">
        {allCategoryTabs.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedCategory(category)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#1F4D36] text-white'
                  : 'bg-[#EFECE4] text-[#546158] hover:text-[#16211A] hover:bg-[#E5E0D5]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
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
      ) : products.length === 0 ? (
        <div className="mt-10 p-10 rounded-xl bg-white border border-[#E2DDD3] text-center">
          <p className="text-base font-semibold text-[#16211A]">No produce matches your filter</p>
          <p className="mt-1 text-sm text-[#546158]">
            Try clearing the search box or choosing another harvest category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            className="mt-4 px-4 py-2 text-xs font-medium text-white bg-[#1F4D36] rounded-lg hover:bg-[#163827] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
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
  );
}
