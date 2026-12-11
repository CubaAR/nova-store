import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../api';
import CheckoutModal from '../components/CheckoutModal';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Cart() {
  const { items, subtotal, updateQty, removeItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [showCheckout, setShowCheckout] = useState(() =>
    Boolean(user && location.state?.openCheckout)
  );
  const autoOpenedRef = useRef(Boolean(user && location.state?.openCheckout));

  useEffect(() => {
    if (!autoOpenedRef.current && user && location.state?.openCheckout) {
      autoOpenedRef.current = true;
      setShowCheckout(true);
    }
  }, [user, location.state]);

  useEffect(() => {
    if (!appliedCoupon || subtotal <= 0) {
      return;
    }

    if (appliedCoupon.validatedSubtotal === subtotal && subtotal >= 20000) {
      return;
    }

    let active = true;

    api
      .post('/coupons/validate', { code: appliedCoupon.code, subtotal })
      .then(({ data }) => {
        if (!active) return;
        if (data?.valid === false) {
          setAppliedCoupon(null);
          setCouponError(data.message || 'Coupon is no longer valid for this subtotal.');
          return;
        }
        const nextDiscount = Number(data?.discount) || 0;
        setAppliedCoupon((prev) =>
          prev
            ? {
                ...prev,
                discount: nextDiscount,
                validatedSubtotal: subtotal,
              }
            : null
        );
        setCouponError('');
      })
      .catch((err) => {
        if (!active) return;
        setAppliedCoupon(null);
        setCouponError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            'Coupon removed because the subtotal requirements are not met.'
        );
      });

    return () => {
      active = false;
    };
  }, [subtotal, appliedCoupon]);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    const code = couponInput.trim();
    if (!code) {
      setCouponError('Please enter a coupon code.');
      return;
    }

    setValidatingCoupon(true);
    setCouponError('');

    try {
      const { data } = await api.post('/coupons/validate', { code, subtotal });
      if (data?.valid === false) {
        setAppliedCoupon(null);
        setCouponError(data.message || 'Invalid coupon code.');
        return;
      }

      const discount = Number(data?.discount) || 0;
      const normalizedCode = data?.code || code.toUpperCase();

      setAppliedCoupon({
        code: normalizedCode,
        discount,
        validatedSubtotal: subtotal,
      });
      setCouponInput(normalizedCode);
      setCouponError('');
    } catch (err) {
      setAppliedCoupon(null);
      setCouponError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Invalid or expired coupon code.'
      );
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponError('');
    setCouponInput('');
  };

  if (items.length === 0 && !showCheckout) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center">
          <h2 className="text-xl font-bold text-slate-900 mb-2">Your cart is empty</h2>
          <p className="text-sm text-slate-500 mb-5">
            Looks like you haven&apos;t added any tech gear to your cart yet.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg no-underline transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  const discount = appliedCoupon ? Math.min(subtotal, Number(appliedCoupon.discount) || 0) : 0;
  const deliveryFee = subtotal >= 500 ? 0 : 49;
  const total = Math.max(0, subtotal - discount + deliveryFee);

  const handleProceedToCheckout = () => {
    if (!user) {
      navigate('/auth', { state: { from: '/cart', openCheckout: true } });
      return;
    }

    setShowCheckout(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Shopping Cart</h1>
        <Link to="/shop" className="text-sm font-semibold text-blue-600 hover:text-blue-700 no-underline">
          &larr; Continue Shopping
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-3">
          {items.map((item) => {
            const unitPrice = Number(item.price) || 0;
            const lineTotal = unitPrice * item.quantity;

            return (
              <div key={item.key} className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="flex gap-4 items-center">
                  <Link
                    to={`/product/${item.id}`}
                    className="w-20 h-20 shrink-0 rounded-lg bg-slate-50 p-2 flex items-center justify-center no-underline"
                  >
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="min-w-0">
                      {item.brand && (
                        <div className="text-xs font-medium text-slate-400 uppercase tracking-wide">
                          {item.brand}
                        </div>
                      )}
                      <h3 className="text-sm font-semibold text-slate-900 mt-0.5 truncate">
                        <Link
                          to={`/product/${item.id}`}
                          className="text-slate-900 hover:text-blue-600 no-underline"
                        >
                          {item.name}
                        </Link>
                      </h3>

                      {(item.color || item.storage) && (
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {item.color && (
                            <span className="px-2 py-0.5 rounded-md text-xs bg-slate-100 text-slate-700 border border-slate-200">
                              {item.color}
                            </span>
                          )}
                          {item.storage && (
                            <span className="px-2 py-0.5 rounded-md text-xs bg-slate-100 text-slate-700 border border-slate-200">
                              {item.storage}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="text-xs text-slate-500 mt-1.5">
                        Unit price: &#8377;{unitPrice.toLocaleString('en-IN')}
                      </div>
                    </div>

                    <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-2 shrink-0">
                      <div className="text-base font-bold text-slate-900">
                        &#8377;{lineTotal.toLocaleString('en-IN')}
                      </div>

                      <div className="flex items-center gap-2">
                        <div
                          className="inline-flex items-center rounded-lg border border-slate-300 overflow-hidden"
                          role="group"
                          aria-label="Quantity"
                        >
                          <button
                            type="button"
                            className="px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                            disabled={item.quantity <= 1}
                            onClick={() => updateQty(item.key, item.quantity - 1)}
                          >
                            -
                          </button>
                          <span className="px-2.5 py-1 text-xs font-semibold text-slate-900 border-x border-slate-200 bg-slate-50">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            className="px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                            onClick={() => updateQty(item.key, item.quantity + 1)}
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          className="px-2.5 py-1 rounded-lg border border-red-200 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          onClick={() => removeItem(item.key)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 lg:sticky lg:top-28">
          <h2 className="text-base font-bold text-slate-900 mb-4">Order Summary</h2>

          <form onSubmit={handleApplyCoupon} className="mb-3">
            <label htmlFor="coupon-code" className="block text-xs font-semibold text-slate-600 mb-1.5">
              Have a coupon code?
            </label>
            <div className="flex gap-2">
              <input
                id="coupon-code"
                type="text"
                className="flex-1 min-w-0 rounded-lg border border-slate-300 px-3 py-1.5 text-xs uppercase text-slate-900 placeholder:normal-case placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                placeholder="Enter code (e.g. SAVE5000)"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                disabled={validatingCoupon}
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg border border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                disabled={validatingCoupon}
              >
                {validatingCoupon ? 'Applying...' : 'Apply'}
              </button>
            </div>
          </form>

          {appliedCoupon && (
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                {appliedCoupon.code} applied: -&#8377;{discount.toLocaleString('en-IN')}
              </span>
              <button
                type="button"
                className="text-xs font-medium text-red-600 hover:underline cursor-pointer"
                onClick={handleRemoveCoupon}
              >
                Remove
              </button>
            </div>
          )}

          {couponError && (
            <div className="text-xs text-red-600 mb-3" role="alert">
              {couponError}
            </div>
          )}

          <div className="border-t border-slate-100 pt-3 mt-3 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Subtotal</span>
              <span className="font-semibold text-slate-900">
                &#8377;{subtotal.toLocaleString('en-IN')}
              </span>
            </div>

            {discount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Discount</span>
                <span className="font-semibold">-&#8377;{discount.toLocaleString('en-IN')}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span className="text-slate-500">Delivery Fee</span>
              {deliveryFee === 0 ? (
                <span className="text-emerald-600 font-semibold">FREE</span>
              ) : (
                <span className="font-semibold text-slate-900">&#8377;{deliveryFee}</span>
              )}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3 mt-3 mb-5 flex justify-between items-center">
            <span className="text-base font-bold text-slate-900">Total</span>
            <span className="text-xl font-bold text-slate-900">
              &#8377;{total.toLocaleString('en-IN')}
            </span>
          </div>

          <button
            type="button"
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            onClick={handleProceedToCheckout}
          >
            Proceed to Checkout
          </button>
        </div>
      </div>

      {showCheckout && (
        <CheckoutModal
          show={showCheckout}
          onClose={() => setShowCheckout(false)}
          items={items}
          total={total}
          appliedCoupon={appliedCoupon}
        />
      )}
    </div>
  );
}
