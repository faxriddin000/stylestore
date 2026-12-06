import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { ProductCard } from '../components/common/ProductCard';

export const FavoritesPage: React.FC = () => {
  const { favorites } = useFavorites();

  if (favorites.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-full bg-white border border-[#E8E8E8] flex items-center justify-center text-[#888888]">
          <Heart size={28} />
        </div>
        <div className="space-y-2">
          <h1 className="font-serif text-3xl font-bold text-[#111111]">
            Your Favorites Wishlist Is Empty
          </h1>
          <p className="text-xs text-[#777777] max-w-md mx-auto leading-relaxed">
            Click the heart icon on any garment across the catalog to save your preferred styles for later.
          </p>
        </div>
        <div>
          <Link
            to="/catalog"
            className="inline-flex items-center px-8 py-3.5 bg-[#111111] text-white text-xs uppercase tracking-widest font-semibold hover:bg-[#C5A46D] hover:text-black transition"
          >
            <span>Explore Collections</span>
            <ArrowRight size={14} className="ml-2" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="border-b border-[#E8E8E8] pb-6 flex items-end justify-between">
        <div>
          <span className="text-[11px] uppercase tracking-widest text-[#888888]">
            Curated Wishlist
          </span>
          <h1 className="font-serif text-3xl font-bold text-[#111111] mt-1">
            Saved Pieces ({favorites.length})
          </h1>
        </div>
        <Link
          to="/catalog"
          className="text-xs uppercase tracking-widest text-[#111111] hover:text-[#C5A46D] font-semibold"
        >
          Add More Items →
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        {favorites.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
};
