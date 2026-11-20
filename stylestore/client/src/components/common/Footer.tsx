import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Clock, Mail, Shield, RefreshCw, Truck, Lock } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#141210] text-white pt-16 pb-12 border-t border-[#231C16]">
      {/* Brand Value Pillars */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 border-b border-[#231C16]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          <div className="flex items-center space-x-4 justify-center md:justify-start">
            <div className="w-12 h-12 rounded-full border border-[#8C6239]/40 flex items-center justify-center text-[#C5A46D] bg-[#1A1512]">
              <Truck size={22} />
            </div>
            <div>
              <h4 className="text-xs uppercase tracking-widest font-semibold text-[#FAF6F0] font-nav">
                {t('footer_express')}
              </h4>
              <p className="text-xs text-[#A69989] mt-0.5 font-sans font-light">
                {t('footer_express_sub')}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4 justify-center md:justify-start">
            <div className="w-12 h-12 rounded-full border border-[#8C6239]/40 flex items-center justify-center text-[#C5A46D] bg-[#1A1512]">
              <Shield size={22} />
            </div>
            <div>
              <h4 className="text-xs uppercase tracking-widest font-semibold text-[#FAF6F0] font-nav">
                {t('footer_auth')}
              </h4>
              <p className="text-xs text-[#A69989] mt-0.5 font-sans font-light">
                {t('footer_auth_sub')}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4 justify-center md:justify-start">
            <div className="w-12 h-12 rounded-full border border-[#8C6239]/40 flex items-center justify-center text-[#C5A46D] bg-[#1A1512]">
              <RefreshCw size={22} />
            </div>
            <div>
              <h4 className="text-xs uppercase tracking-widest font-semibold text-[#FAF6F0] font-nav">
                {t('footer_pickup')}
              </h4>
              <p className="text-xs text-[#A69989] mt-0.5 font-sans font-light">
                {t('footer_pickup_sub')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Col 1: Brand Info & Newsletter */}
          <div>
            <span className="font-serif text-2xl font-bold tracking-[0.18em] text-[#FAF6F0]">
              STYLESTORE
            </span>
            <p className="text-xs text-[#A69989] mt-4 leading-relaxed font-sans font-light">
              {t('footer_about_text')}
            </p>
            <div className="mt-6">
              <span className="text-[10px] uppercase tracking-widest text-[#C5A46D] block font-semibold mb-2 font-nav">
                {t('footer_newsletter_title')}
              </span>
              <form onSubmit={(e) => e.preventDefault()} className="flex">
                <input
                  type="email"
                  placeholder={t('footer_newsletter_placeholder')}
                  className="bg-[#1C1815] border border-[#2F2620] px-3 py-2 text-xs text-[#FAF6F0] placeholder-[#7A6A58] focus:outline-none focus:border-[#8C6239] flex-1 font-sans"
                />
                <button
                  type="submit"
                  className="bg-[#8C6239] text-[#FAF6F0] px-4 py-2 text-xs uppercase tracking-wider font-semibold hover:bg-[#C5A46D] hover:text-black transition-colors font-nav"
                >
                  {t('footer_join')}
                </button>
              </form>
            </div>
          </div>

          {/* Col 2: Retail Branches */}
          <div>
            <h4 className="text-xs uppercase tracking-widest text-[#C5A46D] font-semibold mb-4 font-nav">
              {t('footer_branches_title')}
            </h4>
            <div className="space-y-4 text-xs text-[#A69989] font-sans">
              <div className="border-l-2 border-[#8C6239] pl-3 py-1">
                <p className="font-semibold text-[#FAF6F0]">StyleStore Chilonzor</p>
                <p className="text-[11px] text-[#A69989]">Bunyodkor ko'chasi 42, Toshkent</p>
                <p className="text-[10px] text-[#C5A46D] mt-0.5">09:00 - 21:00 | +998 90 123 45 67</p>
              </div>

              <div className="border-l-2 border-[#8C6239] pl-3 py-1">
                <p className="font-semibold text-[#FAF6F0]">StyleStore Yunusobod</p>
                <p className="text-[11px] text-[#A69989]">Amir Temur shox ko'chasi 108, Toshkent</p>
                <p className="text-[10px] text-[#C5A46D] mt-0.5">10:00 - 22:00 | +998 90 123 45 68</p>
              </div>

              <div className="border-l-2 border-[#8C6239] pl-3 py-1">
                <p className="font-semibold text-[#FAF6F0]">StyleStore Samarqand</p>
                <p className="text-[11px] text-[#A69989]">Registon ko'chasi 15, Samarqand</p>
                <p className="text-[10px] text-[#C5A46D] mt-0.5">09:30 - 21:30 | +998 90 123 45 69</p>
              </div>
            </div>
          </div>

          {/* Col 3: Quick Collections */}
          <div>
            <h4 className="text-xs uppercase tracking-widest text-[#C5A46D] font-semibold mb-4 font-nav">
              {t('cat_subtitle')}
            </h4>
            <ul className="space-y-2.5 text-xs text-[#A69989] font-sans">
              <li>
                <Link to="/catalog?gender=women" className="hover:text-white transition">
                  {t('nav_women')}
                </Link>
              </li>
              <li>
                <Link to="/catalog?gender=men" className="hover:text-white transition">
                  {t('nav_men')}
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=jackets-coats" className="hover:text-white transition">
                  Coats & Luxury Outerwear
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=shoes-sneakers" className="hover:text-white transition">
                  Handcrafted Footwear
                </Link>
              </li>
              <li>
                <Link to="/catalog?discount=true" className="hover:text-[#C5A46D] transition font-medium text-[#C5A46D]">
                  {t('nav_special_offers')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Concierge & Contact */}
          <div>
            <h4 className="text-xs uppercase tracking-widest text-[#C5A46D] font-semibold mb-4 font-nav">
              Concierge Care
            </h4>
            <ul className="space-y-3 text-xs text-[#A69989] font-sans">
              <li className="flex items-center space-x-2">
                <Phone size={14} className="text-[#C5A46D]" />
                <span>+998 (71) 200-00-00</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail size={14} className="text-[#C5A46D]" />
                <span>concierge@stylestore.uz</span>
              </li>
              <li className="flex items-center space-x-2">
                <Clock size={14} className="text-[#C5A46D]" />
                <span>Daily: 09:00 - 22:00</span>
              </li>
              <li className="pt-2">
                <Link to="/orders" className="hover:text-white transition block">
                  {t('nav_my_orders')}
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-white transition block">
                  {t('nav_my_account')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar with Discreet Prox Marketing Style Admin Trigger */}
        <div className="mt-12 pt-8 border-t border-[#231C16] flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#7A6A58] font-sans">
          <p>© 2026 STYLESTORE Retail Automation. {t('footer_rights')}</p>

          <div className="flex items-center space-x-5 mt-4 sm:mt-0">
            <span className="hover:text-[#A69989] cursor-pointer">Privacy Policy</span>
            <span className="hover:text-[#A69989] cursor-pointer">Terms of Service</span>
            <span className="hover:text-[#A69989] cursor-pointer">Payment Security</span>

            {/* Subtle, Discreet Admin Access Link (Prox Marketing Style) */}
            <Link
              to="/admin/login"
              className="inline-flex items-center space-x-1.5 text-[#5A4D40] hover:text-[#C5A46D] transition-colors py-1 px-2 rounded hover:bg-[#1C1815] group"
              title="Staff Management Portal"
              aria-label="Staff Management Portal"
            >
              <Lock size={11} className="text-[#5A4D40] group-hover:text-[#C5A46D] transition-colors" />
              <span className="text-[10px] uppercase tracking-wider font-nav font-medium text-[#5A4D40] group-hover:text-[#C5A46D]">
                {t('footer_staff')}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
