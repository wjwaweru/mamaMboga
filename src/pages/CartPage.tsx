import { ArrowRight, Minus, Plus, Trash2 } from 'lucide-react';
import type { AppRoute, CartItem } from '../types';

interface CartPageProps {
  items: CartItem[];
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemoveItem: (productId: number) => void;
  onNavigate: (route: AppRoute) => void;
}

export function CartPage({
  items,
  onUpdateQuantity,
  onRemoveItem,
  onNavigate,
}: CartPageProps) {
  const subtotal = items.reduce((sum, item) => sum + item.product.price_kes * item.quantity, 0);
  const deliveryFee = subtotal === 0 || subtotal >= 1500 ? 0 : 150;
  const total = subtotal + deliveryFee;
  const amountToFreeDelivery = Math.max(0, 1500 - subtotal);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="pb-6 border-b border-[#E2DDD3] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#16211A]">Your Produce Basket</h1>
          <p className="mt-1.5 text-sm text-[#546158]">
            Review your fresh items before scheduling pay-on-delivery dispatch.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate({ name: 'catalogue' })}
          className="text-sm font-medium text-[#1F4D36] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          Continue Shopping
        </button>
      </div>

      {items.length === 0 ? (
        <div className="mt-10 bg-white border border-[#E2DDD3] rounded-2xl p-12 text-center">
          <h2 className="text-xl font-semibold text-[#16211A]">Your basket is currently empty</h2>
          <p className="mt-2 text-sm text-[#546158] max-w-md mx-auto">
            Browse today&apos;s morning harvest of greens, tomatoes, avocados, and family produce baskets to get started.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'catalogue' })}
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#1F4D36] hover:bg-[#163827] rounded-lg cursor-pointer"
          >
            <span>Explore Produce Catalogue</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Itemized Cart Table */}
          <div className="lg:col-span-8 bg-white border border-[#E2DDD3] rounded-2xl divide-y divide-[#EFECE4]">
            {items.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <button
                    type="button"
                    onClick={() => onNavigate({ name: 'product', id: product.id })}
                    className="w-20 h-16 rounded-lg overflow-hidden border border-[#E2DDD3] bg-[#EFECE4] shrink-0 cursor-pointer"
                  >
                    <img
                      src={product.image_url}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onNavigate({ name: 'product', id: product.id })}
                      className="text-left text-base font-semibold text-[#16211A] hover:text-[#1F4D36] truncate block cursor-pointer"
                    >
                      {product.name}
                    </button>
                    <p className="text-xs text-[#546158] mt-0.5">
                      {product.unit} · KES {product.price_kes.toFixed(0)} each
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                  <div className="inline-flex items-center border border-[#E2DDD3] rounded-lg bg-[#F8F7F4]">
                    <button
                      type="button"
                      aria-label={`Decrease quantity of ${product.name}`}
                      onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                      className="p-2 text-[#16211A] hover:bg-[#EFECE4] rounded-l-lg cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-mono-tabular px-3 text-sm font-medium text-[#16211A]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label={`Increase quantity of ${product.name}`}
                      onClick={() =>
                        onUpdateQuantity(product.id, Math.min(product.stock_qty, quantity + 1))
                      }
                      className="p-2 text-[#16211A] hover:bg-[#EFECE4] rounded-r-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="font-mono-tabular text-sm font-semibold text-[#16211A] w-24 text-right">
                    KES {(product.price_kes * quantity).toFixed(0)}
                  </span>

                  <button
                    type="button"
                    aria-label={`Remove ${product.name} from basket`}
                    onClick={() => onRemoveItem(product.id)}
                    className="p-2 text-[#546158] hover:text-[#B6462C] rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Sidebar */}
          <aside className="lg:col-span-4 bg-white border border-[#E2DDD3] rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-semibold text-[#16211A]">Basket Summary</h2>

            {amountToFreeDelivery > 0 ? (
              <p className="text-xs text-[#546158] bg-[#EFECE4] p-3 rounded-lg">
                Add <span className="font-mono-tabular font-semibold text-[#16211A]">KES {amountToFreeDelivery.toFixed(0)}</span> more to unlock free neighborhood delivery.
              </p>
            ) : (
              <p className="text-xs text-[#1F4D36] bg-[#EFECE4] p-3 rounded-lg font-medium">
                Your basket qualifies for free neighborhood delivery.
              </p>
            )}

            <dl className="space-y-3 text-sm border-t border-b border-[#EFECE4] py-4">
              <div className="flex justify-between">
                <dt className="text-[#546158]">Produce Subtotal</dt>
                <dd className="font-mono-tabular font-medium text-[#16211A]">
                  KES {subtotal.toFixed(0)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#546158]">Rider Delivery</dt>
                <dd className="font-mono-tabular font-medium text-[#16211A]">
                  {deliveryFee === 0 ? 'Free' : `KES ${deliveryFee.toFixed(0)}`}
                </dd>
              </div>
              <div className="flex justify-between text-base font-semibold pt-2 border-t border-[#EFECE4]">
                <dt className="text-[#16211A]">Pay on Delivery</dt>
                <dd className="font-mono-tabular text-[#16211A]">KES {total.toFixed(0)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => onNavigate({ name: 'checkout' })}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#1F4D36] hover:bg-[#163827] rounded-lg transition-colors cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </aside>
        </div>
      )}
    </section>
  );
}
