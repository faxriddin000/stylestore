import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Tag, Calendar, Check } from 'lucide-react';
import api from '../../services/api';
import { Discount, Product } from '../../types';

export const DiscountsAdminPage: React.FC = () => {
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState<Discount | null>(null);

  const [title, setTitle] = useState('');
  const [type, setType] = useState<'percentage' | 'fixed'>('percentage');
  const [value, setValue] = useState<number>(15);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isActive, setIsActive] = useState(true);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [discRes, prodRes] = await Promise.all([
        api.get('/discounts'),
        api.get('/products?active=all&limit=50'),
      ]);
      if (discRes.data.success) setDiscounts(discRes.data.data);
      if (prodRes.data.success) setProducts(prodRes.data.data);
    } catch (err) {
      console.error('Failed to load discounts', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingDiscount(null);
    setTitle('');
    setType('percentage');
    setValue(20);
    setSelectedProductIds([]);
    const now = new Date();
    const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    setStartDate(now.toISOString().split('T')[0]);
    setEndDate(nextMonth.toISOString().split('T')[0]);
    setIsActive(true);
    setErrorMsg(null);
    setModalOpen(true);
  };

  const openEditModal = (d: Discount) => {
    setEditingDiscount(d);
    setTitle(d.title);
    setType(d.type);
    setValue(d.value);
    setSelectedProductIds(
      d.productIds?.map((p: any) => (typeof p === 'string' ? p : p._id)) || []
    );
    setStartDate(new Date(d.startDate).toISOString().split('T')[0]);
    setEndDate(new Date(d.endDate).toISOString().split('T')[0]);
    setIsActive(d.isActive);
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleToggleProduct = (id: string) => {
    if (selectedProductIds.includes(id)) {
      setSelectedProductIds(selectedProductIds.filter((p) => p !== id));
    } else {
      setSelectedProductIds([...selectedProductIds, id]);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || value <= 0 || !startDate || !endDate) {
      setErrorMsg('Title, value, and valid date range are required.');
      return;
    }

    if (new Date(endDate) <= new Date(startDate)) {
      setErrorMsg('End date must be after start date.');
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    try {
      const payload = {
        title,
        type,
        value,
        productIds: selectedProductIds,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        isActive,
      };

      if (editingDiscount) {
        await api.put(`/discounts/${editingDiscount._id}`, payload);
      } else {
        await api.post('/discounts', payload);
      }

      setModalOpen(false);
      fetchData();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to save discount campaign.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (d: Discount) => {
    if (!window.confirm(`Deactivate campaign "${d.title}"?`)) return;
    try {
      await api.delete(`/discounts/${d._id}`);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to deactivate discount.');
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E0E0E0] gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-[#888888] font-bold">
            Promotions Engine
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#111111]">
            Discounts & Seasonal Sales
          </h1>
          <p className="text-xs text-[#666666] font-light mt-0.5">
            Configure percentage or fixed price reductions and schedule promotional periods.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-wider font-semibold hover:bg-[#C5A46D] hover:text-black transition flex items-center space-x-1.5"
        >
          <Plus size={16} />
          <span>New Discount</span>
        </button>
      </div>

      {/* ── Table ── */}
      <div className="bg-white border border-[#E8E8E8] shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8F8F8] text-[#888888] uppercase tracking-wider text-[10px] border-b border-[#E8E8E8]">
            <tr>
              <th className="py-3 px-4 font-semibold">Promotion Title</th>
              <th className="py-3 px-4 font-semibold">Benefit</th>
              <th className="py-3 px-4 font-semibold">Applicable Garments</th>
              <th className="py-3 px-4 font-semibold">Campaign Window</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0F0F0]">
            {loading ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-neutral-400">
                  Loading discount promotions...
                </td>
              </tr>
            ) : discounts.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-neutral-400">
                  No discount campaigns active.
                </td>
              </tr>
            ) : (
              discounts.map((d) => {
                const now = new Date();
                const isLive = d.isActive && new Date(d.startDate) <= now && new Date(d.endDate) >= now;

                return (
                  <tr key={d._id} className="hover:bg-neutral-50 transition">
                    <td className="py-3 px-4 font-semibold text-[#111111]">{d.title}</td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-[#C5A46D]">
                        {d.type === 'percentage'
                          ? `${d.value}% OFF`
                          : `-${d.value.toLocaleString()} UZS`}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#555555]">
                      {d.productIds?.length || 0} product(s) targeted
                    </td>
                    <td className="py-3 px-4 text-[#777777] font-mono text-[11px]">
                      {new Date(d.startDate).toLocaleDateString()} →{' '}
                      {new Date(d.endDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      {isLive ? (
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase tracking-wider border border-emerald-200">
                          Active & Live
                        </span>
                      ) : d.isActive ? (
                        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-bold uppercase tracking-wider border border-blue-200">
                          Scheduled
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-neutral-100 text-neutral-500 text-[10px] font-bold uppercase tracking-wider">
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(d)}
                        className="p-1.5 text-neutral-600 hover:text-black hover:bg-neutral-100 transition"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(d)}
                        className="p-1.5 text-neutral-600 hover:text-red-600 hover:bg-red-50 transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ── Modal ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-xl bg-white border border-[#E8E8E8] shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto animate-in fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-[#F0F0F0]">
              <h2 className="font-serif text-xl font-bold text-[#111111]">
                {editingDiscount ? 'Edit Discount Promotion' : 'Create Discount Campaign'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 text-neutral-400 hover:text-black"
              >
                <X size={20} />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                  Campaign Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Winter Luxury Gala - 20% Off"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Discount Type
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                  >
                    <option value="percentage">Percentage (% off)</option>
                    <option value="fixed">Fixed Reduction (UZS off)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Value {type === 'percentage' ? '(%)' : '(UZS)'} *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={value}
                    onChange={(e) => setValue(Number(e.target.value))}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    End Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs"
                  />
                </div>
              </div>

              {/* Product Multi-select */}
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                  Target Garments ({selectedProductIds.length} Selected)
                </label>
                <div className="max-h-40 overflow-y-auto border border-[#E0E0E0] p-2 space-y-1.5 bg-[#F9F9F9]">
                  {products.map((p) => {
                    const selected = selectedProductIds.includes(p._id);
                    return (
                      <div
                        key={p._id}
                        onClick={() => handleToggleProduct(p._id)}
                        className={`p-2 flex items-center justify-between text-xs cursor-pointer transition ${
                          selected
                            ? 'bg-[#111111] text-white'
                            : 'bg-white hover:bg-neutral-100 text-[#333333]'
                        }`}
                      >
                        <span className="truncate">{p.name}</span>
                        <span className="font-mono text-[10px] ml-2 flex-shrink-0">
                          {p.price.toLocaleString()} UZS
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center space-x-2 text-xs text-[#111111] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="text-[#C5A46D] focus:ring-0"
                  />
                  <span>Active Campaign Flag</span>
                </label>
              </div>

              <div className="pt-4 border-t border-[#F0F0F0] flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-6 py-2 border border-[#CCCCCC] text-xs uppercase tracking-wider font-semibold hover:border-black"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 bg-[#111111] text-white text-xs uppercase tracking-widest font-semibold hover:bg-[#C5A46D] hover:text-black transition"
                >
                  {saving ? 'Saving...' : editingDiscount ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
