import React, { useState } from 'react';
import {
  Settings,
  ShieldCheck,
  Server,
  Database,
  Lock,
  CheckCircle2,
  Bell,
  Sliders,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const SettingsAdminPage: React.FC = () => {
  const { user } = useAuth();

  const [deliveryThreshold, setDeliveryThreshold] = useState('500000');
  const [lowStockAlert, setLowStockAlert] = useState('5');
  const [storeName, setStoreName] = useState('STYLESTORE Official');
  const [currency, setCurrency] = useState('UZS');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* ── Header ── */}
      <div className="pb-4 border-b border-[#E0E0E0]">
        <span className="text-[10px] uppercase tracking-widest text-[#888888] font-bold">
          System Administration
        </span>
        <h1 className="font-serif text-2xl font-bold text-[#111111]">
          Portal & Store Configurations
        </h1>
        <p className="text-xs text-[#666666] font-light mt-0.5">
          Automation parameters, retail rules, and system diagnostic telemetry.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center space-x-2 animate-in fade-in">
          <CheckCircle2 size={16} />
          <span>Operational parameters saved successfully.</span>
        </div>
      )}

      {/* ── Store Parameters Form ── */}
      <div className="bg-white border border-[#E8E8E8] p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex items-center space-x-2 pb-3 border-b border-[#F0F0F0]">
          <Sliders size={18} className="text-[#C5A46D]" />
          <h2 className="text-xs uppercase tracking-widest font-bold text-[#111111]">
            Retail Automation Rules
          </h2>
        </div>

        <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                Store Name
              </label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                Operating Currency
              </label>
              <input
                type="text"
                disabled
                value={currency}
                className="w-full bg-neutral-100 border border-[#CCCCCC] p-2.5 text-xs text-neutral-500 cursor-not-allowed font-mono"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                Free Delivery Spend Threshold (UZS)
              </label>
              <input
                type="number"
                value={deliveryThreshold}
                onChange={(e) => setDeliveryThreshold(e.target.value)}
                className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                Low Stock Threshold Warning (Units)
              </label>
              <input
                type="number"
                value={lowStockAlert}
                onChange={(e) => setLowStockAlert(e.target.value)}
                className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-widest font-semibold hover:bg-[#C5A46D] hover:text-black transition"
            >
              Update Parameters
            </button>
          </div>
        </form>
      </div>

      {/* ── System Diagnostics & Telemetry ── */}
      <div className="bg-white border border-[#E8E8E8] p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex items-center space-x-2 pb-3 border-b border-[#F0F0F0]">
          <Server size={18} className="text-[#C5A46D]" />
          <h2 className="text-xs uppercase tracking-widest font-bold text-[#111111]">
            System Diagnostics & Environment
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-3 bg-[#F8F8F8] border border-[#EAEAEA] flex items-center justify-between">
            <span className="text-neutral-500 font-sans">API Health Status:</span>
            <span className="text-emerald-700 font-bold uppercase">Online (Port 5000)</span>
          </div>

          <div className="p-3 bg-[#F8F8F8] border border-[#EAEAEA] flex items-center justify-between">
            <span className="text-neutral-500 font-sans">Database Engine:</span>
            <span className="text-emerald-700 font-bold uppercase">MongoDB v7.0.14</span>
          </div>

          <div className="p-3 bg-[#F8F8F8] border border-[#EAEAEA] flex items-center justify-between">
            <span className="text-neutral-500 font-sans">Node Environment:</span>
            <span className="text-[#111111] font-bold">development (v20.20.2)</span>
          </div>

          <div className="p-3 bg-[#F8F8F8] border border-[#EAEAEA] flex items-center justify-between">
            <span className="text-neutral-500 font-sans">Security Standard:</span>
            <span className="text-[#C5A46D] font-bold uppercase">JWT + RBAC Middleware</span>
          </div>
        </div>
      </div>

      {/* ── Staff Identity ── */}
      <div className="bg-white border border-[#E8E8E8] p-6 space-y-3 shadow-sm text-xs">
        <h3 className="font-bold uppercase tracking-wider text-[#111111]">
          Current Staff Session
        </h3>
        <p className="text-neutral-600">
          Logged in as <strong>{user?.email}</strong> with clearance level{' '}
          <span className="px-2 py-0.5 bg-[#111111] text-[#C5A46D] font-mono text-[10px] font-bold uppercase">
            {user?.role.replace('_', ' ')}
          </span>
        </p>
      </div>
    </div>
  );
};
