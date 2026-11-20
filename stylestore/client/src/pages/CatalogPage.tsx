import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Filter,
  X,
  ChevronDown,
  RotateCcw,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import api from '../services/api';
import { Product, Category } from '../types';
import { ProductCard } from '../components/common/ProductCard';
import { CatalogSkeleton } from '../components/common/Skeleton';
import { ScrollReveal } from '../components/common/ScrollReveal';

export const CatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Active filter state derived from URL or local
  const currentPage = parseInt(searchParams.get('page') || '1', 10);
  const currentSearch = searchParams.get('search') || '';
  const currentCategory = searchParams.get('category') || '';
  const currentGender = searchParams.get('gender') || '';
  const currentSeason = searchParams.get('season') || '';
  const currentBrand = searchParams.get('brand') || '';
  const currentColor = searchParams.get('color') || '';
  const currentSize = searchParams.get('size') || '';
  const currentMinPrice = searchParams.get('minPrice') || '';
  const currentMaxPrice = searchParams.get('maxPrice') || '';
  const currentSort = searchParams.get('sort') || 'newest';
  const currentDiscount = searchParams.get('discount') === 'true';
  const currentInStock = searchParams.get('inStock') === 'true';

  // Fetch categories once
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/categories');
        if (res.data.success) {
          setCategories(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    };
    fetchCategories();
  }, []);

  // Fetch products when searchParams change
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const query = searchParams.toString();
        const res = await api.get(`/products?${query}&limit=12`);
        if (res.data.success) {
          setProducts(res.data.data);
          setTotal(res.data.total);
          setTotalPages(res.data.pages || 1);
        }
      } catch (err) {
        console.error('Failed to fetch products', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [searchParams]);

  const updateFilter = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (value === null || value === '' || value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    next.set('page', '1'); // Reset to page 1 on filter change
    setSearchParams(next);
  };

  const resetAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const brands = [
    'StyleStore Original',
    'Urban Style',
    'Bella Fashion',
    'DenimCo',
    'NordWear',
    'StepUp',
  ];

  const colors = [
    'White',
    'Black',
    'Navy',
    'Blue',
    'Dark Blue',
    'Light Blue',
    'Pink',
    'Beige',
    'Brown',
    'Olive',
    'Red',
    'Grey',
  ];

  const sizes = ['S', 'M', 'L', 'XL', '30', '32', '34', '38', '39', '40', '41', '42', '43', 'One Size'];

  const hasActiveFilters =
    Boolean(currentSearch ||
    currentCategory ||
    currentGender ||
    currentSeason ||
    currentBrand ||
    currentColor ||
    currentSize ||
    currentMinPrice ||
    currentMaxPrice ||
    currentDiscount ||
    currentInStock);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* ── Page Header & Breadcrumbs ── */}
      <div className="mb-8">
        <div className="text-[11px] uppercase tracking-widest text-[#7A6A58] mb-1 font-nav">
          Home / Collections
        </div>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-[#DFD3C3] pb-6">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#231C16]">
              Catalog & Collections
            </h1>
            <p className="text-xs text-[#7A6A58] mt-1.5 font-light">
              Showing {products.length} of {total} haute couture and everyday pieces
            </p>
          </div>

          {/* Top Sort Controls */}
          <div className="mt-4 sm:mt-0 flex items-center space-x-3">
            {/* Mobile Filter Toggle Button */}
            <button
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden flex items-center space-x-2 px-4 py-2 border border-[#231C16] text-xs uppercase tracking-wider font-semibold text-[#231C16] bg-[#F7F2EB]"
            >
              <SlidersHorizontal size={14} />
              <span>Filter ({hasActiveFilters ? 'Active' : 'All'})</span>
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center space-x-2">
              <span className="text-[11px] uppercase tracking-wider text-[#7A6A58] hidden sm:inline font-nav">
                Sort by:
              </span>
              <select
                value={currentSort}
                onChange={(e) => updateFilter('sort', e.target.value)}
                className="bg-[#F7F2EB] border border-[#DFD3C3] px-3 py-2 text-xs focus:outline-none focus:border-[#8C6239] text-[#231C16] uppercase tracking-wider font-medium"
              >
                <option value="newest">Newest Arrivals</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="best-selling">Best Sellers</option>
                <option value="top-rated">Top Rated</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Layout: Sidebar Filters + Products Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* ── Desktop Filters Sidebar ── */}
        <aside className="hidden lg:block space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-[#DFD3C3]">
            <span className="text-xs font-bold uppercase tracking-widest text-[#231C16] flex items-center space-x-2 font-nav">
              <Filter size={14} />
              <span>Filter Options</span>
            </span>
            {hasActiveFilters && (
              <button
                onClick={resetAllFilters}
                className="text-[11px] text-[#8C6239] hover:underline flex items-center space-x-1 font-nav"
              >
                <RotateCcw size={12} />
                <span>Reset All</span>
              </button>
            )}
          </div>

          {/* Search Input Filter */}
          <div>
            <label className="text-[11px] uppercase tracking-wider font-semibold text-[#231C16] block mb-2 font-nav">
              Keyword Search
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Product or SKU..."
                value={currentSearch}
                onChange={(e) => updateFilter('search', e.target.value)}
                className="w-full bg-[#F7F2EB] border border-[#DFD3C3] px-3 py-2 text-xs text-[#231C16] placeholder-[#7A6A58] focus:outline-none focus:border-[#8C6239]"
              />
              {currentSearch && (
                <button
                  onClick={() => updateFilter('search', null)}
                  className="absolute right-2.5 top-2.5 text-[#7A6A58] hover:text-[#231C16]"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Quick Toggles: On Sale & In Stock */}
          <div className="space-y-2 pt-2 border-t border-[#DFD3C3]">
            <label className="flex items-center space-x-2 cursor-pointer text-xs text-[#231C16]">
              <input
                type="checkbox"
                checked={currentDiscount}
                onChange={(e) => updateFilter('discount', e.target.checked ? 'true' : null)}
                className="rounded-none border-[#DFD3C3] text-[#8C6239] focus:ring-0"
              />
              <span className="font-semibold text-[#8C6239]">Special Offers & Sales Only</span>
            </label>

            <label className="flex items-center space-x-2 cursor-pointer text-xs text-[#231C16]">
              <input
                type="checkbox"
                checked={currentInStock}
                onChange={(e) => updateFilter('inStock', e.target.checked ? 'true' : null)}
                className="rounded-none border-[#DFD3C3] text-[#8C6239] focus:ring-0"
              />
              <span>In Stock Only</span>
            </label>
          </div>

          {/* Category Filter */}
          <div className="pt-4 border-t border-[#F0F0F0]">
            <label className="text-[11px] uppercase tracking-wider font-semibold text-[#111111] block mb-2">
              Category
            </label>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              <button
                onClick={() => updateFilter('category', null)}
                className={`w-full text-left text-xs py-1 px-2 transition ${
                  !currentCategory ? 'bg-[#111111] text-white font-medium' : 'text-[#555555] hover:bg-neutral-100'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => updateFilter('category', cat.slug)}
                  className={`w-full text-left text-xs py-1 px-2 transition ${
                    currentCategory === cat.slug ? 'bg-[#111111] text-white font-medium' : 'text-[#555555] hover:bg-neutral-100'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Gender Filter */}
          <div className="pt-4 border-t border-[#F0F0F0]">
            <label className="text-[11px] uppercase tracking-wider font-semibold text-[#111111] block mb-2">
              Gender
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {['men', 'women', 'unisex', 'kids'].map((g) => (
                <button
                  key={g}
                  onClick={() => updateFilter('gender', currentGender === g ? null : g)}
                  className={`text-xs py-1.5 px-2 border uppercase tracking-wider transition ${
                    currentGender === g
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'border-[#E5E5E5] text-[#555555] hover:border-black'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="pt-4 border-t border-[#F0F0F0]">
            <label className="text-[11px] uppercase tracking-wider font-semibold text-[#111111] block mb-2">
              Price Range (UZS)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min UZS"
                value={currentMinPrice}
                onChange={(e) => updateFilter('minPrice', e.target.value)}
                className="bg-[#F8F8F8] border border-[#E5E5E5] px-2.5 py-1.5 text-xs text-[#111111]"
              />
              <input
                type="number"
                placeholder="Max UZS"
                value={currentMaxPrice}
                onChange={(e) => updateFilter('maxPrice', e.target.value)}
                className="bg-[#F8F8F8] border border-[#E5E5E5] px-2.5 py-1.5 text-xs text-[#111111]"
              />
            </div>
          </div>

          {/* Brand Filter */}
          <div className="pt-4 border-t border-[#F0F0F0]">
            <label className="text-[11px] uppercase tracking-wider font-semibold text-[#111111] block mb-2">
              Brand
            </label>
            <div className="space-y-1.5">
              {brands.map((b) => (
                <label key={b} className="flex items-center space-x-2 text-xs text-[#555555] cursor-pointer">
                  <input
                    type="radio"
                    name="brand"
                    checked={currentBrand.toLowerCase() === b.toLowerCase()}
                    onChange={() => updateFilter('brand', currentBrand.toLowerCase() === b.toLowerCase() ? null : b)}
                    onClick={() => {
                      if (currentBrand.toLowerCase() === b.toLowerCase()) {
                        updateFilter('brand', null);
                      }
                    }}
                    className="text-[#C5A46D] focus:ring-0"
                  />
                  <span>{b}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Color Filter */}
          <div className="pt-4 border-t border-[#F0F0F0]">
            <label className="text-[11px] uppercase tracking-wider font-semibold text-[#111111] block mb-2">
              Color
            </label>
            <div className="flex flex-wrap gap-1.5">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => updateFilter('color', currentColor.toLowerCase() === c.toLowerCase() ? null : c)}
                  className={`text-[11px] px-2.5 py-1 border transition ${
                    currentColor.toLowerCase() === c.toLowerCase()
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'border-[#E5E5E5] text-[#555555] hover:border-black'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Size Filter */}
          <div className="pt-4 border-t border-[#F0F0F0]">
            <label className="text-[11px] uppercase tracking-wider font-semibold text-[#111111] block mb-2">
              Size
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {sizes.map((s) => (
                <button
                  key={s}
                  onClick={() => updateFilter('size', currentSize.toLowerCase() === s.toLowerCase() ? null : s)}
                  className={`text-[11px] py-1 border text-center transition ${
                    currentSize.toLowerCase() === s.toLowerCase()
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'border-[#E5E5E5] text-[#555555] hover:border-black'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* ── Product Grid Section ── */}
        <main className="lg:col-span-3">
          {/* Active filter tags */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 mb-6 p-3 bg-white border border-[#E8E8E8]">
              <span className="text-[11px] uppercase tracking-wider text-[#888888] font-semibold mr-1">
                Active Filters:
              </span>
              {currentSearch && (
                <span className="inline-flex items-center space-x-1 bg-[#F0F0F0] text-xs px-2.5 py-1">
                  <span>Search: "{currentSearch}"</span>
                  <button onClick={() => updateFilter('search', null)}>
                    <X size={12} />
                  </button>
                </span>
              )}
              {currentCategory && (
                <span className="inline-flex items-center space-x-1 bg-[#F0F0F0] text-xs px-2.5 py-1">
                  <span>Category: {currentCategory}</span>
                  <button onClick={() => updateFilter('category', null)}>
                    <X size={12} />
                  </button>
                </span>
              )}
              {currentGender && (
                <span className="inline-flex items-center space-x-1 bg-[#F0F0F0] text-xs px-2.5 py-1 uppercase">
                  <span>{currentGender}</span>
                  <button onClick={() => updateFilter('gender', null)}>
                    <X size={12} />
                  </button>
                </span>
              )}
              {currentBrand && (
                <span className="inline-flex items-center space-x-1 bg-[#F0F0F0] text-xs px-2.5 py-1">
                  <span>{currentBrand}</span>
                  <button onClick={() => updateFilter('brand', null)}>
                    <X size={12} />
                  </button>
                </span>
              )}
              {currentColor && (
                <span className="inline-flex items-center space-x-1 bg-[#F0F0F0] text-xs px-2.5 py-1">
                  <span>Color: {currentColor}</span>
                  <button onClick={() => updateFilter('color', null)}>
                    <X size={12} />
                  </button>
                </span>
              )}
              {currentDiscount && (
                <span className="inline-flex items-center space-x-1 bg-amber-50 text-[#A3834D] text-xs px-2.5 py-1 font-semibold">
                  <span>On Sale</span>
                  <button onClick={() => updateFilter('discount', null)}>
                    <X size={12} />
                  </button>
                </span>
              )}
              <button
                onClick={resetAllFilters}
                className="text-[11px] uppercase tracking-wider text-[#8C6239] hover:underline font-bold ml-auto font-nav"
              >
                Clear All
              </button>
            </div>
          )}

          {/* Loading or Grid */}
          {loading ? (
            <CatalogSkeleton />
          ) : products.length === 0 ? (
            /* Empty State */
            <div className="bg-[#F7F2EB] border border-[#DFD3C3] p-12 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#EFE7DC] flex items-center justify-center text-[#7A6A58]">
                <Search size={24} />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#231C16]">
                No matching garments found
              </h3>
              <p className="text-xs text-[#7A6A58] max-w-sm mx-auto font-sans">
                We couldn't find any items matching your selected criteria. Try adjusting your filters or search keywords.
              </p>
              <div className="pt-2">
                <button
                  onClick={resetAllFilters}
                  className="px-6 py-2.5 bg-[#231C16] text-[#FAF6F0] text-xs uppercase tracking-widest font-semibold hover:bg-[#8C6239] transition font-nav"
                >
                  Reset All Filters
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {products.map((product, idx) => (
                <ScrollReveal key={product._id} direction="up" delayMs={(idx % 6) * 50}>
                  <ProductCard product={product} />
                </ScrollReveal>
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="mt-12 pt-6 border-t border-[#DFD3C3] flex items-center justify-between">
              <button
                disabled={currentPage <= 1}
                onClick={() => updateFilter('page', String(currentPage - 1))}
                className="flex items-center space-x-1 px-4 py-2 border border-[#DFD3C3] bg-[#F7F2EB] text-xs uppercase tracking-wider font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#8C6239] text-[#231C16] transition font-nav"
              >
                <ChevronLeft size={14} />
                <span>Previous</span>
              </button>

              <div className="flex items-center space-x-1 text-xs">
                {Array.from({ length: totalPages }).map((_, i) => {
                  const pNum = i + 1;
                  return (
                    <button
                      key={pNum}
                      onClick={() => updateFilter('page', String(pNum))}
                      className={`w-8 h-8 flex items-center justify-center font-medium transition ${
                        currentPage === pNum
                          ? 'bg-[#231C16] text-[#FAF6F0]'
                          : 'border border-[#DFD3C3] bg-[#F7F2EB] text-[#231C16] hover:border-[#8C6239]'
                      }`}
                    >
                      {pNum}
                    </button>
                  );
                })}
              </div>

              <button
                disabled={currentPage >= totalPages}
                onClick={() => updateFilter('page', String(currentPage + 1))}
                className="flex items-center space-x-1 px-4 py-2 border border-[#DFD3C3] bg-[#F7F2EB] text-xs uppercase tracking-wider font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#8C6239] text-[#231C16] transition font-nav"
              >
                <span>Next</span>
                <ChevronRight size={14} />
              </button>
            </div>
          )}
                    </button>
                  );
                })}
              </div>

              <button
                disabled={currentPage >= totalPages}
                onClick={() => updateFilter('page', String(currentPage + 1))}
                className="flex items-center space-x-1 px-4 py-2 border border-[#E5E5E5] text-xs uppercase tracking-wider font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:border-black transition"
              >
                <span>Next</span>
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </main>
      </div>

      {/* ── Mobile Filter Drawer ── */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="relative ml-auto w-full max-w-xs bg-white h-full shadow-2xl p-6 overflow-y-auto space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E8E8E8]">
              <span className="text-xs font-bold uppercase tracking-widest text-[#111111]">
                Filters
              </span>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="p-1 text-neutral-500 hover:text-black"
              >
                <X size={20} />
              </button>
            </div>

            {/* Mobile Categories */}
            <div>
              <label className="text-[11px] uppercase tracking-wider font-semibold block mb-2">
                Category
              </label>
              <select
                value={currentCategory}
                onChange={(e) => updateFilter('category', e.target.value)}
                className="w-full bg-[#F8F8F8] border border-[#E5E5E5] p-2 text-xs"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Mobile Gender */}
            <div>
              <label className="text-[11px] uppercase tracking-wider font-semibold block mb-2">
                Gender
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['men', 'women', 'unisex', 'kids'].map((g) => (
                  <button
                    key={g}
                    onClick={() => updateFilter('gender', currentGender === g ? null : g)}
                    className={`py-2 text-xs uppercase border ${
                      currentGender === g ? 'bg-black text-white' : 'border-[#E5E5E5]'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Mobile Special Offers */}
            <div className="pt-2">
              <label className="flex items-center space-x-2 text-xs text-[#C5A46D] font-semibold">
                <input
                  type="checkbox"
                  checked={currentDiscount}
                  onChange={(e) => updateFilter('discount', e.target.checked ? 'true' : null)}
                />
                <span>Special Offers Only</span>
              </label>
            </div>

            <div className="pt-6">
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-3 bg-[#111111] text-white text-xs uppercase tracking-widest font-semibold"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
