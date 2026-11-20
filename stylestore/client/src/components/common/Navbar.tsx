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
  Globe,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useFavorites } from '../../context/FavoritesContext';
import { useLanguage, Language } from '../../context/LanguageContext';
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

  // Dynamic Navigation Links using translation
  const navLinks = [
    { label: t('nav_home'), to: '/' },
    { label: t('nav_catalog'), to: '/catalog' },
    { label: t('nav_women'), to: '/catalog?gender=women' },
    { label: t('nav_men'), to: '/catalog?gender=men' },
    { label: t('nav_special_offers'), to: '/catalog?discount=true', isSpecial: true },
    { label: t('nav_new_in'), to: '/catalog?sort=newest' },
  ];

  // Scroll detection for dynamic glassmorphism effect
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
    }, 280);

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
      {/* Espresso Announcement Bar */}
      <div className="bg-[#141210] text-[#E8DEC8] text-[11px] tracking-nav uppercase py-2 px-4 text-center border-b border-[#231C16] font-nav font-medium">
        <span className="text-[#C5A46D] mr-2 inline-flex items-center">
          <Sparkles size={11} className="mr-1 inline text-[#C5A46D]" />
          {t('announcement_tag')}
        </span>
        {t('announcement_text')}
      </div>

      {/* Main Navbar with Warm Cream Latte Glassmorphism */}
      <header
        className={`sticky top-0 z-40 transition-all duration-500 ease-in-out ${
          isScrolled
            ? 'bg-[#F7F2EB]/95 backdrop-blur-2xl shadow-luxury-hover border-b border-[#DFD3C3] py-0'
            : 'bg-[#FAF6F0]/90 backdrop-blur-xl border-b border-[#DFD3C3]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 transition-all duration-300">
            {/* Mobile menu trigger */}
            <div className="flex items-center lg:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-[#231C16] hover:text-[#8C6239] transition-colors"
                aria-label="Toggle Navigation Menu"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>

            {/* Luxury Brand Logo */}
            <div className="flex-shrink-0 flex items-center">
              <Link to="/" className="flex flex-col items-start group">
                <span className="font-serif text-2xl sm:text-3xl font-bold tracking-[0.18em] text-[#231C16] group-hover:text-[#8C6239] transition-colors duration-300">
                  STYLESTORE
                </span>
                <span className="text-[9px] uppercase tracking-[0.28em] text-[#7A6A58] -mt-1 font-nav font-medium">
                  {t('nav_brand_sub')}
                </span>
              </Link>
            </div>

            {/* Desktop Navigation Links with Warm Caramel Underline */}
            <nav className="hidden lg:flex items-center space-x-7 xl:space-x-8">
              {navLinks.map((item) => {
                const active = isLinkActive(item.to);
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    className={`relative py-2.5 text-[11px] font-nav font-medium tracking-nav uppercase transition-colors duration-300 group ${
                      active
                        ? 'text-[#231C16] font-semibold'
                        : item.isSpecial
                        ? 'text-[#8C6239] font-semibold hover:text-[#523A28]'
                        : 'text-[#5C4D3E] hover:text-[#231C16]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {/* Animated Caramel/Roasted Coffee Underline */}
                    <span
                      className={`absolute bottom-0 left-0 w-full h-[2px] bg-[#8C6239] transition-transform duration-300 ease-out origin-left ${
                        active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </Link>
                );
              })}
            </nav>

            {/* Action Icons + Multi-Language Switcher */}
            <div className="flex items-center space-x-2.5 sm:space-x-4">
              {/* Multi-Language Switcher (UZ | RU | EN) */}
              <div className="flex items-center bg-[#EFE7DC] border border-[#DFD3C3] p-0.5 rounded-full font-nav text-[10px]">
                {(['UZ', 'RU', 'EN'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={`px-2 py-0.5 rounded-full transition-all duration-200 font-bold ${
                      language === lang
                        ? 'bg-[#231C16] text-[#C5A46D] shadow-sm'
                        : 'text-[#7A6A58] hover:text-[#231C16]'
                    }`}
                    title={`Switch language to ${lang}`}
                  >
                    {lang}
                  </button>
                ))}
              </div>

              {/* Search Toggle */}
              <div className="relative" ref={searchRef}>
                <button
                  onClick={() => setSearchOpen(!searchOpen)}
                  className="p-2 text-[#231C16] hover:text-[#8C6239] hover:scale-105 transition-all"
                  aria-label="Search Collection"
                >
                  <Search size={19} />
                </button>

                {/* Search Popover in Warm Latte */}
                {searchOpen && (
                  <div className="absolute right-0 top-12 w-80 sm:w-96 bg-[#FAF6F0]/98 backdrop-blur-xl border border-[#DFD3C3] shadow-2xl p-4 z-50 animate-in fade-in slide-in-from-top-2">
                    <form onSubmit={handleSearchSubmit} className="relative">
                      <input
                        type="text"
                        placeholder={t('nav_search_placeholder')}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        autoFocus
                        className="w-full bg-[#EFE7DC] border border-[#DFD3C3] px-4 py-2.5 text-xs focus:outline-none focus:border-[#8C6239] text-[#231C16] placeholder-[#7A6A58] font-sans"
                      />
                      <button
                        type="submit"
                        className="absolute right-2.5 top-2.5 text-[#7A6A58] hover:text-[#8C6239] transition-colors"
                      >
                        <Search size={16} />
                      </button>
                    </form>

                    {/* Results Preview */}
                    {searchLoading && (
                      <div className="text-center py-4 text-xs text-[#7A6A58] font-sans">
                        {t('nav_searching')}
                      </div>
                    )}

                    {!searchLoading && searchResults.length > 0 && (
                      <div className="mt-3 divide-y divide-[#EFE7DC] max-h-72 overflow-y-auto">
                        {searchResults.map((product) => (
                          <Link
                            key={product._id}
                            to={`/product/${product.slug}`}
                            className="flex items-center space-x-3 py-2.5 hover:bg-[#EFE7DC] px-2 transition-colors"
                            onClick={() => setSearchOpen(false)}
                          >
                            <img
                              src={product.images[0] || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=100'}
                              alt={product.name}
                              className="w-10 h-12 object-cover bg-neutral-100 flex-shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-serif font-bold text-[#231C16] truncate">
                                {product.name}
                              </p>
                              <p className="text-[11px] text-[#8C6239] font-medium font-sans">
                                {(product.discountPrice || product.price).toLocaleString()} UZS
                              </p>
                            </div>
                          </Link>
                        ))}
                        <button
                          onClick={handleSearchSubmit}
                          className="w-full text-center py-2 text-[10px] uppercase tracking-widest text-[#8C6239] hover:underline pt-3 font-semibold font-nav"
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
                className="p-2 text-[#231C16] hover:text-[#8C6239] hover:scale-105 transition-all relative"
                aria-label="Wishlist"
              >
                <Heart size={19} />
                {favoritesCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-[#8C6239] text-white text-[9px] font-bold rounded-full flex items-center justify-center font-sans shadow-sm">
                    {favoritesCount}
                  </span>
                )}
              </Link>

              {/* Cart Icon */}
              <Link
                to="/cart"
                className="p-2 text-[#231C16] hover:text-[#8C6239] hover:scale-105 transition-all relative"
                aria-label="Shopping Bag"
              >
                <ShoppingBag size={19} />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-[#141210] text-[#E8DEC8] text-[9px] font-bold rounded-full flex items-center justify-center font-sans shadow-sm">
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
                      className="flex items-center space-x-1.5 p-1 text-xs text-[#231C16] hover:text-[#8C6239] transition focus:outline-none"
                    >
                      <div className="w-8 h-8 rounded-full bg-[#161311] text-[#C5A46D] border border-[#8C6239]/50 flex items-center justify-center text-xs font-serif font-bold">
                        {user?.firstName?.charAt(0) || 'U'}
                      </div>
                      <ChevronDown size={13} className="hidden sm:inline text-[#7A6A58]" />
                    </button>

                    {/* Profile Dropdown */}
                    {profileDropdownOpen && (
                      <div className="absolute right-0 top-12 w-60 bg-[#FAF6F0] border border-[#DFD3C3] shadow-2xl py-2 z-50 animate-in fade-in">
                        <div className="px-4 py-3 border-b border-[#DFD3C3] bg-[#F7F2EB]">
                          <p className="text-xs font-serif font-bold text-[#231C16]">
                            {user?.fullName || `${user?.firstName} ${user?.lastName}`}
                          </p>
                          <p className="text-[11px] text-[#7A6A58] truncate font-sans">{user?.email}</p>
                          {user?.role && user.role !== 'customer' && (
                            <span className="inline-block mt-1 px-2 py-0.5 text-[9px] uppercase tracking-wider bg-[#EFE7DC] text-[#4A3525] border border-[#DFD3C3] font-semibold font-nav">
                              {user.role.replace('_', ' ')}
                            </span>
                          )}
                        </div>

                        <Link
                          to="/profile"
                          className="flex items-center space-x-2.5 px-4 py-2.5 text-xs text-[#231C16] hover:bg-[#EFE7DC] hover:text-[#8C6239] transition font-sans"
                        >
                          <UserIcon size={14} />
                          <span>{t('nav_my_account')}</span>
                        </Link>

                        <Link
                          to="/orders"
                          className="flex items-center space-x-2.5 px-4 py-2.5 text-xs text-[#231C16] hover:bg-[#EFE7DC] hover:text-[#8C6239] transition font-sans"
                        >
                          <Package size={14} />
                          <span>{t('nav_my_orders')}</span>
                        </Link>

                        {isStaff && (
                          <Link
                            to="/admin"
                            className="flex items-center space-x-2.5 px-4 py-2.5 text-xs text-[#8C6239] hover:bg-[#EFE7DC] transition border-t border-[#DFD3C3] font-semibold"
                          >
                            <ShieldCheck size={14} />
                            <span>{t('nav_staff_portal')}</span>
                          </Link>
                        )}

                        <div className="border-t border-[#DFD3C3] mt-1 pt-1">
                          <button
                            onClick={() => {
                              logout();
                              setProfileDropdownOpen(false);
                            }}
                            className="flex items-center space-x-2.5 w-full px-4 py-2 text-xs text-red-700 hover:bg-red-50 transition font-sans"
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
                    className="flex items-center space-x-1.5 px-3 py-1.5 border border-[#231C16] text-[10px] font-nav uppercase tracking-nav text-[#231C16] hover:bg-[#141210] hover:text-[#C5A46D] transition-all duration-300"
                  >
                    <UserIcon size={13} />
                    <span className="hidden sm:inline">{t('nav_sign_in')}</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-[#DFD3C3] bg-[#FAF6F0] px-6 py-6 space-y-4 animate-in slide-in-from-top-4 shadow-xl">
            {/* Mobile Language Switcher */}
            <div className="flex items-center justify-between pb-3 border-b border-[#DFD3C3]">
              <span className="text-xs uppercase tracking-wider font-nav text-[#7A6A58] flex items-center space-x-1.5">
                <Globe size={13} />
                <span>Language:</span>
              </span>
              <div className="flex space-x-1">
                {(['UZ', 'RU', 'EN'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={`px-3 py-1 rounded text-xs font-bold font-nav ${
                      language === lang
                        ? 'bg-[#141210] text-[#C5A46D]'
                        : 'bg-[#EFE7DC] text-[#7A6A58]'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {navLinks.map((item) => {
              const active = isLinkActive(item.to);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`block text-xs font-nav uppercase tracking-nav py-1.5 transition-colors ${
                    active
                      ? 'text-[#8C6239] font-bold border-l-2 border-[#8C6239] pl-3'
                      : item.isSpecial
                      ? 'text-[#8C6239] font-semibold'
                      : 'text-[#231C16] hover:text-[#8C6239]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-4 border-t border-[#DFD3C3] space-y-3 font-sans">
              <Link
                to="/branches"
                className="block text-xs uppercase tracking-wider text-[#7A6A58] hover:text-[#8C6239]"
              >
                {t('nav_branches')}
              </Link>

              {isAuthenticated ? (
                <div className="space-y-2 pt-2">
                  <Link
                    to="/profile"
                    className="block text-xs font-medium text-[#231C16]"
                  >
                    {t('nav_my_account')} ({user?.firstName})
                  </Link>
                  <Link
                    to="/orders"
                    className="block text-xs font-medium text-[#231C16]"
                  >
                    {t('nav_my_orders')}
                  </Link>
                  <button
                    onClick={() => logout()}
                    className="block text-xs font-medium text-red-600 pt-1"
                  >
                    {t('nav_sign_out')}
                  </button>
                </div>
              ) : (
                <div className="flex space-x-3 pt-2">
                  <Link
                    to="/login"
                    className="flex-1 text-center py-2.5 bg-[#141210] text-[#C5A46D] text-xs font-nav uppercase tracking-widest font-semibold"
                  >
                    {t('nav_sign_in')}
                  </Link>
                  <Link
                    to="/register"
                    className="flex-1 text-center py-2.5 border border-[#231C16] text-[#231C16] text-xs font-nav uppercase tracking-widest font-semibold"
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
