import React, { useState, useEffect } from 'react';
import {
  Boxes,
  Plus,
  Minus,
  Search,
  AlertTriangle,
  History,
  MapPin,
  Check,
  X,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Branch, Product } from '../../types';

export const InventoryAdminPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'matrix' | 'logs'>('matrix');

  // Matrix states
  const [inventory, setInventory] = useState<any[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedBranch, setSelectedBranch] = useState(
    typeof user?.branchId === 'string' ? user.branchId : ''
  );
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Logs states
  const [logs, setLogs] = useState<any[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);

  // Modals
  const [stockInOpen, setStockInOpen] = useState(false);
  const [stockOutOpen, setStockOutOpen] = useState(false);

  // Modal Form States
  const [modalBranchId, setModalBranchId] = useState('');
  const [modalProductId, setModalProductId] = useState('');
  const [modalColor, setModalColor] = useState('');
  const [modalSize, setModalSize] = useState('');
  const [modalQuantity, setModalQuantity] = useState<number>(10);
  const [modalReason, setModalReason] = useState('restock');
  const [modalSaving, setModalSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      let query = `/inventory?limit=100`;
      if (selectedBranch) query += `&branchId=${selectedBranch}`;
      if (lowStockOnly) query += `&lowStock=true`;

      const [invRes, branchRes, prodRes] = await Promise.all([
        api.get(query),
        api.get('/branches'),
        api.get('/products?active=all&limit=50'),
      ]);

      if (invRes.data.success) setInventory(invRes.data.data);
      if (branchRes.data.success) {
        setBranches(branchRes.data.data);
        if (!selectedBranch && branchRes.data.data.length > 0) {
          const userBranch = typeof user?.branchId === 'object' && user?.branchId !== null
            ? (user?.branchId as any)._id
            : user?.branchId;
          setSelectedBranch(userBranch || '');
        }
      }
      if (prodRes.data.success) setProducts(prodRes.data.data);
    } catch (err) {
      console.error('Failed to load inventory', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async () => {
    setLogsLoading(true);
    try {
      let query = `/inventory/logs?limit=50`;
      if (selectedBranch) query += `&branchId=${selectedBranch}`;
      const res = await api.get(query);
      if (res.data.success) setLogs(res.data.data);
    } catch (err) {
      console.error('Failed to load inventory logs', err);
    } finally {
      setLogsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'matrix') {
      fetchInventory();
    } else {
      fetchLogs();
    }
  }, [activeTab, selectedBranch, lowStockOnly]);

  const openStockInFor = (item?: any) => {
    const bId = item ? item.branchId?._id || item.branchId : branches[0]?._id || '';
    const pId = item ? item.productId?._id || item.productId : products[0]?._id || '';
    setModalBranchId(bId);
    setModalProductId(pId);
    setModalColor(item ? item.color : 'Black');
    setModalSize(item ? item.size : 'M');
    setModalQuantity(10);
    setModalReason('restock');
    setModalError(null);
    setStockInOpen(true);
  };

  const openStockOutFor = (item?: any) => {
    const bId = item ? item.branchId?._id || item.branchId : branches[0]?._id || '';
    const pId = item ? item.productId?._id || item.productId : products[0]?._id || '';
    setModalBranchId(bId);
    setModalProductId(pId);
    setModalColor(item ? item.color : 'Black');
    setModalSize(item ? item.size : 'M');
    setModalQuantity(2);
    setModalReason('damaged');
    setModalError(null);
    setStockOutOpen(true);
  };

  const handleStockInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalSaving(true);
    setModalError(null);
    try {
      await api.post('/inventory/stock-in', {
        branchId: modalBranchId,
        productId: modalProductId,
        color: modalColor,
        size: modalSize,
        quantity: modalQuantity,
        reason: modalReason,
      });
      setStockInOpen(false);
      fetchInventory();
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Stock In failed.');
    } finally {
      setModalSaving(false);
    }
  };

  const handleStockOutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalSaving(true);
    setModalError(null);
    try {
      await api.post('/inventory/stock-out', {
        branchId: modalBranchId,
        productId: modalProductId,
        color: modalColor,
        size: modalSize,
        quantity: modalQuantity,
        reason: modalReason,
      });
      setStockOutOpen(false);
      fetchInventory();
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Stock Out failed.');
    } finally {
      setModalSaving(false);
    }
  };

  // Filter inventory items by search
  const filteredInventory = inventory.filter((item) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    const pName = item.productId?.name?.toLowerCase() || '';
    const sku = item.productId?.sku?.toLowerCase() || '';
    const color = item.color?.toLowerCase() || '';
    return pName.includes(q) || sku.includes(q) || color.includes(q);
  });

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E0E0E0] gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-[#888888] font-bold">
            Warehouse Automation
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#111111]">
            Multi-Branch Inventory Matrix
          </h1>
          <p className="text-xs text-[#666666] font-light mt-0.5">
            Atomic branch stock allocation, stock-in/out logging, and audit tracking.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => openStockInFor()}
            className="px-4 py-2 bg-[#111111] text-white text-xs uppercase tracking-wider font-semibold hover:bg-[#C5A46D] hover:text-black transition flex items-center space-x-1"
          >
            <Plus size={14} />
            <span>Stock In</span>
          </button>
          <button
            onClick={() => openStockOutFor()}
            className="px-4 py-2 border border-[#CCCCCC] text-[#111111] text-xs uppercase tracking-wider font-semibold hover:border-black transition flex items-center space-x-1"
          >
            <Minus size={14} />
            <span>Stock Out</span>
          </button>
        </div>
      </div>

      {/* ── Top Tabs: Matrix vs Audit Logs ── */}
      <div className="flex border-b border-[#E0E0E0] space-x-4">
        <button
          onClick={() => setActiveTab('matrix')}
          className={`pb-3 text-xs uppercase tracking-wider font-bold transition flex items-center space-x-2 border-b-2 ${
            activeTab === 'matrix'
              ? 'border-[#C5A46D] text-[#111111]'
              : 'border-transparent text-[#888888] hover:text-black'
          }`}
        >
          <Boxes size={15} />
          <span>Live Stock Matrix ({inventory.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('logs')}
          className={`pb-3 text-xs uppercase tracking-wider font-bold transition flex items-center space-x-2 border-b-2 ${
            activeTab === 'logs'
              ? 'border-[#C5A46D] text-[#111111]'
              : 'border-transparent text-[#888888] hover:text-black'
          }`}
        >
          <History size={15} />
          <span>Audit Log Trail</span>
        </button>
      </div>

      {/* ── Filters Bar ── */}
      <div className="bg-white border border-[#E8E8E8] p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            placeholder="Search by product, SKU, or color..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#F8F8F8] border border-[#CCCCCC] pl-9 pr-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#C5A46D]"
          />
          <Search size={14} className="absolute left-3 top-2.5 text-neutral-400" />
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto">
          {/* Branch Filter (Disabled for warehouse_manager/branch_admin if tied to 1 branch) */}
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="bg-[#F8F8F8] border border-[#CCCCCC] px-3 py-2 text-xs"
          >
            <option value="">All Branches</option>
            {branches.map((b) => (
              <option key={b._id} value={b._id}>
                {b.name}
              </option>
            ))}
          </select>

          {activeTab === 'matrix' && (
            <label className="flex items-center space-x-2 text-xs text-[#333333] cursor-pointer">
              <input
                type="checkbox"
                checked={lowStockOnly}
                onChange={(e) => setLowStockOnly(e.target.checked)}
                className="text-[#C5A46D] focus:ring-0"
              />
              <span className="font-semibold text-red-600 flex items-center space-x-1">
                <AlertTriangle size={13} />
                <span>Low Stock Only</span>
              </span>
            </label>
          )}
        </div>
      </div>

      {/* ── TAB 1: Live Stock Matrix ── */}
      {activeTab === 'matrix' && (
        <div className="bg-white border border-[#E8E8E8] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F8F8] text-[#888888] uppercase tracking-wider text-[10px] border-b border-[#E8E8E8]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Garment / Brand</th>
                  <th className="py-3 px-4 font-semibold">Branch Boutique</th>
                  <th className="py-3 px-4 font-semibold">Variant (Color / Size)</th>
                  <th className="py-3 px-4 font-semibold">Total Stock</th>
                  <th className="py-3 px-4 font-semibold">Reserved in Orders</th>
                  <th className="py-3 px-4 font-semibold">Available for Sale</th>
                  <th className="py-3 px-4 font-semibold">Alert Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Quick Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0F0]">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="text-center py-10 text-neutral-400">
                      Loading inventory records...
                    </td>
                  </tr>
                ) : filteredInventory.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-10 text-neutral-400">
                      No inventory records found.
                    </td>
                  </tr>
                ) : (
                  filteredInventory.map((item) => {
                    const isLow = item.stock <= (item.lowStockThreshold || 5);
                    const available = item.stock - (item.reservedStock || 0);

                    return (
                      <tr key={item._id} className="hover:bg-neutral-50 transition">
                        <td className="py-3 px-4 font-semibold text-[#111111]">
                          <span className="block">{item.productId?.name || 'Product'}</span>
                          <span className="text-[10px] text-neutral-400 font-mono">
                            {item.productId?.sku}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-[#555555]">
                          {item.branchId?.name || 'Boutique'}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-bold text-[#111111]">{item.color}</span> /{' '}
                          <span className="text-neutral-600 font-mono">{item.size}</span>
                        </td>
                        <td className="py-3 px-4 font-bold text-[#111111]">{item.stock}</td>
                        <td className="py-3 px-4 text-neutral-500 font-medium">
                          {item.reservedStock || 0}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`font-bold ${
                              available <= 0 ? 'text-red-600' : 'text-emerald-700'
                            }`}
                          >
                            {available}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {isLow ? (
                            <span className="px-2 py-0.5 bg-red-50 text-red-700 font-bold text-[10px] uppercase tracking-wider border border-red-200">
                              Low Stock (≤ {item.lowStockThreshold || 5})
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-semibold text-[10px] uppercase tracking-wider border border-emerald-200">
                              Healthy
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right space-x-1">
                          <button
                            onClick={() => openStockInFor(item)}
                            className="p-1.5 bg-neutral-100 hover:bg-[#111111] hover:text-white transition"
                            title="Quick Stock In"
                          >
                            <Plus size={13} />
                          </button>
                          <button
                            onClick={() => openStockOutFor(item)}
                            className="p-1.5 bg-neutral-100 hover:bg-red-600 hover:text-white transition"
                            title="Quick Stock Out"
                          >
                            <Minus size={13} />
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
      )}

      {/* ── TAB 2: Audit Log Trail ── */}
      {activeTab === 'logs' && (
        <div className="bg-white border border-[#E8E8E8] shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F8F8] text-[#888888] uppercase tracking-wider text-[10px] border-b border-[#E8E8E8]">
                <tr>
                  <th className="py-3 px-4 font-semibold">Timestamp</th>
                  <th className="py-3 px-4 font-semibold">Product</th>
                  <th className="py-3 px-4 font-semibold">Branch</th>
                  <th className="py-3 px-4 font-semibold">Variant</th>
                  <th className="py-3 px-4 font-semibold">Previous</th>
                  <th className="py-3 px-4 font-semibold">Change</th>
                  <th className="py-3 px-4 font-semibold">New Stock</th>
                  <th className="py-3 px-4 font-semibold">Reason</th>
                  <th className="py-3 px-4 font-semibold">Initiated By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0F0]">
                {logsLoading ? (
                  <tr>
                    <td colSpan={9} className="text-center py-10 text-neutral-400">
                      Loading audit logs...
                    </td>
                  </tr>
                ) : logs.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-center py-10 text-neutral-400">
                      No inventory logs recorded yet.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => {
                    const isPositive = log.change > 0;
                    return (
                      <tr key={log._id} className="hover:bg-neutral-50 transition font-mono text-[11px]">
                        <td className="py-3 px-4 text-neutral-500">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 font-sans font-semibold text-[#111111]">
                          {log.productId?.name || 'Garment'}
                        </td>
                        <td className="py-3 px-4 font-sans text-neutral-600">
                          {log.branchId?.name || 'HQ'}
                        </td>
                        <td className="py-3 px-4">
                          {log.color} / {log.size}
                        </td>
                        <td className="py-3 px-4 text-neutral-500">{log.previousStock}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`font-bold ${
                              isPositive ? 'text-emerald-700' : 'text-red-600'
                            }`}
                          >
                            {isPositive ? `+${log.change}` : log.change}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-bold text-[#111111]">{log.newStock}</td>
                        <td className="py-3 px-4 font-sans">
                          <span className="px-2 py-0.5 bg-neutral-100 text-neutral-700 text-[10px] uppercase font-bold tracking-wider">
                            {log.reason?.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-sans text-neutral-500">
                          {log.createdBy?.firstName || 'System'} ({log.createdBy?.role || 'admin'})
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Stock-In Modal ── */}
      {stockInOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white border border-[#E8E8E8] shadow-2xl p-6 sm:p-8 space-y-5 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-[#F0F0F0]">
              <h2 className="font-serif text-lg font-bold text-[#111111] flex items-center space-x-2">
                <Plus size={18} className="text-[#C5A46D]" />
                <span>Stock-In Intake</span>
              </h2>
              <button
                onClick={() => setStockInOpen(false)}
                className="p-1 text-neutral-400 hover:text-black"
              >
                <X size={20} />
              </button>
            </div>

            {modalError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs">
                {modalError}
              </div>
            )}

            <form onSubmit={handleStockInSubmit} className="space-y-4 text-xs">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                  Destination Branch *
                </label>
                <select
                  value={modalBranchId}
                  onChange={(e) => setModalBranchId(e.target.value)}
                  className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                >
                  {branches.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                  Product *
                </label>
                <select
                  value={modalProductId}
                  onChange={(e) => setModalProductId(e.target.value)}
                  className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                >
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} ({p.sku})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Color *
                  </label>
                  <input
                    type="text"
                    required
                    value={modalColor}
                    onChange={(e) => setModalColor(e.target.value)}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Size *
                  </label>
                  <input
                    type="text"
                    required
                    value={modalSize}
                    onChange={(e) => setModalSize(e.target.value)}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Quantity Inbound *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={modalQuantity}
                    onChange={(e) => setModalQuantity(Number(e.target.value))}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Reason *
                  </label>
                  <select
                    value={modalReason}
                    onChange={(e) => setModalReason(e.target.value)}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                  >
                    <option value="restock">Restock from Supplier</option>
                    <option value="initial_stock">Initial Stock Intake</option>
                    <option value="return">Customer Return</option>
                    <option value="transfer_in">Transfer from Branch</option>
                    <option value="adjustment">Audit Count Adjustment</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-[#F0F0F0] flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setStockInOpen(false)}
                  className="px-5 py-2 border border-[#CCCCCC] text-xs uppercase tracking-wider font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalSaving}
                  className="px-6 py-2 bg-[#111111] text-white text-xs uppercase tracking-widest font-semibold hover:bg-[#C5A46D] hover:text-black transition"
                >
                  {modalSaving ? 'Registering...' : 'Confirm Stock-In'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Stock-Out Modal ── */}
      {stockOutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white border border-[#E8E8E8] shadow-2xl p-6 sm:p-8 space-y-5 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-[#F0F0F0]">
              <h2 className="font-serif text-lg font-bold text-[#111111] flex items-center space-x-2">
                <Minus size={18} className="text-red-600" />
                <span>Stock-Out Deduct</span>
              </h2>
              <button
                onClick={() => setStockOutOpen(false)}
                className="p-1 text-neutral-400 hover:text-black"
              >
                <X size={20} />
              </button>
            </div>

            {modalError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs">
                {modalError}
              </div>
            )}

            <form onSubmit={handleStockOutSubmit} className="space-y-4 text-xs">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                  Origin Branch *
                </label>
                <select
                  value={modalBranchId}
                  onChange={(e) => setModalBranchId(e.target.value)}
                  className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                >
                  {branches.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                  Product *
                </label>
                <select
                  value={modalProductId}
                  onChange={(e) => setModalProductId(e.target.value)}
                  className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                >
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} ({p.sku})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Color *
                  </label>
                  <input
                    type="text"
                    required
                    value={modalColor}
                    onChange={(e) => setModalColor(e.target.value)}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Size *
                  </label>
                  <input
                    type="text"
                    required
                    value={modalSize}
                    onChange={(e) => setModalSize(e.target.value)}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Quantity Outbound *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={modalQuantity}
                    onChange={(e) => setModalQuantity(Number(e.target.value))}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                  />
                </div>
                <div>
                  <label className="text-[11px] uppercase tracking-wider text-[#555555] block mb-1">
                    Reason *
                  </label>
                  <select
                    value={modalReason}
                    onChange={(e) => setModalReason(e.target.value)}
                    className="w-full bg-[#F8F8F8] border border-[#CCCCCC] p-2.5 text-xs text-[#111111]"
                  >
                    <option value="damaged">Damaged in Handling</option>
                    <option value="expired">Defective / Recalled</option>
                    <option value="transfer_out">Transfer to other Branch</option>
                    <option value="adjustment">Discrepancy Write-off</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-[#F0F0F0] flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setStockOutOpen(false)}
                  className="px-5 py-2 border border-[#CCCCCC] text-xs uppercase tracking-wider font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalSaving}
                  className="px-6 py-2 bg-red-600 text-white text-xs uppercase tracking-widest font-semibold hover:bg-red-700 transition"
                >
                  {modalSaving ? 'Deducting...' : 'Confirm Stock-Out'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
