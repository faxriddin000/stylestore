import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  MapPin,
  Star,
  Shield,
  Truck,
  RotateCcw,
  Check,
  AlertCircle,
  Share2,
} from 'lucide-react';
import api from '../services/api';
import { ProductDetail, Branch, Product } from '../types';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';
import { ProductCard } from '../components/common/ProductCard';

export const ProductDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const { user, isAuthenticated } = useAuth();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedImage, setSelectedImage] = useState<number>(0);

  // Selection states
  const [selectedBranchId, setSelectedBranchId] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Review submission state
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  const [reviewSuccess, setReviewSuccess] = useState<string | null>(null);

  // Fetch product detail & branches
  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const [prodRes, branchRes] = await Promise.all([
          api.get(`/products/${slug}`),
          api.get('/branches'),
        ]);

        if (prodRes.data.success) {
          const prod: ProductDetail = prodRes.data.data;
          setProduct(prod);

          // Default branch: first branch with available stock, or first branch
          if (branchRes.data.success && branchRes.data.data.length > 0) {
            setBranches(branchRes.data.data);
            const inStockBranch = branchRes.data.data.find((b: Branch) =>
              prod.stockBreakdown.some(
                (sb) =>
                  (typeof sb.branch === 'string' ? sb.branch : sb.branch._id) === b._id &&
                  sb.available > 0
              )
            );
            const defaultBranch = inStockBranch || branchRes.data.data[0];
            setSelectedBranchId(defaultBranch._id);
          }

          // Fetch related products from same category
          if (prod.categoryId) {
            const catId = typeof prod.categoryId === 'string' ? prod.categoryId : prod.categoryId._id;
            const relRes = await api.get(`/products?category=${catId}&limit=4`);
            if (relRes.data.success) {
              setRelatedProducts(relRes.data.data.filter((p: Product) => p._id !== prod._id));
            }
          }
        }
      } catch (err) {
        console.error('Failed to load product details', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  // Extract unique colors & sizes
  const allColors = product ? Array.from(new Set(product.variants.map((v) => v.color))) : [];
  const allSizes = product ? Array.from(new Set(product.variants.map((v) => v.size))) : [];

  // Update default color/size when branch or product loads
  useEffect(() => {
    if (product && selectedBranchId) {
      // Find first available color & size at this branch
      const availableInBranch = product.stockBreakdown.filter(
        (sb) =>
          (typeof sb.branch === 'string' ? sb.branch : sb.branch._id) === selectedBranchId &&
          sb.available > 0
      );

      if (availableInBranch.length > 0) {
        setSelectedColor(availableInBranch[0].color);
        setSelectedSize(availableInBranch[0].size);
      } else if (allColors.length > 0 && allSizes.length > 0) {
        setSelectedColor(allColors[0]);
        setSelectedSize(allSizes[0]);
      }
    }
  }, [product, selectedBranchId]);

  // Helper: check availability for a specific color/size at selected branch
  const getStockForVariant = (color: string, size: string) => {
    if (!product || !selectedBranchId) return 0;
    const match = product.stockBreakdown.find(
      (sb) =>
        (typeof sb.branch === 'string' ? sb.branch : sb.branch._id) === selectedBranchId &&
        sb.color.toLowerCase() === color.toLowerCase() &&
        sb.size.toLowerCase() === size.toLowerCase()
    );
    return match ? match.available : 0;
  };

  // Helper: check if a color has ANY available stock at this branch
  const isColorAvailable = (color: string) => {
    if (!product || !selectedBranchId) return false;
    return product.stockBreakdown.some(
      (sb) =>
        (typeof sb.branch === 'string' ? sb.branch : sb.branch._id) === selectedBranchId &&
        sb.color.toLowerCase() === color.toLowerCase() &&
        sb.available > 0
    );
  };

  // Helper: check if size is available for currently selected color
  const isSizeAvailable = (size: string) => {
    if (!selectedColor) return false;
    return getStockForVariant(selectedColor, size) > 0;
  };

  const currentAvailableStock =
    selectedColor && selectedSize ? getStockForVariant(selectedColor, selectedSize) : 0;

  const handleAddToCart = () => {
    if (!product) return;
    if (!selectedBranchId) {
      setActionMessage('Please select a retail branch first.');
      return;
    }
    if (!selectedColor || !selectedSize) {
      setActionMessage('Please select a color and size.');
      return;
    }
    if (currentAvailableStock < quantity) {
      setActionMessage('Not enough stock available at the selected branch.');
      return;
    }

    const branchObj = branches.find((b) => b._id === selectedBranchId);

    addToCart({
      productId: product._id,
      productName: product.name,
      slug: product.slug,
      brand: product.brand,
      image:
        product.images[0] ||
        'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600',
      color: selectedColor,
      size: selectedSize,
      price: product.discountPrice || product.price,
      originalPrice: product.price,
      quantity,
      maxStock: currentAvailableStock,
      branchId: selectedBranchId,
      branchName: branchObj ? branchObj.name : undefined,
    });

    setActionMessage('Added to shopping bag!');
    setTimeout(() => setActionMessage(null), 3000);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    if (!isAuthenticated) {
      setReviewSuccess('Please sign in to post a review.');
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await api.post('/reviews', {
        productId: product._id,
        rating,
        comment,
      });
      if (res.data.success) {
        setReviewSuccess('Review submitted successfully! Thank you for your feedback.');
        setComment('');
        // Refresh product
        const updated = await api.get(`/products/${slug}`);
        if (updated.data.success) {
          setProduct(updated.data.data);
        }
      }
    } catch (err: any) {
      setReviewSuccess(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="aspect-[3/4] bg-[#EDEDED]" />
          <div className="space-y-6">
            <div className="h-4 bg-[#E0E0E0] w-1/4" />
            <div className="h-8 bg-[#E0E0E0] w-3/4" />
            <div className="h-6 bg-[#E0E0E0] w-1/3" />
            <div className="h-24 bg-[#EAEAEA]" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold">Product not found</h2>
        <Link to="/catalog" className="text-xs uppercase tracking-widest text-[#C5A46D] hover:underline">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const galleryImages =
    product.images && product.images.length > 0 && product.images[0].startsWith('http')
      ? product.images
      : [
          'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=1000&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1000&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1000&auto=format&fit=crop&q=80',
        ];

  const favorite = isFavorite(product._id);
  const discountPercent =
    product.discountPrice && product.discountPrice < product.price
      ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
      : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      {/* ── Breadcrumb ── */}
      <nav className="text-[11px] uppercase tracking-widest text-[#888888] flex items-center space-x-2">
        <Link to="/" className="hover:text-black">
          Home
        </Link>
        <span>/</span>
        <Link to="/catalog" className="hover:text-black">
          Catalog
        </Link>
        <span>/</span>
        <span className="text-[#111111] font-semibold">{product.name}</span>
      </nav>

      {/* ── Product Hero: Gallery + Selector Controls ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Gallery (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4">
          {/* Thumbnails */}
          <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible">
            {galleryImages.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImage(idx)}
                className={`relative w-16 sm:w-20 aspect-[3/4] overflow-hidden border transition flex-shrink-0 ${
                  selectedImage === idx
                    ? 'border-[#111111] ring-1 ring-[#111111]'
                    : 'border-[#E8E8E8] opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={img}
                  alt={`Thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>

          {/* Main Large Image */}
          <div className="relative flex-1 aspect-[3/4] bg-[#F2F2F2] overflow-hidden border border-[#E8E8E8]">
            {discountPercent > 0 && (
              <div className="absolute top-4 left-4 z-10 bg-[#111111] text-[#C5A46D] text-xs font-bold px-3 py-1 tracking-widest uppercase">
                Sale -{discountPercent}%
              </div>
            )}
            <img
              src={galleryImages[selectedImage] || galleryImages[0]}
              alt={product.name}
              className="w-full h-full object-cover object-center transition-all duration-500"
            />
          </div>
        </div>

        {/* Right: Product Actions & Stock Selection (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#888888] font-semibold block">
              {product.brand}
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111] mt-1">
              {product.name}
            </h1>
            <p className="text-[11px] text-[#888888] mt-1">SKU: {product.sku}</p>

            {/* Ratings Summary */}
            <div className="flex items-center space-x-2 mt-3 text-xs">
              <div className="flex items-center text-[#C5A46D]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className={
                      i < Math.round(product.avgRating)
                        ? 'fill-[#C5A46D]'
                        : 'text-neutral-300'
                    }
                  />
                ))}
              </div>
              <span className="font-semibold text-[#111111]">
                {product.avgRating > 0 ? product.avgRating.toFixed(1) : 'New'}
              </span>
              <span className="text-neutral-400">({product.reviewCount} client reviews)</span>
            </div>

            {/* Price */}
            <div className="mt-4 flex items-baseline space-x-3">
              <span className="text-2xl font-bold text-[#111111]">
                {(product.discountPrice || product.price).toLocaleString()} UZS
              </span>
              {product.discountPrice && (
                <span className="text-sm text-[#999999] line-through">
                  {product.price.toLocaleString()} UZS
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="pt-4 border-t border-[#E8E8E8]">
            <p className="text-xs text-[#555555] leading-relaxed font-light">
              {product.description ||
                'Tailored from premium natural yarns with a refined modern silhouette. Styled for effortless sophistication and longevity.'}
            </p>
          </div>

          {/* ── 1. Real-time Branch Selector ── */}
          <div className="pt-4 border-t border-[#E8E8E8] space-y-2">
            <label className="text-[11px] uppercase tracking-wider font-semibold text-[#111111] flex items-center justify-between">
              <span className="flex items-center space-x-1.5">
                <MapPin size={14} className="text-[#C5A46D]" />
                <span>Select Retail Boutique / Stock Location:</span>
              </span>
            </label>

            <select
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-3 text-xs font-medium text-[#111111] focus:outline-none focus:border-[#C5A46D]"
            >
              {branches.map((b) => {
                const totalBranchStock = product.stockBreakdown
                  .filter(
                    (sb) =>
                      (typeof sb.branch === 'string' ? sb.branch : sb.branch._id) === b._id
                  )
                  .reduce((sum, sb) => sum + sb.available, 0);

                return (
                  <option key={b._id} value={b._id}>
                    {b.name} — {totalBranchStock > 0 ? `${totalBranchStock} available in store` : 'Out of stock at this branch'}
                  </option>
                );
              })}
            </select>
          </div>

          {/* ── 2. Interactive Color Selector ── */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-wider font-semibold text-[#111111]">
              <span>Color: <span className="font-normal text-[#666666]">{selectedColor}</span></span>
            </div>
            <div className="flex flex-wrap gap-2">
              {allColors.map((color) => {
                const available = isColorAvailable(color);
                const isSelected = selectedColor.toLowerCase() === color.toLowerCase();
                return (
                  <button
                    key={color}
                    onClick={() => {
                      setSelectedColor(color);
                      // Auto-select first available size for this color if current is unavailable
                      if (!isSizeAvailable(selectedSize)) {
                        const firstSize = allSizes.find((s) => getStockForVariant(color, s) > 0);
                        if (firstSize) setSelectedSize(firstSize);
                      }
                    }}
                    className={`px-3.5 py-2 text-xs border uppercase tracking-wider transition ${
                      isSelected
                        ? 'border-[#111111] bg-[#111111] text-white font-bold'
                        : available
                        ? 'border-[#E5E5E5] bg-white text-[#333333] hover:border-black'
                        : 'border-[#EAEAEA] bg-[#F9F9F9] text-[#AAAAAA] line-through'
                    }`}
                  >
                    {color}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── 3. Interactive Size Selector ── */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-wider font-semibold text-[#111111]">
              <span>Size: <span className="font-normal text-[#666666]">{selectedSize}</span></span>
              <span className="text-[10px] text-[#888888] underline cursor-pointer">
                Size Guide
              </span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {allSizes.map((size) => {
                const available = isSizeAvailable(size);
                const isSelected = selectedSize.toLowerCase() === size.toLowerCase();
                return (
                  <button
                    key={size}
                    disabled={!available}
                    onClick={() => setSelectedSize(size)}
                    className={`py-2 text-xs border text-center transition ${
                      isSelected
                        ? 'border-[#111111] bg-[#111111] text-white font-bold'
                        : available
                        ? 'border-[#E5E5E5] bg-white text-[#333333] hover:border-black'
                        : 'border-[#EEEEEE] bg-[#FAFAFA] text-[#CCCCCC] cursor-not-allowed line-through'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stock Indicator Status */}
          <div className="text-xs">
            {currentAvailableStock > 0 ? (
              <p className="text-emerald-700 flex items-center space-x-1.5 font-medium">
                <Check size={14} />
                <span>
                  In Stock ({currentAvailableStock} units available at chosen boutique)
                </span>
              </p>
            ) : (
              <p className="text-red-600 flex items-center space-x-1.5 font-medium">
                <AlertCircle size={14} />
                <span>Selected combination is currently out of stock at this branch.</span>
              </p>
            )}
          </div>

          {/* Quantity + Add to Cart + Favorite */}
          <div className="pt-2 flex items-center space-x-3">
            {/* Quantity Picker */}
            <div className="flex items-center border border-[#CCCCCC] bg-white">
              <button
                disabled={quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-3 text-xs text-[#333333] hover:bg-neutral-100 disabled:opacity-40"
              >
                -
              </button>
              <span className="px-3 py-3 text-xs font-semibold text-[#111111] min-w-[2rem] text-center">
                {quantity}
              </span>
              <button
                disabled={quantity >= currentAvailableStock}
                onClick={() => setQuantity((q) => Math.min(currentAvailableStock, q + 1))}
                className="px-3 py-3 text-xs text-[#333333] hover:bg-neutral-100 disabled:opacity-40"
              >
                +
              </button>
            </div>

            {/* Add To Cart */}
            <button
              disabled={currentAvailableStock === 0}
              onClick={handleAddToCart}
              className="flex-1 py-3.5 bg-[#111111] text-white text-xs uppercase tracking-widest font-semibold flex items-center justify-center space-x-2 hover:bg-[#C5A46D] hover:text-black transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ShoppingBag size={16} />
              <span>{currentAvailableStock > 0 ? 'Add To Bag' : 'Out Of Stock'}</span>
            </button>

            {/* Favorite Toggle */}
            <button
              onClick={() => toggleFavorite(product)}
              className="p-3.5 border border-[#CCCCCC] hover:border-black transition"
              aria-label="Save to favorites"
            >
              <Heart
                size={18}
                className={favorite ? 'fill-[#C5A46D] text-[#C5A46D]' : 'text-[#111111]'}
              />
            </button>
          </div>

          {/* Toast Notification message */}
          {actionMessage && (
            <div className="p-3 bg-neutral-900 text-white text-xs flex items-center space-x-2 animate-in fade-in">
              <Check size={14} className="text-[#C5A46D]" />
              <span>{actionMessage}</span>
            </div>
          )}

          {/* Luxury Guarantees */}
          <div className="pt-6 border-t border-[#E8E8E8] grid grid-cols-2 gap-4 text-xs text-[#666666]">
            <div className="flex items-center space-x-2">
              <Truck size={16} className="text-[#C5A46D]" />
              <span>Express courier or store pickup</span>
            </div>
            <div className="flex items-center space-x-2">
              <Shield size={16} className="text-[#C5A46D]" />
              <span>100% Guaranteed Authentic</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Client Reviews & Ratings Section ── */}
      <section className="pt-12 border-t border-[#E8E8E8]">
        <div className="max-w-4xl mx-auto space-y-10">
          <div className="text-center space-y-2">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#C5A46D] font-semibold block">
              Testimonials
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111]">
              Client Reviews & Feedback
            </h2>
            <p className="text-xs text-[#888888]">
              Average score: {product.avgRating.toFixed(1)} / 5 ({product.reviewCount} verified experiences)
            </p>
          </div>

          {/* Review Submission Form */}
          <div className="bg-white border border-[#E8E8E8] p-6 sm:p-8 space-y-4">
            <h3 className="text-xs uppercase tracking-widest font-semibold text-[#111111]">
              Share Your Experience
            </h3>

            {reviewSuccess ? (
              <div className="p-3 bg-emerald-50 text-emerald-800 text-xs border border-emerald-200">
                {reviewSuccess}
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#666666] block mb-1">
                    Your Rating
                  </label>
                  <div className="flex space-x-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRating(star)}
                        className="text-[#C5A46D] p-1 focus:outline-none"
                      >
                        <Star
                          size={20}
                          className={star <= rating ? 'fill-[#C5A46D]' : 'text-neutral-300'}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#666666] block mb-1">
                    Your Comments
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Describe the fabric, sizing, and your boutique experience..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-3 text-xs text-[#111111] focus:outline-none focus:border-[#C5A46D]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-6 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-widest font-semibold hover:bg-[#C5A46D] hover:text-black transition disabled:opacity-40"
                >
                  {submittingReview ? 'Submitting...' : 'Post Client Review'}
                </button>
              </form>
            )}
          </div>

          {/* Reviews List */}
          <div className="space-y-4">
            {product.reviews && product.reviews.length > 0 ? (
              product.reviews.map((rev) => (
                <div key={rev._id} className="bg-white border border-[#E8E8E8] p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#111111]">
                      {rev.customerId ? `${rev.customerId.firstName} ${rev.customerId.lastName}` : 'Verified Client'}
                    </span>
                    <div className="flex text-[#C5A46D]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          size={12}
                          className={i < rev.rating ? 'fill-[#C5A46D]' : 'text-neutral-300'}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-[#555555] leading-relaxed font-light">{rev.comment}</p>
                  <span className="text-[10px] text-[#999999] block pt-1">
                    {new Date(rev.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-center text-xs text-neutral-400 py-6">
                No reviews yet. Be the first to share your thoughts on this garment.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ── Related Products ── */}
      {relatedProducts.length > 0 && (
        <section className="pt-12 border-t border-[#E8E8E8] space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#C5A46D] font-semibold block">
                Complementary Styles
              </span>
              <h2 className="font-serif text-2xl font-bold text-[#111111]">
                You May Also Admire
              </h2>
            </div>
            <Link
              to="/catalog"
              className="text-xs uppercase tracking-widest text-[#111111] hover:text-[#C5A46D] font-semibold"
            >
              Browse All
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
