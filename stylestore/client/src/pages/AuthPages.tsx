import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, ArrowRight } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const from = (location.state as any)?.from?.pathname || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      navigate(from, { replace: true });
    } else {
      setError(res.message || 'Invalid email or password');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md bg-white border border-[#E8E8E8] p-8 sm:p-10 shadow-luxury space-y-8 animate-in fade-in">
        <div className="text-center space-y-2">
          <span className="text-[10px] uppercase tracking-[0.25em] text-[#C5A46D] font-bold">
            Client Portal
          </span>
          <h1 className="font-serif text-3xl font-bold text-[#111111]">
            Welcome Back
          </h1>
          <p className="text-xs text-[#777777] font-light">
            Sign in to access your saved garments, orders, and branch reservations.
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1.5 font-medium">
              Email Address
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="name@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-3 text-xs text-[#111111] focus:outline-none focus:border-[#C5A46D]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] uppercase tracking-wider text-[#555555] font-medium">
                Password
              </label>
            </div>
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-3 text-xs text-[#111111] focus:outline-none focus:border-[#C5A46D]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-[#111111] text-white text-xs uppercase tracking-widest font-semibold flex items-center justify-center space-x-2 hover:bg-[#C5A46D] hover:text-black transition disabled:opacity-40"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
            <ArrowRight size={14} />
          </button>
        </form>

        <div className="pt-4 border-t border-[#F0F0F0] text-center space-y-3">
          <p className="text-xs text-[#666666]">
            New to STYLESTORE?{' '}
            <Link to="/register" className="text-[#111111] font-semibold hover:text-[#C5A46D] underline">
              Create an Account
            </Link>
          </p>

          <div className="flex items-center justify-center space-x-1.5 text-[10px] text-[#888888] pt-2">
            <ShieldCheck size={13} className="text-[#C5A46D]" />
            <span>Encrypted 256-bit Secure Authentication</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await register({
      firstName,
      lastName,
      email,
      phone,
      password,
    });
    setLoading(false);

    if (res.success) {
      navigate('/', { replace: true });
    } else {
      setError(res.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md bg-white border border-[#E8E8E8] p-8 sm:p-10 shadow-luxury space-y-8 animate-in fade-in">
        <div className="text-center space-y-2">
          <span className="text-[10px] uppercase tracking-[0.25em] text-[#C5A46D] font-bold">
            Create Client Profile
          </span>
          <h1 className="font-serif text-3xl font-bold text-[#111111]">
            Join STYLESTORE
          </h1>
          <p className="text-xs text-[#777777] font-light">
            Enjoy exclusive seasonal previews, multi-branch pickups, and personalized sizing.
          </p>
        </div>

        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                First Name *
              </label>
              <input
                type="text"
                required
                placeholder="Jasur"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-3 text-xs text-[#111111] focus:outline-none focus:border-[#C5A46D]"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                Last Name *
              </label>
              <input
                type="text"
                required
                placeholder="Alimov"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-3 text-xs text-[#111111] focus:outline-none focus:border-[#C5A46D]"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="name@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-3 text-xs text-[#111111] focus:outline-none focus:border-[#C5A46D]"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              placeholder="+998 90 123 45 67"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-3 text-xs text-[#111111] focus:outline-none focus:border-[#C5A46D]"
            />
          </div>

          <div>
            <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
              Create Password (min. 6 chars) *
            </label>
            <input
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-3 text-xs text-[#111111] focus:outline-none focus:border-[#C5A46D]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-[#111111] text-white text-xs uppercase tracking-widest font-semibold flex items-center justify-center space-x-2 hover:bg-[#C5A46D] hover:text-black transition disabled:opacity-40 mt-2"
          >
            <span>{loading ? 'Registering...' : 'Complete Registration'}</span>
            <ArrowRight size={14} />
          </button>
        </form>

        <div className="pt-4 border-t border-[#F0F0F0] text-center">
          <p className="text-xs text-[#666666]">
            Already registered?{' '}
            <Link to="/login" className="text-[#111111] font-semibold hover:text-[#C5A46D] underline">
              Sign In Instead
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
