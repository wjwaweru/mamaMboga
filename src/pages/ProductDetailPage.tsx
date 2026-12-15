import { ArrowLeft, Minus, Plus, ShoppingBag, Sprout } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchProductDetail } from '../api/client';
import type { AppRoute, Product } from '../types';

interface ProductDetailPageProps {
  productId: number;
  onNavigate: (route: AppRoute) => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductDetailPage({
  productId,
  onNavigate,
  onAddToCart,
}: ProductDetailPageProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [showRolloverView, setShowRolloverView] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [addedMessage, setAddedMessage] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setQuantity(1);
    setShowRolloverView(false);
    setImgFailed(false);

    fetchProductDetail(productId)
      .then((item) => {
        if (!active) return;
        setProduct(item);
        setLoading(false);
      })
      .catch((err: Error) => {
        if (!active) return;
        setError(err.message || 'Unable to load produce details.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  if (loading) {
    return (
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="h-96 rounded-2xl bg-[#EFECE4]/70 border border-[#E2DDD3] animate-pulse" />
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="p-8 rounded-2xl bg-white border border-[#E2DDD3] text-center">
          <p className="text-base font-semibold text-[#16211A]">
            {error || 'Produce item could not be found.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'catalogue' })}
            className="mt-4 px-5 py-2.5 text-sm font-medium text-white bg-[#1F4D36] rounded-lg hover:bg-[#163827] cursor-pointer"
          >
            Back to Catalogue
          </button>
        </div>
      </section>
    );
  }

  const activeImage = showRolloverView ? product.rollover_image_url : product.image_url;

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setAddedMessage(true);
    window.setTimeout(() => setAddedMessage(false), 1600);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <button
        type="button"
        onClick={() => onNavigate({ name: 'catalogue' })}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#546158] hover:text-[#16211A] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Catalogue</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Sticky Gallery with Rollover Toggle */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
          <div
            className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E2DDD3] bg-[#EFECE4]"
            onMouseEnter={() => {
              setShowRolloverView(true);
              setImgFailed(false);
            }}
            onMouseLeave={() => {
              setShowRolloverView(false);
              setImgFailed(false);
            }}
          >
            {!imgFailed ? (
              <img
                src={activeImage}
                alt={showRolloverView ? `${product.name} harvest notes` : product.name}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                <Sprout className="w-10 h-10 text-[#1F4D36] mb-3" aria-hidden="true" />
                <p className="font-display text-lg font-semibold text-[#16211A]">{product.name}</p>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShowRolloverView(false);
                setImgFailed(false);
              }}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                !showRolloverView
                  ? 'bg-[#1F4D36] text-white'
                  : 'bg-[#EFECE4] text-[#546158] hover:text-[#16211A]'
              }`}
            >
              Market Photo
            </button>
            <button
              type="button"
              onClick={() => {
                setShowRolloverView(true);
                setImgFailed(false);
              }}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                showRolloverView
                  ? 'bg-[#1F4D36] text-white'
                  : 'bg-[#EFECE4] text-[#546158] hover:text-[#16211A]'
              }`}
            >
              Harvest Sheet
            </button>
          </div>
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="lg:col-span-5 bg-white border border-[#E2DDD3] rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs text-[#546158]">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>{product.origin}</span>
          </div>

          <h1 className="mt-2 text-2xl sm:text-3xl font-semibold text-[#16211A]">
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline justify-between gap-4 pb-5 border-b border-[#EFECE4]">
            <span className="font-mono-tabular text-2xl font-semibold text-[#16211A]">
              KES {product.price_kes.toFixed(0)}
            </span>
            <span className="text-xs font-medium text-[#546158]">{product.unit}</span>
          </div>

          <p className="mt-5 text-sm text-[#546158] leading-relaxed">{product.description}</p>

          <dl className="mt-6 space-y-2.5 text-sm border-t border-b border-[#EFECE4] py-4">
            <div className="flex justify-between gap-4">
              <dt className="text-[#546158]">Harvest Note</dt>
              <dd className="text-right font-medium text-[#16211A]">{product.harvest_note}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#546158]">Availability</dt>
              <dd className="font-mono-tabular font-medium text-[#1F4D36]">
                {product.stock_qty > 0 ? `${product.stock_qty} bundles available` : 'Out of stock'}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#546158]">Payment Option</dt>
              <dd className="font-medium text-[#16211A]">Pay on Delivery</dd>
            </div>
          </dl>

          {/* Quantity Stepper + Primary Add CTA */}
          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#16211A]">Quantity</span>
              <div className="inline-flex items-center border border-[#E2DDD3] rounded-lg bg-[#F8F7F4]">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-[#16211A] hover:bg-[#EFECE4] rounded-l-lg cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-mono-tabular px-4 text-sm font-semibold text-[#16211A]">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock_qty), q + 1))}
                  className="p-2.5 text-[#16211A] hover:bg-[#EFECE4] rounded-r-lg cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={product.stock_qty <= 0}
              onClick={handleAdd}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1F4D36] hover:bg-[#163827] rounded-lg transition-colors duration-150 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>
                {addedMessage
                  ? 'Added to Basket'
                  : `Add to Basket · KES ${(product.price_kes * quantity).toFixed(0)}`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ name: 'cart' })}
              className="w-full px-5 py-2.5 text-sm font-medium text-[#16211A] border border-[#E2DDD3] hover:bg-[#EFECE4] rounded-lg transition-colors cursor-pointer"
            >
              Review Basket &amp; Checkout
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
