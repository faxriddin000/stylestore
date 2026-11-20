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

// Map color names to luxury hex colors
const COLOR_MAP: Record<string, string> = {
  black: '#141414',
  noir: '#141414',
  white: '#FDFDFD',
  cream: '#F5F2EB',
  ivory: '#F9F6F0',
  navy: '#1A2840',
  blue: '#2B4C7E',
  beige: '#D8C7B5',
  camel: '#B88B4A',
  brown: '#523A28',
  cognac: '#8B4513',
  burgundy: '#5E1925',
  bordeaux: '#5E1925',
  maroon: '#4A1521',
  olive: '#4D583E',
  khaki: '#6B705C',
  charcoal: '#2D2D2D',
  grey: '#8E8E93',
  gray: '#8E8E93',
  gold: '#C5A46D',
  green: '#2D4A3E',
  emerald: '#1C3B2B',
  pink: '#E8C5C8',
};

const getColorHex = (colorName: string): string => {
  const normalized = colorName.toLowerCase().trim();
  return COLOR_MAP[normalized] || '#999999';
};

// Fallback high quality luxury fashion photography
const getFallbackImage = (gender?: string, name?: string, index = 0) => {
  const n = (name || '').toLowerCase();
  if (n.includes('dress') || n.includes('skirt') || gender === 'women') {
    return index === 0
      ? 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&auto=format&fit=crop&q=80'
      : 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&auto=format&fit=crop&q=80';
  }
  if (n.includes('jacket') || n.includes('coat')) {
    return index === 0
      ? 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80'
      : 'https://images.unsplash.com/photo-1544441893-675973e31985?w=600&auto=format&fit=crop&q=80';
  }
  if (n.includes('shoe') || n.includes('sneaker')) {
    return index === 0
      ? 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80'
      : 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&auto=format&fit=crop&q=80';
  }
  if (n.includes('jean') || n.includes('pant')) {
    return index === 0
      ? 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&auto=format&fit=crop&q=80'
      : 'https://images.unsplash.com/photo-1582418702059-97ebafb35d09?w=600&auto=format&fit=crop&q=80';
  }
  return index === 0
    ? 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=600&auto=format&fit=crop&q=80'
    : 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&auto=format&fit=crop&q=80';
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

  const primaryImage =
    !primaryError && product.images && product.images[0] && product.images[0].startsWith('http')
      ? product.images[0]
      : getFallbackImage(product.gender, product.name, 0);

  const hasSecondaryImage = product.images && product.images.length > 1;
  const secondaryImage =
    hasSecondaryImage && !secondaryError && product.images[1] && product.images[1].startsWith('http')
      ? product.images[1]
      : getFallbackImage(product.gender, product.name, 1);

  return (
    <div
      className={`group relative flex flex-col bg-[#F7F2EB] border border-[#DFD3C3] rounded-none transition-all duration-500 ease-out hover:border-[#8C6239] hover:-translate-y-2 hover:shadow-[0_14px_30px_rgba(111,78,55,0.22)] ${className}`}
    >
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col space-y-1.5 pointer-events-none">
        {discountPercent > 0 && (
          <span className="bg-[#161311] text-[#C5A46D] text-[10px] font-bold px-2.5 py-0.5 tracking-widest uppercase border border-[#8C6239]/40 shadow-sm">
            -{discountPercent}%
          </span>
        )}
        {product.season && (
          <span className="bg-[#FAF6F0]/95 backdrop-blur-sm text-[#231C16] text-[9px] font-semibold px-2 py-0.5 tracking-wider uppercase border border-[#DFD3C3] shadow-sm">
            {product.season}
          </span>
        )}
        {!product.isActive && (
          <span className="bg-[#5E1925] text-white text-[9px] font-bold px-2 py-0.5 tracking-wider uppercase">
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
        className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-[#FAF6F0]/90 backdrop-blur-md text-[#231C16] hover:text-[#8C6239] hover:scale-110 active:scale-95 transition-all duration-300 shadow-sm flex items-center justify-center border border-[#DFD3C3]"
        aria-label="Add to favorites"
      >
        <Heart
          size={16}
          className={`transition-colors ${
            favorite ? 'fill-[#8C6239] text-[#8C6239]' : 'text-[#7A6A58]'
          }`}
        />
      </button>

      {/* Product Image Stage (with Secondary Crossfade & Zoom) */}
      <Link
        to={`/product/${product.slug}`}
        className="relative block overflow-hidden aspect-[3/4] bg-[#EFE7DC] cursor-pointer"
      >
        {/* Primary Image */}
        <img
          src={primaryImage}
          alt={product.name}
          onError={() => setPrimaryError(true)}
          className={`w-full h-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-105 ${
            hasSecondaryImage ? 'group-hover:opacity-0' : ''
          }`}
          loading="lazy"
        />

        {/* Secondary Crossfade Image (if available) */}
        {hasSecondaryImage && (
          <img
            src={secondaryImage}
            alt={`${product.name} alternate view`}
            onError={() => setSecondaryError(true)}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-0 group-hover:opacity-100 transition-all duration-700 ease-out group-hover:scale-105"
            loading="lazy"
          />
        )}

        {/* Animated Slide-Up "SELECT OPTIONS" Action Bar */}
        <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-[#141210]/85 via-[#141210]/40 to-transparent translate-y-full group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out flex items-center justify-center">
          <div className="w-full py-2.5 bg-[#1A1512] text-white text-[10px] sm:text-[11px] uppercase tracking-[0.2em] font-nav font-semibold flex items-center justify-center space-x-2 border border-[#8C6239]/60 hover:bg-[#8C6239] hover:text-white transition-colors duration-200 shadow-lg">
            <ShoppingBag size={13} />
            <span>{t('card_select_options')}</span>
          </div>
        </div>
      </Link>

      {/* Product Content Details (Warm Sand Background) */}
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between bg-[#F7F2EB]">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#7A6A58] font-medium font-nav">
              {product.brand || 'StyleStore Atelier'}
            </span>
            {product.gender && (
              <span className="text-[9px] uppercase tracking-wider text-[#A67B5B] font-medium">
                {product.gender}
              </span>
            )}
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="text-xs sm:text-sm font-serif font-bold text-[#231C16] hover:text-[#8C6239] transition-colors line-clamp-1 leading-snug"
            title={product.name}
          >
            {product.name}
          </Link>
        </div>

        {/* Interactive Color Swatch Dots & Pricing */}
        <div className="mt-3 pt-3 border-t border-[#DFD3C3] space-y-2">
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
                          ? 'ring-2 ring-[#8C6239] ring-offset-1 ring-offset-[#F7F2EB] scale-110'
                          : 'border-[#DFD3C3] hover:scale-115'
                      }`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Color ${color}`}
                    />
                  );
                })}
                {distinctColors.length > 5 && (
                  <span className="text-[9px] text-[#7A6A58] font-sans pl-1">
                    +{distinctColors.length - 5}
                  </span>
                )}
              </div>

              {selectedColor && (
                <span className="text-[9px] uppercase tracking-wider text-[#7A6A58] font-medium">
                  {selectedColor}
                </span>
              )}
            </div>
          )}

          {/* Pricing */}
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline space-x-2">
              <span className="text-xs sm:text-sm font-bold text-[#231C16] tracking-tight font-sans">
                {(product.discountPrice || product.price).toLocaleString()} UZS
              </span>
              {product.discountPrice && product.discountPrice < product.price && (
                <span className="text-[11px] text-[#A67B5B] line-through font-light">
                  {product.price.toLocaleString()} UZS
                </span>
              )}
            </div>

            <span className="text-[10px] uppercase tracking-wider text-[#8C6239] font-semibold group-hover:underline font-nav">
              {t('card_view')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
