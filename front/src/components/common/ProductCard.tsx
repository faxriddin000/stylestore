import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { Product } from '../../types';
import { useFavorites } from '../../context/FavoritesContext';
import { useLanguage } from '../../context/LanguageContext';

interface ProductCardProps {
  product: Product;
  className?: string;
}

// Map color names to luxury heritage-friendly hex colors
const COLOR_MAP: Record<string, string> = {
  black: '#1B2113',
  noir: '#1B2113',
  white: '#D2CF9A',
  cream: '#D2CF9A',
  ivory: '#C7C48D',
  navy: '#1F2A38',
  blue: '#2C3E50',
  beige: '#B5AE74',
  camel: '#9A7E3B',
  brown: '#3E341F',
  cognac: '#5C4422',
  burgundy: '#4A1521',
  bordeaux: '#4A1521',
  maroon: '#4A1521',
  olive: '#323D25',
  khaki: '#485635',
  charcoal: '#222919',
  grey: '#3A442E',
  gray: '#3A442E',
  gold: '#9A7E3B',
  green: '#24301B',
  emerald: '#1A3323',
  pink: '#A68285',
};

const getColorHex = (colorName: string): string => {
  const normalized = colorName.toLowerCase().trim();
  return COLOR_MAP[normalized] || '#9A7E3B';
};

// Fallback high quality luxury fashion photography (2 distinct angles)
const getFallbackImage = (gender?: string, name?: string, index = 0) => {
  const n = (name || '').toLowerCase();
  if (n.includes('dress') || n.includes('skirt') || gender === 'women') {
    return index === 0
      ? 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=800&auto=format&fit=crop&q=80'
      : 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800&auto=format&fit=crop&q=80';
  }
  if (n.includes('jacket') || n.includes('coat')) {
    return index === 0
      ? 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80'
      : 'https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?w=800&auto=format&fit=crop&q=80';
  }
  if (n.includes('shoe') || n.includes('sneaker')) {
    return index === 0
      ? 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80'
      : 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&auto=format&fit=crop&q=80';
  }
  if (n.includes('jean') || n.includes('pant')) {
    return index === 0
      ? 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800&auto=format&fit=crop&q=80'
      : 'https://images.unsplash.com/photo-1582418702059-97ebafb35d09?w=800&auto=format&fit=crop&q=80';
  }
  if (n.includes('polo') || n.includes('tee') || n.includes('shirt')) {
    return index === 0
      ? 'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=800&auto=format&fit=crop&q=80'
      : 'https://images.unsplash.com/photo-1625910513413-7223f6681029?w=800&auto=format&fit=crop&q=80';
  }
  return index === 0
    ? 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=800&auto=format&fit=crop&q=80'
    : 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&auto=format&fit=crop&q=80';
};

