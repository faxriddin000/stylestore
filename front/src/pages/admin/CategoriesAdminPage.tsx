import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, FolderTree, Image as ImageIcon } from 'lucide-react';
import api from '../../services/api';
import { Category } from '../../types';

export const CategoriesAdminPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get('/categories?active=all');
      if (res.data.success) {
        setCategories(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load categories', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openCreateModal = () => {
    setEditingCategory(null);
    setName('');
    setImage('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800');
    setIsActive(true);
    setErrorMsg(null);
    setModalOpen(true);
  };

  const openEditModal = (c: Category) => {
    setEditingCategory(c);
    setName(c.name);
    setImage(c.image || '');
    setIsActive(c.isActive);
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Category title is required.');
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    try {
      if (editingCategory) {
        await api.put(`/categories/${editingCategory._id}`, { name, image, isActive });
      } else {
        await api.post('/categories', { name, image, isActive });
      }
      setModalOpen(false);
      fetchCategories();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c: Category) => {
    if (!window.confirm(`Deactivate category "${c.name}"? Products will remain intact.`)) {
      return;
    }
    try {
      await api.delete(`/categories/${c._id}`);
      fetchCategories();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to deactivate category.');
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E0E0E0] gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-[#888888] font-bold">
            Taxonomy Architecture
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#111111]">
            Categories Management
          </h1>
          <p className="text-xs text-[#666666] font-light mt-0.5">
            Organize catalog classifications, visual banner headers, and slugs.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-wider font-semibold hover:bg-[#C5A46D] hover:text-black transition flex items-center space-x-1.5"
        >
          <Plus size={16} />
          <span>New Category</span>
        </button>
      </div>

      {/* ── Table ── */}
      <div className="bg-white border border-[#E8E8E8] shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8F8F8] text-[#888888] uppercase tracking-wider text-[10px] border-b border-[#E8E8E8]">
            <tr>
              <th className="py-3 px-4 font-semibold">Category Name</th>
              <th className="py-3 px-4 font-semibold">URL Slug</th>
              <th className="py-3 px-4 font-semibold">Image Banner</th>
              <th className="py-3 px-4 font-semibold">Status</th>
              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0F0F0]">
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-10 text-neutral-400">
                  Loading categories...
                </td>
              </tr>
            ) : categories.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-10 text-neutral-400">
                  No categories created yet.
                </td>
              </tr>
            ) : (
              categories.map((c) => (
                <tr key={c._id} className="hover:bg-neutral-50 transition">
                  <td className="py-3 px-4 font-semibold text-[#111111]">{c.name}</td>
                  <td className="py-3 px-4 font-mono text-neutral-500">/{c.slug}</td>
                  <td className="py-3 px-4">
                    {c.image ? (
                      <img
                        src={c.image}
                        alt={c.name}
                        className="w-12 h-8 object-cover bg-neutral-100 border border-[#E5E5E5]"
                      />
                    ) : (
                      <span className="text-neutral-400">No image</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {c.isActive ? (
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase tracking-wider border border-emerald-200">
                        Active
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-neutral-100 text-neutral-600 text-[10px] font-bold uppercase tracking-wider">
                        Archived
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => openEditModal(c)}
                      className="p-1.5 text-neutral-600 hover:text-black hover:bg-neutral-100 transition"
                      title="Edit Category"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(c)}
                      className="p-1.5 text-neutral-600 hover:text-red-600 hover:bg-red-50 transition"
                      title="Deactivate Category"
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
                {editingCategory ? 'Edit Category' : 'Create Category'}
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
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Evening Gowns & Tuxedos"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                  Cover Image URL
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                />
              </div>

              <div className="pt-2">
                <label className="flex items-center space-x-2 text-xs text-[#111111] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="text-[#C5A46D] focus:ring-0"
                  />
                  <span>Active in Storefront Navigation</span>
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
                  {saving ? 'Saving...' : editingCategory ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
