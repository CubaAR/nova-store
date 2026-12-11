import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Headphones,
  Hexagon,
  Home,
  Laptop,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingCart,
  Smartphone,
  Usb,
  User,
  Watch,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const CATEGORIES = [
  { name: 'Mobiles', icon: Smartphone },
  { name: 'Laptops', icon: Laptop },
  { name: 'Audio', icon: Headphones },
  { name: 'Wearables', icon: Watch },
  { name: 'Accessories', icon: Usb },
  { name: 'Home Tech', icon: Home },
];

export default function Navbar() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const categoriesRef = useRef(null);
  const userMenuRef = useRef(null);

  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const locationKey = `${location.pathname}${location.search}`;
  const [prevLocationKey, setPrevLocationKey] = useState(locationKey);

  if (prevLocationKey !== locationKey) {
    setPrevLocationKey(locationKey);
    setCategoriesOpen(false);
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
  }

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (categoriesRef.current && !categoriesRef.current.contains(event.target)) {
        setCategoriesOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setCategoriesOpen(false);
        setUserMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate('/');
  };

  const searchParams = new URLSearchParams(location.search);
  const currentTag = searchParams.get('tag');
  const currentView = searchParams.get('view');

  const isHomeActive = location.pathname === '/';
  const isDealsActive = location.pathname === '/shop' && currentTag === 'deals';
  const isNewActive = location.pathname === '/shop' && currentTag === 'new';
  const isBrandsActive = location.pathname === '/shop' && currentView === 'brands';
  const isShopActive =
    location.pathname === '/shop' && !isDealsActive && !isNewActive && !isBrandsActive;

  const navLinks = [
    { label: 'Home', to: '/', active: isHomeActive },
    { label: 'Shop', to: '/shop', active: isShopActive },
    { label: 'Deals', to: '/shop?tag=deals', active: isDealsActive },
    { label: 'New Arrivals', to: '/shop?tag=new', active: isNewActive },
    { label: 'Brands', to: '/shop?view=brands', active: isBrandsActive },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-6">
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0 text-xl font-extrabold tracking-tight text-slate-900 no-underline"
          >
            <Hexagon className="w-7 h-7 text-blue-600 fill-blue-600/15" strokeWidth={2.25} />
            <span>NOVA STORE</span>
          </Link>

          <form onSubmit={handleSearch} className="hidden md:block flex-1 max-w-2xl mx-auto">
            <div className="flex items-center w-full rounded-lg border border-slate-300 bg-slate-50 focus-within:border-blue-600 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100 overflow-hidden transition">
              <input
                type="search"
                className="w-full bg-transparent px-4 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                placeholder="Search for products, brands and more..."
                aria-label="Search products"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button
                type="submit"
                aria-label="Search"
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          <div className="flex items-center gap-5 shrink-0">
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  aria-expanded={userMenuOpen}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-blue-600 py-1 cursor-pointer transition-colors"
                >
                  <User className="w-4 h-4 text-slate-600" />
                  <span className="max-w-[140px] truncate">{user.name}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                      userMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 p-2 w-56 rounded-xl bg-white shadow-lg border border-slate-200 z-50">
                    <div className="px-2.5 py-2 mb-1 border-b border-slate-100">
                      <p className="text-xs font-semibold text-slate-900 truncate">{user.name}</p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{user.email}</p>
                    </div>
                    <Link
                      to="/orders"
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 no-underline transition-colors"
                    >
                      <Package className="w-4 h-4" />
                      <span>My Orders</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 text-left cursor-pointer transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors no-underline"
              >
                <User className="w-4 h-4" />
                <span>Login</span>
              </Link>
            )}

            <Link
              to="/cart"
              aria-label={`Cart (${cartCount} items)`}
              className="relative inline-flex items-center justify-center p-1 text-slate-700 hover:text-blue-600 transition-colors no-underline"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="absolute -top-1.5 -right-2 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[11px] font-bold leading-none text-white bg-blue-600 rounded-full ring-2 ring-white">
                {cartCount}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 bg-white cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <form onSubmit={handleSearch} className="md:hidden pb-3">
          <div className="flex items-center w-full rounded-lg border border-slate-300 bg-slate-50 focus-within:border-blue-600 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100 overflow-hidden transition">
            <input
              type="search"
              className="w-full bg-transparent px-3.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
              placeholder="Search for products, brands and more..."
              aria-label="Search products"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button
              type="submit"
              aria-label="Search"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      <nav className="border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="hidden lg:flex h-12 items-center gap-8">
            <div className="relative" ref={categoriesRef}>
              <button
                type="button"
                onClick={() => setCategoriesOpen((prev) => !prev)}
                aria-expanded={categoriesOpen}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Menu className="w-4 h-4" />
                <span>Categories</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    categoriesOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {categoriesOpen && (
                <div className="absolute left-0 mt-2 w-56 rounded-xl bg-white border border-slate-200 shadow-lg p-1.5 z-50">
                  {CATEGORIES.map(({ name, icon: Icon }) => (
                    <Link
                      key={name}
                      to={`/shop?category=${encodeURIComponent(name)}`}
                      onClick={() => setCategoriesOpen(false)}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors no-underline"
                    >
                      <Icon className="w-4 h-4 text-slate-500" />
                      <span>{name}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-7 h-full">
              {navLinks.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`h-full inline-flex items-center text-sm transition-colors no-underline border-b-2 ${
                    item.active
                      ? 'border-blue-600 text-blue-600 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-blue-600 font-medium'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="lg:hidden py-3 space-y-3">
              <div className="flex flex-col space-y-1">
                {navLinks.map((item) => (
                  <Link
                    key={item.label}
                    to={item.to}
                    className={`px-3 py-2 rounded-lg text-sm no-underline transition-colors ${
                      item.active
                        ? 'bg-blue-50 text-blue-600 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <div className="border-t border-slate-100 pt-3">
                <p className="px-3 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  Categories
                </p>
                <div className="grid grid-cols-2 gap-1">
                  {CATEGORIES.map(({ name, icon: Icon }) => (
                    <Link
                      key={name}
                      to={`/shop?category=${encodeURIComponent(name)}`}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-600 no-underline transition-colors"
                    >
                      <Icon className="w-4 h-4 text-slate-500" />
                      <span>{name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
