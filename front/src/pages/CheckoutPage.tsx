import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Truck,
  MapPin,
  Clock,
  CreditCard,
  Banknote,
  CheckCircle2,
  ArrowRight,
  PackageCheck,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Branch } from '../types';

export const CheckoutPage: React.FC = () => {
  const { cart, cartSubtotal, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Form states
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup'>('pickup');
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Tashkent');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card'>('cash');
  const [notes, setNotes] = useState('');

  // UI & loading
  const [branches, setBranches] = useState<Branch[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<any | null>(null);

  // Delivery costs
  const freeDeliveryThreshold = 500000;
  const deliveryPrice =
    deliveryMethod === 'delivery' && cartSubtotal < freeDeliveryThreshold ? 25000 : 0;
  const totalPrice = cartSubtotal + deliveryPrice;

  // Pre-fill user data if logged in
  useEffect(() => {
    if (user) {
      setCustomerName(`${user.firstName || ''} ${user.lastName || ''}`.trim());
      setPhone(user.phone || '');
      if (user.address) setAddress(user.address);
      if (user.city) setCity(user.city);
    }
  }, [user]);

  // Load retail branches
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const res = await api.get('/branches');
        if (res.data.success && res.data.data.length > 0) {
          setBranches(res.data.data);
          const preferredBranch = cart.find((i) => i.branchId)?.branchId || res.data.data[0]._id;
          setSelectedBranchId(preferredBranch);
        }
      } catch (err) {
        console.error('Failed to load branches for checkout', err);
      }
    };
    fetchBranches();
  }, [cart]);

  // Handle Order Placement
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (cart.length === 0) {
      setErrorMsg('Your bag is empty.');
      return;
    }

    if (!customerName.trim() || !phone.trim()) {
      setErrorMsg('Please provide your full name and contact phone number.');
      return;
    }

    if (deliveryMethod === 'delivery' && !address.trim()) {
      setErrorMsg('Please enter your shipping delivery address.');
      return;
    }

    if (deliveryMethod === 'pickup' && !selectedBranchId) {
      setErrorMsg('Please select a retail branch for pickup.');
      return;
    }

    setSubmitting(true);

    try {
      const items = cart.map((item) => ({
        product: item.productId,
        name: item.productName,
        price: item.price,
        color: item.color,
        size: item.size,
        quantity: item.quantity,
        subtotal: item.price * item.quantity,
        image: item.image,
      }));

      const resolvedBranchId = selectedBranchId || branches[0]?._id;

      const orderPayload = {
        branchId: resolvedBranchId,
        items,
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
      <div className="bg-[#D2CF9A] min-h-screen py-16">
        <div className="max-w-3xl mx-auto px-4 text-center space-y-8 animate-in fade-in">
          <div className="w-20 h-20 mx-auto rounded-full bg-[#28301C] border border-[#9A7E3B] flex items-center justify-center text-[#9A7E3B]">
            <CheckCircle2 size={40} />
          </div>

          <div className="space-y-2">
            <span className="text-[11px] uppercase tracking-[0.25em] text-[#9A7E3B] font-bold font-nav">
              Order Successfully Placed
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#28301C]">
              Thank You, {confirmedOrder.customerName}
            </h1>
            <p className="text-xs text-[#28301C]/80 max-w-md mx-auto">
              Your haute couture order has been registered in our automated system and stock has been safely reserved.
            </p>
          </div>

          {/* Order Details Card in Rich Forest Olive (#323D25) */}
          <div className="bg-[#323D25] border border-[#28301C] p-6 sm:p-8 text-left space-y-6 text-[#D2CF9A] shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#28301C] gap-2">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#9A7E3B] block font-nav">
                  Official Order Reference:
                </span>
                <span className="text-base font-bold text-[#D2CF9A] font-mono">
                  {confirmedOrder.orderNumber}
                </span>
              </div>
              <div className="sm:text-right">
                <span className="text-[10px] uppercase tracking-wider text-[#9A7E3B] block font-nav">
                  Status:
                </span>
                <span className="inline-block px-2.5 py-0.5 bg-[#28301C] text-[#9A7E3B] border border-[#9A7E3B]/50 text-[10px] uppercase tracking-wider font-bold">
                  {confirmedOrder.status}
                </span>
              </div>
            </div>

            {/* Summary Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <span className="text-[#9A7E3B] block font-nav uppercase text-[10px]">Client Details</span>
                <p className="font-semibold text-[#D2CF9A]">{confirmedOrder.customerName}</p>
                <p className="text-[#D2CF9A]/80">{confirmedOrder.phone}</p>
              </div>

              <div className="space-y-1">
                <span className="text-[#9A7E3B] block font-nav uppercase text-[10px]">Fulfillment & Location</span>
                <p className="font-semibold text-[#D2CF9A] uppercase">
                  {confirmedOrder.deliveryMethod === 'pickup' ? 'Store Pickup' : 'Courier Delivery'}
                </p>
                <p className="text-[#D2CF9A]/80">
                  {confirmedOrder.deliveryMethod === 'pickup'
                    ? selectedBranchObj?.name || 'Selected Retail Boutique'
                    : `${confirmedOrder.address}, ${confirmedOrder.city}`}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[#9A7E3B] block font-nav uppercase text-[10px]">Payment Method</span>
                <p className="font-semibold text-[#D2CF9A] uppercase">
                  {confirmedOrder.paymentMethod === 'cash' ? 'Cash on Delivery (COD)' : 'Card Terminal'}
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[#9A7E3B] block font-nav uppercase text-[10px]">Total Amount</span>
                <p className="text-base font-bold text-[#9A7E3B]">
                  {confirmedOrder.totalAmount?.toLocaleString()} UZS
                </p>
              </div>
            </div>

            {/* Items Ordered */}
            <div className="pt-4 border-t border-[#28301C] space-y-3">
              <span className="text-[10px] uppercase tracking-wider text-[#9A7E3B] block font-nav">
                Reserved Garments ({confirmedOrder.items?.length || 0}):
              </span>
              <div className="divide-y divide-[#28301C]">
                {confirmedOrder.items?.map((item: any, idx: number) => (
                  <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-[#D2CF9A]">{item.name}</p>
                      <p className="text-[11px] text-[#D2CF9A]/70">
                        {item.color} | Size: {item.size} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold text-[#D2CF9A]">
                      {(item.subtotal || item.price * item.quantity).toLocaleString()} UZS
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-[#28301C] text-[11px] text-[#D2CF9A]/80 flex items-center space-x-2">
              <PackageCheck size={16} className="text-[#9A7E3B] flex-shrink-0" />
              <span>
                Our concierge team will contact you shortly to confirm packaging and dispatch.
              </span>
            </div>
          </div>

          <div className="pt-4 flex justify-center space-x-4">
            <Link
              to="/catalog"
              className="w-full sm:w-auto px-8 py-3.5 bg-[#9A7E3B] text-[#28301C] text-xs uppercase tracking-widest font-bold hover:bg-[#AB8C42] border border-[#9A7E3B] transition flex items-center justify-center space-x-2 font-nav shadow-lg"
            >
              <span>Continue Shopping</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Empty Cart State ──
  if (cart.length === 0) {
    return (
      <div className="bg-[#D2CF9A] min-h-screen py-20 flex items-center justify-center">
        <div className="max-w-md mx-auto px-4 text-center space-y-4 bg-[#323D25] border border-[#28301C] p-10 text-[#D2CF9A] shadow-xl">
          <h2 className="font-serif text-2xl font-bold text-[#D2CF9A]">No Items to Checkout</h2>
          <p className="text-xs text-[#D2CF9A]/80">
            Please add garments to your bag before proceeding to the checkout portal.
          </p>
          <div className="pt-2">
            <Link
              to="/catalog"
              className="inline-block px-8 py-3 bg-[#9A7E3B] text-[#28301C] text-xs uppercase tracking-widest font-bold hover:bg-[#AB8C42] border border-[#9A7E3B] transition font-nav"
            >
              Go to Catalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Standard Checkout Form View ──
  return (
    <div className="bg-[#D2CF9A] min-h-screen py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-[#28301C]/20 pb-4">
          <span className="text-[11px] uppercase tracking-widest text-[#9A7E3B] font-nav font-bold">
            Secure Concierge Checkout
          </span>
          <h1 className="font-serif text-3xl font-bold text-[#28301C] mt-1">
            Finalize Your Order
          </h1>
        </div>

        {errorMsg && (
          <div className="p-4 bg-[#28301C] border border-red-400 text-red-200 text-xs flex items-center space-x-2">
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Form: Customer & Delivery Details (7 Cols) */}
          <div className="lg:col-span-7 space-y-8">
            {/* Section 1: Customer Contact */}
            <div className="bg-[#323D25] border border-[#28301C] p-6 space-y-4 text-[#D2CF9A] shadow-md">
              <h2 className="text-xs uppercase tracking-widest font-bold text-[#D2CF9A] flex items-center justify-between font-serif">
                <span>1. Client Information</span>
                {!isAuthenticated && (
                  <Link to="/login" className="text-[11px] text-[#9A7E3B] hover:underline font-normal font-sans">
                    Already have an account? Sign in
                  </Link>
                )}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#9A7E3B] block mb-1 font-nav">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Jasur Alimov"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-[#28301C] border border-[#9A7E3B]/40 p-3 text-xs text-[#D2CF9A] placeholder-[#D2CF9A]/50 focus:outline-none focus:border-[#9A7E3B]"
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#9A7E3B] block mb-1 font-nav">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+998 90 123 45 67"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#28301C] border border-[#9A7E3B]/40 p-3 text-xs text-[#D2CF9A] placeholder-[#D2CF9A]/50 focus:outline-none focus:border-[#9A7E3B]"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Delivery Method */}
            <div className="bg-[#323D25] border border-[#28301C] p-6 space-y-4 text-[#D2CF9A] shadow-md">
              <h2 className="text-xs uppercase tracking-widest font-bold text-[#D2CF9A] font-serif">
                2. Fulfillment Option
              </h2>

              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('pickup')}
                  className={`p-4 border text-left flex flex-col justify-between transition ${
                    deliveryMethod === 'pickup'
                      ? 'border-[#9A7E3B] bg-[#28301C] ring-1 ring-[#9A7E3B]'
                      : 'border-[#28301C] bg-[#323D25] hover:border-[#9A7E3B]'
                  }`}
                >
                  <div className="flex items-center space-x-2 text-[#D2CF9A]">
                    <MapPin size={18} className="text-[#9A7E3B]" />
                    <span className="text-xs font-bold uppercase tracking-wider font-nav">
                      Store Pickup
                    </span>
                  </div>
                  <p className="text-[11px] text-[#D2CF9A]/80 mt-2">
                    Complimentary reservation at our flagship boutiques
                  </p>
                  <span className="text-[11px] font-bold text-emerald-400 mt-2">FREE</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod('delivery')}
                  className={`p-4 border text-left flex flex-col justify-between transition ${
                    deliveryMethod === 'delivery'
                      ? 'border-[#9A7E3B] bg-[#28301C] ring-1 ring-[#9A7E3B]'
                      : 'border-[#28301C] bg-[#323D25] hover:border-[#9A7E3B]'
                  }`}
                >
                  <div className="flex items-center space-x-2 text-[#D2CF9A]">
                    <Truck size={18} className="text-[#9A7E3B]" />
                    <span className="text-xs font-bold uppercase tracking-wider font-nav">
                      Courier Delivery
                    </span>
                  </div>
                  <p className="text-[11px] text-[#D2CF9A]/80 mt-2">
                    Direct express delivery to your doorstep
                  </p>
                  <span className="text-[11px] font-bold text-[#9A7E3B] mt-2">
                    {deliveryPrice === 0 ? 'FREE (Over 500k)' : '25,000 UZS'}
                  </span>
                </button>
              </div>

              {/* In-Store Pickup Branch Picker */}
              {deliveryMethod === 'pickup' ? (
                <div className="pt-4 border-t border-[#28301C] space-y-3">
                  <label className="text-[11px] uppercase tracking-wider font-semibold text-[#9A7E3B] block font-nav">
                    Select Pickup Boutique:
                  </label>
                  <div className="space-y-2.5">
                    {branches.map((b) => (
                      <label
                        key={b._id}
                        className={`block p-3.5 border cursor-pointer transition ${
                          selectedBranchId === b._id
                            ? 'border-[#9A7E3B] bg-[#28301C] ring-1 ring-[#9A7E3B]'
                            : 'border-[#28301C] bg-[#323D25] hover:border-[#9A7E3B]'
                        }`}
                      >
                        <div className="flex items-start space-x-3">
                          <input
                            type="radio"
                            name="branch"
                            checked={selectedBranchId === b._id}
                            onChange={() => setSelectedBranchId(b._id)}
                            className="mt-1 text-[#9A7E3B] focus:ring-0"
                          />
                          <div className="flex-1">
                            <p className="text-xs font-bold text-[#D2CF9A]">{b.name}</p>
                            <p className="text-[11px] text-[#D2CF9A]/75">{b.address}</p>
                            <p className="text-[10px] text-[#9A7E3B] mt-1 flex items-center space-x-1">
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
                <div className="pt-4 border-t border-[#28301C] space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] uppercase tracking-wider text-[#9A7E3B] block mb-1 font-nav">
                        City / Region *
                      </label>
                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full bg-[#28301C] border border-[#9A7E3B]/40 p-3 text-xs text-[#D2CF9A]"
                      >
                        <option value="Tashkent" className="bg-[#28301C]">Tashkent City</option>
                        <option value="Samarqand" className="bg-[#28301C]">Samarqand</option>
                        <option value="Bukhara" className="bg-[#28301C]">Bukhara</option>
                        <option value="Andijan" className="bg-[#28301C]">Andijan</option>
                        <option value="Fergana" className="bg-[#28301C]">Fergana</option>
                        <option value="Namangan" className="bg-[#28301C]">Namangan</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] uppercase tracking-wider text-[#9A7E3B] block mb-1 font-nav">
                        Street Address & Apt *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Amir Temur 42, Apt 18"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full bg-[#28301C] border border-[#9A7E3B]/40 p-3 text-xs text-[#D2CF9A] placeholder-[#D2CF9A]/50"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Section 3: Payment Method */}
            <div className="bg-[#323D25] border border-[#28301C] p-6 space-y-4 text-[#D2CF9A] shadow-md">
              <h2 className="text-xs uppercase tracking-widest font-bold text-[#D2CF9A] font-serif">
                3. Payment Selection
              </h2>

              <div className="space-y-3">
                <label
                  className={`flex items-center space-x-3 p-3.5 border cursor-pointer transition ${
                    paymentMethod === 'cash'
                      ? 'border-[#9A7E3B] bg-[#28301C] ring-1 ring-[#9A7E3B]'
                      : 'border-[#28301C] bg-[#323D25] hover:border-[#9A7E3B]'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'cash'}
                    onChange={() => setPaymentMethod('cash')}
                    className="text-[#9A7E3B] focus:ring-0"
                  />
                  <Banknote size={18} className="text-[#9A7E3B]" />
                  <div>
                    <span className="text-xs font-bold text-[#D2CF9A] block">
                      Cash on Delivery / In-Store Cash (COD)
                    </span>
                    <span className="text-[11px] text-[#D2CF9A]/70">
                      Pay in cash upon inspecting your garments
                    </span>
                  </div>
                </label>

                <label
                  className={`flex items-center space-x-3 p-3.5 border cursor-pointer transition ${
                    paymentMethod === 'card'
                      ? 'border-[#9A7E3B] bg-[#28301C] ring-1 ring-[#9A7E3B]'
                      : 'border-[#28301C] bg-[#323D25] hover:border-[#9A7E3B]'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="text-[#9A7E3B] focus:ring-0"
                  />
                  <CreditCard size={18} className="text-[#9A7E3B]" />
                  <div>
                    <span className="text-xs font-bold text-[#D2CF9A] block">
                      Terminal Payment (UzCard / Humo / Visa)
                    </span>
                    <span className="text-[11px] text-[#D2CF9A]/70">
                      Card terminal provided by courier or boutique counter
                    </span>
                  </div>
                </label>
              </div>

              {/* Notes */}
              <div className="pt-2">
                <label className="text-[11px] uppercase tracking-wider text-[#9A7E3B] block mb-1 font-nav">
                  Order Notes & Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Gift wrapping, specific delivery hour, door code..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-[#28301C] border border-[#9A7E3B]/40 p-3 text-xs text-[#D2CF9A] placeholder-[#D2CF9A]/50"
                />
              </div>
            </div>
          </div>

          {/* Right Summary Sidebar (5 Cols) */}
          <div className="lg:col-span-5">
            <div className="bg-[#323D25] border border-[#28301C] p-6 space-y-6 sticky top-28 text-[#D2CF9A] shadow-md">
              <h2 className="text-xs uppercase tracking-widest font-bold text-[#D2CF9A] border-b border-[#28301C] pb-3 font-serif">
                Order Review ({cart.length} Items)
              </h2>

              {/* Items list preview */}
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1 divide-y divide-[#28301C]">
                {cart.map((item, i) => (
                  <div key={i} className="pt-2.5 flex items-center space-x-3 text-xs">
                    <img
                      src={item.image}
                      alt={item.productName}
                      className="w-12 h-16 object-cover bg-[#28301C] flex-shrink-0 border border-[#28301C]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-[#D2CF9A] truncate">{item.productName}</p>
                      <p className="text-[11px] text-[#D2CF9A]/70">
                        {item.color} | Size: {item.size} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-bold text-[#D2CF9A]">
                      {(item.price * item.quantity).toLocaleString()} UZS
                    </span>
                  </div>
                ))}
              </div>

              {/* Calculations */}
              <div className="pt-4 border-t border-[#28301C] space-y-2.5 text-xs text-[#D2CF9A]/85">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#D2CF9A]">
                    {cartSubtotal.toLocaleString()} UZS
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Delivery Option ({deliveryMethod.toUpperCase()})</span>
                  <span>
                    {deliveryPrice === 0 ? (
                      <strong className="text-emerald-400 uppercase tracking-wider">Free</strong>
                    ) : (
                      `${deliveryPrice.toLocaleString()} UZS`
                    )}
                  </span>
                </div>

                <div className="pt-3 border-t border-[#28301C] flex justify-between items-baseline">
                  <span className="text-sm font-bold text-[#D2CF9A]">Grand Total</span>
                  <span className="text-xl font-bold text-[#9A7E3B]">
                    {totalPrice.toLocaleString()} UZS
                  </span>
                </div>
              </div>

              {/* Place Order CTA */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-[#9A7E3B] text-[#28301C] text-xs uppercase tracking-widest font-bold flex items-center justify-center space-x-2 hover:bg-[#AB8C42] border border-[#9A7E3B] transition duration-300 disabled:opacity-40 font-nav shadow-lg"
              >
                <span>{submitting ? 'Reserving Inventory...' : 'Confirm & Place Order'}</span>
                <ArrowRight size={15} />
              </button>

              <div className="pt-2 text-[11px] text-[#D2CF9A]/70 flex items-center space-x-2 justify-center">
                <ShieldCheck size={14} className="text-[#9A7E3B]" />
                <span>Real-Time Atomic Inventory Lock Guarantee</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
