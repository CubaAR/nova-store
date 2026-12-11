import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const PAYMENT_METHODS = [
  'Cash on Delivery (COD)',
  'UPI / Net Banking',
  'Credit / Debit Card',
];

export default function CheckoutModal({ show = true, onClose, items, total, appliedCoupon }) {
  const { user } = useAuth();
  const { clearCart } = useCart();
  const navigate = useNavigate();

  const [name, setName] = useState(null);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const resolvedName = name ?? user?.name ?? '';

  if (!show) {
    return null;
  }

  const handleClose = () => {
    if (submitting) return;
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = resolvedName.trim();
    const cleanedPhone = phone.replace(/\s+/g, '');
    const trimmedAddress = address.trim();

    if (!trimmedName) {
      setError('Full name is required.');
      return;
    }

    if (!/^\d{10}$/.test(cleanedPhone)) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    if (!trimmedAddress) {
      setError('Shipping address is required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        items: items.map((i) => ({
          productId: i.id,
          quantity: i.quantity,
          color: i.color,
          storage: i.storage,
        })),
        couponCode: appliedCoupon?.code || null,
        shipping: {
          name: trimmedName,
          phone: cleanedPhone,
          address: trimmedAddress,
        },
      };

      const { data } = await api.post('/orders', payload);
      const orderId = data.orderId;

      clearCart();
      setConfirmedOrder({
        orderId,
        total,
        paymentMethod,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Failed to place your order. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleContinueShopping = () => {
    onClose();
    navigate('/shop');
  };

  const handleViewOrders = () => {
    onClose();
    navigate('/orders');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkoutModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden my-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900" id="checkoutModalTitle">
            {confirmedOrder ? 'Order Confirmed' : 'Checkout'}
          </h2>
          <button
            type="button"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-40"
            aria-label="Close"
            onClick={handleClose}
            disabled={submitting}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="p-6 sm:p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 mb-4">
              <Check className="w-8 h-8" strokeWidth={2.5} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Thank you for your order!</h3>
            <p className="text-sm text-slate-500 mb-5">
              Your order{' '}
              <span className="font-semibold text-slate-900">
                #{confirmedOrder.orderId ?? 'N/A'}
              </span>{' '}
              has been placed successfully.
            </p>

            <div className="bg-slate-50 rounded-xl p-4 max-w-sm mx-auto mb-6 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Order ID</span>
                <span className="font-semibold text-slate-900">
                  #{confirmedOrder.orderId ?? 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Method</span>
                <span className="font-semibold text-slate-900">{confirmedOrder.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount Payable</span>
                <span className="font-bold text-slate-900">
                  &#8377;{Number(confirmedOrder.total).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                className="px-5 py-2.5 rounded-xl border border-blue-600 text-blue-600 hover:bg-blue-50 text-sm font-semibold transition-colors cursor-pointer"
                onClick={handleContinueShopping}
              >
                Continue Shopping
              </button>
              <button
                type="button"
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
                onClick={handleViewOrders}
              >
                View My Orders
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="p-6 space-y-4">
              {error && (
                <div
                  className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
                  role="alert"
                >
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none"
                    placeholder="Enter your full name"
                    value={resolvedName}
                    onChange={(e) => setName(e.target.value)}
                    disabled={submitting}
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Phone Number
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none"
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    disabled={submitting}
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Shipping Address
                </label>
                <textarea
                  id="checkout-address"
                  rows={3}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:outline-none"
                  placeholder="House/Flat No., Street, Landmark, City, State, PIN"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-2">
                  Payment Method
                </span>
                <div className="space-y-2">
                  {PAYMENT_METHODS.map((method) => {
                    const inputId = `payment-${method.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
                    const isSelected = paymentMethod === method;
                    return (
                      <label
                        key={method}
                        htmlFor={inputId}
                        className={`flex items-center gap-2.5 border rounded-xl px-3.5 py-2.5 cursor-pointer transition-colors ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/60'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <input
                          id={inputId}
                          type="radio"
                          name="paymentMethod"
                          className="w-4 h-4 accent-blue-600 cursor-pointer"
                          value={method}
                          checked={isSelected}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          disabled={submitting}
                        />
                        <span className="text-sm font-medium text-slate-800">{method}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-between items-center bg-slate-50 rounded-xl p-4">
                <div>
                  <div className="text-xs text-slate-500">
                    {items.length} {items.length === 1 ? 'item' : 'items'}
                    {appliedCoupon?.code ? ` · Coupon ${appliedCoupon.code}` : ''}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mt-0.5">
                    Final Payable Total
                  </div>
                </div>
                <div className="text-xl font-bold text-slate-900">
                  &#8377;{Number(total).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50/50">
              <button
                type="button"
                className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors cursor-pointer disabled:opacity-50"
                onClick={handleClose}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                disabled={submitting}
              >
                {submitting && (
                  <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                )}
                <span>{submitting ? 'Placing Order...' : 'Place Order'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
