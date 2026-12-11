import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Headphones, Laptop, Smartphone, Watch } from 'lucide-react';
import api from '../api';
import ProductCard from '../components/ProductCard';

const HERO_SLIDES = [
  {
    id: 0,
    badge: 'Featured Collection 2026',
    highlightCategory: 'Laptops',
  },
  {
    id: 1,
    badge: 'Flagship Smartphones & Audio',
    highlightCategory: 'Mobiles',
  },
  {
    id: 2,
    badge: 'Smart Wearables & Essentials',
    highlightCategory: 'Wearables',
  },
];

const SHOWCASE_ITEMS = [
  {
    title: 'Laptops',
    subtitle: 'MacBook Air & Ultrabooks',
    category: 'Laptops',
    image: '/images/laptop.svg',
    icon: Laptop,
  },
  {
    title: 'Headphones',
    subtitle: 'Studio ANC Audio',
    category: 'Audio',
    image: '/images/audio.svg',
    icon: Headphones,
  },
  {
    title: 'Smartwatch',
    subtitle: 'AMOLED Fitness Tech',
    category: 'Wearables',
    image: '/images/wearable.svg',
    icon: Watch,
  },
  {
    title: 'Smartphones',
    subtitle: '5G Flagship Devices',
    category: 'Mobiles',
    image: '/images/mobile.svg',
    icon: Smartphone,
  },
];

const CATEGORY_CARDS = [
  { name: 'Mobiles', image: '/images/mobile.svg' },
  { name: 'Laptops', image: '/images/laptop.svg' },
  { name: 'Audio', image: '/images/audio.svg' },
  { name: 'Wearables', image: '/images/wearable.svg' },
  { name: 'Accessories', image: '/images/accessory.svg' },
  { name: 'Home Tech', image: '/images/hometech.svg' },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    let active = true;

    api
      .get('/products', { params: { limit: 4 } })
      .then(({ data }) => {
        if (active) {
          setFeatured(data.products || []);
        }
      })
      .catch(() => {
        if (active) {
          setError('Could not load featured products right now.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const currentSlide = HERO_SLIDES[activeSlide] || HERO_SLIDES[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <section className="relative bg-gradient-to-br from-slate-100 via-blue-50 to-blue-100 rounded-2xl border border-blue-100 shadow-xs px-6 py-10 sm:px-10 sm:py-12 lg:px-14 lg:py-14 mb-10 min-h-[380px] flex flex-col justify-between overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/90 text-blue-600 border border-blue-200 shadow-2xs">
              {currentSlide.badge}
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Upgrade Your Tech Lifestyle
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-lg leading-relaxed">
              Latest laptops, smartphones, accessories and more.
            </p>

            <div className="pt-1">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base px-6 py-3 rounded-xl shadow-sm transition-colors no-underline"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
              {SHOWCASE_ITEMS.map((item) => {
                const Icon = item.icon;
                const isHighlighted = currentSlide.highlightCategory === item.category;

                return (
                  <Link
                    key={item.title}
                    to={`/shop?category=${encodeURIComponent(item.category)}`}
                    className={`group rounded-2xl bg-white/90 backdrop-blur-xs p-4 border transition-all no-underline flex flex-col justify-between shadow-xs hover:shadow-md hover:-translate-y-0.5 ${
                      isHighlighted
                        ? 'border-blue-400 ring-2 ring-blue-200/70'
                        : 'border-white/80 hover:border-blue-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 text-blue-600">
                        <Icon className="w-4 h-4" />
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-colors" />
                    </div>
                    <div className="flex items-center justify-center py-2">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-16 w-16 object-contain group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="mt-2">
                      <div className="text-sm font-bold text-slate-900">{item.title}</div>
                      <div className="text-xs text-slate-500">{item.subtitle}</div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mt-8" role="tablist" aria-label="Hero slides">
          {HERO_SLIDES.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={activeSlide === index}
              aria-label={`Hero slide ${index + 1}`}
              onClick={() => setActiveSlide(index)}
              className={`h-2.5 rounded-full transition-all border-0 cursor-pointer ${
                activeSlide === index
                  ? 'w-7 bg-blue-600'
                  : 'w-2.5 bg-slate-300 hover:bg-blue-400'
              }`}
            />
          ))}
        </div>
      </section>

      <section className="mb-12">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-0">Shop by Category</h2>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-semibold text-sm no-underline"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORY_CARDS.map((cat) => (
            <Link
              key={cat.name}
              to={`/shop?category=${encodeURIComponent(cat.name)}`}
              className="group bg-white rounded-xl border border-slate-200 hover:border-blue-500 p-4 text-center shadow-xs hover:shadow-md transition-all no-underline flex flex-col items-center justify-center"
            >
              <img
                src={cat.image}
                alt={cat.name}
                className="h-16 w-16 object-contain mb-2.5 group-hover:scale-105 transition-transform"
              />
              <div className="font-semibold text-sm text-slate-800 group-hover:text-blue-600">
                {cat.name}
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-0">Featured Products</h2>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-semibold text-sm no-underline"
          >
            <span>Explore Store</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-12 gap-3" role="status">
            <div className="w-8 h-8 rounded-full border-3 border-blue-600 border-t-transparent animate-spin" />
            <span className="text-sm text-slate-500">Loading featured products...</span>
          </div>
        )}

        {!loading && error && (
          <div
            className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
            role="alert"
          >
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
