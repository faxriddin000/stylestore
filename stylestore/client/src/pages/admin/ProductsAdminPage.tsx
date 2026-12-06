import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  X,
  Check,
  AlertCircle,
  Filter,
  Image as ImageIcon,
} from 'lucide-react';
import api from '../../services/api';
import { Product, Category, Variant } from '../../types';

export const ProductsAdminPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterActive, setFilterActive] = useState('all');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [brand, setBrand] = useState('StyleStore Original');
  const [categoryId, setCategoryId] = useState('');
  const [gender, setGender] = useState<'men' | 'women' | 'unisex' | 'kids'>('unisex');
  const [season, setSeason] = useState<'spring' | 'summer' | 'autumn' | 'winter' | 'all-season'>('all-season');
  const [price, setPrice] = useState<number>(189000);
  const [discountPrice, setDiscountPrice] = useState<number | ''>('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);

  // Dynamic Image URLs
  const [images, setImages] = useState<string[]>(['']);

  // Dynamic Variants: [{ color, size, sku }]
  const [variants, setVariants] = useState<Variant[]>([
    { color: 'Black', size: 'M', sku: '' },
  ]);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get(`/products?active=all&limit=50&search=${encodeURIComponent(search)}`),
        api.get('/categories?active=all'),
      ]);
      if (prodRes.data.success) setProducts(prodRes.data.data);
      if (catRes.data.success) setCategories(catRes.data.data);
    } catch (err) {
      console.error('Failed to load products', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setName('');
    setSku(`SKU-${Date.now().toString().slice(-6)}`);
    setBrand('StyleStore Original');
    setCategoryId(categories[0]?._id || '');
    setGender('unisex');
    setSeason('all-season');
    setPrice(199000);
    setDiscountPrice('');
    setDescription('');
    setIsActive(true);
    setImages(['https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800']);
    setVariants([
      { color: 'Black', size: 'M', sku: `SKU-${Date.now().toString().slice(-6)}-BK-M` },
      { color: 'White', size: 'L', sku: `SKU-${Date.now().toString().slice(-6)}-WH-L` },
    ]);
    setErrorMsg(null);
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setSku(p.sku);
    setBrand(p.brand);
    setCategoryId(typeof p.categoryId === 'string' ? p.categoryId : p.categoryId._id);
    setGender(p.gender);
    setSeason(p.season);
    setPrice(p.price);
    setDiscountPrice(p.discountPrice || '');
    setDescription(p.description);
    setIsActive(p.isActive);
    setImages(p.images.length > 0 ? p.images : ['']);
    setVariants(
      p.variants.length > 0
        ? p.variants
        : [{ color: 'Black', size: 'M', sku: `${p.sku}-BK-M` }]
    );
    setErrorMsg(null);
    setModalOpen(true);
  };

  const handleAddImage = () => {
    setImages([...images, '']);
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleAddVariant = () => {
    const nextSku = sku ? `${sku}-${variants.length + 1}` : `VAR-${Date.now().toString().slice(-4)}`;
    setVariants([...variants, { color: 'Black', size: 'M', sku: nextSku }]);
  };

  const handleRemoveVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name || !sku || !categoryId || price <= 0) {
      setErrorMsg('Name, SKU, category, and a positive price are required.');
      return;
    }

    if (variants.length === 0) {
      setErrorMsg('Product must contain at least one color/size variant.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name,
        sku,
        brand,
        categoryId,
        gender,
        season,
        price,
        discountPrice: discountPrice !== '' ? Number(discountPrice) : null,
        description,
        isActive,
        images: images.filter((img) => img.trim().length > 0),
        variants,
      };

      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, payload);
      } else {
        await api.post('/products', payload);
      }

      setModalOpen(false);
      fetchProducts();
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleSoftDelete = async (product: Product) => {
    if (
      !window.confirm(
        `Are you sure you want to deactivate "${product.name}"? Past orders will remain intact, but it will be hidden from customer catalog.`
      )
    ) {
      return;
    }

    try {
      await api.delete(`/products/${product._id}`);
      fetchProducts();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to deactivate product.');
    }
  };

  const filteredProducts = products.filter((p) => {
    if (filterCategory) {
      const cId = typeof p.categoryId === 'string' ? p.categoryId : p.categoryId?._id;
      if (cId !== filterCategory) return false;
    }
    if (filterActive === 'active' && !p.isActive) return false;
    if (filterActive === 'inactive' && p.isActive) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E0E0E0] gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-[#888888] font-bold">
            Catalog Inventory
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#111111]">
            Product Management
          </h1>
          <p className="text-xs text-[#666666] font-light mt-0.5">
            Create, edit variants, manage imagery, and toggle catalog visibility.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-wider font-semibold hover:bg-[#C5A46D] hover:text-black transition flex items-center space-x-1.5 shadow-sm"
        >
          <Plus size={16} />
          <span>New Product</span>
        </button>
      </div>

      {/* ── Filters Bar ── */}
      <div className="bg-white border border-[#E8E8E8] p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            placeholder="Search by product name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#F8F8F8] border border-[#CCCCCC] pl-9 pr-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#C5A46D]"
          />
          <Search size={14} className="absolute left-3 top-2.5 text-neutral-400" />
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="bg-[#F8F8F8] border border-[#CCCCCC] px-3 py-2 text-xs"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={filterActive}
            onChange={(e) => setFilterActive(e.target.value)}
            className="bg-[#F8F8F8] border border-[#CCCCCC] px-3 py-2 text-xs"
          >
            <option value="all">Status: All</option>
            <option value="active">Active Only</option>
            <option value="inactive">Archived Only</option>
          </select>
        </div>
      </div>

      {/* ── Products Table ── */}
      <div className="bg-white border border-[#E8E8E8] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F8F8] text-[#888888] uppercase tracking-wider text-[10px] border-b border-[#E8E8E8]">
              <tr>
                <th className="py-3 px-4 font-semibold">Garment / Brand</th>
                <th className="py-3 px-4 font-semibold">SKU</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Variants</th>
                <th className="py-3 px-4 font-semibold">Price (UZS)</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F0]">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-xs text-neutral-400">
                    Loading products catalog...
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-10 text-xs text-neutral-400">
                    No products found matching filters.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const catName =
                    typeof p.categoryId === 'object' && p.categoryId !== null
                      ? (p.categoryId as any).name
                      : 'Unassigned';

                  return (
                    <tr key={p._id} className="hover:bg-neutral-50 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <img
                            src={p.images[0] || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=100'}
                            alt={p.name}
                            className="w-10 h-12 object-cover bg-neutral-100 flex-shrink-0"
                          />
                          <div>
                            <span className="font-semibold text-[#111111] block">
                              {p.name}
                            </span>
                            <span className="text-[10px] uppercase tracking-wider text-[#888888]">
                              {p.brand} • {p.gender}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono font-medium text-neutral-600">
                        {p.sku}
                      </td>
                      <td className="py-3 px-4 text-[#555555]">{catName}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 bg-neutral-100 text-neutral-700 font-mono text-[11px]">
                          {p.variants?.length || 0} variants
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <span className="font-bold text-[#111111]">
                            {(p.discountPrice || p.price).toLocaleString()}
                          </span>
                          {p.discountPrice && (
                            <span className="text-[10px] text-neutral-400 line-through block">
                              {p.price.toLocaleString()}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {p.isActive ? (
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
                          onClick={() => openEditModal(p)}
                          className="p-1.5 text-neutral-600 hover:text-black hover:bg-neutral-100 transition"
                          title="Edit Product"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleSoftDelete(p)}
                          className="p-1.5 text-neutral-600 hover:text-red-600 hover:bg-red-50 transition"
                          title="Deactivate (Soft Delete)"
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
      </div>

      {/* ── Create / Edit Modal ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-3xl bg-white border border-[#E8E8E8] shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-6 animate-in fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-[#F0F0F0]">
              <h2 className="font-serif text-xl font-bold text-[#111111]">
                {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Create New Product'}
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

            <form onSubmit={handleSaveProduct} className="space-y-6">
              {/* General Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    SKU Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111] font-mono"
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Brand *
                  </label>
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Category *
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Base Price (UZS) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Discount Price (Optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="Leave empty if none"
                    value={discountPrice}
                    onChange={(e) =>
                      setDiscountPrice(e.target.value === '' ? '' : Number(e.target.value))
                    }
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Gender
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                  >
                    <option value="unisex">Unisex</option>
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                    <option value="kids">Kids</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Season
                  </label>
                  <select
                    value={season}
                    onChange={(e) => setSeason(e.target.value as any)}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                  >
                    <option value="all-season">All Season</option>
                    <option value="spring">Spring</option>
                    <option value="summer">Summer</option>
                    <option value="autumn">Autumn</option>
                    <option value="winter">Winter</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                  Product Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                />
              </div>

              {/* ── Dynamic Image URLs ── */}
              <div className="pt-4 border-t border-[#F0F0F0] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] uppercase tracking-wider font-bold text-[#111111]">
                    Image URLs ({images.length})
                  </label>
                  <button
                    type="button"
                    onClick={handleAddImage}
                    className="text-xs text-[#C5A46D] hover:underline font-semibold"
                  >
                    + Add Image URL
                  </button>
                </div>

                <div className="space-y-2">
                  {images.map((imgUrl, i) => (
                    <div key={i} className="flex items-center space-x-2">
                      <input
                        type="url"
                        placeholder="https://images.unsplash.com/..."
                        value={imgUrl}
                        onChange={(e) => {
                          const updated = [...images];
                          updated[i] = e.target.value;
                          setImages(updated);
                        }}
                        className="flex-1 bg-[#F8F8F8] border border-[#CCCCCC] p-2 text-xs"
                      />
                      {images.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(i)}
                          className="p-2 text-red-500 hover:text-red-700"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* ── Dynamic Color & Size Variant Builder ── */}
              <div className="pt-4 border-t border-[#F0F0F0] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] uppercase tracking-wider font-bold text-[#111111]">
                    Variants Matrix ({variants.length})
                  </label>
                  <button
                    type="button"
                    onClick={handleAddVariant}
                    className="text-xs text-[#C5A46D] hover:underline font-semibold"
                  >
                    + Add Color/Size Variant
                  </button>
                </div>

                <div className="space-y-2.5">
                  {variants.map((v, i) => (
                    <div
                      key={i}
                      className="p-3 bg-[#F8F8F8] border border-[#E5E5E5] flex items-center space-x-3"
                    >
                      <div className="w-1/3">
                        <input
                          type="text"
                          required
                          placeholder="Color (e.g. Navy)"
                          value={v.color}
                          onChange={(e) => {
                            const updated = [...variants];
                            updated[i].color = e.target.value;
                            setVariants(updated);
                          }}
                          className="w-full bg-white border border-[#CCCCCC] p-2 text-xs"
                        />
                      </div>
                      <div className="w-1/4">
                        <input
                          type="text"
                          required
                          placeholder="Size (e.g. L, 32)"
                          value={v.size}
                          onChange={(e) => {
                            const updated = [...variants];
                            updated[i].size = e.target.value;
                            setVariants(updated);
                          }}
                          className="w-full bg-white border border-[#CCCCCC] p-2 text-xs"
                        />
                      </div>
                      <div className="flex-1">
                        <input
                          type="text"
                          required
                          placeholder="Variant SKU"
                          value={v.sku}
                          onChange={(e) => {
                            const updated = [...variants];
                            updated[i].sku = e.target.value;
                            setVariants(updated);
                          }}
                          className="w-full bg-white border border-[#CCCCCC] p-2 text-xs font-mono"
                        />
                      </div>
                      {variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveVariant(i)}
                          className="p-1.5 text-red-500 hover:text-red-700"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Status checkbox */}
              <div className="pt-2">
                <label className="flex items-center space-x-2 text-xs text-[#111111] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="text-[#C5A46D] focus:ring-0"
                  />
                  <span className="font-medium">Active in Public Storefront</span>
                </label>
              </div>

              {/* Buttons */}
              <div className="pt-4 border-t border-[#F0F0F0] flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-6 py-2.5 border border-[#CCCCCC] text-xs uppercase tracking-wider font-semibold hover:border-black"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-8 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-widest font-semibold hover:bg-[#C5A46D] hover:text-black transition disabled:opacity-40"
                >
                  {saving ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
