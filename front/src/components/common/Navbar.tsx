import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  User as UserIcon,
  Search,
  Menu,
  X,
  ChevronDown,
  LogOut,
  Package,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';
import { useLanguage, Language } from '../../context/LanguageContext';
import { BrandLogo } from './BrandLogo';
import api from '../../services/api';
import { Product } from '../../types';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { cartCount } = useCart();
  const { favoritesCount } = useFavorites();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // 4 Core Navigation Links
  const navLinks = [
    { label: t('nav_home'), to: '/' },
    { label: t('nav_catalog'), to: '/catalog' },
    { label: t('nav_women'), to: '/catalog?gender=women' },
    { label: t('nav_men'), to: '/catalog?gender=men' },
  ];

  // Scroll detection
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Live search debounced
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const res = await api.get(`/products?search=${encodeURIComponent(searchQuery)}&limit=5`);
        if (res.data.success) {
          setSearchResults(res.data.data);
        }
      } catch (err) {
        setSearchResults([]);
      } finally {
        setSearchLoading(false);
      }
    }, 260);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalog?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const isLinkActive = (to: string) => {
    if (to === '/') return location.pathname === '/' && !location.search;
    if (to.includes('?')) {
      const [path, search] = to.split('?');
      return location.pathname === path && location.search.includes(search);
    }
    return location.pathname === to && !location.search;
  };

  const isStaff = user && ['super_admin', 'branch_admin', 'warehouse_manager'].includes(user.role);

  return (
    <>
      {/* ── Top Announcement Bar in Deep Olive Obsidian (#28301C) ── */}
      <div className="bg-[#28301C] text-[#D2CF9A] text-[10.5px] sm:text-[11px] tracking-nav uppercase py-2 px-4 text-center border-b border-[#323D25] font-nav font-medium">
        <span className="text-[#9A7E3B] mr-2 inline-flex items-center font-bold">
          <Sparkles size={11} className="mr-1 inline text-[#9A7E3B]" />
          {t('announcement_tag')}
        </span>
        {t('announcement_text')}
      </div>

      {/* ── Main Spacious Navbar in Rich Forest Olive (#323D25) ── */}
      <header
        className={`relative z-40 transition-all duration-300 ease-in-out ${
          isScrolled
            ? 'bg-[#323D25] shadow-md border-b border-[#28301C] py-1'
            : 'bg-[#323D25] border-b border-[#28301C]/80 py-1'
        }`}
      >
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 transition-all duration-300 gap-1 sm:gap-2">
            {/* Mobile menu trigger */}
            <div className="flex items-center lg:hidden mr-0.5 sm:mr-2 flex-shrink-0">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1.5 sm:p-2 text-[#D2CF9A] hover:text-[#9A7E3B] transition-colors"
                aria-label="Toggle Navigation Menu"
              >
                {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>

            {/* Bespoke SVG Emblem & Wordmark Brand Logo */}
            <div className="flex-shrink-0 flex items-center min-w-0">
              <BrandLogo variant="navbar" inverted={true} />
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center space-x-9 xl:space-x-12 whitespace-nowrap">
              {navLinks.map((item) => {
                const active = isLinkActive(item.to);
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    className={`relative py-2.5 text-xs font-nav font-semibold tracking-nav uppercase transition-colors duration-300 group whitespace-nowrap ${
                      active ? 'text-[#9A7E3B]' : 'text-[#D2CF9A] hover:text-[#9A7E3B]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {/* Active/Hover Gold Underline (#9A7E3B) */}
                    <span
                      className={`absolute bottom-0 left-0 w-full h-[2.5px] bg-[#9A7E3B] transition-transform duration-300 ease-out origin-left ${
                        active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </Link>
                );
              })}
            </nav>

            {/* Action Controls & Compact <select> Language Switcher */}
            <div className="flex items-center space-x-1 sm:space-x-4 whitespace-nowrap flex-shrink-0">
              {/* Compact Minimalist <select> Dropdown Language Switcher */}
              <div className="relative inline-flex items-center">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="appearance-none bg-[#28301C] text-[#D2CF9A] border border-[#9A7E3B]/40 rounded-none py-1 pl-2 pr-5 sm:py-1.5 sm:pl-3 sm:pr-7 text-[10px] sm:text-[11px] font-nav font-bold tracking-wider uppercase cursor-pointer hover:border-[#9A7E3B] focus:outline-none transition-colors"
                  aria-label="Select interface language"
                >
                  <option value="UZ" className="bg-[#28301C] text-[#D2CF9A]">UZ</option>
                  <option value="RU" className="bg-[#28301C] text-[#D2CF9A]">RU</option>
                  <option value="EN" className="bg-[#28301C] text-[#D2CF9A]">EN</option>
                </select>
                <ChevronDown size={11} className="absolute right-1.5 sm:right-2 text-[#9A7E3B] pointer-events-none" />
              </div>

              {/* Live Search Toggle */}
              <div className="relative" ref={searchRef}>
                <button
                  onClick={() => setSearchOpen(!searchOpen)}
                  className="p-1.5 sm:p-2 text-[#D2CF9A] hover:text-[#9A7E3B] hover:scale-105 transition-all"
                  aria-label="Search Collection"
                >
                  <Search size={18} />
                </button>

                {/* Search Popover in Rich Forest Olive (#323D25) */}
                {searchOpen && (
                  <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-24 sm:top-12 w-auto sm:w-96 bg-[#323D25] border border-[#28301C] shadow-2xl p-4 z-50 animate-in fade-in slide-in-from-top-2">
                    <form onSubmit={handleSearchSubmit} className="relative">
                      <input
                        type="text"
                        placeholder={t('nav_search_placeholder')}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        autoFocus
                        className="w-full bg-[#28301C] border border-[#9A7E3B]/40 px-4 py-2.5 text-xs focus:outline-none focus:border-[#9A7E3B] text-[#D2CF9A] placeholder-[#D2CF9A]/50 font-sans"
                      />
                      <button
                        type="submit"
                        className="absolute right-2.5 top-2.5 text-[#9A7E3B] hover:text-[#D2CF9A] transition-colors"
                      >
                        <Search size={16} />
                      </button>
                    </form>

                    {/* Results Preview */}
                    {searchLoading && (
                      <div className="text-center py-4 text-xs text-[#D2CF9A] font-sans">
                        {t('nav_searching')}
                      </div>
                    )}

                    {!searchLoading && searchResults.length > 0 && (
                      <div className="mt-3 divide-y divide-[#28301C] max-h-72 overflow-y-auto">
                        {searchResults.map((product) => (
                          <Link
                            key={product._id}
                            to={`/product/${product.slug}`}
                            className="flex items-center space-x-3 py-2.5 hover:bg-[#28301C]/70 px-2 transition-colors"
                            onClick={() => setSearchOpen(false)}
                          >
                            <img
                              src={product.images[0] || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=100'}
                              alt={product.name}
                              className="w-10 h-12 object-cover bg-[#28301C] flex-shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-serif font-bold text-[#D2CF9A] truncate">
                                {product.name}
                              </p>
                              <p className="text-[11px] text-[#9A7E3B] font-medium font-sans">
                                {(product.discountPrice || product.price).toLocaleString()} UZS
                              </p>
                            </div>
                          </Link>
                        ))}
                        <button
                          onClick={handleSearchSubmit}
                          className="w-full text-center py-2 text-[10px] uppercase tracking-widest text-[#9A7E3B] hover:text-[#D2CF9A] hover:underline pt-3 font-semibold font-nav"
                        >
                          {t('nav_view_all_results')}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Favorites Icon */}
              <Link
                to="/favorites"
                className="p-1.5 sm:p-2 text-[#D2CF9A] hover:text-[#9A7E3B] hover:scale-105 transition-all relative"
                aria-label="Wishlist"
              >
                <Heart size={18} />
                {favoritesCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 sm:w-4 sm:h-4 bg-[#9A7E3B] text-[#28301C] text-[9px] font-bold rounded-full flex items-center justify-center font-sans shadow-sm border border-[#28301C]">
                    {favoritesCount}
                  </span>
                )}
              </Link>

              {/* Cart Icon */}
              <Link
                to="/cart"
                className="p-1.5 sm:p-2 text-[#D2CF9A] hover:text-[#9A7E3B] hover:scale-105 transition-all relative"
                aria-label="Shopping Bag"
              >
                <ShoppingBag size={18} />
                {cartCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 sm:w-4 sm:h-4 bg-[#9A7E3B] text-[#28301C] text-[9px] font-bold rounded-full flex items-center justify-center font-sans shadow-sm border border-[#28301C]">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* User Account Dropdown */}
              <div className="relative" ref={profileRef}>
                {isAuthenticated ? (
                  <div>
                    <button
                      onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                      className="flex items-center space-x-1.5 p-1 text-xs text-[#D2CF9A] hover:text-[#9A7E3B] transition focus:outline-none"
                    >
                      <div className="w-8 h-8 rounded-full bg-[#28301C] text-[#D2CF9A] border border-[#9A7E3B]/50 flex items-center justify-center text-xs font-serif font-bold">
                        {user?.firstName?.charAt(0) || 'U'}
                      </div>
                      <ChevronDown size={13} className="hidden sm:inline text-[#9A7E3B]" />
                    </button>

                    {/* Profile Dropdown in Rich Forest Olive (#323D25) */}
                    {profileDropdownOpen && (
                      <div className="absolute right-0 top-12 w-60 bg-[#323D25] border border-[#28301C] shadow-2xl py-2 z-50 animate-in fade-in">
                        <div className="px-4 py-3 border-b border-[#28301C] bg-[#28301C]/60">
                          <p className="text-xs font-serif font-bold text-[#D2CF9A]">
                            {user?.fullName || `${user?.firstName} ${user?.lastName}`}
                          </p>
                          <p className="text-[11px] text-[#9A7E3B] truncate font-sans">{user?.email}</p>
                          {user?.role && user.role !== 'customer' && (
                            <span className="inline-block mt-1 px-2 py-0.5 text-[9px] uppercase tracking-wider bg-[#28301C] text-[#9A7E3B] border border-[#9A7E3B]/40 font-semibold font-nav">
                              {user.role.replace('_', ' ')}
                            </span>
                          )}
                        </div>

                        <Link
                          to="/profile"
                          className="flex items-center space-x-2.5 px-4 py-2.5 text-xs text-[#D2CF9A] hover:bg-[#28301C] transition font-sans"
                        >
                          <UserIcon size={14} className="text-[#9A7E3B]" />
                          <span>{t('nav_my_account')}</span>
                        </Link>

                        <Link
                          to="/orders"
                          className="flex items-center space-x-2.5 px-4 py-2.5 text-xs text-[#D2CF9A] hover:bg-[#28301C] transition font-sans"
                        >
                          <Package size={14} className="text-[#9A7E3B]" />
                          <span>{t('nav_my_orders')}</span>
                        </Link>

                        {isStaff && (
                          <Link
                            to="/admin"
                            className="flex items-center space-x-2.5 px-4 py-2.5 text-xs text-[#9A7E3B] hover:bg-[#28301C] transition border-t border-[#28301C] font-semibold"
                          >
                            <ShieldCheck size={14} />
                            <span>{t('nav_staff_portal')}</span>
                          </Link>
                        )}

                        <div className="border-t border-[#28301C] mt-1 pt-1">
                          <button
                            onClick={() => {
                              logout();
                              setProfileDropdownOpen(false);
                            }}
                            className="flex items-center space-x-2.5 w-full px-4 py-2 text-xs text-red-300 hover:bg-[#28301C] transition font-sans"
                          >
                            <LogOut size={14} />
                            <span>{t('nav_sign_out')}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    to="/login"
                    className="flex items-center space-x-1.5 px-2.5 sm:px-3.5 py-1.5 bg-[#9A7E3B] text-[#28301C] text-[10px] font-nav font-bold uppercase tracking-nav hover:bg-[#AB8C42] transition-all duration-300 shadow-sm"
                  >
                    <UserIcon size={14} />
                    <span className="hidden sm:inline">{t('nav_sign_in')}</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#28301C] bg-[#323D25] px-6 py-6 space-y-4 animate-in slide-in-from-top-4 shadow-xl">
            {navLinks.map((item) => {
              const active = isLinkActive(item.to);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`block text-xs font-nav uppercase tracking-nav py-1.5 transition-colors ${
                    active
                      ? 'text-[#9A7E3B] font-bold border-l-2 border-[#9A7E3B] pl-3'
                      : 'text-[#D2CF9A] hover:text-[#9A7E3B]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-4 border-t border-[#28301C] space-y-3 font-sans">
              <Link
                to="/branches"
                className="block text-xs uppercase tracking-wider text-[#9A7E3B] hover:text-[#D2CF9A]"
              >
                {t('nav_branches')}
              </Link>

              {isAuthenticated ? (
                <div className="space-y-2 pt-2">
                  <Link
                    to="/profile"
                    className="block text-xs font-medium text-[#D2CF9A]"
                  >
                    {t('nav_my_account')} ({user?.firstName})
                  </Link>
                  <Link
                    to="/orders"
                    className="block text-xs font-medium text-[#D2CF9A]"
                  >
                    {t('nav_my_orders')}
                  </Link>
                  <button
                    onClick={() => logout()}
                    className="block text-xs font-medium text-red-300 pt-1"
                  >
                    {t('nav_sign_out')}
                  </button>
                </div>
              ) : (
                <div className="flex space-x-3 pt-2">
                  <Link
                    to="/login"
                    className="flex-1 text-center py-2.5 bg-[#9A7E3B] text-[#28301C] text-xs font-nav uppercase tracking-widest font-bold"
                  >
                    {t('nav_sign_in')}
                  </Link>
                  <Link
                    to="/register"
                    className="flex-1 text-center py-2.5 border border-[#9A7E3B] text-[#D2CF9A] text-xs font-nav uppercase tracking-widest font-semibold bg-[#28301C]/60"
                  >
                    {t('nav_register')}
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
};