export const ProductCard: React.FC<ProductCardProps> = ({ product, className = '' }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { t } = useLanguage();
  const [primaryError, setPrimaryError] = useState(false);
  const [secondaryError, setSecondaryError] = useState(false);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  const favorite = isFavorite(product._id);

  const discountPercent =
    product.discountPrice && product.discountPrice < product.price
      ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
      : 0;

  // Extract distinct variant colors
  const distinctColors = Array.from(
    new Set(product.variants?.map((v) => v.color).filter(Boolean) || [])
  );

  // Guarantee 2 distinct high-fashion photos for hover swap
  const primaryImage =
    !primaryError && product.images && product.images[0] && product.images[0].startsWith('http')
      ? product.images[0]
      : getFallbackImage(product.gender, product.name, 0);

  const secondaryImage =
    !secondaryError && product.images && product.images[1] && product.images[1].startsWith('http')
      ? product.images[1]
      : getFallbackImage(product.gender, product.name, 1);

  return (
    <div
      className={`group relative flex flex-col bg-[#323D25] border border-[#D2CF9A]/20 rounded-none transition-all duration-500 ease-out shadow-[0_18px_40px_-10px_rgba(40,48,28,0.45)] hover:border-[#9A7E3B] hover:-translate-y-2 hover:shadow-[0_24px_50px_-10px_rgba(40,48,28,0.65)] ${className}`}
    >
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col space-y-1.5 pointer-events-none">
        {discountPercent > 0 && (
          <span className="bg-[#9A7E3B] text-[#28301C] text-[10px] font-bold px-2.5 py-0.5 tracking-widest uppercase border border-[#9A7E3B] shadow-sm">
            -{discountPercent}%
          </span>
        )}
        {product.season && (
          <span className="bg-[#28301C]/90 backdrop-blur-sm text-[#D2CF9A] text-[9px] font-semibold px-2 py-0.5 tracking-wider uppercase border border-[#9A7E3B]/40 shadow-sm">
            {product.season}
          </span>
        )}
        {!product.isActive && (
          <span className="bg-[#28301C] text-rose-300 text-[9px] font-bold px-2 py-0.5 tracking-wider uppercase border border-[#9A7E3B]/40">
            {t('card_archived')}
          </span>
        )}
      </div>

      {/* Favorite Button */}
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleFavorite(product);
        }}
        className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-[#28301C]/85 backdrop-blur-md text-[#D2CF9A] hover:text-[#9A7E3B] hover:scale-110 active:scale-95 transition-all duration-300 shadow-sm flex items-center justify-center border border-[#9A7E3B]/40"
        aria-label="Add to favorites"
      >
        <Heart
          size={16}
          className={`transition-colors ${
            favorite ? 'fill-[#9A7E3B] text-[#9A7E3B]' : 'text-[#D2CF9A]'
          }`}
        />
      </button>

      {/* Universal 2-Angle Hover Image Stage with Zoom & Crossfade */}
      <Link
        to={`/product/${product.slug}`}
        className="relative block overflow-hidden aspect-[3/4] bg-[#28301C] cursor-pointer"
      >
        {/* Front / Main View Image */}
        <img
          src={primaryImage}
          alt={product.name}
          onError={() => setPrimaryError(true)}
          className="w-full h-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-105 group-hover:opacity-0"
          loading="lazy"
        />

        {/* Alternate Angle Image (Smoothly crossfades and zooms in on hover) */}
        <img
          src={secondaryImage}
          alt={`${product.name} alternate view`}
          onError={() => setSecondaryError(true)}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-0 group-hover:opacity-100 transition-all duration-700 ease-out group-hover:scale-105"
          loading="lazy"
        />

        {/* Animated Slide-Up "SELECT OPTIONS" Action Bar */}
        <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-[#28301C] via-[#28301C]/60 to-transparent translate-y-full group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out flex items-center justify-center">
          <div className="w-full py-2.5 bg-[#28301C] text-[#D2CF9A] text-[10px] sm:text-[11px] uppercase tracking-[0.2em] font-nav font-semibold flex items-center justify-center space-x-2 border border-[#9A7E3B]/60 hover:bg-[#9A7E3B] hover:text-[#28301C] transition-colors duration-200 shadow-lg">
            <ShoppingBag size={13} />
            <span>{t('card_select_options')}</span>
          </div>
        </div>
      </Link>

      {/* Product Content Details in Rich Forest Olive (#323D25) */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between bg-[#323D25]">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#9A7E3B] font-medium font-nav">
              {product.brand || 'StyleStore Atelier'}
            </span>
            {product.gender && (
              <span className="text-[9px] uppercase tracking-wider text-[#D2CF9A]/80 font-medium font-nav">
                {product.gender}
              </span>
            )}
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="text-xs sm:text-sm font-serif font-bold text-[#D2CF9A] hover:text-[#9A7E3B] transition-colors line-clamp-1 leading-snug"
            title={product.name}
          >
            {product.name}
          </Link>
        </div>

        {/* Interactive Color Swatch Dots & Pricing */}
        <div className="mt-3 pt-3 border-t border-[#28301C] space-y-2">
          {/* Color Swatches */}
          {distinctColors.length > 0 && (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1.5 overflow-hidden">
                {distinctColors.slice(0, 5).map((color) => {
                  const hex = getColorHex(color);
                  const isSelected = selectedColor === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      title={color}
                      onClick={(e) => {
                        e.preventDefault();
                        setSelectedColor(color);
                      }}
                      className={`w-3.5 h-3.5 rounded-full border transition-all duration-200 ${
                        isSelected
                          ? 'ring-2 ring-[#9A7E3B] ring-offset-1 ring-offset-[#323D25] scale-110'
                          : 'border-[#28301C] hover:scale-115'
                      }`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Color ${color}`}
                    />
                  );
                })}
                {distinctColors.length > 5 && (
                  <span className="text-[9px] text-[#9A7E3B] font-sans pl-1">
                    +{distinctColors.length - 5}
                  </span>
                )}
              </div>

              {selectedColor && (
                <span className="text-[9px] uppercase tracking-wider text-[#D2CF9A] font-medium">
                  {selectedColor}
                </span>
              )}
            </div>
          )}

          {/* Pricing */}
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline space-x-2">
              <span className="text-xs sm:text-sm font-bold text-[#D2CF9A] tracking-tight font-sans">
                {(product.discountPrice || product.price).toLocaleString()} UZS
              </span>
              {product.discountPrice && product.discountPrice < product.price && (
                <span className="text-[11px] text-[#D2CF9A]/50 line-through font-light">
                  {product.price.toLocaleString()} UZS
                </span>
              )}
            </div>

            <span className="text-[10px] uppercase tracking-wider text-[#9A7E3B] font-semibold group-hover:text-[#D2CF9A] group-hover:underline font-nav">
              {t('card_view')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
