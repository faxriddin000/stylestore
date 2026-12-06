import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
  MapPin,
  Heart,
  ChevronRight,
  ShoppingBag,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import api from '../services/api';
import { Order } from '../types';

export const ProfilePage: React.FC = () => {
  const { user, isAuthenticated, updateUser } = useAuth();
  const { cartCount } = useCart();
  const { favoritesCount } = useFavorites();

  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      updateUser({ firstName, lastName, phone });
      setMsg({ text: 'Profile information updated successfully.', type: 'success' });
    } catch (err: any) {
      setMsg({ text: 'Failed to update profile.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[#D2CF9A] min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="border-b border-[#28301C]/20 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-[#9A7E3B] font-nav font-bold">
              Client Account
            </span>
            <h1 className="font-serif text-3xl font-bold text-[#28301C] mt-1">
              Personal Profile & Overview
            </h1>
          </div>

          <div className="flex items-center space-x-2">
            <span className="px-3 py-1 bg-[#28301C] text-[#9A7E3B] border border-[#9A7E3B]/40 text-[10px] uppercase tracking-widest font-bold font-nav">
              Role: {user?.role.replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Link
            to="/orders"
            className="bg-[#323D25] border border-[#28301C] p-6 hover:border-[#9A7E3B] transition flex items-center space-x-4 text-[#D2CF9A] shadow-md"
          >
            <div className="w-12 h-12 rounded-full bg-[#28301C] border border-[#9A7E3B]/40 flex items-center justify-center text-[#9A7E3B]">
              <Package size={22} />
            </div>
            <div>
              <span className="text-xl font-bold text-[#D2CF9A] font-serif block">Order History</span>
              <span className="text-xs text-[#9A7E3B] font-medium flex items-center">
                <span>View live statuses</span>
                <ChevronRight size={14} />
              </span>
            </div>
          </Link>

          <Link
            to="/favorites"
            className="bg-[#323D25] border border-[#28301C] p-6 hover:border-[#9A7E3B] transition flex items-center space-x-4 text-[#D2CF9A] shadow-md"
          >
            <div className="w-12 h-12 rounded-full bg-[#28301C] border border-[#9A7E3B]/40 flex items-center justify-center text-[#9A7E3B]">
              <Heart size={22} />
            </div>
            <div>
              <span className="text-xl font-bold text-[#D2CF9A] font-serif block">
                {favoritesCount} Favorites
              </span>
              <span className="text-xs text-[#D2CF9A]/75">Saved pieces</span>
            </div>
          </Link>

          <Link
            to="/cart"
            className="bg-[#323D25] border border-[#28301C] p-6 hover:border-[#9A7E3B] transition flex items-center space-x-4 text-[#D2CF9A] shadow-md"
          >
            <div className="w-12 h-12 rounded-full bg-[#28301C] border border-[#9A7E3B]/40 flex items-center justify-center text-[#9A7E3B]">
              <ShoppingBag size={22} />
            </div>
            <div>
              <span className="text-xl font-bold text-[#D2CF9A] font-serif block">
                {cartCount} Items In Bag
              </span>
              <span className="text-xs text-[#D2CF9A]/75">Ready for checkout</span>
            </div>
          </Link>
        </div>

        {/* Edit Form in Rich Forest Olive (#323D25) */}
        <div className="bg-[#323D25] border border-[#28301C] p-6 sm:p-8 space-y-6 text-[#D2CF9A] shadow-md">
          <h2 className="text-xs uppercase tracking-widest font-bold text-[#D2CF9A] border-b border-[#28301C] pb-3 font-serif">
            Account Details
          </h2>

          {msg && (
            <div
              className={`p-3 text-xs border ${
                msg.type === 'success'
                  ? 'bg-[#28301C] text-[#D2CF9A] border-[#9A7E3B]'
                  : 'bg-red-950 text-red-200 border-red-800'
              }`}
            >
              {msg.text}
            </div>
          )}

          <form onSubmit={handleUpdate} className="space-y-4 max-w-xl">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#9A7E3B] block mb-1 font-nav">
                  First Name
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full bg-[#28301C] border border-[#9A7E3B]/40 p-3 text-xs text-[#D2CF9A] placeholder-[#D2CF9A]/50 focus:outline-none focus:border-[#9A7E3B]"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#9A7E3B] block mb-1 font-nav">
                  Last Name
                </label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full bg-[#28301C] border border-[#9A7E3B]/40 p-3 text-xs text-[#D2CF9A] placeholder-[#D2CF9A]/50 focus:outline-none focus:border-[#9A7E3B]"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#9A7E3B] block mb-1 font-nav">
                Email Address (Permanent)
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full bg-[#28301C]/60 border border-[#28301C] p-3 text-xs text-[#D2CF9A]/50 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-[#9A7E3B] block mb-1 font-nav">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-[#28301C] border border-[#9A7E3B]/40 p-3 text-xs text-[#D2CF9A] placeholder-[#D2CF9A]/50 focus:outline-none focus:border-[#9A7E3B]"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-8 py-3.5 bg-[#9A7E3B] text-[#28301C] text-xs uppercase tracking-widest font-bold hover:bg-[#AB8C42] border border-[#9A7E3B] transition font-nav shadow-lg"
              >
                {saving ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export const OrdersPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/orders/my');
      if (res.data.success) {
        setOrders(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders();
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleCancelOrder = async (orderId: string) => {
    if (!window.confirm('Are you sure you wish to cancel this order and release the reserved stock?')) {
      return;
    }

    setCancellingId(orderId);
    setFeedback(null);

    try {
      const res = await api.patch(`/orders/${orderId}/cancel`, {
        reason: 'Cancelled by client',
      });
      if (res.data.success) {
        setFeedback('Order cancelled successfully. Stock has been returned to boutique availability.');
        fetchOrders();
      }
    } catch (err: any) {
      setFeedback(err.response?.data?.message || 'Failed to cancel order.');
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-[#28301C] text-amber-300 border border-[#9A7E3B]/40 text-[10px] uppercase tracking-wider font-bold">
            <Clock size={12} />
            <span>Pending Stock Prep</span>
          </span>
        );
      case 'confirmed':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-[#28301C] text-blue-300 border border-[#9A7E3B]/40 text-[10px] uppercase tracking-wider font-bold">
            <CheckCircle2 size={12} />
            <span>Confirmed</span>
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-[#28301C] text-purple-300 border border-[#9A7E3B]/40 text-[10px] uppercase tracking-wider font-bold">
            <Package size={12} />
            <span>Processing</span>
          </span>
        );
      case 'shipped':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-[#28301C] text-cyan-300 border border-[#9A7E3B]/40 text-[10px] uppercase tracking-wider font-bold">
            <Truck size={12} />
            <span>Dispatched / Ready</span>
          </span>
        );
      case 'delivered':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-[#28301C] text-emerald-300 border border-[#9A7E3B]/40 text-[10px] uppercase tracking-wider font-bold">
            <CheckCircle2 size={12} />
            <span>Delivered & Paid</span>
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-[#28301C] text-rose-300 border border-[#9A7E3B]/40 text-[10px] uppercase tracking-wider font-bold">
            <XCircle size={12} />
            <span>Cancelled</span>
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 bg-[#28301C] text-xs uppercase font-medium text-[#D2CF9A]">
            {status}
          </span>
        );
    }
  };

  const filteredOrders =
    statusFilter === 'all'
      ? orders
      : statusFilter === 'active'
      ? orders.filter((o) => ['pending', 'confirmed', 'processing', 'shipped'].includes(o.orderStatus))
      : orders.filter((o) => o.orderStatus === statusFilter);

  return (
    <div className="bg-[#D2CF9A] min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-[#28301C]/20 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-[#9A7E3B] font-nav font-bold">
              Order Management
            </span>
            <h1 className="font-serif text-3xl font-bold text-[#28301C] mt-1">
              My Order History ({orders.length})
            </h1>
          </div>

          {/* Status Filter Tabs */}
          <div className="flex space-x-2 text-xs">
            {['all', 'active', 'delivered', 'cancelled'].map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 border uppercase tracking-wider transition font-medium ${
                  statusFilter === tab
                    ? 'bg-[#9A7E3B] text-[#28301C] font-bold border-[#9A7E3B]'
                    : 'border-[#28301C] bg-[#323D25] text-[#D2CF9A] hover:border-[#9A7E3B]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {feedback && (
          <div className="p-4 bg-[#28301C] border border-[#9A7E3B]/40 text-[#D2CF9A] text-xs">
            {feedback}
          </div>
        )}

        {loading ? (
          <div className="space-y-4 animate-pulse">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-40 bg-[#323D25] border border-[#28301C]" />
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-[#323D25] border border-[#28301C] p-12 text-center space-y-4 text-[#D2CF9A] shadow-md">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#28301C] border border-[#9A7E3B]/40 flex items-center justify-center text-[#9A7E3B]">
              <Package size={24} />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#D2CF9A]">
              No Orders Found
            </h3>
            <p className="text-xs text-[#D2CF9A]/80 max-w-sm mx-auto">
              You currently have no orders in this category. Browse our new collections to place your first order.
            </p>
            <div className="pt-2">
              <Link
                to="/catalog"
                className="inline-block px-6 py-2.5 bg-[#9A7E3B] text-[#28301C] text-xs uppercase tracking-widest font-bold hover:bg-[#AB8C42] border border-[#9A7E3B] transition font-nav shadow-lg"
              >
                Explore Catalog
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => {
              const branchName =
                typeof order.branchId === 'object' && order.branchId !== null
                  ? (order.branchId as any).name
                  : 'StyleStore Boutique';

              return (
                <div
                  key={order._id}
                  className="bg-[#323D25] border border-[#28301C] shadow-md text-[#D2CF9A]"
                >
                  {/* Order Top Bar */}
                  <div className="p-4 sm:p-5 border-b border-[#28301C] flex flex-wrap items-center justify-between gap-3 bg-[#28301C]">
                    <div className="space-y-0.5">
                      <span className="text-[10px] uppercase tracking-wider text-[#9A7E3B] font-nav">
                        Reference Code:
                      </span>
                      <p className="text-sm font-bold text-[#D2CF9A] font-mono">
                        {order.orderNumber}
                      </p>
                    </div>

                    <div className="space-y-0.5 text-left sm:text-center">
                      <span className="text-[10px] uppercase tracking-wider text-[#9A7E3B] font-nav">
                        Date Placed:
                      </span>
                      <p className="text-xs text-[#D2CF9A]">
                        {new Date(order.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>

                    <div className="space-y-0.5 text-left sm:text-right">
                      <span className="text-[10px] uppercase tracking-wider text-[#9A7E3B] font-nav">
                        Total Amount:
                      </span>
                      <p className="text-sm font-bold text-[#9A7E3B]">
                        {order.totalPrice.toLocaleString()} UZS
                      </p>
                    </div>

                    <div>{getStatusBadge(order.orderStatus)}</div>
                  </div>

                  {/* Items in order */}
                  <div className="p-4 sm:p-6 divide-y divide-[#28301C]">
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#D2CF9A]">{item.productName}</p>
                          <p className="text-[11px] text-[#D2CF9A]/70">
                            Color: <strong>{item.color}</strong> | Size: <strong>{item.size}</strong> × {item.quantity}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-[#D2CF9A]">
                            {(item.price * item.quantity).toLocaleString()} UZS
                          </span>
                          {item.quantity > 1 && (
                            <span className="text-[10px] text-[#9A7E3B] block">
                              {item.price.toLocaleString()} UZS each
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Order Footer & Actions */}
                  <div className="p-4 sm:p-5 bg-[#28301C]/60 border-t border-[#28301C] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#D2CF9A]/80">
                    <div className="flex items-center space-x-2">
                      <MapPin size={14} className="text-[#9A7E3B]" />
                      <span>
                        {order.deliveryMethod === 'pickup'
                          ? `Store Pickup: ${branchName}`
                          : `Courier Delivery: ${order.address || 'Standard Address'}, ${order.city || 'Tashkent'}`}
                      </span>
                    </div>

                    {/* Actions: Cancel if pending */}
                    <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
                      {order.orderStatus === 'pending' && (
                        <button
                          disabled={cancellingId === order._id}
                          onClick={() => handleCancelOrder(order._id)}
                          className="px-4 py-2 border border-rose-400 bg-rose-950/40 text-rose-300 hover:bg-rose-900/60 text-[11px] uppercase tracking-wider font-semibold transition disabled:opacity-40 font-nav"
                        >
                          {cancellingId === order._id ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
