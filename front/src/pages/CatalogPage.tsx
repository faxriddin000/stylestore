import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Filter,
  X,
  RotateCcw,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  Tag,
  Sparkles,
} from 'lucide-react';
import api from '../services/api';
import { Product, Category } from '../types';
import { ProductCard } from '../components/common/ProductCard';
import { ProductCardSkeleton } from '../components/common/Skeleton';
import { ScrollReveal } from '../components/common/ScrollReveal';
import { useLanguage } from '../context/LanguageContext';

const COLOR_SWATCHES: Record<string, string> = {
  White: '#D2CF9A',
  Black: '#1B2113',
  Navy: '#1F2A38',
  Blue: '#2C3E50',
  'Dark Blue': '#192433',
  'Light Blue': '#5C748A',
  Pink: '#A68285',
  Beige: '#B5AE74',
  Brown: '#3E341F',
  Olive: '#323D25',
  Red: '#661F25',
  Grey: '#3A442E',
};

const PRICE_PRESETS = [
  { label: '< 200k', min: '', max: '200000' },
  { label: '200k - 400k', min: '200000', max: '400000' },
  { label: '400k - 800k', min: '400000', max: '800000' },
  { label: '> 800k', min: '800000', max: '' },
];

export const CatalogPage: React.FC = () => {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  // Local price input state for popover
  const [tempMinPrice, setTempMinPrice] = useState('');
  const [tempMaxPrice, setTempMaxPrice] = useState('');

  // Active filter state derived from URL
  const currentPage = parseInt(searchParams.get('page') || '1', 10);
  const currentSearch = searchParams.get('search') || '';
  const currentCategory = searchParams.get('category') || '';
  const currentGender = searchParams.get('gender') || '';
  const currentBrand = searchParams.get('brand') || '';
  const currentColor = searchParams.get('color') || '';
  const currentSize = searchParams.get('size') || '';
  const currentMinPrice = searchParams.get('minPrice') || '';
  const currentMaxPrice = searchParams.get('maxPrice') || '';
  const currentSort = searchParams.get('sort') || 'newest';
  const currentDiscount = searchParams.get('discount') === 'true';
  const currentInStock = searchParams.get('inStock') === 'true';

  // Synchronize temp price inputs with URL
  useEffect(() => {
    setTempMinPrice(currentMinPrice);
    setTempMaxPrice(currentMaxPrice);
  }, [currentMinPrice, currentMaxPrice]);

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
    next.set('page', '1');
    setSearchParams(next);
  };

  const updateMultipleFilters = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === '' || value === 'all') {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    });
    next.set('page', '1');
    setSearchParams(next);
  };

  const resetAllFilters = () => {
    setSearchParams(new URLSearchParams());
    setOpenDropdown(null);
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

  const hasActiveFilters = Boolean(
    currentSearch ||
      currentCategory ||
      currentGender ||
      currentBrand ||
      currentColor ||
      currentSize ||
      currentMinPrice ||
      currentMaxPrice ||
      currentDiscount ||
      currentInStock
  );

  const activeFilterCount = [
    currentSearch,
    currentCategory,
    currentGender,
    currentBrand,
    currentColor,
    currentSize,
    currentMinPrice || currentMaxPrice,
    currentDiscount,
    currentInStock,
  ].filter(Boolean).length;

  const currentCategoryObj = categories.find((c) => c.slug === currentCategory);

  return (
    <div className="bg-[#D2CF9A] min-h-screen py-8 sm:py-12">
      {/* Invisible backdrop to dismiss open dropdown popovers */}
      {openDropdown && (
        <div
          className="fixed inset-0 z-20"
          onClick={() => setOpenDropdown(null)}
          aria-hidden="true"
        />
      )}

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-12">
        {/* ── Page Header & Breadcrumbs ── */}
        <div className="mb-6">
          <div className="text-[11px] uppercase tracking-widest text-[#9A7E3B] mb-1.5 font-nav font-bold">
            {t('catalog_home')} / {t('catalog_collections')}
            {currentCategoryObj ? ` / ${currentCategoryObj.name}` : ''}
          </div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-[#28301C]/20 pb-5">
            <div>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#28301C] tracking-tight">
                {currentCategoryObj ? currentCategoryObj.name : t('catalog_title')}
              </h1>
              <p className="text-xs sm:text-sm text-[#28301C]/80 mt-1.5 font-light">
                {total} {t('catalog_showing_count')}
              </p>
            </div>

            {/* Mobile Filter Toggle Button */}
            <div className="mt-4 sm:mt-0 flex lg:hidden items-center space-x-3">
              <button
                onClick={() => setMobileFilterOpen(true)}
                className="inline-flex items-center space-x-2 px-5 py-2.5 bg-[#323D25] text-[#D2CF9A] border border-[#9A7E3B]/50 shadow-md text-xs font-nav font-semibold uppercase tracking-wider"
              >
                <SlidersHorizontal size={14} className="text-[#9A7E3B]" />
                <span>
                  {t('catalog_filter_btn')} {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* ── Modern Horizontal Filter Toolbar ── */}
        <div className="relative z-30 mb-7 bg-[#323D25] border border-[#9A7E3B]/40 shadow-xl">
          {/* 1. Top Row: Scrollable Luxury Category Pills */}
          <div className="px-4 sm:px-6 py-3 border-b border-[#28301C] flex items-center space-x-2.5 overflow-x-auto no-scrollbar">
            {/* "All" Category Pill */}
            <button
              onClick={() => updateFilter('category', null)}
              className={`flex-shrink-0 px-4 py-1.5 text-xs uppercase font-nav tracking-wider transition-all duration-300 border ${
                !currentCategory
                  ? 'bg-[#9A7E3B] text-[#28301C] font-bold border-[#9A7E3B] shadow-sm'
                  : 'bg-[#28301C] text-[#D2CF9A]/85 hover:text-[#9A7E3B] border-[#D2CF9A]/20 hover:border-[#9A7E3B]/60'
              }`}
            >
              {t('catalog_all')}
            </button>

            {/* Dynamic Category Pills */}
            {categories.map((cat) => {
              const isActive = currentCategory === cat.slug;
              return (
                <button
                  key={cat._id}
                  onClick={() => updateFilter('category', isActive ? null : cat.slug)}
                  className={`flex-shrink-0 px-4 py-1.5 text-xs uppercase font-nav tracking-wider transition-all duration-300 border ${
                    isActive
                      ? 'bg-[#9A7E3B] text-[#28301C] font-bold border-[#9A7E3B] shadow-sm'
                      : 'bg-[#28301C] text-[#D2CF9A]/85 hover:text-[#9A7E3B] border-[#D2CF9A]/20 hover:border-[#9A7E3B]/60'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          {/* 2. Second Row: Interactive Filter Popovers & Search Toolbar */}
          <div className="px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            {/* Left: Filter Popover Buttons */}
            <div className="flex flex-wrap items-center gap-2 relative z-30">
              {/* GENDER POPOVER */}
              <div className="relative">
                <button
                  onClick={() => setOpenDropdown(openDropdown === 'gender' ? null : 'gender')}
                  className={`inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-nav uppercase tracking-wider border transition-colors ${
                    currentGender
                      ? 'bg-[#9A7E3B] text-[#28301C] font-bold border-[#9A7E3B]'
                      : 'bg-[#28301C] text-[#D2CF9A] border-[#D2CF9A]/25 hover:border-[#9A7E3B]'
                  }`}
                >
                  <span>
                    {t('catalog_filter_gender')}
                    {currentGender ? `: ${currentGender.toUpperCase()}` : ''}
                  </span>
                  <ChevronDown size={13} className={openDropdown === 'gender' ? 'rotate-180 transition-transform' : 'transition-transform'} />
                </button>

                {openDropdown === 'gender' && (
                  <div className="absolute left-0 mt-2 w-44 bg-[#323D25] border border-[#9A7E3B] shadow-2xl p-2 z-40 space-y-1">
                    {[
                      { key: 'all', label: t('gender_all') },
                      { key: 'men', label: t('gender_men') },
                      { key: 'women', label: t('gender_women') },
                      { key: 'unisex', label: t('gender_unisex') },
                    ].map((g) => (
                      <button
                        key={g.key}
                        onClick={() => {
                          updateFilter('gender', g.key === 'all' ? null : g.key);
                          setOpenDropdown(null);
                        }}
                        className={`w-full text-left px-3 py-1.5 text-xs font-nav uppercase tracking-wider flex items-center justify-between transition ${
                          (g.key === 'all' && !currentGender) || currentGender === g.key
                            ? 'bg-[#9A7E3B] text-[#28301C] font-bold'
                            : 'text-[#D2CF9A] hover:bg-[#28301C]'
                        }`}
                      >
                        <span>{g.label}</span>
                        {((g.key === 'all' && !currentGender) || currentGender === g.key) && (
                          <Check size={13} />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* PRICE RANGE POPOVER */}
              <div className="relative">
                <button
                  onClick={() => setOpenDropdown(openDropdown === 'price' ? null : 'price')}
                  className={`inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-nav uppercase tracking-wider border transition-colors ${
                    currentMinPrice || currentMaxPrice
                      ? 'bg-[#9A7E3B] text-[#28301C] font-bold border-[#9A7E3B]'
                      : 'bg-[#28301C] text-[#D2CF9A] border-[#D2CF9A]/25 hover:border-[#9A7E3B]'
                  }`}
                >
                  <span>
                    {t('catalog_filter_price')}
                    {currentMinPrice || currentMaxPrice ? ' ✓' : ''}
                  </span>
                  <ChevronDown size={13} className={openDropdown === 'price' ? 'rotate-180 transition-transform' : 'transition-transform'} />
                </button>

                {openDropdown === 'price' && (
                  <div className="absolute left-0 mt-2 w-64 bg-[#323D25] border border-[#9A7E3B] shadow-2xl p-4 z-40 space-y-3">
                    <span className="text-[11px] uppercase tracking-wider font-nav font-bold text-[#9A7E3B] block">
                      {t('catalog_filter_price')} (UZS)
                    </span>

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        placeholder={t('catalog_min_price')}
                        value={tempMinPrice}
                        onChange={(e) => setTempMinPrice(e.target.value)}
                        className="w-full bg-[#28301C] border border-[#D2CF9A]/30 p-2 text-xs text-[#D2CF9A] focus:outline-none focus:border-[#9A7E3B]"
                      />
                      <input
                        type="number"
                        placeholder={t('catalog_max_price')}
                        value={tempMaxPrice}
                        onChange={(e) => setTempMaxPrice(e.target.value)}
                        className="w-full bg-[#28301C] border border-[#D2CF9A]/30 p-2 text-xs text-[#D2CF9A] focus:outline-none focus:border-[#9A7E3B]"
                      />
                    </div>

                    {/* Presets */}
                    <div className="grid grid-cols-2 gap-1.5">
                      {PRICE_PRESETS.map((p, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            setTempMinPrice(p.min);
                            setTempMaxPrice(p.max);
                          }}
                          className="text-[10px] py-1 px-1.5 bg-[#28301C] text-[#D2CF9A] hover:bg-[#9A7E3B] hover:text-[#28301C] border border-[#28301C] transition font-nav"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#28301C]">
                      <button
                        type="button"
                        onClick={() => {
                          setTempMinPrice('');
                          setTempMaxPrice('');
                          updateMultipleFilters({ minPrice: null, maxPrice: null });
                          setOpenDropdown(null);
                        }}
                        className="text-[11px] text-[#D2CF9A]/70 hover:text-[#9A7E3B] underline font-nav"
                      >
                        {t('catalog_clear_all')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateMultipleFilters({
                            minPrice: tempMinPrice || null,
                            maxPrice: tempMaxPrice || null,
                          });
                          setOpenDropdown(null);
                        }}
                        className="px-4 py-1.5 bg-[#9A7E3B] text-[#28301C] text-xs font-nav font-bold uppercase"
                      >
                        {t('catalog_apply')}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* BRAND POPOVER */}
              <div className="relative">
                <button
                  onClick={() => setOpenDropdown(openDropdown === 'brand' ? null : 'brand')}
                  className={`inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-nav uppercase tracking-wider border transition-colors ${
                    currentBrand
                      ? 'bg-[#9A7E3B] text-[#28301C] font-bold border-[#9A7E3B]'
                      : 'bg-[#28301C] text-[#D2CF9A] border-[#D2CF9A]/25 hover:border-[#9A7E3B]'
                  }`}
                >
                  <span>
                    {t('catalog_filter_brand')}
                    {currentBrand ? `: ${currentBrand}` : ''}
                  </span>
                  <ChevronDown size={13} className={openDropdown === 'brand' ? 'rotate-180 transition-transform' : 'transition-transform'} />
                </button>

                {openDropdown === 'brand' && (
                  <div className="absolute left-0 mt-2 w-52 bg-[#323D25] border border-[#9A7E3B] shadow-2xl p-2 z-40 max-h-60 overflow-y-auto space-y-1">
                    <button
                      onClick={() => {
                        updateFilter('brand', null);
                        setOpenDropdown(null);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs font-nav uppercase tracking-wider flex items-center justify-between transition ${
                        !currentBrand
                          ? 'bg-[#9A7E3B] text-[#28301C] font-bold'
                          : 'text-[#D2CF9A] hover:bg-[#28301C]'
                      }`}
                    >
                      <span>{t('catalog_all')}</span>
                      {!currentBrand && <Check size={13} />}
                    </button>
                    {brands.map((b) => (
                      <button
                        key={b}
                        onClick={() => {
                          updateFilter('brand', currentBrand === b ? null : b);
                          setOpenDropdown(null);
                        }}
                        className={`w-full text-left px-3 py-1.5 text-xs font-nav uppercase tracking-wider flex items-center justify-between transition ${
                          currentBrand === b
                            ? 'bg-[#9A7E3B] text-[#28301C] font-bold'
                            : 'text-[#D2CF9A] hover:bg-[#28301C]'
                        }`}
                      >
                        <span>{b}</span>
                        {currentBrand === b && <Check size={13} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* COLOR POPOVER (Visual Color Swatches) */}
              <div className="relative">
                <button
                  onClick={() => setOpenDropdown(openDropdown === 'color' ? null : 'color')}
                  className={`inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-nav uppercase tracking-wider border transition-colors ${
                    currentColor
                      ? 'bg-[#9A7E3B] text-[#28301C] font-bold border-[#9A7E3B]'
                      : 'bg-[#28301C] text-[#D2CF9A] border-[#D2CF9A]/25 hover:border-[#9A7E3B]'
                  }`}
                >
                  {currentColor && (
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-black/40 mr-1"
                      style={{ backgroundColor: COLOR_SWATCHES[currentColor] || '#9A7E3B' }}
                    />
                  )}
                  <span>
                    {t('catalog_filter_color')}
                    {currentColor ? `: ${currentColor}` : ''}
                  </span>
                  <ChevronDown size={13} className={openDropdown === 'color' ? 'rotate-180 transition-transform' : 'transition-transform'} />
                </button>

                {openDropdown === 'color' && (
                  <div className="absolute left-0 mt-2 w-64 bg-[#323D25] border border-[#9A7E3B] shadow-2xl p-3 z-40">
                    <span className="text-[11px] uppercase tracking-wider font-nav font-bold text-[#9A7E3B] block mb-2.5">
                      {t('catalog_filter_color')}
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {colors.map((c) => {
                        const isSelected = currentColor.toLowerCase() === c.toLowerCase();
                        return (
                          <button
                            key={c}
                            onClick={() => {
                              updateFilter('color', isSelected ? null : c);
                              setOpenDropdown(null);
                            }}
                            className={`flex items-center space-x-2 px-2.5 py-1.5 text-xs font-nav transition ${
                              isSelected
                                ? 'bg-[#9A7E3B] text-[#28301C] font-bold'
                                : 'bg-[#28301C] text-[#D2CF9A] hover:bg-[#28301C]/70'
                            }`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/50 flex-shrink-0"
                              style={{ backgroundColor: COLOR_SWATCHES[c] || '#9A7E3B' }}
                            />
                            <span className="truncate">{c}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* SIZE POPOVER */}
              <div className="relative">
                <button
                  onClick={() => setOpenDropdown(openDropdown === 'size' ? null : 'size')}
                  className={`inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-nav uppercase tracking-wider border transition-colors ${
                    currentSize
                      ? 'bg-[#9A7E3B] text-[#28301C] font-bold border-[#9A7E3B]'
                      : 'bg-[#28301C] text-[#D2CF9A] border-[#D2CF9A]/25 hover:border-[#9A7E3B]'
                  }`}
                >
                  <span>
                    {t('catalog_filter_size')}
                    {currentSize ? `: ${currentSize}` : ''}
                  </span>
                  <ChevronDown size={13} className={openDropdown === 'size' ? 'rotate-180 transition-transform' : 'transition-transform'} />
                </button>

                {openDropdown === 'size' && (
                  <div className="absolute left-0 mt-2 w-56 bg-[#323D25] border border-[#9A7E3B] shadow-2xl p-3 z-40">
                    <span className="text-[11px] uppercase tracking-wider font-nav font-bold text-[#9A7E3B] block mb-2.5">
                      {t('catalog_filter_size')}
                    </span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {sizes.map((s) => {
                        const isSelected = currentSize.toLowerCase() === s.toLowerCase();
                        return (
                          <button
                            key={s}
                            onClick={() => {
                              updateFilter('size', isSelected ? null : s);
                              setOpenDropdown(null);
                            }}
                            className={`py-1.5 text-xs text-center font-nav font-medium border transition ${
                              isSelected
                                ? 'bg-[#9A7E3B] text-[#28301C] font-bold border-[#9A7E3B]'
                                : 'bg-[#28301C] text-[#D2CF9A] border-[#28301C] hover:border-[#9A7E3B]'
                            }`}
                          >
                            {s}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* QUICK TOGGLE: SPECIAL OFFERS / SALE */}
              <button
                onClick={() => updateFilter('discount', currentDiscount ? null : 'true')}
                className={`inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-nav uppercase tracking-wider border transition-colors ${
                  currentDiscount
                    ? 'bg-[#9A7E3B] text-[#28301C] font-bold border-[#9A7E3B]'
                    : 'bg-[#28301C] text-[#D2CF9A] border-[#D2CF9A]/25 hover:border-[#9A7E3B]'
                }`}
              >
                <Tag size={12} className={currentDiscount ? 'text-[#28301C]' : 'text-[#9A7E3B]'} />
                <span>{t('catalog_filter_sale')}</span>
              </button>

              {/* QUICK TOGGLE: IN STOCK */}
              <button
                onClick={() => updateFilter('inStock', currentInStock ? null : 'true')}
                className={`inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-nav uppercase tracking-wider border transition-colors ${
                  currentInStock
                    ? 'bg-[#9A7E3B] text-[#28301C] font-bold border-[#9A7E3B]'
                    : 'bg-[#28301C] text-[#D2CF9A] border-[#D2CF9A]/25 hover:border-[#9A7E3B]'
                }`}
              >
                <Sparkles size={12} className={currentInStock ? 'text-[#28301C]' : 'text-[#9A7E3B]'} />
                <span>{t('catalog_filter_instock')}</span>
              </button>
            </div>

            {/* Right: Integrated Keyword Search & Sort Controls */}
            <div className="flex items-center space-x-3 w-full sm:w-auto justify-between sm:justify-end">
              {/* Keyword Search Input */}
              <div className="relative w-full sm:w-60">
                <input
                  type="text"
                  placeholder={t('catalog_search_placeholder')}
                  value={currentSearch}
                  onChange={(e) => updateFilter('search', e.target.value)}
                  className="w-full bg-[#28301C] border border-[#D2CF9A]/25 pl-8 pr-7 py-2 text-xs text-[#D2CF9A] placeholder-[#D2CF9A]/50 focus:outline-none focus:border-[#9A7E3B]"
                />
                <Search size={13} className="absolute left-2.5 top-2.5 text-[#9A7E3B]" />
                {currentSearch && (
                  <button
                    onClick={() => updateFilter('search', null)}
                    className="absolute right-2.5 top-2.5 text-[#9A7E3B] hover:text-[#D2CF9A]"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              {/* Sort By Dropdown */}
              <div className="flex items-center space-x-2 flex-shrink-0">
                <span className="text-[11px] uppercase tracking-wider text-[#D2CF9A]/80 hidden md:inline font-nav font-medium">
                  {t('catalog_sort_by')}
                </span>
                <select
                  value={currentSort}
                  onChange={(e) => updateFilter('sort', e.target.value)}
                  className="bg-[#28301C] border border-[#D2CF9A]/25 px-3 py-2 text-xs focus:outline-none focus:border-[#9A7E3B] text-[#D2CF9A] uppercase tracking-wider font-nav font-medium cursor-pointer"
                >
                  <option value="newest" className="bg-[#28301C] text-[#D2CF9A]">
                    {t('catalog_sort_newest')}
                  </option>
                  <option value="price_asc" className="bg-[#28301C] text-[#D2CF9A]">
                    {t('catalog_sort_price_asc')}
                  </option>
                  <option value="price_desc" className="bg-[#28301C] text-[#D2CF9A]">
                    {t('catalog_sort_price_desc')}
                  </option>
                  <option value="best-selling" className="bg-[#28301C] text-[#D2CF9A]">
                    {t('catalog_sort_best_selling')}
                  </option>
                  <option value="top-rated" className="bg-[#28301C] text-[#D2CF9A]">
                    {t('catalog_sort_top_rated')}
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* ── Active Filter Chips Bar ── */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 mb-7 p-3 bg-[#323D25] border border-[#28301C] text-[#D2CF9A] shadow-sm">
            <span className="text-[11px] uppercase tracking-wider text-[#9A7E3B] font-semibold font-nav mr-1">
              {t('catalog_active_filters')}
            </span>

            {currentSearch && (
              <span className="inline-flex items-center space-x-1.5 bg-[#28301C] text-[#D2CF9A] text-xs px-2.5 py-1 border border-[#9A7E3B]/40">
                <span>"{currentSearch}"</span>
                <button
                  onClick={() => updateFilter('search', null)}
                  className="text-[#9A7E3B] hover:text-[#D2CF9A]"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {currentCategoryObj && (
              <span className="inline-flex items-center space-x-1.5 bg-[#28301C] text-[#D2CF9A] text-xs px-2.5 py-1 border border-[#9A7E3B]/40">
                <span>{currentCategoryObj.name}</span>
                <button
                  onClick={() => updateFilter('category', null)}
                  className="text-[#9A7E3B] hover:text-[#D2CF9A]"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {currentGender && (
              <span className="inline-flex items-center space-x-1.5 bg-[#28301C] text-[#D2CF9A] text-xs px-2.5 py-1 uppercase border border-[#9A7E3B]/40">
                <span>{currentGender}</span>
                <button
                  onClick={() => updateFilter('gender', null)}
                  className="text-[#9A7E3B] hover:text-[#D2CF9A]"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {currentBrand && (
              <span className="inline-flex items-center space-x-1.5 bg-[#28301C] text-[#D2CF9A] text-xs px-2.5 py-1 border border-[#9A7E3B]/40">
                <span>{currentBrand}</span>
                <button
                  onClick={() => updateFilter('brand', null)}
                  className="text-[#9A7E3B] hover:text-[#D2CF9A]"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {currentColor && (
              <span className="inline-flex items-center space-x-1.5 bg-[#28301C] text-[#D2CF9A] text-xs px-2.5 py-1 border border-[#9A7E3B]/40">
                <span>{currentColor}</span>
                <button
                  onClick={() => updateFilter('color', null)}
                  className="text-[#9A7E3B] hover:text-[#D2CF9A]"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {currentSize && (
              <span className="inline-flex items-center space-x-1.5 bg-[#28301C] text-[#D2CF9A] text-xs px-2.5 py-1 border border-[#9A7E3B]/40">
                <span>{currentSize}</span>
                <button
                  onClick={() => updateFilter('size', null)}
                  className="text-[#9A7E3B] hover:text-[#D2CF9A]"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {(currentMinPrice || currentMaxPrice) && (
              <span className="inline-flex items-center space-x-1.5 bg-[#28301C] text-[#D2CF9A] text-xs px-2.5 py-1 border border-[#9A7E3B]/40">
                <span>
                  {currentMinPrice || '0'} - {currentMaxPrice || '∞'} UZS
                </span>
                <button
                  onClick={() => updateMultipleFilters({ minPrice: null, maxPrice: null })}
                  className="text-[#9A7E3B] hover:text-[#D2CF9A]"
                >
                  <X size={12} />
                </button>
              </span>
            )}

            {currentDiscount && (
              <span className="inline-flex items-center space-x-1.5 bg-[#9A7E3B] text-[#28301C] text-xs px-2.5 py-1 font-bold">
                <span>{t('catalog_filter_sale')}</span>
                <button onClick={() => updateFilter('discount', null)}>
                  <X size={12} />
                </button>
              </span>
            )}

            {currentInStock && (
              <span className="inline-flex items-center space-x-1.5 bg-[#9A7E3B] text-[#28301C] text-xs px-2.5 py-1 font-bold">
                <span>{t('catalog_filter_instock')}</span>
                <button onClick={() => updateFilter('inStock', null)}>
                  <X size={12} />
                </button>
              </span>
            )}

            <button
              onClick={resetAllFilters}
              className="text-xs uppercase tracking-wider text-[#9A7E3B] hover:underline font-bold ml-auto font-nav cursor-pointer"
            >
              {t('catalog_clear_all')}
            </button>
          </div>
        )}

        {/* ── Airy 4-Column Product Grid on Desktop ── */}
        <main>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            /* Empty State */
            <div className="bg-[#323D25] border border-[#28301C] p-12 sm:p-16 text-center space-y-4 text-[#D2CF9A] shadow-xl">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#28301C] border border-[#9A7E3B]/40 flex items-center justify-center text-[#9A7E3B]">
                <Search size={28} />
              </div>
              <h3 className="font-serif text-2xl font-semibold text-[#D2CF9A]">
                {t('catalog_empty_title')}
              </h3>
              <p className="text-xs sm:text-sm text-[#D2CF9A]/80 max-w-md mx-auto font-sans leading-relaxed">
                {t('catalog_empty_desc')}
              </p>
              <div className="pt-3">
                <button
                  onClick={resetAllFilters}
                  className="px-8 py-3 bg-[#9A7E3B] text-[#28301C] text-xs uppercase tracking-widest font-bold hover:bg-[#AB8C42] border border-[#9A7E3B] transition font-nav shadow-lg"
                >
                  {t('catalog_empty_reset')}
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
              {products.map((product, idx) => (
                <ScrollReveal key={product._id} direction="up" delayMs={(idx % 4) * 60}>
                  <ProductCard product={product} />
                </ScrollReveal>
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="mt-14 pt-8 border-t border-[#28301C]/20 flex items-center justify-between">
              <button
                disabled={currentPage <= 1}
                onClick={() => updateFilter('page', String(currentPage - 1))}
                className="flex items-center space-x-1.5 px-5 py-2.5 border border-[#28301C] bg-[#323D25] text-xs uppercase tracking-wider font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#28301C] text-[#D2CF9A] transition font-nav shadow-sm"
              >
                <ChevronLeft size={14} />
                <span>{t('catalog_prev')}</span>
              </button>

              <div className="flex items-center space-x-1.5 text-xs">
                {Array.from({ length: totalPages }).map((_, i) => {
                  const pNum = i + 1;
                  return (
                    <button
                      key={pNum}
                      onClick={() => updateFilter('page', String(pNum))}
                      className={`w-9 h-9 flex items-center justify-center font-medium transition ${
                        currentPage === pNum
                          ? 'bg-[#9A7E3B] text-[#28301C] border border-[#9A7E3B] font-bold shadow-md'
                          : 'border border-[#28301C] bg-[#323D25] text-[#D2CF9A] hover:bg-[#28301C]'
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
                className="flex items-center space-x-1.5 px-5 py-2.5 border border-[#28301C] bg-[#323D25] text-xs uppercase tracking-wider font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#28301C] text-[#D2CF9A] transition font-nav shadow-sm"
              >
                <span>{t('catalog_next')}</span>
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </main>
      </div>

      {/* ── Mobile Slide-Over Drawer in Deep Olive Obsidian & Forest ── */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-[#28301C]/80 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileFilterOpen(false)}
          />

          {/* Drawer Panel */}
          <div className="relative ml-auto w-full max-w-sm bg-[#323D25] border-l border-[#9A7E3B]/40 h-full overflow-y-auto p-6 text-[#D2CF9A] flex flex-col justify-between shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#28301C]">
                <span className="font-serif text-lg font-semibold text-[#D2CF9A] flex items-center space-x-2">
                  <SlidersHorizontal size={16} className="text-[#9A7E3B]" />
                  <span>{t('catalog_filter_btn')}</span>
                </span>
                <button
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1 text-[#D2CF9A] hover:text-[#9A7E3B]"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Mobile Category Selection */}
              <div>
                <label className="text-xs uppercase tracking-wider font-nav font-bold text-[#9A7E3B] block mb-2">
                  {t('catalog_collections')}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => updateFilter('category', null)}
                    className={`px-3 py-1.5 text-xs font-nav uppercase border ${
                      !currentCategory
                        ? 'bg-[#9A7E3B] text-[#28301C] font-bold border-[#9A7E3B]'
                        : 'bg-[#28301C] text-[#D2CF9A] border-[#28301C]'
                    }`}
                  >
                    {t('catalog_all')}
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat._id}
                      onClick={() => updateFilter('category', currentCategory === cat.slug ? null : cat.slug)}
                      className={`px-3 py-1.5 text-xs font-nav uppercase border ${
                        currentCategory === cat.slug
                          ? 'bg-[#9A7E3B] text-[#28301C] font-bold border-[#9A7E3B]'
                          : 'bg-[#28301C] text-[#D2CF9A] border-[#28301C]'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Gender */}
              <div>
                <label className="text-xs uppercase tracking-wider font-nav font-bold text-[#9A7E3B] block mb-2">
                  {t('catalog_filter_gender')}
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { key: 'men', label: t('gender_men') },
                    { key: 'women', label: t('gender_women') },
                    { key: 'unisex', label: t('gender_unisex') },
                  ].map((g) => (
                    <button
                      key={g.key}
                      onClick={() => updateFilter('gender', currentGender === g.key ? null : g.key)}
                      className={`py-1.5 text-xs font-nav uppercase border text-center ${
                        currentGender === g.key
                          ? 'bg-[#9A7E3B] text-[#28301C] font-bold border-[#9A7E3B]'
                          : 'bg-[#28301C] text-[#D2CF9A] border-[#28301C]'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Brand */}
              <div>
                <label className="text-xs uppercase tracking-wider font-nav font-bold text-[#9A7E3B] block mb-2">
                  {t('catalog_filter_brand')}
                </label>
                <div className="space-y-1">
                  {brands.map((b) => (
                    <button
                      key={b}
                      onClick={() => updateFilter('brand', currentBrand === b ? null : b)}
                      className={`w-full text-left px-3 py-1.5 text-xs font-nav flex items-center justify-between ${
                        currentBrand === b
                          ? 'bg-[#9A7E3B] text-[#28301C] font-bold'
                          : 'bg-[#28301C] text-[#D2CF9A]'
                      }`}
                    >
                      <span>{b}</span>
                      {currentBrand === b && <Check size={13} />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Color */}
              <div>
                <label className="text-xs uppercase tracking-wider font-nav font-bold text-[#9A7E3B] block mb-2">
                  {t('catalog_filter_color')}
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => updateFilter('color', currentColor.toLowerCase() === c.toLowerCase() ? null : c)}
                      className={`flex items-center space-x-2 px-2.5 py-1.5 text-xs font-nav ${
                        currentColor.toLowerCase() === c.toLowerCase()
                          ? 'bg-[#9A7E3B] text-[#28301C] font-bold'
                          : 'bg-[#28301C] text-[#D2CF9A]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/40"
                        style={{ backgroundColor: COLOR_SWATCHES[c] || '#9A7E3B' }}
                      />
                      <span>{c}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Size */}
              <div>
                <label className="text-xs uppercase tracking-wider font-nav font-bold text-[#9A7E3B] block mb-2">
                  {t('catalog_filter_size')}
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => updateFilter('size', currentSize.toLowerCase() === s.toLowerCase() ? null : s)}
                      className={`py-1 text-xs text-center border font-nav ${
                        currentSize.toLowerCase() === s.toLowerCase()
                          ? 'bg-[#9A7E3B] text-[#28301C] font-bold border-[#9A7E3B]'
                          : 'bg-[#28301C] text-[#D2CF9A] border-[#28301C]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Mobile Footer Actions */}
            <div className="pt-6 border-t border-[#28301C] space-y-2 mt-6">
              <button
                onClick={() => {
                  resetAllFilters();
                  setMobileFilterOpen(false);
                }}
                className="w-full py-2.5 text-center text-xs font-nav uppercase tracking-wider text-[#9A7E3B] border border-[#9A7E3B]/40 hover:bg-[#28301C]"
              >
                {t('catalog_clear_all')}
              </button>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-3 bg-[#9A7E3B] text-[#28301C] text-xs font-nav font-bold uppercase tracking-wider shadow-lg"
              >
                {t('catalog_apply')} ({total})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
