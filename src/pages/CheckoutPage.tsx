import { AlertCircle, CheckCircle2, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { submitCheckoutOrder } from '../api/client';
import type { AppRoute, CartItem, OrderConfirmation, User } from '../types';

interface CheckoutPageProps {
  items: CartItem[];
  user: User | null;
  onOrderConfirmed: (order: OrderConfirmation) => void;
  onNavigate: (route: AppRoute) => void;
}

export function CheckoutPage({
  items,
  user,
  onOrderConfirmed,
  onNavigate,
}: CheckoutPageProps) {
  const [customerName, setCustomerName] = useState(user?.full_name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [deliveryAddress, setDeliveryAddress] = useState(user?.estate || '');
  const [deliveryNotes, setDeliveryNotes] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderConfirmation | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.full_name);
      setCustomerPhone((prev) => prev || user.phone);
      setDeliveryAddress((prev) => prev || user.estate);
    }
  }, [user]);

  const subtotal = items.reduce((sum, item) => sum + item.product.price_kes * item.quantity, 0);
  const deliveryFee = subtotal === 0 || subtotal >= 1500 ? 0 : 150;
  const total = subtotal + deliveryFee;

  // Client-side JavaScript form validation before POST
  const validateCheckoutForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (customerName.trim().length < 2) {
      errors.customer_name = 'Please enter the recipient full name.';
    }
    if (!/^[0-9+\-\s]{9,20}$/.test(customerPhone.trim())) {
      errors.customer_phone = 'Enter a valid phone number (e.g. 0712 345 678).';
    }
    if (deliveryAddress.trim().length < 5) {
      errors.delivery_address = 'Please provide your estate, road, or house number.';
    }
    if (items.length === 0) {
      errors.items = 'Your produce basket is empty.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!validateCheckoutForm()) {
      return;
    }

    setSubmitting(true);
    try {
      const response = await submitCheckoutOrder({
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        delivery_address: deliveryAddress.trim(),
        delivery_notes: deliveryNotes.trim(),
        items: items.map((i) => ({
          product_id: i.product.id,
          quantity: i.quantity,
        })),
      });

      setConfirmedOrder(response.order);
      onOrderConfirmed(response.order);
    } catch (err) {
      const apiErr = err as Error & { fieldErrors?: Record<string, string> };
      if (apiErr.fieldErrors) {
        setFieldErrors(apiErr.fieldErrors);
      }
      setSubmitError(apiErr.message || 'Could not confirm your order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-[#E2DDD3] rounded-2xl p-8 sm:p-10">
          <div className="flex items-center gap-3 text-[#1F4D36]">
            <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span className="text-sm font-semibold">Order Confirmed</span>
          </div>

          <h1 className="mt-3 text-2xl sm:text-3xl font-semibold text-[#16211A]">
            Order <span className="font-mono-tabular">#{confirmedOrder.order_number}</span> — Preparing Fresh Basket
          </h1>
          <p className="mt-2 text-sm text-[#546158]">
            Your produce basket has been reserved in our morning dispatch queue. No online payment was charged—please settle in cash or mobile transfer when our rider delivers.
          </p>

          <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 bg-[#F8F7F4] border border-[#E2DDD3] rounded-xl text-sm">
            <div>
              <dt className="text-xs text-[#546158]">Recipient</dt>
              <dd className="mt-0.5 font-medium text-[#16211A]">{confirmedOrder.customer_name}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#546158]">Phone Number</dt>
              <dd className="mt-0.5 font-mono-tabular font-medium text-[#16211A]">
                {confirmedOrder.customer_phone}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#546158]">Delivery Location</dt>
              <dd className="mt-0.5 font-medium text-[#16211A]">{confirmedOrder.delivery_address}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#546158]">Payment Terms</dt>
              <dd className="mt-0.5 font-medium text-[#16211A]">{confirmedOrder.payment_method}</dd>
            </div>
          </dl>

          {confirmedOrder.items && confirmedOrder.items.length > 0 && (
            <div className="mt-6 border-t border-[#EFECE4] pt-5 space-y-2.5 text-sm">
              {confirmedOrder.items.map((item) => (
                <div key={item.product_id} className="flex justify-between gap-4">
                  <span className="text-[#16211A]">
                    {item.product_name} × <span className="font-mono-tabular">{item.quantity}</span>
                  </span>
                  <span className="font-mono-tabular font-medium text-[#16211A]">
                    KES {Number(item.line_total_kes).toFixed(0)}
                  </span>
                </div>
              ))}
              <div className="pt-3 border-t border-[#EFECE4] flex justify-between font-semibold text-base text-[#16211A]">
                <span>Total Due on Delivery</span>
                <span className="font-mono-tabular">
                  KES {Number(confirmedOrder.total_kes).toFixed(0)}
                </span>
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'catalogue' })}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1F4D36] hover:bg-[#163827] rounded-lg cursor-pointer"
            >
              Browse More Produce
            </button>
            <button
              type="button"
              onClick={() => onNavigate({ name: 'home' })}
              className="px-5 py-2.5 text-sm font-medium text-[#16211A] border border-[#E2DDD3] hover:bg-[#EFECE4] rounded-lg cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="pb-6 border-b border-[#E2DDD3]">
        <h1 className="text-3xl sm:text-4xl font-semibold text-[#16211A]">
          Pay-on-Delivery Checkout
        </h1>
        <p className="mt-1.5 text-sm text-[#546158]">
          Confirm your delivery details below. Online payment integration is disabled—pay only when your fresh produce arrives.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="mt-8 bg-white border border-[#E2DDD3] rounded-2xl p-10 text-center">
          <p className="text-base font-semibold text-[#16211A]">Your basket is empty</p>
          <p className="mt-1 text-sm text-[#546158]">
            Add produce items to your basket before checking out.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'catalogue' })}
            className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-[#1F4D36] hover:bg-[#163827] rounded-lg cursor-pointer"
          >
            Go to Catalogue
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 bg-white border border-[#E2DDD3] rounded-2xl p-6 sm:p-8 space-y-5"
          >
            <h2 className="text-xl font-semibold text-[#16211A]">Delivery &amp; Contact Details</h2>

            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-lg bg-[#FDF2F0] border border-[#F2C7BE] text-sm text-[#B6462C]"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <div>
              <label htmlFor="checkout-name" className="block text-sm font-medium text-[#16211A]">
                Recipient Full Name
              </label>
              <input
                id="checkout-name"
                name="customer_name"
                type="text"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, customer_name: '' }));
                }}
                placeholder="e.g. Wanjiku Kamau"
                className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DDD3] rounded-lg text-[#16211A] focus:outline-none focus:border-[#1F4D36]"
              />
              {fieldErrors.customer_name && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B6462C]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.customer_name}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="checkout-phone" className="block text-sm font-medium text-[#16211A]">
                Mobile Phone Number
              </label>
              <input
                id="checkout-phone"
                name="customer_phone"
                type="tel"
                value={customerPhone}
                onChange={(e) => {
                  setCustomerPhone(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, customer_phone: '' }));
                }}
                placeholder="e.g. 0712 345 678"
                className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DDD3] rounded-lg text-[#16211A] focus:outline-none focus:border-[#1F4D36]"
              />
              {fieldErrors.customer_phone && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B6462C]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.customer_phone}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="checkout-address" className="block text-sm font-medium text-[#16211A]">
                Estate, Road &amp; House / Apartment Number
              </label>
              <input
                id="checkout-address"
                name="delivery_address"
                type="text"
                value={deliveryAddress}
                onChange={(e) => {
                  setDeliveryAddress(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, delivery_address: '' }));
                }}
                placeholder="e.g. Kilimani, Argwings Kodhek Rd, Apt 4B"
                className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DDD3] rounded-lg text-[#16211A] focus:outline-none focus:border-[#1F4D36]"
              />
              {fieldErrors.delivery_address && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#B6462C]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.delivery_address}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="checkout-notes" className="block text-sm font-medium text-[#16211A]">
                Ripeness or Gate Instructions (Optional)
              </label>
              <textarea
                id="checkout-notes"
                name="delivery_notes"
                rows={3}
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                placeholder="e.g. Call at the main gate; prefer firm tomatoes for stew."
                className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DDD3] rounded-lg text-[#16211A] focus:outline-none focus:border-[#1F4D36]"
              />
            </div>

            <div className="p-4 rounded-xl bg-[#EFECE4]/70 border border-[#E2DDD3] flex items-start gap-3">
              <Truck className="w-5 h-5 text-[#1F4D36] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[#16211A]">
                  Pay on Delivery (Cash or Mobile Transfer at Door)
                </p>
                <p className="mt-0.5 text-xs text-[#546158]">
                  Inspect your greens and fruits on arrival before settling the total amount with our dispatch rider.
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-6 text-sm font-semibold text-white bg-[#1F4D36] hover:bg-[#163827] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Confirming Order...' : `Confirm Order · KES ${total.toFixed(0)}`}
            </button>
          </form>

          {/* Order Summary */}
          <aside className="lg:col-span-5 bg-white border border-[#E2DDD3] rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-[#16211A]">Order Summary</h2>

            <div className="divide-y divide-[#EFECE4]">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="py-3 flex justify-between gap-4 text-sm">
                  <div>
                    <p className="font-medium text-[#16211A]">{product.name}</p>
                    <p className="text-xs text-[#546158]">
                      Qty <span className="font-mono-tabular">{quantity}</span> × KES{' '}
                      <span className="font-mono-tabular">{product.price_kes.toFixed(0)}</span>
                    </p>
                  </div>
                  <span className="font-mono-tabular font-semibold text-[#16211A] shrink-0">
                    KES {(product.price_kes * quantity).toFixed(0)}
                  </span>
                </div>
              ))}
            </div>

            <dl className="pt-4 border-t border-[#EFECE4] space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#546158]">Subtotal</dt>
                <dd className="font-mono-tabular font-medium text-[#16211A]">
                  KES {subtotal.toFixed(0)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#546158]">Delivery Fee</dt>
                <dd className="font-mono-tabular font-medium text-[#16211A]">
                  {deliveryFee === 0 ? 'Free' : `KES ${deliveryFee.toFixed(0)}`}
                </dd>
              </div>
              <div className="pt-2.5 border-t border-[#EFECE4] flex justify-between text-base font-semibold text-[#16211A]">
                <dt>Payable on Delivery</dt>
                <dd className="font-mono-tabular">KES {total.toFixed(0)}</dd>
              </div>
            </dl>
          </aside>
        </div>
      )}
    </section>
  );
}
