import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

function getStatusBadgeClass(status) {
  const normalized = String(status || '').toLowerCase();
  if (normalized === 'delivered' || normalized === 'completed') {
    return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
  }
  if (normalized === 'cancelled' || normalized === 'canceled') {
    return 'bg-red-50 text-red-700 border border-red-200';
  }
  if (normalized === 'shipped' || normalized === 'processing') {
    return 'bg-sky-50 text-sky-700 border border-sky-200';
  }
  return 'bg-amber-50 text-amber-700 border border-amber-200';
}

function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    api
      .get('/orders/my')
      .then(({ data }) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.orders || [];
        setOrders(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            'Unable to load your orders right now.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 rounded-full border-3 border-blue-600 border-t-transparent animate-spin" />
        <span className="text-sm text-slate-500">Loading orders...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {error}
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center">
          <h2 className="text-xl font-bold text-slate-900 mb-2">No orders yet</h2>
          <p className="text-sm text-slate-500 mb-5">
            You haven&apos;t placed any orders yet. Explore our latest tech gear to get started.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg no-underline transition-colors"
          >
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
        <Link to="/shop" className="text-sm font-semibold text-blue-600 hover:text-blue-700 no-underline">
          Continue Shopping &rarr;
        </Link>
      </div>

      <div className="space-y-4">
        {orders.map((order) => {
          const orderId = order.id;
          const dateLabel = formatDate(order.created_at);
          const status = order.status || 'Confirmed';
          const total = Number(order.total ?? order.total_amount ?? 0);
          const items = Array.isArray(order.items) ? order.items : [];

          return (
            <div key={orderId} className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex flex-wrap justify-between items-center gap-3 pb-3 mb-3 border-b border-slate-100">
                <div>
                  <div className="text-sm font-bold text-slate-900">Order #{orderId}</div>
                  {dateLabel && (
                    <div className="text-xs text-slate-500 mt-0.5">Placed on {dateLabel}</div>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusBadgeClass(
                      status
                    )}`}
                  >
                    {status}
                  </span>
                  <div className="text-base font-bold text-slate-900">
                    &#8377;{total.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {items.length > 0 && (
                <div className="space-y-2.5">
                  {items.map((item, index) => {
                    const itemName = item.product_name || 'Product';
                    const qty = Number(item.quantity ?? 1);
                    const price = Number(item.unit_price ?? 0);
                    const productId = item.product_id;
                    const variant = [item.color, item.storage].filter(Boolean).join(' | ');

                    return (
                      <div
                        key={item.id ?? `${orderId}-${index}`}
                        className="flex flex-wrap justify-between items-center gap-3 py-1"
                      >
                        <div className="flex items-center gap-3">
                          {item.image_url && (
                            <img
                              src={item.image_url}
                              alt={itemName}
                              className="w-12 h-12 rounded-lg bg-slate-50 p-1.5 object-contain border border-slate-100"
                            />
                          )}
                          <div>
                            {productId ? (
                              <Link
                                to={`/product/${productId}`}
                                className="text-sm font-semibold text-slate-900 hover:text-blue-600 no-underline"
                              >
                                {itemName}
                              </Link>
                            ) : (
                              <span className="text-sm font-semibold text-slate-900">
                                {itemName}
                              </span>
                            )}
                            <div className="text-xs text-slate-500 mt-0.5">
                              Qty: {qty}
                              {variant ? ` | ${variant}` : ''}
                            </div>
                          </div>
                        </div>

                        {price > 0 && (
                          <div className="text-sm font-semibold text-slate-900">
                            &#8377;{(price * qty).toLocaleString('en-IN')}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
