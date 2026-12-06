import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  MapPin,
  Star,
  Shield,
  Truck,
  Check,
  AlertCircle,
} from 'lucide-react';
import api from '../services/api';
import { ProductDetail, Branch, Product } from '../types';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { ProductCard } from '../components/common/ProductCard';

export const ProductDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();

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

  const isColorAvailable = (color: string) => {
    if (!product || !selectedBranchId) return false;
    return product.stockBreakdown.some(
      (sb) =>
        (typeof sb.branch === 'string' ? sb.branch : sb.branch._id) === selectedBranchId &&
        sb.color.toLowerCase() === color.toLowerCase() &&
        sb.available > 0
    );
  };

  const isSizeAvailable = (size: string) => {
    if (!selectedColor) return false;
    return getStockForVariant(selectedColor, size) > 0;
  };

  const currentAvailableStock =
    selectedColor && selectedSize ? getStockForVariant(selectedColor, selectedSize) : 0;

  const handleAddToCart = () => {
    if (!product || !selectedBranchId || !selectedColor || !selectedSize) return;

    if (currentAvailableStock < quantity) {
      setActionMessage('Not enough stock available for selected variant.');
      setTimeout(() => setActionMessage(null), 3000);
      return;
    }

    const branchObj = branches.find((b) => b._id === selectedBranchId);

    addToCart({
      productId: product._id,
      productName: product.name,
      slug: product.slug,
      brand: product.brand,
      price: product.discountPrice || product.price,
      originalPrice: product.price,
      image: galleryImages[0],
      color: selectedColor,
      size: selectedSize,
      quantity,
      branchId: selectedBranchId,
      branchName: branchObj ? branchObj.name : 'Main Store',
      maxStock: currentAvailableStock,
    });

    setActionMessage(`Added ${quantity} item(s) to your shopping bag.`);
    setTimeout(() => setActionMessage(null), 3000);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !comment.trim()) return;

    setSubmittingReview(true);
    setReviewSuccess(null);

    try {
      const res = await api.post(`/products/${product._id}/reviews`, {
        rating,
        comment,
      });

      if (res.data.success) {
        setReviewSuccess('Your review has been published. Thank you!');
        setComment('');
        const updated = await api.get(`/products/${slug}`);
        if (updated.data.success) {
          setProduct(updated.data.data);
        }
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Could not submit review. Please try again.');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-[#D2CF9A] min-h-screen py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse space-y-8">
          <div className="h-6 w-48 bg-[#323D25] rounded"></div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 aspect-[3/4] bg-[#323D25] rounded"></div>
            <div className="lg:col-span-5 space-y-4">
              <div className="h-8 bg-[#323D25] w-3/4 rounded"></div>
              <div className="h-6 bg-[#323D25] w-1/3 rounded"></div>
              <div className="h-24 bg-[#323D25] rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="bg-[#D2CF9A] min-h-screen py-20 text-center space-y-4 text-[#28301C]">
        <h2 className="font-serif text-2xl font-bold">Product not found</h2>
        <Link to="/catalog" className="text-xs uppercase tracking-widest text-[#28301C] underline font-bold">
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
    <div className="bg-[#D2CF9A] min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* ── Breadcrumb ── */}
        <nav className="text-[11px] uppercase tracking-widest text-[#9A7E3B] flex items-center space-x-2 font-nav font-bold">
          <Link to="/" className="hover:text-[#28301C]">
            Home
          </Link>
          <span>/</span>
          <Link to="/catalog" className="hover:text-[#28301C]">
            Catalog
          </Link>
          <span>/</span>
          <span className="text-[#28301C] font-bold">{product.name}</span>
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
                  className={`relative w-16 sm:w-20 aspect-[3/4] overflow-hidden border transition flex-shrink-0 cursor-pointer ${
                    selectedImage === idx
                      ? 'border-[#9A7E3B] ring-2 ring-[#9A7E3B]'
                      : 'border-[#28301C]/60 opacity-70 hover:opacity-100'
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
            <div className="relative flex-1 aspect-[3/4] bg-[#28301C] overflow-hidden border border-[#28301C] shadow-lg">
              {discountPercent > 0 && (
                <div className="absolute top-4 left-4 z-10 bg-[#9A7E3B] text-[#28301C] border border-[#9A7E3B] text-xs font-bold px-3 py-1 tracking-widest uppercase">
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

          {/* Right: Product Actions & Stock Selection (5 Cols) in Rich Forest Olive (#323D25) */}
          <div className="lg:col-span-5 space-y-6 bg-[#323D25] border border-[#28301C] p-6 sm:p-8 shadow-md text-[#D2CF9A]">
            <div>
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#9A7E3B] font-semibold block font-nav">
                {product.brand}
              </span>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#D2CF9A] mt-1">
                {product.name}
              </h1>
              <p className="text-[11px] text-[#9A7E3B] mt-1">SKU: {product.sku}</p>

              {/* Ratings Summary */}
              <div className="flex items-center space-x-2 mt-3 text-xs">
                <div className="flex items-center text-[#9A7E3B]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      className={
                        i < Math.round(product.avgRating)
                          ? 'fill-[#9A7E3B]'
                          : 'text-[#28301C]'
                      }
                    />
                  ))}
                </div>
                <span className="font-semibold text-[#D2CF9A]">
                  {product.avgRating > 0 ? product.avgRating.toFixed(1) : 'New'}
                </span>
                <span className="text-[#D2CF9A]/70">({product.reviewCount} client reviews)</span>
              </div>

              {/* Price */}
              <div className="mt-4 flex items-baseline space-x-3">
                <span className="text-2xl font-bold text-[#D2CF9A]">
                  {(product.discountPrice || product.price).toLocaleString()} UZS
                </span>
                {product.discountPrice && (
                  <span className="text-sm text-[#D2CF9A]/50 line-through">
                    {product.price.toLocaleString()} UZS
                  </span>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="pt-4 border-t border-[#28301C]">
              <p className="text-xs text-[#D2CF9A]/85 leading-relaxed font-light">
                {product.description ||
                  'Tailored from premium natural yarns with a refined modern silhouette. Styled for effortless sophistication and longevity.'}
              </p>
            </div>

            {/* ── 1. Real-time Branch Selector ── */}
            <div className="pt-4 border-t border-[#28301C] space-y-2">
              <label className="text-[11px] uppercase tracking-wider font-semibold text-[#9A7E3B] flex items-center justify-between font-nav">
                <span className="flex items-center space-x-1.5">
                  <MapPin size={14} className="text-[#9A7E3B]" />
                  <span>Select Retail Boutique / Stock Location:</span>
                </span>
              </label>

              <select
                value={selectedBranchId}
                onChange={(e) => setSelectedBranchId(e.target.value)}
                className="w-full bg-[#28301C] border border-[#9A7E3B]/40 p-3 text-xs font-medium text-[#D2CF9A] focus:outline-none focus:border-[#9A7E3B] cursor-pointer"
              >
                {branches.map((b) => {
                  const totalBranchStock = product.stockBreakdown
                    .filter(
                      (sb) =>
                        (typeof sb.branch === 'string' ? sb.branch : sb.branch._id) === b._id
                    )
                    .reduce((sum, sb) => sum + sb.available, 0);

                  return (
                    <option key={b._id} value={b._id} className="bg-[#28301C] text-[#D2CF9A]">
                      {b.name} — {totalBranchStock > 0 ? `${totalBranchStock} available in store` : 'Out of stock at this branch'}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* ── 2. Interactive Color Selector ── */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-wider font-semibold text-[#9A7E3B] font-nav">
                <span>Color: <span className="font-normal text-[#D2CF9A]">{selectedColor}</span></span>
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
                        if (!isSizeAvailable(selectedSize)) {
                          const firstSize = allSizes.find((s) => getStockForVariant(color, s) > 0);
                          if (firstSize) setSelectedSize(firstSize);
                        }
                      }}
                      className={`px-3.5 py-2 text-xs border uppercase tracking-wider transition ${
                        isSelected
                          ? 'border-[#9A7E3B] bg-[#9A7E3B] text-[#28301C] font-bold'
                          : available
                          ? 'border-[#28301C] bg-[#28301C] text-[#D2CF9A] hover:border-[#9A7E3B]'
                          : 'border-[#28301C]/50 bg-[#28301C]/30 text-[#D2CF9A]/40 line-through'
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
              <div className="flex items-center justify-between text-[11px] uppercase tracking-wider font-semibold text-[#9A7E3B] font-nav">
                <span>Size: <span className="font-normal text-[#D2CF9A]">{selectedSize}</span></span>
                <span className="text-[10px] text-[#9A7E3B] underline cursor-pointer">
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
                          ? 'border-[#9A7E3B] bg-[#9A7E3B] text-[#28301C] font-bold'
                          : available
                          ? 'border-[#28301C] bg-[#28301C] text-[#D2CF9A] hover:border-[#9A7E3B]'
                          : 'border-[#28301C]/50 bg-[#28301C]/30 text-[#D2CF9A]/40 cursor-not-allowed line-through'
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
                <p className="text-emerald-400 flex items-center space-x-1.5 font-medium">
                  <Check size={14} />
                  <span>
                    In Stock ({currentAvailableStock} units available at chosen boutique)
                  </span>
                </p>
              ) : (
                <p className="text-rose-400 flex items-center space-x-1.5 font-medium">
                  <AlertCircle size={14} />
                  <span>Selected combination is currently out of stock at this branch.</span>
                </p>
              )}
            </div>

            {/* Quantity + Add to Cart + Favorite */}
            <div className="pt-2 flex items-center space-x-3">
              {/* Quantity Picker */}
              <div className="flex items-center border border-[#28301C] bg-[#28301C]">
                <button
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-3 text-xs text-[#D2CF9A] hover:bg-[#323D25] disabled:opacity-40"
                >
                  -
                </button>
                <span className="px-3 py-3 text-xs font-semibold text-[#D2CF9A] min-w-[2rem] text-center">
                  {quantity}
                </span>
                <button
                  disabled={quantity >= currentAvailableStock}
                  onClick={() => setQuantity((q) => Math.min(currentAvailableStock, q + 1))}
                  className="px-3 py-3 text-xs text-[#D2CF9A] hover:bg-[#323D25] disabled:opacity-40"
                >
                  +
                </button>
              </div>

              {/* Add To Cart: Antique Brushed Gold (#9A7E3B) with Bold Obsidian (#28301C) Text */}
              <button
                disabled={currentAvailableStock === 0}
                onClick={handleAddToCart}
                className="flex-1 py-3.5 bg-[#9A7E3B] text-[#28301C] text-xs uppercase tracking-widest font-bold flex items-center justify-center space-x-2 hover:bg-[#AB8C42] border border-[#9A7E3B] transition disabled:opacity-40 disabled:cursor-not-allowed font-nav"
              >
                <ShoppingBag size={16} />
                <span>{currentAvailableStock > 0 ? 'Add To Bag' : 'Out Of Stock'}</span>
              </button>

              {/* Favorite Toggle */}
              <button
                onClick={() => toggleFavorite(product)}
                className="p-3.5 border border-[#28301C] bg-[#28301C] hover:border-[#9A7E3B] transition"
                aria-label="Save to favorites"
              >
                <Heart
                  size={18}
                  className={favorite ? 'fill-[#9A7E3B] text-[#9A7E3B]' : 'text-[#D2CF9A]'}
                />
              </button>
            </div>

            {/* Toast Notification message */}
            {actionMessage && (
              <div className="p-3 bg-[#28301C] border border-[#9A7E3B] text-[#D2CF9A] text-xs flex items-center space-x-2 animate-in fade-in">
                <Check size={14} className="text-[#9A7E3B]" />
                <span>{actionMessage}</span>
              </div>
            )}

            {/* Luxury Guarantees */}
            <div className="pt-6 border-t border-[#28301C] grid grid-cols-2 gap-4 text-xs text-[#D2CF9A]/80">
              <div className="flex items-center space-x-2">
                <Truck size={16} className="text-[#9A7E3B]" />
                <span>Express courier or store pickup</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield size={16} className="text-[#9A7E3B]" />
                <span>100% Guaranteed Authentic</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Client Reviews & Ratings Section ── */}
        <section className="pt-12 border-t border-[#28301C]/20">
          <div className="max-w-4xl mx-auto space-y-10">
            <div className="text-center space-y-2">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#9A7E3B] font-bold block font-nav">
                Testimonials
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#28301C]">
                Client Reviews & Feedback
              </h2>
              <p className="text-xs text-[#28301C]/80">
                Average score: {product.avgRating.toFixed(1)} / 5 ({product.reviewCount} verified experiences)
              </p>
            </div>

            {/* Review Submission Form in Rich Forest Olive (#323D25) */}
            <div className="bg-[#323D25] border border-[#28301C] p-6 sm:p-8 space-y-4 text-[#D2CF9A] shadow-md">
              <h3 className="text-xs uppercase tracking-widest font-semibold text-[#D2CF9A] font-serif">
                Share Your Experience
              </h3>

              {reviewSuccess ? (
                <div className="p-3 bg-[#28301C] text-[#D2CF9A] text-xs border border-[#9A7E3B]">
                  {reviewSuccess}
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="text-[11px] uppercase tracking-wider text-[#9A7E3B] block mb-1 font-nav">
                      Your Rating
                    </label>
                    <div className="flex space-x-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setRating(star)}
                          className="text-[#9A7E3B] p-1 focus:outline-none"
                        >
                          <Star
                            size={20}
                            className={star <= rating ? 'fill-[#9A7E3B]' : 'text-[#28301C]'}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] uppercase tracking-wider text-[#9A7E3B] block mb-1 font-nav">
                      Your Comments
                    </label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Describe the fabric, sizing, and your boutique experience..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      className="w-full bg-[#28301C] border border-[#9A7E3B]/40 p-3 text-xs text-[#D2CF9A] placeholder-[#D2CF9A]/50 focus:outline-none focus:border-[#9A7E3B]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="px-6 py-2.5 bg-[#9A7E3B] text-[#28301C] text-xs uppercase tracking-widest font-bold hover:bg-[#AB8C42] border border-[#9A7E3B] transition disabled:opacity-40 font-nav"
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
                  <div key={rev._id} className="bg-[#323D25] border border-[#28301C] p-5 space-y-2 text-[#D2CF9A]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#D2CF9A]">
                        {rev.customerId ? `${rev.customerId.firstName} ${rev.customerId.lastName}` : 'Verified Client'}
                      </span>
                      <div className="flex text-[#9A7E3B]">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            size={12}
                            className={i < rev.rating ? 'fill-[#9A7E3B]' : 'text-[#28301C]'}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-[#D2CF9A]/85 leading-relaxed font-light">{rev.comment}</p>
                    <span className="text-[10px] text-[#9A7E3B] block pt-1">
                      {new Date(rev.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-center text-xs text-[#28301C] py-6 font-medium">
                  No reviews yet. Be the first to share your thoughts on this garment.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* ── Related Products ── */}
        {relatedProducts.length > 0 && (
          <section className="pt-12 border-t border-[#28301C]/20 space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#9A7E3B] font-bold block font-nav">
                  Complementary Styles
                </span>
                <h2 className="font-serif text-2xl font-bold text-[#28301C]">
                  You May Also Admire
                </h2>
              </div>
              <Link
                to="/catalog"
                className="text-xs uppercase tracking-widest text-[#28301C] hover:text-[#9A7E3B] font-semibold font-nav"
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
    </div>
  );
};
