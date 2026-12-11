import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [liked, setLiked] = useState(false);
  const [added, setAdded] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const hasDiscount =
    product.original_price && Number(product.original_price) > Number(product.price);

  const handleAddToCart = () => {
    addItem(product, { quantity: 1 });
    setAdded(true);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-md hover:border-blue-200 transition-all flex flex-col h-full">
      <div className="h-48 bg-slate-50/80 p-5 flex items-center justify-center relative">
        <button
          type="button"
          className={`w-8 h-8 rounded-full bg-white shadow-sm border border-slate-100 flex items-center justify-center absolute top-3 right-3 transition-colors cursor-pointer ${
            liked ? 'text-red-500 border-red-100 bg-red-50' : 'text-slate-400 hover:text-red-500'
          }`}
          aria-label="Toggle wishlist"
          aria-pressed={liked}
          onClick={() => setLiked((prev) => !prev)}
        >
          <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
        </button>

        <Link
          to={`/product/${product.id}`}
          className="w-full h-full flex items-center justify-center no-underline"
        >
          <img
            src={product.image_url}
            alt={product.name}
            className="max-h-full max-w-full object-contain"
          />
        </Link>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="text-xs font-medium text-slate-400 uppercase tracking-wide">
          {product.brand}
        </div>

        <h3 className="text-sm font-semibold text-slate-900 line-clamp-1 mt-0.5">
          <Link
            to={`/product/${product.id}`}
            className="text-slate-900 hover:text-blue-600 no-underline transition-colors"
          >
            {product.name}
          </Link>
        </h3>

        <div className="flex items-center gap-1 text-xs text-slate-600 mt-1.5">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
          <span className="font-semibold text-slate-800">
            {Number(product.rating).toFixed(1)}
          </span>
          <span className="text-slate-400">({product.review_count})</span>
        </div>

        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-slate-900">
              &#8377;{Number(product.price).toLocaleString('en-IN')}
            </span>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through">
                &#8377;{Number(product.original_price).toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <button
            type="button"
            className={`mt-3 w-full py-2 rounded-lg text-white text-sm font-medium transition cursor-pointer ${
              added ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-blue-600 hover:bg-blue-700'
            }`}
            onClick={handleAddToCart}
          >
            {added ? 'Added to Cart' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}
