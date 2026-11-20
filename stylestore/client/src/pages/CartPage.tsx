import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ArrowRight, ShoppingBag, Truck, ShieldCheck, MapPin } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const CartPage: React.FC = () => {
  const { cart, removeFromCart, updateQuantity, clearCart, cartSubtotal } = useCart();
  const navigate = useNavigate();

  const freeDeliveryThreshold = 500000;
  const deliveryFee = cartSubtotal >= freeDeliveryThreshold ? 0 : 25000;
  const progressPercent = Math.min(100, Math.round((cartSubtotal / freeDeliveryThreshold) * 100));

  if (cart.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 mx-auto rounded-full bg-white border border-[#E8E8E8] flex items-center justify-center text-[#888888]">
          <ShoppingBag size={28} />
        </div>
        <div className="space-y-2">
          <h1 className="font-serif text-3xl font-bold text-[#111111]">
            Your Shopping Bag Is Empty
          </h1>
          <p className="text-xs text-[#777777] max-w-md mx-auto leading-relaxed">
            Discover our latest tailoring, footwear, and accessory collections to add timeless pieces to your wardrobe.
          </p>
        </div>
        <div>
          <Link
            to="/catalog"
            className="inline-flex items-center px-8 py-3.5 bg-[#111111] text-white text-xs uppercase tracking-widest font-semibold hover:bg-[#C5A46D] hover:text-black transition"
          >
            <span>Explore Catalog</span>
            <ArrowRight size={14} className="ml-2" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <div className="border-b border-[#E8E8E8] pb-6">
        <span className="text-[11px] uppercase tracking-widest text-[#888888]">
          Checkout Step 1 of 2
        </span>
        <h1 className="font-serif text-3xl font-bold text-[#111111] mt-1">
          Shopping Bag ({cart.reduce((sum, item) => sum + item.quantity, 0)} Items)
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Cart Items Table (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Free delivery progress bar */}
          <div className="bg-white border border-[#E8E8E8] p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center space-x-1.5 text-[#111111] font-medium">
                <Truck size={15} className="text-[#C5A46D]" />
                {cartSubtotal >= freeDeliveryThreshold ? (
                  <span className="text-emerald-700 font-semibold">
                    You have unlocked Complimentary Express Delivery!
                  </span>
                ) : (
                  <span>
                    Add{' '}
                    <strong className="text-[#C5A46D]">
                      {(freeDeliveryThreshold - cartSubtotal).toLocaleString()} UZS
                    </strong>{' '}
                    more to unlock free express shipping
                  </span>
                )}
              </span>
              <span className="text-[11px] font-bold text-[#888888]">{progressPercent}%</span>
            </div>
            <div className="w-full bg-[#EEEEEE] h-1.5 overflow-hidden">
              <div
                className="bg-[#C5A46D] h-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Cart Item Cards */}
          <div className="bg-white border border-[#E8E8E8] divide-y divide-[#F0F0F0]">
            {cart.map((item, index) => (
              <div
                key={`${item.productId}-${item.color}-${item.size}-${index}`}
                className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                {/* Image + Info */}
                <div className="flex items-center space-x-4 flex-1">
                  <img
                    src={item.image}
                    alt={item.productName}
                    className="w-20 h-24 object-cover bg-neutral-100 flex-shrink-0 border border-[#E5E5E5]"
                  />
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-[#888888] font-medium block">
                      {item.brand}
                    </span>
                    <Link
                      to={`/product/${item.slug}`}
                      className="text-sm font-semibold text-[#111111] hover:text-[#C5A46D] transition"
                    >
                      {item.productName}
                    </Link>
                    <div className="text-xs text-[#666666] flex items-center space-x-3 pt-1">
                      <span>Color: <strong>{item.color}</strong></span>
                      <span>•</span>
                      <span>Size: <strong>{item.size}</strong></span>
                    </div>
                    {item.branchName && (
                      <div className="text-[11px] text-[#A3834D] flex items-center space-x-1 pt-0.5">
                        <MapPin size={12} />
                        <span>Pickup Boutique: {item.branchName}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Price + Quantity Controls */}
                <div className="flex items-center justify-between w-full sm:w-auto sm:space-x-8 pt-3 sm:pt-0 border-t sm:border-0 border-[#F5F5F5]">
                  {/* Quantity Control */}
                  <div className="flex items-center border border-[#CCCCCC]">
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.color, item.size, item.quantity - 1)
                      }
                      className="px-2.5 py-1 text-xs hover:bg-neutral-100"
                    >
                      -
                    </button>
                    <span className="px-3 py-1 text-xs font-semibold text-[#111111]">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.color, item.size, item.quantity + 1)
                      }
                      className="px-2.5 py-1 text-xs hover:bg-neutral-100"
                    >
                      +
                    </button>
                  </div>

                  {/* Subtotal */}
                  <div className="text-right min-w-[7rem]">
                    <p className="text-sm font-bold text-[#111111]">
                      {(item.price * item.quantity).toLocaleString()} UZS
                    </p>
                    {item.quantity > 1 && (
                      <p className="text-[10px] text-[#888888]">
                        {item.price.toLocaleString()} UZS each
                      </p>
                    )}
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromCart(item.productId, item.color, item.size)}
                    className="text-[#999999] hover:text-red-600 transition p-1"
                    title="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between">
            <Link
              to="/catalog"
              className="text-xs uppercase tracking-widest text-[#111111] hover:text-[#C5A46D] font-semibold"
            >
              ← Continue Shopping
            </Link>
            <button
              onClick={clearCart}
              className="text-xs uppercase tracking-widest text-red-600 hover:underline font-medium"
            >
              Clear Bag
            </button>
          </div>
        </div>

        {/* Right: Order Summary Sidebar (4 Cols) */}
        <div className="lg:col-span-4">
          <div className="bg-white border border-[#E8E8E8] p-6 space-y-6 sticky top-28">
            <h2 className="text-xs uppercase tracking-widest font-bold text-[#111111] border-b border-[#F0F0F0] pb-3">
              Order Summary
            </h2>

            <div className="space-y-3 text-xs text-[#555555]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-[#111111]">
                  {cartSubtotal.toLocaleString()} UZS
                </span>
              </div>

              <div className="flex justify-between">
                <span>Estimated Delivery</span>
                <span>
                  {deliveryFee === 0 ? (
                    <strong className="text-emerald-700 uppercase tracking-wider">Free</strong>
                  ) : (
                    `${deliveryFee.toLocaleString()} UZS`
                  )}
                </span>
              </div>

              <div className="pt-3 border-t border-[#F0F0F0] flex justify-between items-baseline text-sm">
                <span className="font-bold text-[#111111]">Estimated Total</span>
                <span className="text-lg font-bold text-[#111111]">
                  {(cartSubtotal + deliveryFee).toLocaleString()} UZS
                </span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-4 bg-[#111111] text-white text-xs uppercase tracking-widest font-semibold flex items-center justify-center space-x-2 hover:bg-[#C5A46D] hover:text-black transition duration-300"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight size={15} />
            </button>

            <div className="pt-4 border-t border-[#F0F0F0] text-[11px] text-[#888888] space-y-2">
              <div className="flex items-center space-x-2">
                <ShieldCheck size={14} className="text-[#C5A46D]" />
                <span>Protected SSL Checkout & Inventory Reservation</span>
              </div>
              <p>Prices include all applicable VAT and local taxes.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
