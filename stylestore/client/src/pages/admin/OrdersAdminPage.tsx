import React, { useState, useEffect } from 'react';
import {
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  Package,
  Truck,
  MapPin,
  X,
  CreditCard,
  Banknote,
  AlertCircle,
} from 'lucide-react';
import api from '../../services/api';
import { Order } from '../../types';
import { useAuth } from '../../context/AuthContext';

export const OrdersAdminPage: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');

  // Detail Modal State
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      let query = `/orders?limit=50`;
      if (statusFilter !== 'all') query += `&orderStatus=${statusFilter}`;
      if (paymentFilter !== 'all') query += `&paymentStatus=${paymentFilter}`;

      const res = await api.get(query);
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
    fetchOrders();
  }, [statusFilter, paymentFilter]);

  const handleStatusChange = async (newStatus: string) => {
    if (!selectedOrder) return;
    setStatusError(null);
    setUpdatingStatus(true);

    try {
      if (newStatus === 'cancelled') {
        const res = await api.patch(`/orders/${selectedOrder._id}/cancel`, {
          reason: 'Cancelled by Staff Operations',
        });
        if (res.data.success) {
          setSelectedOrder(res.data.data);
          fetchOrders();
        }
      } else {
        const res = await api.patch(`/orders/${selectedOrder._id}/status`, {
          status: newStatus,
        });
        if (res.data.success) {
          setSelectedOrder(res.data.data);
          fetchOrders();
        }
      }
    } catch (err: any) {
      setStatusError(err.response?.data?.message || 'Failed to update order status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <span className="px-2.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold uppercase tracking-wider">
            Pending
          </span>
        );
      case 'confirmed':
        return (
          <span className="px-2.5 py-0.5 bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-bold uppercase tracking-wider">
            Confirmed
          </span>
        );
      case 'processing':
        return (
          <span className="px-2.5 py-0.5 bg-purple-50 text-purple-800 border border-purple-200 text-[10px] font-bold uppercase tracking-wider">
            Processing
          </span>
        );
      case 'shipped':
        return (
          <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-800 border border-indigo-200 text-[10px] font-bold uppercase tracking-wider">
            Dispatched
          </span>
        );
      case 'delivered':
        return (
          <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider">
            Delivered
          </span>
        );
      case 'cancelled':
        return (
          <span className="px-2.5 py-0.5 bg-neutral-100 text-neutral-600 border border-neutral-300 text-[10px] font-bold uppercase tracking-wider">
            Cancelled
          </span>
        );
      default:
        return <span className="px-2 py-0.5 bg-neutral-100 text-[10px]">{status}</span>;
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.phone.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E0E0E0] gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-[#888888] font-bold">
            Fulfillment Queue
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#111111]">
            Order Management & Dispatch
          </h1>
          <p className="text-xs text-[#666666] font-light mt-0.5">
            Process orders, manage courier dispatches, and trigger atomic stock adjustments.
          </p>
        </div>
      </div>

      {/* ── Filters Bar ── */}
      <div className="bg-white border border-[#E8E8E8] p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search by order ref, client name, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#F8F8F8] border border-[#CCCCCC] pl-9 pr-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#C5A46D]"
          />
          <Search size={14} className="absolute left-3 top-2.5 text-neutral-400" />
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#F8F8F8] border border-[#CCCCCC] px-3 py-2 text-xs"
          >
            <option value="all">Status: All</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Dispatched</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="bg-[#F8F8F8] border border-[#CCCCCC] px-3 py-2 text-xs"
          >
            <option value="all">Payment: All</option>
            <option value="pending">Payment Pending</option>
            <option value="paid">Paid</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      {/* ── Orders Table ── */}
      <div className="bg-white border border-[#E8E8E8] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F8F8] text-[#888888] uppercase tracking-wider text-[10px] border-b border-[#E8E8E8]">
              <tr>
                <th className="py-3 px-4 font-semibold">Order Reference</th>
                <th className="py-3 px-4 font-semibold">Client Name</th>
                <th className="py-3 px-4 font-semibold">Branch / Delivery</th>
                <th className="py-3 px-4 font-semibold">Items</th>
                <th className="py-3 px-4 font-semibold">Grand Total</th>
                <th className="py-3 px-4 font-semibold">Payment</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F0]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-neutral-400">
                    Loading orders...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-neutral-400">
                    No orders matching criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const branchName =
                    typeof order.branchId === 'object' && order.branchId !== null
                      ? (order.branchId as any).name
                      : 'Boutique HQ';

                  return (
                    <tr key={order._id} className="hover:bg-neutral-50 transition">
                      <td className="py-3 px-4 font-mono font-bold text-[#111111]">
                        {order.orderNumber}
                        <span className="block text-[10px] font-normal text-neutral-400">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-[#111111] block">
                          {order.customerName}
                        </span>
                        <span className="text-[11px] text-neutral-500 font-mono">
                          {order.phone}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="text-[#333333] block font-medium">
                          {order.deliveryMethod === 'pickup' ? 'Store Pickup' : 'Courier'}
                        </span>
                        <span className="text-[10px] text-neutral-500 truncate max-w-[12rem] block">
                          {order.deliveryMethod === 'pickup' ? branchName : order.address || order.city}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-neutral-700">
                          {order.items.reduce((sum, item) => sum + item.quantity, 0)} garments
                        </span>
                      </td>
                      <td className="py-3 px-4 font-bold text-[#111111]">
                        {order.totalPrice.toLocaleString()} UZS
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 text-[9px] uppercase font-bold tracking-wider ${
                            order.paymentStatus === 'paid'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-neutral-100 text-neutral-600'
                          }`}
                        >
                          {order.paymentStatus} ({order.paymentMethod})
                        </span>
                      </td>
                      <td className="py-3 px-4">{getStatusBadge(order.orderStatus)}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => {
                            setSelectedOrder(order);
                            setStatusError(null);
                          }}
                          className="px-3 py-1.5 bg-[#111111] text-white text-[11px] uppercase tracking-wider font-semibold hover:bg-[#C5A46D] hover:text-black transition flex items-center space-x-1 ml-auto"
                        >
                          <Eye size={12} />
                          <span>Manage</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Order Details & Status Workflow Modal ── */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white border border-[#E8E8E8] shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto animate-in fade-in">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#F0F0F0]">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#888888]">
                  Order File Details
                </span>
                <h2 className="font-serif text-2xl font-bold text-[#111111] font-mono">
                  {selectedOrder.orderNumber}
                </h2>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1 text-neutral-400 hover:text-black"
              >
                <X size={20} />
              </button>
            </div>

            {statusError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs">
                {statusError}
              </div>
            )}

            {/* Status Update Controller */}
            <div className="bg-[#FAF8F5] border border-[#E8E8E8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#888888] font-bold block">
                  Workflow Lifecycle State:
                </span>
                <div className="mt-1">{getStatusBadge(selectedOrder.orderStatus)}</div>
              </div>

              {/* Status Selector Dropdown */}
              <div className="flex items-center space-x-2">
                <span className="text-xs text-[#666666] font-medium">Change to:</span>
                <select
                  disabled={
                    updatingStatus ||
                    selectedOrder.orderStatus === 'delivered' ||
                    selectedOrder.orderStatus === 'cancelled'
                  }
                  value={selectedOrder.orderStatus}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="bg-white border border-[#CCCCCC] px-3 py-1.5 text-xs font-semibold text-[#111111] focus:outline-none focus:border-[#C5A46D] disabled:opacity-50"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Dispatched (Shipped)</option>
                  <option value="delivered">Delivered (Stock Deducted)</option>
                  <option value="cancelled">Cancelled (Stock Restored)</option>
                </select>
              </div>
            </div>

            {/* Customer & Fulfillment Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <div className="space-y-1 bg-[#F8F8F8] p-4 border border-[#EFEFEF]">
                <h3 className="font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Client Information
                </h3>
                <p>
                  <strong>Name:</strong> {selectedOrder.customerName}
                </p>
                <p>
                  <strong>Phone:</strong> {selectedOrder.phone}
                </p>
                <p>
                  <strong>Created:</strong>{' '}
                  {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>
                {selectedOrder.notes && (
                  <p className="pt-2 text-neutral-500 italic">
                    Notes: "{selectedOrder.notes}"
                  </p>
                )}
              </div>

              <div className="space-y-1 bg-[#F8F8F8] p-4 border border-[#EFEFEF]">
                <h3 className="font-bold uppercase tracking-wider text-[#111111] mb-2">
                  Fulfillment & Location
                </h3>
                <p>
                  <strong>Method:</strong>{' '}
                  <span className="uppercase font-semibold">
                    {selectedOrder.deliveryMethod}
                  </span>
                </p>
                <p>
                  <strong>Payment:</strong>{' '}
                  <span className="uppercase font-semibold">
                    {selectedOrder.paymentMethod} ({selectedOrder.paymentStatus})
                  </span>
                </p>
                {selectedOrder.deliveryMethod === 'delivery' ? (
                  <p>
                    <strong>Destination:</strong> {selectedOrder.address},{' '}
                    {selectedOrder.city}
                  </p>
                ) : (
                  <p>
                    <strong>Boutique:</strong> In-Store Pickup
                  </p>
                )}
              </div>
            </div>

            {/* Ordered Items Snapshot */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#111111] border-b border-[#F0F0F0] pb-2">
                Garments Snapshot ({selectedOrder.items.length})
              </h3>
              <div className="divide-y divide-[#F0F0F0] text-xs">
                {selectedOrder.items.map((item, i) => (
                  <div key={i} className="py-2.5 flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-[#111111]">{item.productName}</p>
                      <p className="text-[11px] text-[#777777]">
                        Color: {item.color} | Size: {item.size} × {item.quantity} units
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-[#111111]">
                        {(item.price * item.quantity).toLocaleString()} UZS
                      </p>
                      <span className="text-[10px] text-[#888888]">
                        {item.price.toLocaleString()} UZS / unit
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Summary */}
            <div className="pt-4 border-t border-[#F0F0F0] text-xs space-y-1.5 text-neutral-600">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>{selectedOrder.subtotal.toLocaleString()} UZS</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery:</span>
                <span>{selectedOrder.deliveryPrice.toLocaleString()} UZS</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#111111] pt-2 border-t border-[#F0F0F0]">
                <span>Total Amount:</span>
                <span className="text-[#C5A46D]">
                  {selectedOrder.totalPrice.toLocaleString()} UZS
                </span>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="pt-4 border-t border-[#F0F0F0] flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-6 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-widest font-semibold hover:bg-neutral-800"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
