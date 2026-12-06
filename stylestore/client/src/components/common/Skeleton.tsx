import React from 'react';

export const ProductCardSkeleton: React.FC = () => {
  return (
    <div className="bg-[#F7F2EB] border border-[#DFD3C3] animate-pulse">
      <div className="aspect-[3/4] bg-[#EFE7DC]" />
      <div className="p-4 space-y-2.5">
        <div className="h-2.5 bg-[#DFD3C3] w-1/3 rounded-none" />
        <div className="h-3.5 bg-[#D5C7B5] w-3/4 rounded-none" />
        <div className="pt-3 border-t border-[#DFD3C3] flex justify-between items-center">
          <div className="h-4 bg-[#D5C7B5] w-2/5 rounded-none" />
          <div className="h-3 bg-[#DFD3C3] w-1/5 rounded-none" />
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
