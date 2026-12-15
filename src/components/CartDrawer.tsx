import { ArrowRight, Minus, Plus, Trash2, X } from 'lucide-react';
import type { AppRoute, CartItem } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: number, quantity: number) => void;
  onRemoveItem: (productId: number) => void;
  onNavigate: (route: AppRoute) => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onNavigate,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.product.price_kes * item.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Basket Drawer"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-md bg-[#F8F7F4] h-full border-l border-[#E2DDD3] flex flex-col justify-between shadow-xl">
        <div className="p-5 border-b border-[#E2DDD3] flex items-center justify-between bg-white">
          <h2 className="text-lg font-semibold text-[#16211A]">Your Basket</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close basket drawer"
            className="p-2 rounded-lg text-[#546158] hover:text-[#16211A] hover:bg-[#EFECE4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-[#16211A]">Your basket is empty.</p>
              <p className="mt-1 text-xs text-[#546158]">
                Add fresh greens, tomatoes, or fruit packs from the catalogue.
              </p>
            </div>
          ) : (
            items.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="bg-white border border-[#E2DDD3] rounded-xl p-3.5 flex items-center gap-3.5"
              >
                <img
                  src={product.image_url}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-16 h-14 rounded-lg object-cover border border-[#E2DDD3] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#16211A] truncate">{product.name}</p>
                  <p className="font-mono-tabular text-xs text-[#546158] mt-0.5">
                    KES {(product.price_kes * quantity).toFixed(0)}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="inline-flex items-center border border-[#E2DDD3] rounded-md bg-[#F8F7F4]">
                      <button
                        type="button"
                        aria-label={`Decrease ${product.name}`}
                        onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                        className="p-1.5 text-[#16211A] hover:bg-[#EFECE4] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-mono-tabular px-2.5 text-xs font-medium">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${product.name}`}
                        onClick={() =>
                          onUpdateQuantity(product.id, Math.min(product.stock_qty, quantity + 1))
                        }
                        className="p-1.5 text-[#16211A] hover:bg-[#EFECE4] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${product.name}`}
                      onClick={() => onRemoveItem(product.id)}
                      className="p-1.5 text-[#546158] hover:text-[#B6462C] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-5 border-t border-[#E2DDD3] bg-white space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#546158]">Subtotal</span>
            <span className="font-mono-tabular font-semibold text-[#16211A]">
              KES {subtotal.toFixed(0)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate({ name: 'cart' });
              }}
              className="px-4 py-2.5 text-xs font-semibold text-[#16211A] border border-[#E2DDD3] hover:bg-[#EFECE4] rounded-lg cursor-pointer"
            >
              View Full Cart
            </button>
            <button
              type="button"
              disabled={items.length === 0}
              onClick={() => {
                onClose();
                onNavigate({ name: 'checkout' });
              }}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#1F4D36] hover:bg-[#163827] rounded-lg cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <span>Checkout</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
