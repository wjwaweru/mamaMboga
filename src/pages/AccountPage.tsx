import { AlertCircle, CheckCircle2, LogOut, Package } from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchOrderHistory, loginUser, logoutUser, registerUser } from '../api/client';
import type { AppRoute, OrderConfirmation, User } from '../types';

interface AccountPageProps {
  user: User | null;
  onUserChange: (user: User | null) => void;
  onNavigate: (route: AppRoute) => void;
}

export function AccountPage({ user, onUserChange, onNavigate }: AccountPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>('register');

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Registration fields
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [estate, setEstate] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Order history when signed in
  const [orders, setOrders] = useState<OrderConfirmation[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    if (!user) {
      setOrders([]);
      return;
    }
    setLoadingOrders(true);
    fetchOrderHistory()
      .then((list) => {
        setOrders(list);
        setLoadingOrders(false);
      })
      .catch(() => {
        setLoadingOrders(false);
      });
  }, [user]);

  // Client-side JS validation ensuring a user cannot submit blank or invalid registration fields
  const validateRegisterForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (fullName.trim() === '') {
      errors.full_name = 'Full name cannot be blank.';
    } else if (fullName.trim().length < 2) {
      errors.full_name = 'Full name must be at least 2 characters.';
    }

    if (regEmail.trim() === '') {
      errors.email = 'Email address cannot be blank.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    if (phone.trim() === '') {
      errors.phone = 'Phone number cannot be blank.';
    } else if (!/^[0-9+\-\s]{9,20}$/.test(phone.trim())) {
      errors.phone = 'Enter a valid Kenyan phone number (e.g. 0712 345 678).';
    }

    if (regPassword === '') {
      errors.password = 'Password cannot be blank.';
    } else if (regPassword.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    if (confirmPassword !== regPassword) {
      errors.confirm_password = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Client-side JS validation for login form
  const validateLoginForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (loginEmail.trim() === '') {
      errors.login_email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail.trim())) {
      errors.login_email = 'Enter a valid email address.';
    }
    if (loginPassword === '') {
      errors.login_password = 'Password is required.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!validateRegisterForm()) return;

    setSubmitting(true);
    try {
      const res = await registerUser({
        full_name: fullName.trim(),
        email: regEmail.trim(),
        phone: phone.trim(),
        estate: estate.trim(),
        password: regPassword,
      });
      setFormSuccess(res.message);
      onUserChange(res.user);
    } catch (err) {
      const apiErr = err as Error & { fieldErrors?: Record<string, string> };
      if (apiErr.fieldErrors) setFieldErrors(apiErr.fieldErrors);
      setFormError(apiErr.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!validateLoginForm()) return;

    setSubmitting(true);
    try {
      const res = await loginUser({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      setFormSuccess(res.message);
      onUserChange(res.user);
    } catch (err) {
      const apiErr = err as Error;
      setFormError(apiErr.message || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    onUserChange(null);
    setFormSuccess('You have been signed out.');
  };

  if (user) {
    return (
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="bg-white border border-[#E2DDD3] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <p className="text-xs text-[#546158]">Active Customer Session</p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-[#16211A]">
              Welcome, {user.full_name}
            </h1>
            <p className="mt-1.5 text-sm text-[#546158]">
              {user.email} · <span className="font-mono-tabular">{user.phone}</span>
              {user.estate ? ` · ${user.estate}` : ''}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate({ name: 'catalogue' })}
              className="px-4 py-2 text-sm font-medium text-white bg-[#1F4D36] hover:bg-[#163827] rounded-lg cursor-pointer"
            >
              Shop Produce
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-[#16211A] border border-[#E2DDD3] hover:bg-[#EFECE4] rounded-lg cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <div className="bg-white border border-[#E2DDD3] rounded-2xl p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-[#16211A]">Recent Orders</h2>
          {loadingOrders ? (
            <p className="mt-4 text-sm text-[#546158]">Loading your order history...</p>
          ) : orders.length === 0 ? (
            <div className="mt-6 py-8 text-center border border-dashed border-[#E2DDD3] rounded-xl">
              <Package className="w-7 h-7 text-[#546158] mx-auto mb-2" aria-hidden="true" />
              <p className="text-sm font-medium text-[#16211A]">No orders placed yet</p>
              <p className="mt-1 text-xs text-[#546158]">
                Your confirmed pay-on-delivery orders will appear here.
              </p>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-[#EFECE4]">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#16211A]">
                      Order <span className="font-mono-tabular">#{order.order_number}</span>
                    </p>
                    <p className="text-xs text-[#546158] mt-0.5">
                      {order.delivery_address} · {order.status}
                    </p>
                  </div>
                  <div className="sm:text-right">
                    <p className="font-mono-tabular text-sm font-semibold text-[#16211A]">
                      KES {Number(order.total_kes).toFixed(0)}
                    </p>
                    <p className="text-xs text-[#546158]">{order.payment_method}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-xl mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white border border-[#E2DDD3] rounded-2xl p-6 sm:p-8">
        <div className="text-center pb-6 border-b border-[#EFECE4]">
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#16211A]">
            {mode === 'register' ? 'Create Customer Account' : 'Sign In to Your Basket'}
          </h1>
          <p className="mt-2 text-sm text-[#546158]">
            Save your delivery neighborhood and track your morning harvest orders via secure PHP sessions.
          </p>

          <div
            className="mt-5 inline-flex p-1 bg-[#EFECE4] rounded-lg"
            role="tablist"
            aria-label="Account Mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              onClick={() => {
                setMode('register');
                setFieldErrors({});
                setFormError(null);
              }}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-[#16211A] shadow-xs'
                  : 'text-[#546158] hover:text-[#16211A]'
              }`}
            >
              Register
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => {
                setMode('login');
                setFieldErrors({});
                setFormError(null);
              }}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-[#16211A] shadow-xs'
                  : 'text-[#546158] hover:text-[#16211A]'
              }`}
            >
              Sign In
            </button>
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 p-3.5 rounded-lg bg-[#FDF2F0] border border-[#F2C7BE] text-sm text-[#B6462C]"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        {formSuccess && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 p-3.5 rounded-lg bg-[#EFF6F1] border border-[#C3DFCC] text-sm text-[#1F4D36]"
          >
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{formSuccess}</span>
          </div>
        )}

        {mode === 'register' ? (
          <form onSubmit={handleRegisterSubmit} method="POST" noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="reg-fullname" className="block text-sm font-medium text-[#16211A]">
                Full Name
              </label>
              <input
                id="reg-fullname"
                name="full_name"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, full_name: '' }));
                }}
                placeholder="e.g. Brian Otieno"
                className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DDD3] rounded-lg text-[#16211A] focus:outline-none focus:border-[#1F4D36]"
              />
              {fieldErrors.full_name && (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#B6462C]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.full_name}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-medium text-[#16211A]">
                Email Address
              </label>
              <input
                id="reg-email"
                name="email"
                type="email"
                value={regEmail}
                onChange={(e) => {
                  setRegEmail(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, email: '' }));
                }}
                placeholder="name@example.com"
                className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DDD3] rounded-lg text-[#16211A] focus:outline-none focus:border-[#1F4D36]"
              />
              {fieldErrors.email && (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#B6462C]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.email}</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-phone" className="block text-sm font-medium text-[#16211A]">
                  Phone Number
                </label>
                <input
                  id="reg-phone"
                  name="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, phone: '' }));
                  }}
                  placeholder="0712 345 678"
                  className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DDD3] rounded-lg text-[#16211A] focus:outline-none focus:border-[#1F4D36]"
                />
                {fieldErrors.phone && (
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#B6462C]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{fieldErrors.phone}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="reg-estate" className="block text-sm font-medium text-[#16211A]">
                  Neighborhood / Estate
                </label>
                <input
                  id="reg-estate"
                  name="estate"
                  type="text"
                  value={estate}
                  onChange={(e) => setEstate(e.target.value)}
                  placeholder="e.g. South B"
                  className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DDD3] rounded-lg text-[#16211A] focus:outline-none focus:border-[#1F4D36]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-password" className="block text-sm font-medium text-[#16211A]">
                  Password
                </label>
                <input
                  id="reg-password"
                  name="password"
                  type="password"
                  value={regPassword}
                  onChange={(e) => {
                    setRegPassword(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  placeholder="Min. 6 characters"
                  className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DDD3] rounded-lg text-[#16211A] focus:outline-none focus:border-[#1F4D36]"
                />
                {fieldErrors.password && (
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#B6462C]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{fieldErrors.password}</span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="reg-confirm" className="block text-sm font-medium text-[#16211A]">
                  Confirm Password
                </label>
                <input
                  id="reg-confirm"
                  name="confirm_password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, confirm_password: '' }));
                  }}
                  placeholder="Re-enter password"
                  className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DDD3] rounded-lg text-[#16211A] focus:outline-none focus:border-[#1F4D36]"
                />
                {fieldErrors.confirm_password && (
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#B6462C]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{fieldErrors.confirm_password}</span>
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#1F4D36] hover:bg-[#163827] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLoginSubmit} method="POST" noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-[#16211A]">
                Email Address
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                value={loginEmail}
                onChange={(e) => {
                  setLoginEmail(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, login_email: '' }));
                }}
                placeholder="name@example.com"
                className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DDD3] rounded-lg text-[#16211A] focus:outline-none focus:border-[#1F4D36]"
              />
              {fieldErrors.login_email && (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#B6462C]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.login_email}</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-[#16211A]">
                Password
              </label>
              <input
                id="login-password"
                name="password"
                type="password"
                value={loginPassword}
                onChange={(e) => {
                  setLoginPassword(e.target.value);
                  setFieldErrors((prev) => ({ ...prev, login_password: '' }));
                }}
                placeholder="Enter your password"
                className="mt-1.5 w-full px-3.5 py-2.5 text-sm bg-[#F8F7F4] border border-[#E2DDD3] rounded-lg text-[#16211A] focus:outline-none focus:border-[#1F4D36]"
              />
              {fieldErrors.login_password && (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#B6462C]">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.login_password}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#1F4D36] hover:bg-[#163827] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
