import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Hexagon,
  Loader2,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const TRUST_BADGES = [
  { icon: ShieldCheck, label: 'Secure Checkout' },
  { icon: Truck, label: 'Fast Delivery' },
  { icon: Sparkles, label: 'Exclusive Member Deals' },
];

export default function Auth() {
  const [activeTab, setActiveTab] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from || '/';
  const openCheckout = Boolean(location.state?.openCheckout);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setError('');
    setInfo('');
    setShowPassword(false);
  };

  const handleFillDemoAccount = () => {
    setActiveTab('login');
    setEmail('test@nova.com');
    setPassword('Test@123');
    setError('');
    setInfo('');
  };

  const handleForgotPassword = () => {
    setError('');
    setInfo('Demo store: use "Use Demo Account" below or create a new account.');
  };

  const handleGoogleLogin = async () => {
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      await login('test@nova.com', 'Test@123');
      navigate(redirectTo, {
        replace: true,
        state: { openCheckout },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Unable to sign in with Google demo account. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (activeTab === 'register' && !trimmedName) {
      setError('Full name is required.');
      return;
    }

    if (!trimmedEmail || !/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!password) {
      setError('Password is required.');
      return;
    }

    if (activeTab === 'register' && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (activeTab === 'login') {
        await login(trimmedEmail, password);
      } else {
        await register(trimmedName, trimmedEmail, password);
      }
      navigate(redirectTo, {
        replace: true,
        state: { openCheckout },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          (activeTab === 'login'
            ? 'Invalid email or password.'
            : 'Unable to create account. Please try again.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 grid grid-cols-1 lg:grid-cols-2">
      {/* Left Brand Panel */}
      <aside className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900 text-white p-12">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight text-white no-underline"
          >
            <Hexagon className="w-7 h-7 text-blue-200 fill-white/15" strokeWidth={2.25} />
            <span>NOVA STORE</span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-100 hover:text-white transition-colors no-underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Store</span>
          </Link>
        </div>

        <div className="max-w-md space-y-6">
          <div className="space-y-3">
            <h2 className="text-3xl xl:text-4xl font-bold tracking-tight leading-tight text-white">
              Upgrade Your Tech Lifestyle
            </h2>
            <p className="text-blue-100 text-base leading-relaxed">
              Track orders, manage your wishlist, and enjoy faster checkout across the latest flagship tech.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            {TRUST_BADGES.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-3 text-sm font-medium text-blue-50"
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/10 border border-white/15 shrink-0">
                  <Icon className="w-4 h-4 text-blue-100" />
                </span>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-blue-200/80 mb-0">
          &copy; 2026 Nova Store. All rights reserved.
        </p>
      </aside>

      {/* Right Form Panel */}
      <section className="flex flex-col justify-center items-center px-6 py-8 sm:px-12 bg-white">
        {/* Mobile-only top bar */}
        <div className="lg:hidden w-full max-w-md flex items-center justify-between mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-900 no-underline"
          >
            <Hexagon className="w-6 h-6 text-blue-600 fill-blue-600/15" strokeWidth={2.25} />
            <span>NOVA STORE</span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors no-underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Store</span>
          </Link>
        </div>

        <div className="w-full max-w-md space-y-5">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 mb-0">
              {activeTab === 'login' ? 'Welcome back' : 'Create an account'}
            </h1>
            <p className="text-sm text-slate-500 mb-0">
              {activeTab === 'login'
                ? 'Sign in to track your orders and check out faster.'
                : 'Join Nova Store for faster checkout and exclusive offers.'}
            </p>
          </div>

          <div
            className="bg-slate-100 p-1 rounded-xl grid grid-cols-2 gap-1"
            role="tablist"
            aria-label="Authentication mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'login'}
              onClick={() => switchTab('login')}
              className={`py-2 text-sm font-semibold rounded-lg border-0 transition-all cursor-pointer ${
                activeTab === 'login'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'bg-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'register'}
              onClick={() => switchTab('register')}
              className={`py-2 text-sm font-semibold rounded-lg border-0 transition-all cursor-pointer ${
                activeTab === 'register'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'bg-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              role="alert"
            >
              {error}
            </div>
          )}

          {info && (
            <div
              className="rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-medium text-blue-700"
              role="status"
            >
              {info}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
            {activeTab === 'register' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-none transition"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={submitting}
                  autoComplete="name"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-none transition"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitting}
                autoComplete="email"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Password
                </label>
                {activeTab === 'login' && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-xs font-medium text-blue-600 hover:text-blue-700 bg-transparent border-0 p-0 cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  className="w-full rounded-lg border border-slate-300 bg-white pl-3.5 pr-10 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-none transition"
                  placeholder={
                    activeTab === 'register' ? 'Minimum 6 characters' : 'Enter your password'
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                  autoComplete={activeTab === 'login' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 bg-transparent border-0 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm py-2.5 rounded-lg border-0 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {submitting
                  ? activeTab === 'login'
                    ? 'Signing in...'
                    : 'Creating account...'
                  : activeTab === 'login'
                    ? 'Sign In'
                    : 'Create Account'}
              </span>
            </button>
          </form>

          <div className="relative flex items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="mx-3 shrink-0 text-xs font-medium text-slate-400">or</span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={submitting}
              className="w-full border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-700 font-semibold text-sm py-2.5 rounded-lg flex items-center justify-center gap-2.5 transition cursor-pointer"
            >
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-100 text-xs font-bold text-slate-800 border border-slate-200">
                G
              </span>
              <span>Continue with Google</span>
            </button>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleFillDemoAccount}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-60 px-3 py-1 text-xs font-medium text-slate-600 transition cursor-pointer"
              >
                Use Demo Account
              </button>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-center text-sm text-slate-500">
            {activeTab === 'login' ? (
              <>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchTab('register')}
                  className="text-blue-600 hover:text-blue-700 font-semibold bg-transparent border-0 p-0 cursor-pointer"
                >
                  Register Now
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchTab('login')}
                  className="text-blue-600 hover:text-blue-700 font-semibold bg-transparent border-0 p-0 cursor-pointer"
                >
                  Sign In
                </button>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
