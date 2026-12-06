import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  ShoppingBag,
  Package,
  Users,
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
  Clock,
  Shirt,
  Calendar,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const DashboardOverview: React.FC = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState<any>(null);
  const [dailyData, setDailyData] = useState<any[]>([]);
  const [weeklyData, setWeeklyData] = useState<any[]>([]);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [lowStockItems, setLowStockItems] = useState<any[]>([]);
  const [chartPeriod, setChartPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const [sumRes, dailyRes, weeklyRes, monthRes, prodRes, lowStockRes] =
          await Promise.all([
            api.get('/reports/summary'),
            api.get('/reports/daily?days=14'),
            api.get('/reports/weekly?weeks=8'),
            api.get('/reports/monthly?months=6'),
            api.get('/reports/products'),
            api.get('/inventory?lowStock=true&limit=5'),
          ]);

        if (sumRes.data.success) setSummary(sumRes.data.data);
        if (dailyRes.data.success) setDailyData(dailyRes.data.data);
        if (weeklyRes.data.success) setWeeklyData(weeklyRes.data.data);
        if (monthRes.data.success) setMonthlyData(monthRes.data.data);
        if (prodRes.data.success) setTopProducts(prodRes.data.data);
        if (lowStockRes.data.success) setLowStockItems(lowStockRes.data.data);
      } catch (err) {
        console.error('Failed to load dashboard statistics', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const chartData =
    chartPeriod === 'daily'
      ? dailyData
      : chartPeriod === 'weekly'
      ? weeklyData
      : monthlyData;

  const dataKeyX = chartPeriod === 'daily' ? 'date' : chartPeriod === 'weekly' ? 'week' : 'month';

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 bg-white border border-[#E8E8E8]" />
          ))}
        </div>
        <div className="h-80 bg-white border border-[#E8E8E8]" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* ── Welcome & Overview Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E0E0E0] gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-[#888888] font-bold">
            Executive Dashboard
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111] mt-0.5">
            Operational Overview
          </h1>
          <p className="text-xs text-[#666666] font-light mt-0.5">
            Real-time branch inventory metrics, order throughput, and sales performance.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Link
            to="/admin/orders"
            className="px-4 py-2 bg-[#111111] text-white text-xs uppercase tracking-wider font-semibold hover:bg-[#C5A46D] hover:text-black transition flex items-center space-x-1"
          >
            <span>View Orders</span>
            <ArrowUpRight size={14} />
          </Link>
          <Link
            to="/admin/inventory"
            className="px-4 py-2 border border-[#CCCCCC] text-[#111111] text-xs uppercase tracking-wider font-semibold hover:border-black transition"
          >
            Stock Matrix
          </Link>
        </div>
      </div>

      {/* ── Real-Time KPI Cards (8 Metrics) ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
        {/* Total Revenue */}
        <div className="bg-white border border-[#E8E8E8] p-4 sm:p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-[10px] uppercase tracking-wider font-bold">Total Revenue</span>
            <DollarSign size={16} className="text-[#C5A46D]" />
          </div>
          <p className="text-lg sm:text-xl font-bold text-[#111111]">
            {(summary?.totalRevenue || 0).toLocaleString()} UZS
          </p>
          <span className="text-[10px] text-emerald-700 font-medium flex items-center">
            <TrendingUp size={11} className="mr-1" />
            <span>Delivered & collected</span>
          </span>
        </div>

        {/* Total Orders */}
        <div className="bg-white border border-[#E8E8E8] p-4 sm:p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-[10px] uppercase tracking-wider font-bold">Total Orders</span>
            <ShoppingBag size={16} className="text-[#C5A46D]" />
          </div>
          <p className="text-lg sm:text-xl font-bold text-[#111111]">
            {summary?.totalOrders || 0}
          </p>
          <span className="text-[10px] text-[#777777]">
            {summary?.deliveredOrders || 0} delivered, {summary?.pendingOrders || 0} pending
          </span>
        </div>

        {/* Pending Orders */}
        <div className="bg-white border border-[#E8E8E8] p-4 sm:p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-[10px] uppercase tracking-wider font-bold">Pending Orders</span>
            <Clock size={16} className="text-amber-600" />
          </div>
          <p className="text-lg sm:text-xl font-bold text-amber-600">
            {summary?.pendingOrders || 0}
          </p>
          <span className="text-[10px] text-neutral-500">Awaiting branch prep</span>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white border border-[#E8E8E8] p-4 sm:p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-[10px] uppercase tracking-wider font-bold">Low Stock Alerts</span>
            <AlertTriangle size={16} className="text-red-600" />
          </div>
          <p className="text-lg sm:text-xl font-bold text-red-600">
            {summary?.lowStockCount || 0}
          </p>
          <span className="text-[10px] text-red-700 font-medium">Variants at or below 5 units</span>
        </div>

        {/* Active Products */}
        <div className="bg-white border border-[#E8E8E8] p-4 sm:p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-[10px] uppercase tracking-wider font-bold">Total Products</span>
            <Shirt size={16} className="text-[#C5A46D]" />
          </div>
          <p className="text-lg sm:text-xl font-bold text-[#111111]">
            {summary?.activeProductsCount || 0}
          </p>
          <span className="text-[10px] text-neutral-500">Live catalog items</span>
        </div>

        {/* Total Stock In Units */}
        <div className="bg-white border border-[#E8E8E8] p-4 sm:p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-[10px] uppercase tracking-wider font-bold">Total Inventory</span>
            <Package size={16} className="text-[#C5A46D]" />
          </div>
          <p className="text-lg sm:text-xl font-bold text-[#111111]">
            {(summary?.totalStock || 0).toLocaleString()}
          </p>
          <span className="text-[10px] text-neutral-500">
            {summary?.totalReserved || 0} units reserved
          </span>
        </div>

        {/* Total Customers */}
        <div className="bg-white border border-[#E8E8E8] p-4 sm:p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-[10px] uppercase tracking-wider font-bold">Registered Clients</span>
            <Users size={16} className="text-[#C5A46D]" />
          </div>
          <p className="text-lg sm:text-xl font-bold text-[#111111]">
            {summary?.customersCount || 0}
          </p>
          <span className="text-[10px] text-neutral-500">Client profile records</span>
        </div>

        {/* Active Retail Branches */}
        <div className="bg-white border border-[#E8E8E8] p-4 sm:p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-[10px] uppercase tracking-wider font-bold">Retail Branches</span>
            <Calendar size={16} className="text-[#C5A46D]" />
          </div>
          <p className="text-lg sm:text-xl font-bold text-[#111111]">
            {summary?.branchesCount || 3}
          </p>
          <span className="text-[10px] text-neutral-500">Synchronized boutiques</span>
        </div>
      </div>

      {/* ── Interactive Recharts Analytics ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Revenue & Sales Chart (8 Cols) */}
        <div className="lg:col-span-8 bg-white border border-[#E8E8E8] p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xs uppercase tracking-widest font-bold text-[#111111]">
                Sales & Revenue Analytics
              </h2>
              <p className="text-[11px] text-[#888888]">
                Real-time transaction volume over selected interval
              </p>
            </div>

            {/* Time Toggle */}
            <div className="flex border border-[#E0E0E0] text-[11px] font-semibold uppercase">
              {(['daily', 'weekly', 'monthly'] as const).map((period) => (
                <button
                  key={period}
                  onClick={() => setChartPeriod(period)}
                  className={`px-3 py-1.5 transition ${
                    chartPeriod === period
                      ? 'bg-[#111111] text-white'
                      : 'text-[#666666] hover:bg-neutral-100'
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>

          <div className="h-72 w-full pt-4">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C5A46D" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#C5A46D" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#EFEFEF" />
                  <XAxis dataKey={dataKeyX} stroke="#888888" fontSize={11} tickLine={false} />
                  <YAxis
                    stroke="#888888"
                    fontSize={11}
                    tickLine={false}
                    tickFormatter={(val) => `${(val / 1000).toLocaleString()}k`}
                  />
                  <Tooltip
                    formatter={(val: any) => [`${Number(val).toLocaleString()} UZS`, 'Revenue']}
                    labelStyle={{ fontWeight: 'bold' }}
                    contentStyle={{
                      backgroundColor: '#111111',
                      border: 'none',
                      color: '#ffffff',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="totalRevenue"
                    stroke="#C5A46D"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-neutral-400">
                No transaction data available for this range.
              </div>
            )}
          </div>
        </div>

        {/* Top Products Bar Chart (4 Cols) */}
        <div className="lg:col-span-4 bg-white border border-[#E8E8E8] p-6 space-y-4">
          <div>
            <h2 className="text-xs uppercase tracking-widest font-bold text-[#111111]">
              Top Performing Garments
            </h2>
            <p className="text-[11px] text-[#888888]">Units sold across all branches</p>
          </div>

          <div className="h-72 w-full pt-2">
            {topProducts.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts.slice(0, 5)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#EFEFEF" />
                  <XAxis type="number" stroke="#888888" fontSize={10} tickLine={false} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    stroke="#888888"
                    fontSize={10}
                    tickLine={false}
                    width={85}
                  />
                  <Tooltip
                    formatter={(val: any) => [`${val} units`, 'Sold']}
                    contentStyle={{
                      backgroundColor: '#111111',
                      border: 'none',
                      color: '#ffffff',
                      fontSize: '11px',
                    }}
                  />
                  <Bar dataKey="totalSold" fill="#111111" barSize={14} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-neutral-400">
                Awaiting first delivery records.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Low Stock Action Warnings ── */}
      <div className="bg-white border border-[#E8E8E8] p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#F0F0F0]">
          <div className="flex items-center space-x-2 text-red-600">
            <AlertTriangle size={16} />
            <h2 className="text-xs uppercase tracking-widest font-bold text-[#111111]">
              Inventory Restock Warnings (≤ 5 Units)
            </h2>
          </div>
          <Link
            to="/admin/inventory?lowStock=true"
            className="text-xs text-[#C5A46D] hover:underline font-semibold"
          >
            Manage All in Inventory Matrix →
          </Link>
        </div>

        {lowStockItems.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F8F8] text-[#888888] uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Product</th>
                  <th className="py-2.5 px-4 font-semibold">Branch</th>
                  <th className="py-2.5 px-4 font-semibold">Variant (Color / Size)</th>
                  <th className="py-2.5 px-4 font-semibold">Current Stock</th>
                  <th className="py-2.5 px-4 font-semibold">Reserved</th>
                  <th className="py-2.5 px-4 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0F0F0]">
                {lowStockItems.map((item) => (
                  <tr key={item._id} className="hover:bg-neutral-50">
                    <td className="py-3 px-4 font-semibold text-[#111111]">
                      {item.productId?.name || 'Garment'}
                    </td>
                    <td className="py-3 px-4 text-[#666666]">
                      {item.branchId?.name || 'Branch HQ'}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-medium text-black">{item.color}</span> / {item.size}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 bg-red-100 text-red-700 font-bold rounded-none">
                        {item.stock} left
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#888888]">{item.reservedStock}</td>
                    <td className="py-3 px-4">
                      <Link
                        to="/admin/inventory"
                        className="text-[#C5A46D] hover:underline font-semibold uppercase text-[10px] tracking-wider"
                      >
                        Restock Now
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-emerald-700 font-medium py-3">
            All branch inventories are operating above warning thresholds.
          </p>
        )}
      </div>
    </div>
  );
};
