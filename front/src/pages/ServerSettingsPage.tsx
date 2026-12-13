import React, { useState } from 'react';
import axios from 'axios';
import { API_URL_STORAGE_KEY, DEFAULT_API_URL, getApiBaseUrl } from '../services/api';

/**
 * Backend server manzilini ilova ichidan o'zgartirish sahifasi.
 * APK ni qayta yasamasdan boshqa serverga ulash uchun.
 */
export const ServerSettingsPage: React.FC = () => {
  const [url, setUrl] = useState(getApiBaseUrl());
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [testing, setTesting] = useState(false);

  const normalize = (value: string) => value.trim().replace(/\/$/, '');

  const testConnection = async () => {
    setTesting(true);
    setStatus(null);
    try {
      const res = await axios.get(`${normalize(url)}/health`, { timeout: 60000 });
      setStatus({ ok: true, text: res.data?.message || 'Server ishlayapti' });
    } catch (err: any) {
      setStatus({ ok: false, text: `Ulanib bo'lmadi: ${err.message}` });
    } finally {
      setTesting(false);
    }
  };

  const save = () => {
    localStorage.setItem(API_URL_STORAGE_KEY, normalize(url));
    window.location.href = '/';
  };

  const reset = () => {
    localStorage.removeItem(API_URL_STORAGE_KEY);
    window.location.href = '/';
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <h1 className="text-2xl font-semibold text-[#28301C] mb-2">Server sozlamalari</h1>
      <p className="text-sm text-gray-600 mb-6">
        Backend API manzili (oxiri <code>/api</code> bilan tugashi kerak).
        Standart: <code className="break-all">{DEFAULT_API_URL}</code>
      </p>

      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://example.onrender.com/api"
        className="w-full border border-gray-300 rounded px-3 py-2 mb-4 focus:outline-none focus:border-[#9A7E3B]"
      />

      <div className="flex flex-wrap gap-3">
        <button
          onClick={testConnection}
          disabled={testing}
          className="px-4 py-2 rounded border border-[#28301C] text-[#28301C] disabled:opacity-50"
        >
          {testing ? 'Tekshirilmoqda...' : 'Tekshirish'}
        </button>
        <button onClick={save} className="px-4 py-2 rounded bg-[#28301C] text-white">
          Saqlash
        </button>
        <button onClick={reset} className="px-4 py-2 rounded text-gray-600 underline">
          Standartga qaytarish
        </button>
      </div>

      {status && (
        <p className={`mt-4 text-sm ${status.ok ? 'text-emerald-700' : 'text-red-600'}`}>{status.text}</p>
      )}
      <p className="mt-6 text-xs text-gray-500">
        Eslatma: Render bepul tarifida server uxlab qolgan bo'lsa, birinchi ulanish ~1 daqiqa olishi mumkin.
      </p>
    </div>
  );
};
