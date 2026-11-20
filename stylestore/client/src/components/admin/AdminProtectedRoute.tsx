import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert } from 'lucide-react';

interface AdminProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Array<'super_admin' | 'branch_admin' | 'warehouse_manager'>;
}

export const AdminProtectedRoute: React.FC<AdminProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#111111] flex items-center justify-center text-white">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#C5A46D] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs uppercase tracking-widest text-neutral-400">
            Verifying Staff Credentials...
          </span>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!isAuthenticated || !user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  // Customer users cannot access admin
  if (user.role === 'customer') {
    return (
      <div className="min-h-screen bg-[#F8F8F8] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-[#E8E8E8] p-8 text-center space-y-4 shadow-luxury">
          <div className="w-16 h-16 mx-auto rounded-full bg-red-50 text-red-600 flex items-center justify-center">
            <ShieldAlert size={32} />
          </div>
          <h2 className="font-serif text-2xl font-bold text-[#111111]">
            Access Restricted
          </h2>
          <p className="text-xs text-[#777777] leading-relaxed">
            Your account ({user.email}) has a customer role and does not hold administrative clearance for the staff management portal.
          </p>
          <div className="pt-2">
            <a
              href="/"
              className="inline-block px-6 py-2.5 bg-[#111111] text-white text-xs uppercase tracking-widest font-semibold hover:bg-[#C5A46D] hover:text-black transition"
            >
              Return to Storefront
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Role-specific check if allowedRoles provided
  if (allowedRoles && !allowedRoles.includes(user.role as any)) {
    // If warehouse manager tries to access non-inventory page, redirect to inventory
    if (user.role === 'warehouse_manager') {
      return <Navigate to="/admin/inventory" replace />;
    }
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
};
