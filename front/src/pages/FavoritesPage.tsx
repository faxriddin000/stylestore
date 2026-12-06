import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { ProductCard } from '../components/common/ProductCard';

export const FavoritesPage: React.FC = () => {
  const { favorites } = useFavorites();

  if (favorites.length === 0) {
    return (
      <div className="bg-[#D2CF9A] min-h-screen py-20 flex items-center justify-center">
        <div className="max-w-md mx-auto px-4 text-center space-y-6 bg-[#323D25] border border-[#28301C] p-10 text-[#D2CF9A] shadow-xl">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#28301C] border border-[#9A7E3B]/40 flex items-center justify-center text-[#9A7E3B]">
            <Heart size={28} />
          </div>
          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-bold text-[#D2CF9A]">
              Your Favorites Wishlist Is Empty
            </h1>
            <p className="text-xs text-[#D2CF9A]/80 max-w-md mx-auto leading-relaxed">
              Click the heart icon on any garment across the catalog to save your preferred styles for later.
            </p>
          </div>
          <div>
            <Link
              to="/catalog"
              className="inline-flex items-center px-8 py-3.5 bg-[#9A7E3B] text-[#28301C] text-xs uppercase tracking-widest font-bold hover:bg-[#AB8C42] border border-[#9A7E3B] transition font-nav shadow-lg"
            >
              <span>Explore Collections</span>
              <ArrowRight size={14} className="ml-2" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#D2CF9A] min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-[#28301C]/20 pb-6 flex items-end justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-[#9A7E3B] font-nav font-bold">
              Curated Wishlist
            </span>
            <h1 className="font-serif text-3xl font-bold text-[#28301C] mt-1">
              Saved Pieces ({favorites.length})
            </h1>
          </div>
          <Link
            to="/catalog"
            className="text-xs uppercase tracking-widest text-[#28301C] hover:text-[#9A7E3B] font-semibold font-nav"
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
    </div>
  );
};
