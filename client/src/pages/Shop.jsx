import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Headphones,
  Home,
  Laptop,
  LayoutGrid,
  SlidersHorizontal,
  Smartphone,
  Star,
  Usb,
  Watch,
  X,
} from 'lucide-react';
import api from '../api';
import ProductCard from '../components/ProductCard';

const LIMIT = 6;
const SLIDER_MIN = 5000;
const SLIDER_MAX = 100000;
const SLIDER_STEP = 1000;

const CATEGORY_OPTIONS = [
  { name: 'Mobiles', icon: Smartphone },
  { name: 'Laptops', icon: Laptop },
  { name: 'Audio', icon: Headphones },
  { name: 'Wearables', icon: Watch },
  { name: 'Accessories', icon: Usb },
  { name: 'Home Tech', icon: Home },
];

const BRANDS = ['Apple', 'Samsung', 'Sony', 'OnePlus', 'Xiaomi', 'Realme', 'Nothing'];

const RATING_OPTIONS = [
  { stars: 5, value: '5' },
  { stars: 4, value: '4' },
  { stars: 3, value: '3' },
  { stars: 2, value: '2' },
];

const SORT_OPTIONS = [
  { label: 'Popularity', value: '' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Customer Rating', value: 'rating' },
];

function FilterSections({
  idPrefix,
  category,
  categoryCounts,
  selectedBrands,
  maxPriceInput,
  minRating,
  highlightBrands,
  onCategoryChange,
  onBrandToggle,
  onSliderChange,
  onRatingChange,
}) {
  const parsedMax = Number(maxPriceInput);
  const sliderValue =
    maxPriceInput !== '' && !Number.isNaN(parsedMax)
      ? Math.min(SLIDER_MAX, Math.max(SLIDER_MIN, parsedMax))
      : SLIDER_MAX;

  const totalProductsCount = Object.values(categoryCounts).reduce((sum, n) => sum + n, 0);

  return (
    <>
      <div className="border-t border-slate-100 pt-4">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-2.5">
          Categories
        </h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onCategoryChange('')}
            className={`w-full px-2.5 py-1.5 rounded-lg text-sm flex items-center justify-between text-left transition-colors cursor-pointer ${
              category === ''
                ? 'bg-blue-50 text-blue-600 font-semibold'
                : 'text-slate-700 hover:bg-slate-50 font-medium'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <LayoutGrid className="w-4 h-4 shrink-0" />
              <span>All Categories</span>
            </span>
            {totalProductsCount > 0 && (
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  category === '' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {totalProductsCount}
              </span>
            )}
          </button>

          {CATEGORY_OPTIONS.map(({ name, icon: Icon }) => {
            const isActive = category === name;
            const count = categoryCounts[name];

            return (
              <button
                key={name}
                type="button"
                onClick={() => onCategoryChange(isActive ? '' : name)}
                className={`w-full px-2.5 py-1.5 rounded-lg text-sm flex items-center justify-between text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 text-blue-600 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50 font-medium'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{name}</span>
                </span>
                {typeof count === 'number' && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      isActive ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-slate-100 pt-4">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-2.5">
          Price Range
        </h3>
        <input
          type="range"
          min={SLIDER_MIN}
          max={SLIDER_MAX}
          step={SLIDER_STEP}
          value={sliderValue}
          aria-label="Maximum price slider"
          onChange={(e) => onSliderChange(e.target.value)}
          className="w-full accent-blue-600 cursor-pointer"
        />
        <div className="flex items-center justify-between text-xs text-slate-600 mt-1.5">
          <span>&#8377;5,000</span>
          <span className="font-semibold text-blue-600">
            &#8377;{sliderValue.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      <div className="border-t border-slate-100 pt-4">
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-2">
          Customer Rating
        </h3>
        <div className="space-y-1">
          {RATING_OPTIONS.map((option) => {
            const isActive = minRating === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onRatingChange(isActive ? '' : option.value)}
                aria-pressed={isActive}
                className={`w-full flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 text-blue-600 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }, (_, idx) => (
                    <Star
                      key={idx}
                      className={`w-3.5 h-3.5 ${
                        idx < option.stars
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-200 fill-slate-200'
                      }`}
                    />
                  ))}
                </span>
                <span>{option.stars === 5 ? '5★' : `${option.stars}★ & above`}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        className={`border-t border-slate-100 pt-4 ${
          highlightBrands ? 'rounded-xl bg-blue-50/70 p-2.5 -mx-1 ring-1 ring-blue-200' : ''
        }`}
      >
        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wide mb-2.5">
          Brand
        </h3>
        <div className="space-y-1.5">
          {BRANDS.map((brand) => {
            const inputId = `${idPrefix}-brand-${brand.toLowerCase()}`;
            return (
              <label
                key={brand}
                htmlFor={inputId}
                className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer py-0.5 hover:text-slate-900"
              >
                <input
                  className="w-3.5 h-3.5 rounded border-slate-300 accent-blue-600 cursor-pointer"
                  type="checkbox"
                  id={inputId}
                  checked={selectedBrands.includes(brand)}
                  onChange={() => onBrandToggle(brand)}
                />
                <span>{brand}</span>
              </label>
            );
          })}
        </div>
      </div>
    </>
  );
}

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const brandParam = searchParams.get('brand') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const tag = searchParams.get('tag') || '';
  const view = searchParams.get('view') || '';
  const sort = searchParams.get('sort') || '';
  const currentPage = Math.max(1, Number.parseInt(searchParams.get('page') || '1', 10) || 1);

  const selectedBrands = brandParam ? brandParam.split(',').filter(Boolean) : [];

  const [maxPriceInput, setMaxPriceInput] = useState(maxPrice);
  const [syncedMaxPrice, setSyncedMaxPrice] = useState(maxPrice);
  const [categoryCounts, setCategoryCounts] = useState({});
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const priceDebounceRef = useRef(null);

  if (syncedMaxPrice !== maxPrice) {
    setSyncedMaxPrice(maxPrice);
    setMaxPriceInput(maxPrice);
  }

  const queryKey = searchParams.toString();
  const [result, setResult] = useState({
    key: null,
    products: [],
    total: 0,
    totalPages: 1,
    error: '',
  });

  const loading = result.key !== queryKey;
  const { products, total, totalPages, error } = result;

  useEffect(() => {
    let active = true;
    api
      .get('/products', { params: { limit: 50 } })
      .then(({ data }) => {
        if (!active) return;
        const counts = {};
        for (const item of data.products || []) {
          if (item.category) {
            counts[item.category] = (counts[item.category] || 0) + 1;
          }
        }
        setCategoryCounts(counts);
      })
      .catch(() => {
        // Keep counts optional if catalog summary request fails
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (priceDebounceRef.current) {
        clearTimeout(priceDebounceRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let active = true;

    const params = { limit: LIMIT, page: currentPage };
    if (search) params.search = search;
    if (category) params.category = category;
    if (brandParam) params.brand = brandParam;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (minRating) params.minRating = minRating;
    if (tag) params.tag = tag;
    if (sort) params.sort = sort;

    api
      .get('/products', { params })
      .then(({ data }) => {
        if (!active) return;
        const list = data.products || [];
        const totalCount =
          typeof data.total === 'number'
            ? data.total
            : typeof data.totalCount === 'number'
              ? data.totalCount
              : list.length;
        const pages =
          typeof data.totalPages === 'number'
            ? Math.max(1, data.totalPages)
            : Math.max(1, Math.ceil(totalCount / LIMIT));

        setResult({
          key: queryKey,
          products: list,
          total: totalCount,
          totalPages: pages,
          error: '',
        });
      })
      .catch(() => {
        if (!active) return;
        setResult({
          key: queryKey,
          products: [],
          total: 0,
          totalPages: 1,
          error: 'Unable to load products right now. Please try again.',
        });
      });

    return () => {
      active = false;
    };
  }, [queryKey, search, category, brandParam, minPrice, maxPrice, minRating, tag, sort, currentPage]);

  const updateParams = (updater, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    updater(next);
    if (resetPage) {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const handleCategoryChange = (value) => {
    updateParams((next) => {
      if (value) next.set('category', value);
      else next.delete('category');
    });
  };

  const handleBrandToggle = (brand) => {
    const exists = selectedBrands.includes(brand);
    const updated = exists
      ? selectedBrands.filter((b) => b !== brand)
      : [...selectedBrands, brand];

    updateParams((next) => {
      if (updated.length > 0) next.set('brand', updated.join(','));
      else next.delete('brand');
    });
  };

  const handleSliderChange = (value) => {
    setMaxPriceInput(value);
    if (priceDebounceRef.current) {
      clearTimeout(priceDebounceRef.current);
    }
    priceDebounceRef.current = setTimeout(() => {
      updateParams((next) => {
        if (Number(value) >= SLIDER_MAX && !minPrice) {
          next.delete('maxPrice');
        } else {
          next.set('maxPrice', String(value));
        }
      });
    }, 220);
  };

  const handleRatingChange = (value) => {
    updateParams((next) => {
      if (value) next.set('minRating', value);
      else next.delete('minRating');
    });
  };

  const handleSortChange = (e) => {
    const value = e.target.value;
    updateParams((next) => {
      if (value) next.set('sort', value);
      else next.delete('sort');
    });
  };

  const handlePageChange = (pageNum) => {
    if (pageNum < 1 || pageNum > totalPages || pageNum === currentPage) return;
    updateParams((next) => {
      next.set('page', String(pageNum));
    }, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearAll = () => {
    if (priceDebounceRef.current) {
      clearTimeout(priceDebounceRef.current);
    }
    setMaxPriceInput('');
    setSearchParams({});
  };

  const hasActiveFilters = Boolean(
    search || category || brandParam || minPrice || maxPrice || minRating || tag || sort
  );

  const startItem = total === 0 ? 0 : (currentPage - 1) * LIMIT + 1;
  const endItem = Math.min(currentPage * LIMIT, total);

  const breadcrumbLabel =
    category ||
    (tag === 'deals'
      ? 'Deals'
      : tag === 'new'
        ? 'New Arrivals'
        : view === 'brands'
          ? 'Brands'
          : 'Shop');

  const filterProps = {
    category,
    categoryCounts,
    selectedBrands,
    maxPriceInput,
    minRating,
    highlightBrands: view === 'brands',
    onCategoryChange: handleCategoryChange,
    onBrandToggle: handleBrandToggle,
    onSliderChange: handleSliderChange,
    onRatingChange: handleRatingChange,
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
        <span className="text-slate-900 font-semibold">{breadcrumbLabel}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-6 items-start">
        <aside className="hidden lg:block bg-white border border-slate-200 rounded-xl p-4 space-y-5 lg:sticky lg:top-28">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Filters</h2>
            <button
              type="button"
              disabled={!hasActiveFilters}
              onClick={handleClearAll}
              className="text-xs font-medium text-blue-600 hover:underline disabled:text-slate-400 disabled:no-underline disabled:cursor-not-allowed cursor-pointer"
            >
              Clear All
            </button>
          </div>
          <FilterSections idPrefix="desktop" {...filterProps} />
        </aside>

        <div className="space-y-5 min-w-0">
          <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 rounded-lg border border-blue-600 text-blue-600 hover:bg-blue-50 px-3 py-1.5 text-xs font-semibold bg-white cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters</span>
              </button>

              <span className="text-slate-600 text-sm font-medium">
                {loading
                  ? 'Loading products...'
                  : total > 0
                    ? `Showing ${startItem}\u2013${endItem} of ${total} products`
                    : 'Showing 0 products'}
              </span>

              {search && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                  Search: &ldquo;{search}&rdquo;
                </span>
              )}

              {tag && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-600 border border-blue-200 capitalize">
                  {tag}
                </span>
              )}

              {category && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                  {category}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <label htmlFor="shop-sort" className="text-xs text-slate-500 whitespace-nowrap">
                Sort by:
              </label>
              <select
                id="shop-sort"
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-800 focus:border-blue-600 focus:outline-none cursor-pointer"
                value={sort}
                onChange={handleSortChange}
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.label} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading && (
            <div className="flex flex-col items-center justify-center py-16 gap-3" role="status">
              <div className="w-8 h-8 rounded-full border-3 border-blue-600 border-t-transparent animate-spin" />
              <span className="text-sm text-slate-500">Loading products...</span>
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

          {!loading && !error && products.length === 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
              <h3 className="text-lg font-bold text-slate-900 mb-2">No products found</h3>
              <p className="text-slate-500 text-sm mb-4">
                Try adjusting your search or filter selections to find what you&apos;re looking
                for.
              </p>
              <button
                type="button"
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                onClick={handleClearAll}
              >
                Clear Filters
              </button>
            </div>
          )}

          {!loading && !error && products.length > 0 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label="Product pagination"
                  className="pt-2 flex items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className="px-3.5 h-9 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    &lt; Previous
                  </button>

                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => handlePageChange(pageNum)}
                      aria-current={pageNum === currentPage ? 'page' : undefined}
                      className={`w-9 h-9 rounded-lg border text-sm font-semibold flex items-center justify-center transition-colors cursor-pointer ${
                        pageNum === currentPage
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    className="px-3.5 h-9 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                  >
                    Next &gt;
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>

      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Filters"
        >
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-full bg-white h-full overflow-y-auto p-4 space-y-5 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                  Filters
                </h2>
                <button
                  type="button"
                  disabled={!hasActiveFilters}
                  onClick={handleClearAll}
                  className="text-xs font-medium text-blue-600 hover:underline disabled:text-slate-400 disabled:no-underline cursor-pointer"
                >
                  Clear All
                </button>
              </div>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterSections idPrefix="mobile" {...filterProps} />
          </div>
        </div>
      )}
    </div>
  );
}
