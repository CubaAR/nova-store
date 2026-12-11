import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Star } from 'lucide-react';
import api from '../api';
import { useCart } from '../context/CartContext';

const STATIC_REVIEWS = [
  {
    id: 1,
    author: 'Aarav Mehta',
    rating: 5,
    date: '14 Nov 2026',
    title: 'Worth every rupee',
    comment:
      'Build quality feels solid right out of the box. Delivery was quick and packaging was completely intact.',
  },
  {
    id: 2,
    author: 'Priya Nair',
    rating: 5,
    date: '02 Nov 2026',
    title: 'Smooth performance and great value',
    comment:
      'Been using it daily for work and travel. Battery life and overall finish exceeded my expectations.',
  },
  {
    id: 3,
    author: 'Rohan Kulkarni',
    rating: 4,
    date: '21 Oct 2026',
    title: 'Very reliable choice',
    comment:
      'Clean design, easy setup, and works seamlessly with my existing devices. Highly recommended at this price.',
  },
];

function parseArrayField(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }
  if (typeof value === 'string' && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.filter(Boolean);
      }
    } catch {
      return value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }
  return [];
}

function parseSpecs(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }
  if (value && typeof value === 'object') {
    return value;
  }
  if (typeof value === 'string' && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.filter(Boolean);
      }
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
    } catch {
      return {};
    }
  }
  return {};
}

