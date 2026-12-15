import { Plus, Sprout } from 'lucide-react';
import { useState } from 'react';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (id: number) => void;
  onAddToCart: (product: Product) => void;
}

/**
 * ProductCard renders a produce item with JavaScript-driven image rollover
 * (swapping primary studio photography for the botanical harvest sheet on mouseover/focus),
 * clean unboxed metadata, and tabular KES pricing.
 */
export function ProductCard({ product, onSelectProduct, onAddToCart }: ProductCardProps) {
  const [isRolledOver, setIsRolledOver] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const activeImageSrc = isRolledOver ? product.rollover_image_url : product.image_url;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1100);
  };

  return (
    <article
      className="group bg-white border border-[#E2DDD3] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:shadow-sm"
      onMouseEnter={() => {
        setIsRolledOver(true);
        setImgFailed(false);
      }}
      onMouseLeave={() => {
        setIsRolledOver(false);
        setImgFailed(false);
      }}
    >
      {/* Interactive Rollover Image Frame */}
      <button
        type="button"
        onClick={() => onSelectProduct(product.id)}
        onFocus={() => setIsRolledOver(true)}
        onBlur={() => setIsRolledOver(false)}
        aria-label={`View details for ${product.name}`}
        className="relative aspect-[4/3] w-full bg-[#EFECE4] overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1F4D36]"
      >
        {!imgFailed ? (
          <img
            src={activeImageSrc}
            alt={isRolledOver ? `${product.name} harvest notes` : product.name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#EFECE4] to-[#E2DDD3]">
            <Sprout className="w-8 h-8 text-[#1F4D36] mb-2" aria-hidden="true" />
            <span className="font-display text-base font-semibold text-[#16211A]">
              {product.name}
            </span>
          </div>
        )}
      </button>

      {/* Card Body with Uniform Field Order */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-[#546158]">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{product.origin}</span>
          </div>

          <h3 className="mt-1.5 text-base font-semibold text-[#16211A] leading-snug">
            <button
              type="button"
              onClick={() => onSelectProduct(product.id)}
              className="text-left hover:text-[#1F4D36] transition-colors cursor-pointer"
            >
              {product.name}
            </button>
          </h3>

          <p className="mt-1 text-xs text-[#546158]">{product.unit}</p>
        </div>

        <div className="pt-3 border-t border-[#EFECE4] flex items-center justify-between gap-3">
          <div>
            <span className="font-mono-tabular text-base font-semibold text-[#16211A]">
              KES {product.price_kes.toFixed(0)}
            </span>
            <span className="block text-[11px] text-[#546158] font-mono-tabular">
              {product.stock_qty > 0 ? `${product.stock_qty} in stock` : 'Out of stock'}
            </span>
          </div>

          <button
            type="button"
            disabled={product.stock_qty <= 0}
            onClick={handleQuickAdd}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              justAdded
                ? 'bg-[#163827] text-white'
                : 'bg-[#1F4D36] text-white hover:bg-[#163827]'
            }`}
          >
            <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{justAdded ? 'Added' : 'Add to Basket'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
