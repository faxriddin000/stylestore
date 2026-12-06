import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Truck,
  CreditCard,
  Banknote,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Clock,
  Package,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Branch, Order } from '../types';

export const CheckoutPage: React.FC = () => {
  const { cart, clearCart, cartSubtotal } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [branches, setBranches] = useState<Branch[]>([]);
  const [loadingBranches, setLoadingBranches] = useState(true);

  // Form states
  const [customerName, setCustomerName] = useState(
    user?.fullName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim()
  );
  const [phone, setPhone] = useState(user?.phone || '+998 ');
  const [deliveryMethod, setDeliveryMethod] = useState<'pickup' | 'delivery'>('pickup');
  const [selectedBranchId, setSelectedBranchId] = useState<string>('');
  const [city, setCity] = useState('Tashkent');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'transfer'>('cash');
  const [notes, setNotes] = useState('');

  // Processing states
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  // Load branches
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const res = await api.get('/branches');
        if (res.data.success && res.data.data.length > 0) {
          setBranches(res.data.data);
          // Default to cart's branch if available, else first
          const cartBranch = cart.length > 0 ? cart[0].branchId : '';
          const match = res.data.data.find((b: Branch) => b._id === cartBranch);
          setSelectedBranchId(match ? match._id : res.data.data[0]._id);
        }
      } catch (err) {
        console.error('Failed to load branches', err);
      } finally {
        setLoadingBranches(false);
      }
    };

    fetchBranches();
  }, [cart]);

  // Delivery fee calculation
  const freeDeliveryThreshold = 500000;
  const deliveryPrice =
    deliveryMethod === 'delivery'
      ? cartSubtotal >= freeDeliveryThreshold
        ? 0
        : 25000
      : 0;

  const totalPrice = cartSubtotal + deliveryPrice;

  // Handle Order Placement
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (cart.length === 0) {
      setErrorMsg('Your bag is empty.');
      return;
    }

    if (!customerName.trim() || !phone.trim()) {
      setErrorMsg('Full name and contact phone number are required.');
      return;
    }

    if (deliveryMethod === 'pickup' && !selectedBranchId) {
      setErrorMsg('Please choose a retail boutique for in-store pickup.');
      return;
    }

    if (deliveryMethod === 'delivery' && !address.trim()) {
      setErrorMsg('Please provide a complete courier delivery address.');
      return;
    }

    // Determine target branch
    const targetBranchId =
      deliveryMethod === 'pickup'
        ? selectedBranchId
        : (cart.length > 0 ? cart[0].branchId : selectedBranchId);

    setSubmitting(true);

    try {
      const orderPayload = {
        branchId: targetBranchId,
        items: cart.map((item) => ({
          productId: item.productId,
          color: item.color,
          size: item.size,
          quantity: item.quantity,
          price: item.price,
        })),
        customerName,
        phone,
        address: deliveryMethod === 'delivery' ? address : undefined,
        city: deliveryMethod === 'delivery' ? city : undefined,
        deliveryMethod,
        paymentMethod,
        notes,
      };

      const res = await api.post('/orders', orderPayload);

      if (res.data.success) {
        setConfirmedOrder(res.data.data);
        clearCart();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.message || 'Failed to place order. Please review your stock options.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ── Confirmed Order State View ──
  if (confirmedOrder) {
    const selectedBranchObj = branches.find(
      (b) =>
        b._id ===
        (typeof confirmedOrder.branchId === 'string'
          ? confirmedOrder.branchId
          : confirmedOrder.branchId._id)
    );

    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-8 animate-in fade-in">
        <div className="w-20 h-20 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
          <CheckCircle2 size={40} />
        </div>

        <div className="space-y-2">
          <span className="text-[11px] uppercase tracking-[0.25em] text-[#C5A46D] font-bold">
            Order Successfully Placed
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#111111]">
            Thank You, {confirmedOrder.customerName}
          </h1>
          <p className="text-xs text-[#666666] max-w-md mx-auto">
            Your haute couture order has been registered in our automated system and stock has been safely reserved.
          </p>
        </div>

        {/* Order Details Card */}
        <div className="bg-white border border-[#E8E8E8] p-6 sm:p-8 text-left space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#F0F0F0] gap-2">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-[#888888] block">
                Official Order Reference:
              </span>
              <span className="text-base font-bold text-[#111111] font-mono">
                {confirmedOrder.orderNumber}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase tracking-wider text-[#888888] block">
                Total Price:
              </span>
              <span className="text-base font-bold text-[#C5A46D]">
                {confirmedOrder.totalPrice.toLocaleString()} UZS
              </span>
            </div>
          </div>

          {/* Fulfillment Instructions */}
          <div className="bg-[#F8F8F8] p-4 text-xs space-y-2 border-l-2 border-[#C5A46D]">
            <h4 className="font-semibold text-[#111111] uppercase tracking-wider">
              {confirmedOrder.deliveryMethod === 'pickup'
                ? 'Store Pickup Instructions'
                : 'Courier Dispatch Details'}
            </h4>
            {confirmedOrder.deliveryMethod === 'pickup' && selectedBranchObj ? (
              <p className="text-[#555555]">
                Please visit <strong>{selectedBranchObj.name}</strong> at{' '}
                {selectedBranchObj.address}. Working hours: {selectedBranchObj.workingHours.open} -{' '}
                {selectedBranchObj.workingHours.close}. Present your order number{' '}
                <span className="font-mono font-bold text-black">{confirmedOrder.orderNumber}</span> to our store concierge.
              </p>
            ) : (
              <p className="text-[#555555]">
                Our express courier will contact you at <strong>{confirmedOrder.phone}</strong> prior to arrival at{' '}
                {confirmedOrder.address}, {confirmedOrder.city}. Payment of{' '}
                {confirmedOrder.totalPrice.toLocaleString()} UZS will be collected upon receipt ({confirmedOrder.paymentMethod.toUpperCase()}).
              </p>
            )}
          </div>

          {/* Items Breakdown */}
          <div className="space-y-3 pt-2">
            <h4 className="text-[11px] uppercase tracking-wider text-[#888888] font-bold">
              Reserved Garments:
            </h4>
            <div className="divide-y divide-[#F0F0F0]">
              {confirmedOrder.items.map((item, idx) => (
                <div key={idx} className="py-2.5 flex justify-between items-center text-xs">
                  <div>
                    <p className="font-medium text-[#111111]">{item.productName}</p>
                    <p className="text-[11px] text-[#777777]">
                      Color: {item.color} | Size: {item.size} | Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold text-[#111111]">
                    {(item.price * item.quantity).toLocaleString()} UZS
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-4">
          <Link
            to="/orders"
            className="w-full sm:w-auto px-8 py-3.5 bg-[#111111] text-white text-xs uppercase tracking-widest font-semibold hover:bg-[#C5A46D] hover:text-black transition flex items-center justify-center space-x-2"
          >
            <Package size={15} />
            <span>Track My Orders</span>
          </Link>
          <Link
            to="/catalog"
            className="w-full sm:w-auto px-8 py-3.5 border border-[#CCCCCC] text-[#111111] text-xs uppercase tracking-widest font-semibold hover:border-black transition"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  // Redirect if cart empty
  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold">Your Bag is Empty</h2>
        <p className="text-xs text-[#777777]">Please select garments from the catalog before checking out.</p>
        <Link to="/catalog" className="inline-block text-xs uppercase tracking-widest text-[#C5A46D] font-bold hover:underline">
          Go To Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <div className="border-b border-[#E8E8E8] pb-6">
        <span className="text-[11px] uppercase tracking-widest text-[#888888]">
          Checkout Step 2 of 2
        </span>
        <h1 className="font-serif text-3xl font-bold text-[#111111] mt-1">
          Finalize Your Order
        </h1>
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs flex items-center space-x-2">
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Form: Customer & Delivery Details (7 Cols) */}
        <div className="lg:col-span-7 space-y-8">
          {/* Section 1: Customer Contact */}
          <div className="bg-white border border-[#E8E8E8] p-6 space-y-4">
            <h2 className="text-xs uppercase tracking-widest font-bold text-[#111111] flex items-center justify-between">
              <span>1. Client Information</span>
              {!isAuthenticated && (
                <Link to="/login" className="text-[11px] text-[#C5A46D] hover:underline font-normal">
                  Already have an account? Sign in
                </Link>
              )}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#666666] block mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jasur Alimov"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-3 text-xs text-[#111111] focus:outline-none focus:border-[#C5A46D]"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#666666] block mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+998 90 123 45 67"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-3 text-xs text-[#111111] focus:outline-none focus:border-[#C5A46D]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Delivery Method */}
          <div className="bg-white border border-[#E8E8E8] p-6 space-y-4">
            <h2 className="text-xs uppercase tracking-widest font-bold text-[#111111]">
              2. Fulfillment Option
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setDeliveryMethod('pickup')}
                className={`p-4 border text-left flex flex-col justify-between transition ${
                  deliveryMethod === 'pickup'
                    ? 'border-[#111111] bg-neutral-50 ring-1 ring-[#111111]'
                    : 'border-[#E5E5E5] hover:border-black'
                }`}
              >
                <div className="flex items-center space-x-2 text-[#111111]">
                  <MapPin size={18} className="text-[#C5A46D]" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Store Pickup
                  </span>
                </div>
                <p className="text-[11px] text-[#777777] mt-2">
                  Complimentary reservation at our flagship boutiques
                </p>
                <span className="text-[11px] font-bold text-emerald-700 mt-2">FREE</span>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryMethod('delivery')}
                className={`p-4 border text-left flex flex-col justify-between transition ${
                  deliveryMethod === 'delivery'
                    ? 'border-[#111111] bg-neutral-50 ring-1 ring-[#111111]'
                    : 'border-[#E5E5E5] hover:border-black'
                }`}
              >
                <div className="flex items-center space-x-2 text-[#111111]">
                  <Truck size={18} className="text-[#C5A46D]" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Courier Delivery
                  </span>
                </div>
                <p className="text-[11px] text-[#777777] mt-2">
                  Direct express delivery to your doorstep
                </p>
                <span className="text-[11px] font-bold text-[#111111] mt-2">
                  {deliveryPrice === 0 ? 'FREE (Over 500k)' : '25,000 UZS'}
                </span>
              </button>
            </div>

            {/* In-Store Pickup Branch Picker */}
            {deliveryMethod === 'pickup' ? (
              <div className="pt-4 border-t border-[#F0F0F0] space-y-3">
                <label className="text-[11px] uppercase tracking-wider font-semibold text-[#111111] block">
                  Select Pickup Boutique:
                </label>
                <div className="space-y-2.5">
                  {branches.map((b) => (
                    <label
                      key={b._id}
                      className={`block p-3.5 border cursor-pointer transition ${
                        selectedBranchId === b._id
                          ? 'border-[#C5A46D] bg-amber-50/20 ring-1 ring-[#C5A46D]'
                          : 'border-[#E8E8E8] hover:border-black'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <input
                          type="radio"
                          name="branch"
                          checked={selectedBranchId === b._id}
                          onChange={() => setSelectedBranchId(b._id)}
                          className="mt-1 text-[#C5A46D] focus:ring-0"
                        />
                        <div className="flex-1">
                          <p className="text-xs font-bold text-[#111111]">{b.name}</p>
                          <p className="text-[11px] text-[#666666]">{b.address}</p>
                          <p className="text-[10px] text-[#A3834D] mt-1 flex items-center space-x-1">
                            <Clock size={11} />
                            <span>
                              Open {b.workingHours.open} - {b.workingHours.close} | {b.phone}
                            </span>
                          </p>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            ) : (
              /* Courier Delivery Address Inputs */
              <div className="pt-4 border-t border-[#F0F0F0] space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] uppercase tracking-wider text-[#666666] block mb-1">
                      City / Region *
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-3 text-xs text-[#111111]"
                    >
                      <option value="Tashkent">Tashkent City</option>
                      <option value="Samarqand">Samarqand</option>
                      <option value="Bukhara">Bukhara</option>
                      <option value="Andijan">Andijan</option>
                      <option value="Fergana">Fergana</option>
                      <option value="Namangan">Namangan</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] uppercase tracking-wider text-[#666666] block mb-1">
                      Street Address & Apt *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Amir Temur 42, Apt 18"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-3 text-xs text-[#111111]"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Payment Method */}
          <div className="bg-white border border-[#E8E8E8] p-6 space-y-4">
            <h2 className="text-xs uppercase tracking-widest font-bold text-[#111111]">
              3. Payment Selection
            </h2>

            <div className="space-y-3">
              <label
                className={`flex items-center space-x-3 p-3.5 border cursor-pointer transition ${
                  paymentMethod === 'cash'
                    ? 'border-[#111111] bg-neutral-50 ring-1 ring-[#111111]'
                    : 'border-[#E8E8E8]'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'cash'}
                  onChange={() => setPaymentMethod('cash')}
                  className="text-[#C5A46D] focus:ring-0"
                />
                <Banknote size={18} className="text-[#C5A46D]" />
                <div>
                  <span className="text-xs font-bold text-[#111111] block">
                    Cash on Delivery / In-Store Cash (COD)
                  </span>
                  <span className="text-[11px] text-[#777777]">
                    Pay in cash upon inspecting your garments
                  </span>
                </div>
              </label>

              <label
                className={`flex items-center space-x-3 p-3.5 border cursor-pointer transition ${
                  paymentMethod === 'card'
                    ? 'border-[#111111] bg-neutral-50 ring-1 ring-[#111111]'
                    : 'border-[#E8E8E8]'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'card'}
                  onChange={() => setPaymentMethod('card')}
                  className="text-[#C5A46D] focus:ring-0"
                />
                <CreditCard size={18} className="text-[#C5A46D]" />
                <div>
                  <span className="text-xs font-bold text-[#111111] block">
                    Terminal Payment (UzCard / Humo / Visa)
                  </span>
                  <span className="text-[11px] text-[#777777]">
                    Card terminal provided by courier or boutique counter
                  </span>
                </div>
              </label>
            </div>

            {/* Notes */}
            <div className="pt-2">
              <label className="text-[11px] uppercase tracking-wider text-[#666666] block mb-1">
                Order Notes & Instructions (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="Gift wrapping, specific delivery hour, door code..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-3 text-xs text-[#111111]"
              />
            </div>
          </div>
        </div>

        {/* Right Summary Sidebar (5 Cols) */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-[#E8E8E8] p-6 space-y-6 sticky top-28">
            <h2 className="text-xs uppercase tracking-widest font-bold text-[#111111] border-b border-[#F0F0F0] pb-3">
              Order Review ({cart.length} Items)
            </h2>

            {/* Items list preview */}
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1 divide-y divide-[#F0F0F0]">
              {cart.map((item, i) => (
                <div key={i} className="pt-2.5 flex items-center space-x-3 text-xs">
                  <img
                    src={item.image}
                    alt={item.productName}
                    className="w-12 h-16 object-cover bg-neutral-100 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[#111111] truncate">{item.productName}</p>
                    <p className="text-[11px] text-[#777777]">
                      {item.color} | Size: {item.size} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-[#111111]">
                    {(item.price * item.quantity).toLocaleString()} UZS
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations */}
            <div className="pt-4 border-t border-[#F0F0F0] space-y-2.5 text-xs text-[#555555]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-[#111111]">
                  {cartSubtotal.toLocaleString()} UZS
                </span>
              </div>

              <div className="flex justify-between">
                <span>Delivery Option ({deliveryMethod.toUpperCase()})</span>
                <span>
                  {deliveryPrice === 0 ? (
                    <strong className="text-emerald-700 uppercase tracking-wider">Free</strong>
                  ) : (
                    `${deliveryPrice.toLocaleString()} UZS`
                  )}
                </span>
              </div>

              <div className="pt-3 border-t border-[#F0F0F0] flex justify-between items-baseline">
                <span className="text-sm font-bold text-[#111111]">Grand Total</span>
                <span className="text-xl font-bold text-[#C5A46D]">
                  {totalPrice.toLocaleString()} UZS
                </span>
              </div>
            </div>

            {/* Place Order CTA */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-[#111111] text-white text-xs uppercase tracking-widest font-semibold flex items-center justify-center space-x-2 hover:bg-[#C5A46D] hover:text-black transition duration-300 disabled:opacity-40"
            >
              <span>{submitting ? 'Reserving Inventory...' : 'Confirm & Place Order'}</span>
              <ArrowRight size={15} />
            </button>

            <div className="pt-2 text-[11px] text-[#888888] flex items-center space-x-2 justify-center">
              <ShieldCheck size={14} className="text-[#C5A46D]" />
              <span>Real-Time Atomic Inventory Lock Guarantee</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