function RatingStars({ rating, size = 'w-4 h-4' }) {
  const filledCount = Math.round(Number(rating) || 0);
  return (
    <span className="inline-flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, idx) => (
        <Star
          key={idx}
          className={`${size} ${
            idx < filledCount
              ? 'fill-amber-400 text-amber-400'
              : 'fill-slate-200 text-slate-200'
          }`}
        />
      ))}
    </span>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [state, setState] = useState({
    loadedId: null,
    product: null,
    notFound: false,
    error: '',
  });
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedStorage, setSelectedStorage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeThumb, setActiveThumb] = useState(0);
  const [activeTab, setActiveTab] = useState('description');
  const [added, setAdded] = useState(false);

  const feedbackTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let active = true;

    api
      .get(`/products/${id}`)
      .then(({ data }) => {
        if (!active) return;
        const item = data?.product || data;
        if (!item || !item.id) {
          setState({ loadedId: id, product: null, notFound: true, error: '' });
          return;
        }
        const colors = parseArrayField(item.colors ?? item.colors_json);
        const storages = parseArrayField(item.storages_json);
        setSelectedColor(colors[0] || '');
        setSelectedStorage(storages[0] || '');
        setQuantity(1);
        setActiveThumb(0);
        setActiveTab('description');
        setAdded(false);
        setState({ loadedId: id, product: item, notFound: false, error: '' });
      })
      .catch((err) => {
        if (!active) return;
        if (err.response?.status === 404) {
          setState({ loadedId: id, product: null, notFound: true, error: '' });
        } else {
          setState({
            loadedId: id,
            product: null,
            notFound: false,
            error: 'Could not load product details right now. Please try again.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  const loading = state.loadedId !== id;
  const { product, notFound, error } = state;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 flex flex-col items-center justify-center gap-3">
        <div className="w-8 h-8 rounded-full border-3 border-blue-600 border-t-transparent animate-spin" />
        <span className="text-sm text-slate-500">Loading product...</span>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-xl p-8 text-center">
          <h2 className="text-xl font-bold text-slate-900 mb-2">Product not found</h2>
          <p className="text-sm text-slate-500 mb-5">
            The product you are looking for does not exist or may have been removed.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg no-underline transition-colors"
          >
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-4">
        <div
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
          role="alert"
        >
          {error || 'Unable to display product.'}
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center justify-center border border-blue-600 text-blue-600 hover:bg-blue-50 text-sm font-medium px-4 py-2 rounded-lg no-underline transition-colors"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const colors = parseArrayField(product.colors ?? product.colors_json);
  const storageOptions = parseArrayField(product.storages_json);
  const specs = parseSpecs(product.specs ?? product.specs_json);
  const isSpecArray = Array.isArray(specs);
  const specEntries = isSpecArray ? [] : Object.entries(specs);

  const customImages = parseArrayField(product.images);
  const thumbnails =
    customImages.length >= 2
      ? customImages.slice(0, 3).map((src, index) => ({
          src,
          label: `View ${index + 1}`,
          transform: 'none',
        }))
      : [
          { src: product.image_url, label: 'Front', transform: 'none' },
          { src: product.image_url, label: 'Angle', transform: 'scale(1.06) rotate(-5deg)' },
          { src: product.image_url, label: 'Detail', transform: 'scale(1.16)' },
        ];

  const currentThumb = thumbnails[activeThumb] || thumbnails[0];
  const price = Number(product.price) || 0;
  const originalPrice = Number(product.original_price) || 0;
  const hasDiscount = originalPrice > price;
  const discountPercent = hasDiscount
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  const handleAddToCart = () => {
    addItem(product, quantity, selectedColor, selectedStorage);
    setAdded(true);
    if (feedbackTimerRef.current) {
      clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = setTimeout(() => {
      setAdded(false);
    }, 1500);
  };

  const handleBuyNow = () => {
    addItem(product, quantity, selectedColor, selectedStorage);
    navigate('/cart');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-slate-500 flex items-center gap-2">
        <Link to="/" className="text-slate-600 hover:text-blue-600 font-medium no-underline">
          Home
        </Link>
        <span aria-hidden="true" className="text-slate-400">
          &gt;
        </span>
        {product.category && (
          <>
            <Link
              to={`/shop?category=${encodeURIComponent(product.category)}`}
              className="text-slate-600 hover:text-blue-600 font-medium no-underline"
            >
              {product.category}
            </Link>
            <span aria-hidden="true" className="text-slate-400">
              &gt;
            </span>
          </>
        )}
        <span className="text-slate-900 font-semibold truncate">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 items-stretch">
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
          <div className="h-[360px] bg-slate-50/80 rounded-xl flex items-center justify-center p-6 mb-4 overflow-hidden">
            <img
              src={currentThumb.src}
              alt={product.name}
              className="max-h-full max-w-full object-contain transition-transform duration-200"
              style={{ transform: currentThumb.transform }}
            />
          </div>

          <div className="flex justify-center gap-3">
            {thumbnails.map((thumb, idx) => (
              <button
                key={thumb.label}
                type="button"
                onClick={() => setActiveThumb(idx)}
                aria-label={thumb.label}
                className={`w-[76px] h-[76px] p-2 rounded-xl bg-slate-50 transition-all cursor-pointer ${
                  activeThumb === idx
                    ? 'border-2 border-blue-600 ring-2 ring-blue-100'
                    : 'border border-slate-200 hover:border-slate-300'
                }`}
              >
                <img
                  src={thumb.src}
                  alt={`${product.name} ${thumb.label}`}
                  className="w-full h-full object-contain"
                  style={{ transform: thumb.transform }}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col">
          <div className="flex flex-wrap items-center gap-2 mb-2.5">
            {product.brand && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 border border-blue-200">
                {product.brand}
              </span>
            )}
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              In Stock
            </span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 mb-2">{product.name}</h1>

          <div className="flex items-center gap-2 mb-4">
            <RatingStars rating={product.rating} />
            <span className="text-sm font-semibold text-slate-800">
              {Number(product.rating || 0).toFixed(1)}
            </span>
            <span className="text-sm text-slate-500">({product.review_count || 0} reviews)</span>
          </div>

          <div className="flex flex-wrap items-baseline gap-2.5 pb-4 mb-5 border-b border-slate-100">
            <span className="text-3xl font-bold text-slate-900">
              &#8377;{price.toLocaleString('en-IN')}
            </span>
            {hasDiscount && (
              <>
                <span className="text-base text-slate-400 line-through">
                  &#8377;{originalPrice.toLocaleString('en-IN')}
                </span>
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-600 border border-red-200">
                  {discountPercent}% OFF
                </span>
              </>
            )}
          </div>

          {colors.length > 0 && (
            <div className="mb-4">
              <div className="text-xs font-semibold text-slate-500 mb-2">
                Color: <span className="text-slate-900">{selectedColor}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      selectedColor === color
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-blue-400'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {storageOptions.length > 0 && (
            <div className="mb-4">
              <div className="text-xs font-semibold text-slate-500 mb-2">
                Storage: <span className="text-slate-900">{selectedStorage}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {storageOptions.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSelectedStorage(option)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      selectedStorage === option
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-blue-400'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mb-6">
            <div className="text-xs font-semibold text-slate-500 mb-2">Quantity</div>
            <div
              className="inline-flex items-center rounded-lg border border-slate-300 overflow-hidden"
              role="group"
              aria-label="Quantity selector"
            >
              <button
                type="button"
                className="px-3.5 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                disabled={quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                -
              </button>
              <span className="px-4 py-1.5 text-sm font-semibold text-slate-900 border-x border-slate-200 bg-slate-50">
                {quantity}
              </span>
              <button
                type="button"
                className="px-3.5 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                disabled={quantity >= 10}
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
              >
                +
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-auto">
            <button
              type="button"
              className={`flex-1 py-3 rounded-xl text-white text-sm font-semibold transition-colors cursor-pointer ${
                added ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-blue-600 hover:bg-blue-700'
              }`}
              onClick={handleAddToCart}
            >
              {added ? 'Added \u2713' : 'Add to Cart'}
            </button>
            <button
              type="button"
              className="flex-1 py-3 rounded-xl border border-blue-600 text-blue-600 hover:bg-blue-50 text-sm font-semibold transition-colors cursor-pointer"
              onClick={handleBuyNow}
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center gap-6 border-b border-slate-200 mb-5" role="tablist">
          {[
            { id: 'description', label: 'Description' },
            { id: 'specs', label: 'Specifications' },
            { id: 'reviews', label: 'Reviews' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-sm font-semibold border-b-2 -mb-px transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'description' && (
          <p className="text-sm text-slate-600 leading-relaxed">
            {product.description || 'No description available for this product.'}
          </p>
        )}

        {activeTab === 'specs' && (
          <div>
            {isSpecArray && specs.length > 0 ? (
              <ul className="divide-y divide-slate-100">
                {specs.map((spec, index) => (
                  <li key={index} className="py-2.5 text-sm text-slate-600">
                    {String(spec)}
                  </li>
                ))}
              </ul>
            ) : specEntries.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <tbody className="divide-y divide-slate-100">
                    {specEntries.map(([key, value], idx) => (
                      <tr key={key} className={idx % 2 === 0 ? 'bg-slate-50/60' : 'bg-white'}>
                        <th
                          scope="row"
                          className="py-2.5 px-3 font-semibold text-slate-500 capitalize w-1/3"
                        >
                          {key.replace(/_/g, ' ')}
                        </th>
                        <td className="py-2.5 px-3 text-slate-800">{String(value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-slate-500">Specifications are not listed for this item.</p>
            )}
          </div>
        )}

        {activeTab === 'reviews' && (
          <div>
            <div className="flex flex-wrap items-center gap-4 p-4 bg-slate-50 rounded-xl mb-5">
              <div className="text-4xl font-bold text-slate-900">
                {Number(product.rating || 0).toFixed(1)}
              </div>
              <div>
                <RatingStars rating={product.rating} size="w-5 h-5" />
                <div className="text-xs text-slate-500 mt-1">
                  Based on {product.review_count || STATIC_REVIEWS.length} customer ratings
                </div>
              </div>
            </div>

            <div className="space-y-3">
              {STATIC_REVIEWS.map((review) => (
                <div key={review.id} className="border border-slate-200 rounded-xl p-4">
                  <div className="flex flex-wrap justify-between items-center gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">{review.author}</span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                        Verified Purchase
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">{review.date}</span>
                  </div>
                  <div className="mb-2">
                    <RatingStars rating={review.rating} size="w-3.5 h-3.5" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">{review.title}</h4>
                  <p className="text-sm text-slate-600">{review.comment}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
