import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AdminLoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await login(email, password);
      if (res.success) {
        // Fetch current user from localStorage to check role
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const user = JSON.parse(storedUser);
          if (user.role === 'customer') {
            setError('Access Denied: Customer accounts do not hold staff credentials.');
            setLoading(false);
            return;
          }
          if (user.role === 'warehouse_manager') {
            navigate('/admin/inventory', { replace: true });
            return;
          }
        }
        navigate('/admin', { replace: true });
      } else {
        setError(res.message || 'Invalid administrator credentials');
      }
    } catch (err: any) {
      setError('An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center p-4 selection:bg-[#C5A46D] selection:text-black">
      <div className="w-full max-w-md bg-[#161616] border border-neutral-800 p-8 sm:p-10 space-y-8 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-[#1F1F1F] border border-neutral-700 flex items-center justify-center mx-auto text-[#C5A46D]">
            <ShieldCheck size={24} />
          </div>
          <h1 className="font-serif text-2xl font-bold tracking-wider text-white">
            STYLESTORE
          </h1>
          <p className="text-[10px] uppercase tracking-[0.25em] text-[#C5A46D] font-mono">
            Staff & Retail Management Portal
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-950/60 border border-red-800 text-red-300 text-xs flex items-center space-x-2">
            <AlertCircle size={15} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[10px] uppercase tracking-wider text-neutral-400 block mb-1 font-semibold">
              Staff Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                autoComplete="off"
                placeholder="staff@stylestore.uz"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#202020] border border-neutral-700 p-3 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-[#C5A46D]"
              />
              <Mail size={15} className="absolute right-3.5 top-3.5 text-neutral-500" />
            </div>
          </div>

          <div>
            <label className="text-[10px] uppercase tracking-wider text-neutral-400 block mb-1 font-semibold">
              Secure Key / Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                autoComplete="off"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#202020] border border-neutral-700 p-3 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-[#C5A46D]"
              />
              <Lock size={15} className="absolute right-3.5 top-3.5 text-neutral-500" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#C5A46D] text-black text-xs uppercase tracking-widest font-bold flex items-center justify-center space-x-2 hover:bg-white transition duration-300 disabled:opacity-40 mt-4"
          >
            <span>{loading ? 'Authenticating...' : 'Access Staff Console'}</span>
            <ArrowRight size={14} />
          </button>
        </form>

        <div className="pt-4 border-t border-neutral-800 text-center">
          <a
            href="/"
            className="text-[11px] text-neutral-500 hover:text-[#C5A46D] transition"
          >
            ← Back to Public Storefront
          </a>
        </div>
      </div>
    </div>
  );
};
