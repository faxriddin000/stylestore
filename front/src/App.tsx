import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { LanguageProvider } from './context/LanguageContext';

import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';

// Customer Storefront Pages
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { BranchesPage } from './pages/BranchesPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { ProfilePage, OrdersPage } from './pages/AccountPages';
import { ServerSettingsPage } from './pages/ServerSettingsPage';

// Admin Components & Pages
import { AdminProtectedRoute } from './components/admin/AdminProtectedRoute';
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { DashboardOverview } from './pages/admin/DashboardOverview';
import { ProductsAdminPage } from './pages/admin/ProductsAdminPage';
import { CategoriesAdminPage } from './pages/admin/CategoriesAdminPage';
import { DiscountsAdminPage } from './pages/admin/DiscountsAdminPage';
import { OrdersAdminPage } from './pages/admin/OrdersAdminPage';
import { InventoryAdminPage } from './pages/admin/InventoryAdminPage';
import { BranchesAdminPage } from './pages/admin/BranchesAdminPage';
import { CustomersAdminPage } from './pages/admin/CustomersAdminPage';
import { ReportsAdminPage } from './pages/admin/ReportsAdminPage';
import { SettingsAdminPage } from './pages/admin/SettingsAdminPage';

export const App: React.FC = () => {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

  const appContent = (
    <LanguageProvider>
      <AuthProvider>
        <CartProvider>
          <FavoritesProvider>
          <Router>
            <Routes>
              {/* ── Admin Login (Independent dark route) ── */}
              <Route path="/admin/login" element={<AdminLoginPage />} />

              {/* ── Protected Admin Dashboard Routes ── */}
              <Route
                path="/admin"
                element={
                  <AdminProtectedRoute>
                    <AdminLayout />
                  </AdminProtectedRoute>
                }
              >
                <Route index element={<DashboardOverview />} />
                <Route path="products" element={<ProductsAdminPage />} />
                <Route
                  path="categories"
                  element={
                    <AdminProtectedRoute allowedRoles={['super_admin']}>
                      <CategoriesAdminPage />
                    </AdminProtectedRoute>
                  }
                />
                <Route
                  path="discounts"
                  element={
                    <AdminProtectedRoute allowedRoles={['super_admin']}>
                      <DiscountsAdminPage />
                    </AdminProtectedRoute>
                  }
                />
                <Route path="orders" element={<OrdersAdminPage />} />
                <Route path="inventory" element={<InventoryAdminPage />} />
                <Route
                  path="branches"
                  element={
                    <AdminProtectedRoute allowedRoles={['super_admin']}>
                      <BranchesAdminPage />
                    </AdminProtectedRoute>
                  }
                />
                <Route path="customers" element={<CustomersAdminPage />} />
                <Route path="reports" element={<ReportsAdminPage />} />
                <Route path="settings" element={<SettingsAdminPage />} />
              </Route>

              {/* ── Customer Storefront Routes (with Navbar & Footer) ── */}
              <Route
                path="*"
                element={
                  <div className="min-h-screen flex flex-col bg-[#F8F8F8] text-[#333333] font-sans selection:bg-[#C5A46D] selection:text-white">
                    <Navbar />
                    <main className="flex-1">
                      <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/catalog" element={<CatalogPage />} />
                        <Route path="/product/:slug" element={<ProductDetailsPage />} />
                        <Route path="/cart" element={<CartPage />} />
                        <Route path="/checkout" element={<CheckoutPage />} />
                        <Route path="/favorites" element={<FavoritesPage />} />
                        <Route path="/branches" element={<BranchesPage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/register" element={<RegisterPage />} />
                        <Route path="/profile" element={<ProfilePage />} />
                        <Route path="/orders" element={<OrdersPage />} />
                        <Route path="/server-settings" element={<ServerSettingsPage />} />
                        <Route path="*" element={<Navigate to="/" replace />} />
                      </Routes>
                    </main>
                    <Footer />
                  </div>
                }
              />
            </Routes>
          </Router>
        </FavoritesProvider>
      </CartProvider>
    </AuthProvider>
  </LanguageProvider>
  );

  return googleClientId ? (
    <GoogleOAuthProvider clientId={googleClientId}>{appContent}</GoogleOAuthProvider>
  ) : (
    appContent
  );
};

export default App;
