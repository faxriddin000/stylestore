import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Store, Clock, Phone, MapPin, Check } from 'lucide-react';
import api from '../../services/api';
import { Branch } from '../../types';

export const BranchesAdminPage: React.FC = () => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [openTime, setOpenTime] = useState('09:00');
  const [closeTime, setCloseTime] = useState('21:00');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchBranches = async () => {
    setLoading(true);
    try {
      const res = await api.get('/branches?active=all');
      if (res.data.success) setBranches(res.data.data);
    } catch (err) {
      console.error('Failed to load branches', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  const openCreateModal = () => {
    setEditingBranch(null);
    setName('');
    setAddress('');
    setPhone('+998 90 ');
    setOpenTime('09:00');
    setCloseTime('21:00');
    setIsActive(true);
    setErrorMsg(null);
    setModalOpen(true);
  };

  const openEditModal = (b: Branch) => {
    setEditingBranch(b);
    setName(b.name);
    setAddress(b.address);
    setPhone(b.phone);
    setOpenTime(b.workingHours?.open || '09:00');
    setCloseTime(b.workingHours?.close || '21:00');
    setIsActive(b.isActive);
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !address.trim() || !phone.trim()) {
      setErrorMsg('Name, address, and phone number are required.');
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    try {
      const payload = {
        name,
        address,
        phone,
        workingHours: { open: openTime, close: closeTime },
        isActive,
      };

      if (editingBranch) {
        await api.put(`/branches/${editingBranch._id}`, payload);
      } else {
        await api.post('/branches', payload);
      }
      setModalOpen(false);
      fetchBranches();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to save branch.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (b: Branch) => {
    if (!window.confirm(`Deactivate branch "${b.name}"? Active stock records will be preserved.`)) {
      return;
    }
    try {
      await api.delete(`/branches/${b._id}`);
      fetchBranches();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to deactivate branch.');
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E0E0E0] gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-[#888888] font-bold">
            Physical Network
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#111111]">
            Retail Boutiques & Warehouses
          </h1>
          <p className="text-xs text-[#666666] font-light mt-0.5">
            Configure brick-and-mortar boutique locations, working schedules, and contact lines.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-wider font-semibold hover:bg-[#C5A46D] hover:text-black transition flex items-center space-x-1.5"
        >
          <Plus size={16} />
          <span>New Branch</span>
        </button>
      </div>

      {/* ── Table ── */}
      <div className="bg-white border border-[#E8E8E8] shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8F8F8] text-[#888888] uppercase tracking-wider text-[10px] border-b border-[#E8E8E8]">
            <tr>
              <th className="py-3 px-4 font-semibold">Boutique Name</th>
              <th className="py-3 px-4 font-semibold">Street Address</th>
              <th className="py-3 px-4 font-semibold">Phone Contact</th>
              <th className="py-3 px-4 font-semibold">Working Hours</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0F0F0]">
            {loading ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-neutral-400">
                  Loading branches...
                </td>
              </tr>
            ) : branches.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-10 text-neutral-400">
                  No retail branches registered.
                </td>
              </tr>
            ) : (
              branches.map((b) => (
                <tr key={b._id} className="hover:bg-neutral-50 transition">
                  <td className="py-3.5 px-4 font-semibold text-[#111111] flex items-center space-x-2">
                    <Store size={15} className="text-[#C5A46D]" />
                    <span>{b.name}</span>
                  </td>
                  <td className="py-3.5 px-4 text-[#555555]">{b.address}</td>
                  <td className="py-3.5 px-4 font-mono text-neutral-600">{b.phone}</td>
                  <td className="py-3.5 px-4 text-[#666666] font-mono text-[11px]">
                    {b.workingHours?.open || '09:00'} - {b.workingHours?.close || '21:00'}
                  </td>
                  <td className="py-3.5 px-4">
                    {b.isActive ? (
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase tracking-wider border border-emerald-200">
                        Operational
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-neutral-100 text-neutral-500 text-[10px] font-bold uppercase tracking-wider">
                        Closed
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button
                      onClick={() => openEditModal(b)}
                      className="p-1.5 text-neutral-600 hover:text-black hover:bg-neutral-100 transition"
                      title="Edit Branch"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(b)}
                      className="p-1.5 text-neutral-600 hover:text-red-600 hover:bg-red-50 transition"
                      title="Deactivate Branch"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── Modal ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-white border border-[#E8E8E8] shadow-2xl p-6 sm:p-8 space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-[#F0F0F0]">
              <h2 className="font-serif text-xl font-bold text-[#111111]">
                {editingBranch ? 'Edit Retail Boutique' : 'Register New Boutique'}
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

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                  Boutique Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. StyleStore Mirzo Ulug'bek"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tashkent, Mustaqillik shoh ko'chasi 15"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                  Direct Phone *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+998 90 123 45 67"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Opening Hour
                  </label>
                  <input
                    type="time"
                    value={openTime}
                    onChange={(e) => setOpenTime(e.target.value)}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Closing Hour
                  </label>
                  <input
                    type="time"
                    value={closeTime}
                    onChange={(e) => setCloseTime(e.target.value)}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs"
                  />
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
                  <span>Operational & Available for In-Store Pickup</span>
                </label>
              </div>

              <div className="pt-4 border-t border-[#F0F0F0] flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-6 py-2 border border-[#CCCCCC] text-xs uppercase tracking-wider font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 bg-[#111111] text-white text-xs uppercase tracking-widest font-semibold hover:bg-[#C5A46D] hover:text-black transition"
                >
                  {saving ? 'Saving...' : editingBranch ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
