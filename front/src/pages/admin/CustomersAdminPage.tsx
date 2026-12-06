import React, { useState, useEffect } from 'react';
import { Search, Eye, Users, ShoppingBag, Phone, Mail, Calendar, X } from 'lucide-react';
import api from '../../services/api';

export const CustomersAdminPage: React.FC = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Selected customer details modal
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/customers?search=${encodeURIComponent(search)}&limit=50`);
      if (res.data.success) {
        setCustomers(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load customers', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [search]);

  const viewCustomerDetail = async (cId: string) => {
    setDetailLoading(true);
    try {
      const res = await api.get(`/customers/${cId}`);
      if (res.data.success) {
        setSelectedCustomer(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch customer profile', err);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E0E0E0] gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-[#888888] font-bold">
            Clientele Database
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#111111]">
            Customer CRM & Profiles
          </h1>
          <p className="text-xs text-[#666666] font-light mt-0.5">
            Monitor client lifetime value, repeat order histories, and contact coordinates.
          </p>
        </div>
      </div>

      {/* ── Search Bar ── */}
      <div className="bg-white border border-[#E8E8E8] p-4 flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search by client name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#F8F8F8] border border-[#CCCCCC] pl-9 pr-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#C5A46D]"
          />
          <Search size={14} className="absolute left-3 top-2.5 text-neutral-400" />
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white border border-[#E8E8E8] shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F8F8F8] text-[#888888] uppercase tracking-wider text-[10px] border-b border-[#E8E8E8]">
            <tr>
              <th className="py-3 px-4 font-semibold">Client Name</th>
              <th className="py-3 px-4 font-semibold">Email</th>
              <th className="py-3 px-4 font-semibold">Phone Contact</th>
              <th className="py-3 px-4 font-semibold">Orders Count</th>
              <th className="py-3 px-4 font-semibold">Lifetime Spend</th>
              <th className="py-3 px-4 font-semibold">Joined Date</th>
              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0F0F0]">
            {loading ? (
              <tr>
                <td colSpan={7} className="text-center py-10 text-neutral-400">
                  Loading client profiles...
                </td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-10 text-neutral-400">
                  No customers found matching search.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c._id} className="hover:bg-neutral-50 transition">
                  <td className="py-3.5 px-4 font-semibold text-[#111111]">
                    {c.firstName} {c.lastName}
                  </td>
                  <td className="py-3.5 px-4 text-[#555555]">{c.email}</td>
                  <td className="py-3.5 px-4 font-mono text-neutral-600">
                    {c.phone || '—'}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-[#111111]">
                    {c.orderCount || 0} orders
                  </td>
                  <td className="py-3.5 px-4 font-bold text-[#C5A46D]">
                    {(c.totalSpent || 0).toLocaleString()} UZS
                  </td>
                  <td className="py-3.5 px-4 text-neutral-400 text-[11px]">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => viewCustomerDetail(c._id)}
                      className="px-3 py-1.5 bg-[#111111] text-white text-[11px] uppercase tracking-wider font-semibold hover:bg-[#C5A46D] hover:text-black transition flex items-center space-x-1 ml-auto"
                    >
                      <Eye size={12} />
                      <span>Profile</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── Customer Details Modal ── */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white border border-[#E8E8E8] shadow-2xl p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto animate-in fade-in">
            <div className="flex items-center justify-between pb-4 border-b border-[#F0F0F0]">
              <div>
                <span className="text-[10px] uppercase tracking-widest text-[#888888]">
                  Client Profile Record
                </span>
                <h2 className="font-serif text-2xl font-bold text-[#111111]">
                  {selectedCustomer.firstName} {selectedCustomer.lastName}
                </h2>
              </div>
              <button
                onClick={() => setSelectedCustomer(null)}
                className="p-1 text-neutral-400 hover:text-black"
              >
                <X size={20} />
              </button>
            </div>

            {/* Quick Stat Pill */}
            <div className="grid grid-cols-3 gap-4 text-xs">
              <div className="p-3 bg-[#F8F8F8] border border-[#EFEFEF]">
                <span className="text-[10px] uppercase text-neutral-400 font-semibold block">
                  Total Orders
                </span>
                <span className="text-base font-bold text-[#111111]">
                  {selectedCustomer.orderCount || 0}
                </span>
              </div>
              <div className="p-3 bg-[#F8F8F8] border border-[#EFEFEF]">
                <span className="text-[10px] uppercase text-neutral-400 font-semibold block">
                  Total Revenue
                </span>
                <span className="text-base font-bold text-[#C5A46D]">
                  {(selectedCustomer.totalSpent || 0).toLocaleString()} UZS
                </span>
              </div>
              <div className="p-3 bg-[#F8F8F8] border border-[#EFEFEF]">
                <span className="text-[10px] uppercase text-neutral-400 font-semibold block">
                  Client Status
                </span>
                <span className="text-xs font-bold text-emerald-700 uppercase">
                  Active
                </span>
              </div>
            </div>

            {/* Order History Table */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#111111] border-b border-[#F0F0F0] pb-2">
                Order History ({selectedCustomer.orders?.length || 0})
              </h3>
              {selectedCustomer.orders && selectedCustomer.orders.length > 0 ? (
                <div className="divide-y divide-[#F0F0F0] text-xs">
                  {selectedCustomer.orders.map((o: any) => (
                    <div
                      key={o._id}
                      className="py-3 flex items-center justify-between font-mono"
                    >
                      <div>
                        <span className="font-bold text-black">{o.orderNumber}</span>
                        <span className="text-neutral-400 text-[11px] block font-sans">
                          {new Date(o.createdAt).toLocaleDateString()} • {o.deliveryMethod}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-[#111111]">
                          {o.totalPrice.toLocaleString()} UZS
                        </span>
                        <span className="block text-[10px] uppercase text-neutral-500 font-sans">
                          {o.orderStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-neutral-400 text-xs py-4">No order records found.</p>
              )}
            </div>

            <div className="pt-4 border-t border-[#F0F0F0] flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="px-6 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-widest font-semibold hover:bg-neutral-800"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
