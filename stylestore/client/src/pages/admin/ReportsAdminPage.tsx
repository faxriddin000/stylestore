import React, { useState, useEffect } from 'react';
import {
  Download,
  Calendar,
  DollarSign,
  TrendingUp,
  Store,
  Shirt,
  BarChart2,
  FileSpreadsheet,
} from 'lucide-react';
import api from '../../services/api';

export const ReportsAdminPage: React.FC = () => {
  const [dailyReports, setDailyReports] = useState<any[]>([]);
  const [branchReports, setBranchReports] = useState<any[]>([]);
  const [productReports, setProductReports] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      try {
        const [sumRes, dailyRes, branchRes, prodRes] = await Promise.all([
          api.get('/reports/summary'),
          api.get('/reports/daily?days=30'),
          api.get('/reports/branches'),
          api.get('/reports/products'),
        ]);

        if (sumRes.data.success) setSummary(sumRes.data.data);
        if (dailyRes.data.success) setDailyReports(dailyRes.data.data);
        if (branchRes.data.success) setBranchReports(branchRes.data.data);
        if (prodRes.data.success) setProductReports(prodRes.data.data);
      } catch (err) {
        console.error('Failed to load reports', err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  // ── Working Real CSV Export Function ──
  const handleExportCSV = () => {
    if (dailyReports.length === 0) {
      alert('No data available to export.');
      return;
    }

    // Prepare CSV header and rows
    const headers = [
      'Date',
      'Total Orders',
      'Paid Orders',
      'Cancelled Orders',
      'Total Revenue (UZS)',
    ];

    const rows = dailyReports.map((d) => [
      d.date,
      d.totalOrders,
      d.paidOrders,
      d.cancelledOrders,
      d.totalRevenue,
    ]);

    // Construct CSV content with UTF-8 BOM
    let csvContent = '\uFEFF';
    csvContent += headers.join(',') + '\r\n';

    rows.forEach((row) => {
      csvContent += row.join(',') + '\r\n';
    });

    // Create blob & trigger browser download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `STYLESTORE_SalesReport_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E0E0E0] gap-4">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-[#888888] font-bold">
            Business Intelligence
          </span>
          <h1 className="font-serif text-2xl font-bold text-[#111111]">
            Executive Financial & Retail Reports
          </h1>
          <p className="text-xs text-[#666666] font-light mt-0.5">
            Aggregated revenue data, sales trends, boutique performance, and inventory throughput.
          </p>
        </div>

        {/* Export CSV Button */}
        <button
          onClick={handleExportCSV}
          className="px-5 py-2.5 bg-[#C5A46D] text-black text-xs uppercase tracking-widest font-bold hover:bg-white border border-[#C5A46D] transition flex items-center space-x-2 shadow-sm"
        >
          <FileSpreadsheet size={16} />
          <span>Export to CSV</span>
        </button>
      </div>

      {/* ── High-Level Summary ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white border border-[#E8E8E8] p-6 space-y-2">
          <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-bold block">
            Net Paid Revenue
          </span>
          <p className="text-2xl font-bold text-[#111111]">
            {(summary?.totalRevenue || 0).toLocaleString()} UZS
          </p>
          <span className="text-[11px] text-emerald-700 font-medium">
            Across {summary?.deliveredOrders || 0} successfully delivered orders
          </span>
        </div>

        <div className="bg-white border border-[#E8E8E8] p-6 space-y-2">
          <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-bold block">
            Order Fulfillment Rate
          </span>
          <p className="text-2xl font-bold text-[#111111]">
            {summary?.totalOrders > 0
              ? `${Math.round(((summary?.deliveredOrders || 0) / summary?.totalOrders) * 100)}%`
              : '100%'}
          </p>
          <span className="text-[11px] text-neutral-500">
            {summary?.totalOrders || 0} lifetime orders registered
          </span>
        </div>

        <div className="bg-white border border-[#E8E8E8] p-6 space-y-2">
          <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-bold block">
            Active Retail Footprint
          </span>
          <p className="text-2xl font-bold text-[#111111]">
            {summary?.branchesCount || 3} Boutiques
          </p>
          <span className="text-[11px] text-neutral-500">
            Tashkent & Samarqand regional network
          </span>
        </div>
      </div>

      {/* ── Boutique Branch Performance Comparison ── */}
      <div className="bg-white border border-[#E8E8E8] p-6 space-y-4 shadow-sm">
        <div className="flex items-center space-x-2 pb-3 border-b border-[#F0F0F0]">
          <Store size={18} className="text-[#C5A46D]" />
          <h2 className="text-xs uppercase tracking-widest font-bold text-[#111111]">
            Regional Boutique Performance
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F8F8] text-[#888888] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4 font-semibold">Branch Name</th>
                <th className="py-3 px-4 font-semibold">City & Address</th>
                <th className="py-3 px-4 font-semibold">Orders Handled</th>
                <th className="py-3 px-4 font-semibold">Delivered</th>
                <th className="py-3 px-4 font-semibold">Cancelled</th>
                <th className="py-3 px-4 font-semibold text-right">Revenue Generated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F0]">
              {branchReports.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-neutral-400">
                    No branch sales recorded yet.
                  </td>
                </tr>
              ) : (
                branchReports.map((b) => (
                  <tr key={b._id} className="hover:bg-neutral-50">
                    <td className="py-3.5 px-4 font-semibold text-[#111111]">{b.branchName}</td>
                    <td className="py-3.5 px-4 text-neutral-500">{b.address}</td>
                    <td className="py-3.5 px-4 font-bold">{b.totalOrders}</td>
                    <td className="py-3.5 px-4 text-emerald-700 font-semibold">
                      {b.deliveredOrders}
                    </td>
                    <td className="py-3.5 px-4 text-red-600">{b.cancelledOrders}</td>
                    <td className="py-3.5 px-4 font-bold text-[#111111] text-right">
                      {b.totalRevenue.toLocaleString()} UZS
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Daily Transaction Ledger ── */}
      <div className="bg-white border border-[#E8E8E8] p-6 space-y-4 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-[#F0F0F0]">
          <div className="flex items-center space-x-2">
            <Calendar size={18} className="text-[#C5A46D]" />
            <h2 className="text-xs uppercase tracking-widest font-bold text-[#111111]">
              Daily Sales Ledger (Last 30 Days)
            </h2>
          </div>
          <span className="text-[11px] text-neutral-400 font-mono">
            {dailyReports.length} recorded dates
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F8F8] text-[#888888] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4 font-semibold">Calendar Date</th>
                <th className="py-3 px-4 font-semibold">Total Orders</th>
                <th className="py-3 px-4 font-semibold">Paid Orders</th>
                <th className="py-3 px-4 font-semibold">Cancelled Orders</th>
                <th className="py-3 px-4 font-semibold text-right">Gross Revenue (UZS)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F0F0] font-mono text-[11px]">
              {dailyReports.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-6 text-neutral-400 font-sans text-xs">
                    No orders recorded in the last 30 days.
                  </td>
                </tr>
              ) : (
                dailyReports.map((d, i) => (
                  <tr key={i} className="hover:bg-neutral-50">
                    <td className="py-3 px-4 font-bold text-[#111111]">{d.date}</td>
                    <td className="py-3 px-4">{d.totalOrders}</td>
                    <td className="py-3 px-4 text-emerald-700 font-semibold">{d.paidOrders}</td>
                    <td className="py-3 px-4 text-red-600">{d.cancelledOrders}</td>
                    <td className="py-3 px-4 text-right font-bold text-[#111111]">
                      {d.totalRevenue.toLocaleString()} UZS
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
