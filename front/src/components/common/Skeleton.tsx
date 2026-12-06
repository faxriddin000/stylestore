import React from 'react';

export const ProductCardSkeleton: React.FC = () => {
  return (
    <div className="bg-[#323D25] border border-[#28301C] animate-pulse">
      <div className="aspect-[3/4] bg-[#28301C]" />
      <div className="p-4 space-y-2.5">
        <div className="h-2.5 bg-[#28301C] w-1/3 rounded-none" />
        <div className="h-3.5 bg-[#28301C] w-3/4 rounded-none" />
        <div className="pt-3 border-t border-[#28301C] flex justify-between items-center">
          <div className="h-4 bg-[#28301C] w-2/5 rounded-none" />
          <div className="h-3 bg-[#28301C] w-1/5 rounded-none" />
        </div>
      </div>
    </div>
  );
};

export const CatalogSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
      {Array.from({ length: 8 }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
};
