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
      <div className="bg-[#D2CF9A] min-h-screen py-20 flex items-center justify-center">
        <div className="max-w-xl mx-auto px-4 text-center space-y-6 bg-[#323D25] border border-[#28301C] p-10 sm:p-14 shadow-xl text-[#D2CF9A]">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#28301C] border border-[#9A7E3B]/40 flex items-center justify-center text-[#9A7E3B]">
            <ShoppingBag size={28} />
          </div>
          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-bold text-[#D2CF9A]">
              Your Shopping Bag Is Empty
            </h1>
            <p className="text-xs text-[#D2CF9A]/80 max-w-md mx-auto leading-relaxed">
              Discover our latest tailoring, footwear, and accessory collections to add timeless pieces to your wardrobe.
            </p>
          </div>
          <div>
            <Link
              to="/catalog"
              className="inline-flex items-center px-8 py-3.5 bg-[#9A7E3B] text-[#28301C] text-xs uppercase tracking-widest font-bold hover:bg-[#AB8C42] border border-[#9A7E3B] transition font-nav"
            >
              <span>Explore Catalog</span>
              <ArrowRight size={14} className="ml-2" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#D2CF9A] min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="border-b border-[#28301C]/20 pb-6">
          <span className="text-[11px] uppercase tracking-widest text-[#9A7E3B] font-nav font-bold">
            Checkout Step 1 of 2
          </span>
          <h1 className="font-serif text-3xl font-bold text-[#28301C] mt-1">
            Shopping Bag ({cart.reduce((sum, item) => sum + item.quantity, 0)} Items)
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Cart Items Table (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Free delivery progress bar */}
            <div className="bg-[#323D25] border border-[#28301C] p-4 space-y-2 text-[#D2CF9A] shadow-sm">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center space-x-1.5 text-[#D2CF9A] font-medium">
                  <Truck size={15} className="text-[#9A7E3B]" />
                  {cartSubtotal >= freeDeliveryThreshold ? (
                    <span className="text-emerald-400 font-semibold">
                      You have unlocked Complimentary Express Delivery!
                    </span>
                  ) : (
                    <span>
                      Add{' '}
                      <strong className="text-[#9A7E3B]">
                        {(freeDeliveryThreshold - cartSubtotal).toLocaleString()} UZS
                      </strong>{' '}
                      more to unlock free express shipping
                    </span>
                  )}
                </span>
                <span className="text-[11px] font-bold text-[#9A7E3B]">{progressPercent}%</span>
              </div>
              <div className="w-full bg-[#28301C] h-1.5 overflow-hidden">
                <div
                  className="bg-[#9A7E3B] h-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Cart Item Cards */}
            <div className="bg-[#323D25] border border-[#28301C] divide-y divide-[#28301C] text-[#D2CF9A] shadow-md">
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
                      className="w-20 h-24 object-cover bg-[#28301C] flex-shrink-0 border border-[#28301C]"
                    />
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase tracking-wider text-[#9A7E3B] font-medium block font-nav">
                        {item.brand}
                      </span>
                      <Link
                        to={`/product/${item.slug}`}
                        className="text-sm font-semibold text-[#D2CF9A] hover:text-[#9A7E3B] transition"
                      >
                        {item.productName}
                      </Link>
                      <div className="text-xs text-[#D2CF9A]/80 flex items-center space-x-3 pt-1">
                        <span>Color: <strong className="text-[#D2CF9A]">{item.color}</strong></span>
                        <span>•</span>
                        <span>Size: <strong className="text-[#D2CF9A]">{item.size}</strong></span>
                      </div>
                      {item.branchName && (
                        <div className="text-[11px] text-[#D2CF9A]/75 flex items-center space-x-1 pt-0.5">
                          <MapPin size={12} className="text-[#9A7E3B]" />
                          <span>Pickup Boutique: {item.branchName}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Price + Quantity Controls */}
                  <div className="flex items-center justify-between w-full sm:w-auto sm:space-x-8 pt-3 sm:pt-0 border-t sm:border-0 border-[#28301C]">
                    {/* Quantity Control */}
                    <div className="flex items-center border border-[#28301C] bg-[#28301C]">
                      <button
                        onClick={() =>
                          updateQuantity(item.productId, item.color, item.size, item.quantity - 1)
                        }
                        className="px-2.5 py-1 text-xs text-[#D2CF9A] hover:bg-[#323D25]"
                      >
                        -
                      </button>
                      <span className="px-3 py-1 text-xs font-semibold text-[#D2CF9A]">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          updateQuantity(item.productId, item.color, item.size, item.quantity + 1)
                        }
                        className="px-2.5 py-1 text-xs text-[#D2CF9A] hover:bg-[#323D25]"
                      >
                        +
                      </button>
                    </div>

                    {/* Subtotal */}
                    <div className="text-right min-w-[7rem]">
                      <p className="text-sm font-bold text-[#D2CF9A]">
                        {(item.price * item.quantity).toLocaleString()} UZS
                      </p>
                      {item.quantity > 1 && (
                        <p className="text-[10px] text-[#9A7E3B]">
                          {item.price.toLocaleString()} UZS each
                        </p>
                      )}
                    </div>

                    {/* Remove Button */}
                    <button
                      onClick={() => removeFromCart(item.productId, item.color, item.size)}
                      className="text-[#9A7E3B] hover:text-red-400 transition p-1"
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
                className="text-xs uppercase tracking-widest text-[#28301C] hover:text-[#9A7E3B] font-semibold font-nav"
              >
                ← Continue Shopping
              </Link>
              <button
                onClick={clearCart}
                className="text-xs uppercase tracking-widest text-[#28301C] hover:underline font-bold font-nav cursor-pointer"
              >
                Clear Bag
              </button>
            </div>
          </div>

          {/* Right: Order Summary Sidebar (4 Cols) */}
          <div className="lg:col-span-4">
            <div className="bg-[#323D25] border border-[#28301C] p-6 space-y-6 sticky top-28 text-[#D2CF9A] shadow-md">
              <h2 className="text-xs uppercase tracking-widest font-bold text-[#D2CF9A] border-b border-[#28301C] pb-3 font-serif">
                Order Summary
              </h2>

              <div className="space-y-3 text-xs text-[#D2CF9A]/85">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#D2CF9A]">
                    {cartSubtotal.toLocaleString()} UZS
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Estimated Delivery</span>
                  <span>
                    {deliveryFee === 0 ? (
                      <strong className="text-emerald-400 uppercase tracking-wider">Free</strong>
                    ) : (
                      `${deliveryFee.toLocaleString()} UZS`
                    )}
                  </span>
                </div>

                <div className="pt-3 border-t border-[#28301C] flex justify-between items-baseline text-sm">
                  <span className="font-bold text-[#D2CF9A]">Estimated Total</span>
                  <span className="text-lg font-bold text-[#9A7E3B]">
                    {(cartSubtotal + deliveryFee).toLocaleString()} UZS
                  </span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full py-4 bg-[#9A7E3B] text-[#28301C] text-xs uppercase tracking-widest font-bold flex items-center justify-center space-x-2 hover:bg-[#AB8C42] border border-[#9A7E3B] transition duration-300 font-nav shadow-lg"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight size={15} />
              </button>

              <div className="pt-4 border-t border-[#28301C] text-[11px] text-[#D2CF9A]/70 space-y-2">
                <div className="flex items-center space-x-2">
                  <ShieldCheck size={14} className="text-[#9A7E3B]" />
                  <span>Protected SSL Checkout & Inventory Reservation</span>
                </div>
                <p>Prices include all applicable VAT and local taxes.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
