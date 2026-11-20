import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Shirt,
  FolderTree,
  ShoppingBag,
  Boxes,
  Store,
  Users,
  Tag,
  BarChart3,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  ChevronRight,
  ShieldCheck,
  Building2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Role permissions
  const isSuperAdmin = user?.role === 'super_admin';
  const isBranchAdmin = user?.role === 'branch_admin';
  const isWarehouse = user?.role === 'warehouse_manager';

  const menuItems = [
    {
      title: 'Overview',
      path: '/admin',
      icon: LayoutDashboard,
      show: isSuperAdmin || isBranchAdmin,
    },
    {
      title: 'Products',
      path: '/admin/products',
      icon: Shirt,
      show: isSuperAdmin || isBranchAdmin,
    },
    {
      title: 'Categories',
      path: '/admin/categories',
      icon: FolderTree,
      show: isSuperAdmin,
    },
    {
      title: 'Orders',
      path: '/admin/orders',
      icon: ShoppingBag,
      show: isSuperAdmin || isBranchAdmin,
    },
    {
      title: 'Inventory & Logs',
      path: '/admin/inventory',
      icon: Boxes,
      show: isSuperAdmin || isBranchAdmin || isWarehouse,
    },
    {
      title: 'Branches',
      path: '/admin/branches',
      icon: Store,
      show: isSuperAdmin,
    },
    {
      title: 'Customers',
      path: '/admin/customers',
      icon: Users,
      show: isSuperAdmin || isBranchAdmin,
    },
    {
      title: 'Discounts',
      path: '/admin/discounts',
      icon: Tag,
      show: isSuperAdmin,
    },
    {
      title: 'Analytics & Reports',
      path: '/admin/reports',
      icon: BarChart3,
      show: isSuperAdmin || isBranchAdmin,
    },
    {
      title: 'Settings',
      path: '/admin/settings',
      icon: Settings,
      show: true,
    },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const branchName =
    typeof user?.branchId === 'object' && user?.branchId !== null
      ? (user.branchId as any).name
      : typeof user?.branchId === 'string'
      ? 'Assigned Branch'
      : isSuperAdmin
      ? 'All Retail Branches'
      : 'General HQ';

  return (
    <div className="min-h-screen bg-[#F4F5F7] flex flex-col antialiased">
      {/* ── Top Header Bar ── */}
      <header className="sticky top-0 z-30 bg-[#111111] text-white h-16 border-b border-neutral-800 flex items-center justify-between px-4 sm:px-6">
        <div className="flex items-center space-x-4">
          {/* Mobile hamburger */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-1.5 text-neutral-400 hover:text-white"
          >
            {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          {/* Admin Brand */}
          <Link to="/admin" className="flex items-center space-x-2">
            <span className="font-serif text-xl font-bold tracking-widest text-white">
              STYLESTORE
            </span>
            <span className="px-2 py-0.5 text-[9px] uppercase tracking-widest font-bold bg-[#C5A46D] text-black">
              Management Portal
            </span>
          </Link>
        </div>

        {/* Right Info & Actions */}
        <div className="flex items-center space-x-3 sm:space-x-5">
          {/* Branch Badge */}
          <div className="hidden md:flex items-center space-x-1.5 text-xs text-neutral-300 bg-neutral-900 border border-neutral-800 px-3 py-1.5">
            <Building2 size={13} className="text-[#C5A46D]" />
            <span className="font-medium">{branchName}</span>
          </div>

          {/* User info */}
          <div className="flex items-center space-x-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-white">
                {user?.fullName || `${user?.firstName} ${user?.lastName}`}
              </p>
              <p className="text-[10px] text-[#C5A46D] uppercase tracking-wider font-mono">
                {user?.role.replace('_', ' ')}
              </p>
            </div>

            <div className="w-8 h-8 rounded-full bg-[#C5A46D] text-black flex items-center justify-center font-bold text-xs">
              {user?.firstName?.charAt(0) || 'A'}
            </div>
          </div>

          {/* View storefront link */}
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="hidden sm:flex items-center space-x-1 text-xs text-neutral-400 hover:text-white border border-neutral-700 px-2.5 py-1.5 transition"
            title="Open customer storefront"
          >
            <span>Storefront</span>
            <ExternalLink size={12} />
          </a>

          {/* Logout button */}
          <button
            onClick={handleLogout}
            className="p-1.5 text-neutral-400 hover:text-red-400 transition"
            title="Sign out of Admin Portal"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* ── Sidebar Navigation ── */}
        <aside
          className={`fixed lg:static inset-y-0 left-0 z-20 w-64 bg-[#181818] border-r border-neutral-800 flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0 top-16' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="p-4 space-y-1 overflow-y-auto">
            <div className="px-3 py-2 text-[10px] uppercase tracking-widest text-[#888888] font-bold">
              Core Operations
            </div>

            {menuItems
              .filter((item) => item.show)
              .map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.path === '/admin'
                    ? location.pathname === '/admin'
                    : location.pathname.startsWith(item.path);

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-2.5 text-xs font-medium rounded-none transition ${
                      isActive
                        ? 'bg-[#C5A46D] text-black font-bold shadow-sm'
                        : 'text-neutral-300 hover:bg-neutral-800 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon size={16} />
                      <span>{item.title}</span>
                    </div>
                    {isActive && <ChevronRight size={14} />}
                  </Link>
                );
              })}
          </div>

          {/* Sidebar Footer info */}
          <div className="p-4 border-t border-neutral-800 bg-neutral-900/50">
            <div className="flex items-center space-x-2 text-[11px] text-neutral-400">
              <ShieldCheck size={14} className="text-[#C5A46D]" />
              <span>RBAC Secured Node API</span>
            </div>
            <p className="text-[10px] text-neutral-500 mt-1">
              v1.0.0 • Connected to MongoDB Local
            </p>
          </div>
        </aside>

        {/* ── Backdrop for Mobile Sidebar ── */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/60 z-10 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* ── Main Admin Content Outlet ── */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
