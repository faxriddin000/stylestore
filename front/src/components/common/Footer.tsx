import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Clock, Mail, Shield, RefreshCw, Truck, Lock } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#28301C] text-[#D2CF9A] pt-16 pb-12 border-t border-[#323D25]">
      {/* Brand Value Pillars */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 border-b border-[#323D25]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          <div className="flex items-center space-x-4 justify-center md:justify-start">
            <div className="w-12 h-12 rounded-full border border-[#9A7E3B]/40 flex items-center justify-center text-[#9A7E3B] bg-[#323D25]">
              <Truck size={22} />
            </div>
            <div>
              <h4 className="text-xs uppercase tracking-widest font-semibold text-[#D2CF9A] font-nav">
                {t('footer_express')}
              </h4>
              <p className="text-xs text-[#D2CF9A]/70 mt-0.5 font-sans font-light">
                {t('footer_express_sub')}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4 justify-center md:justify-start">
            <div className="w-12 h-12 rounded-full border border-[#9A7E3B]/40 flex items-center justify-center text-[#9A7E3B] bg-[#323D25]">
              <Shield size={22} />
            </div>
            <div>
              <h4 className="text-xs uppercase tracking-widest font-semibold text-[#D2CF9A] font-nav">
                {t('footer_auth')}
              </h4>
              <p className="text-xs text-[#D2CF9A]/70 mt-0.5 font-sans font-light">
                {t('footer_auth_sub')}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4 justify-center md:justify-start">
            <div className="w-12 h-12 rounded-full border border-[#9A7E3B]/40 flex items-center justify-center text-[#9A7E3B] bg-[#323D25]">
              <RefreshCw size={22} />
            </div>
            <div>
              <h4 className="text-xs uppercase tracking-widest font-semibold text-[#D2CF9A] font-nav">
                {t('footer_pickup')}
              </h4>
              <p className="text-xs text-[#D2CF9A]/70 mt-0.5 font-sans font-light">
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
            <BrandLogo variant="footer" inverted={true} />
            <p className="text-xs text-[#D2CF9A]/70 mt-4 leading-relaxed font-sans font-light">
              {t('footer_about_text')}
            </p>
            <div className="mt-6">
              <span className="text-[10px] uppercase tracking-widest text-[#9A7E3B] block font-semibold mb-2 font-nav">
                {t('footer_newsletter_title')}
              </span>
              <form onSubmit={(e) => e.preventDefault()} className="flex">
                <input
                  type="email"
                  placeholder={t('footer_newsletter_placeholder')}
                  className="bg-[#1E2515] border border-[#323D25] px-3 py-2 text-xs text-[#D2CF9A] placeholder-[#D2CF9A]/40 focus:outline-none focus:border-[#9A7E3B] flex-1 font-sans"
                />
                <button
                  type="submit"
                  className="bg-[#9A7E3B] text-[#28301C] px-4 py-2 text-xs uppercase tracking-wider font-bold hover:bg-[#AB8C42] transition-colors font-nav"
                >
                  {t('footer_join')}
                </button>
              </form>
            </div>
          </div>

          {/* Col 2: Retail Branches */}
          <div>
            <h4 className="text-xs uppercase tracking-widest text-[#9A7E3B] font-semibold mb-4 font-nav">
              {t('footer_branches_title')}
            </h4>
            <div className="space-y-4 text-xs text-[#D2CF9A]/75 font-sans">
              <div className="border-l-2 border-[#9A7E3B] pl-3 py-1">
                <p className="font-semibold text-[#D2CF9A]">StyleStore Chilonzor</p>
                <p className="text-[11px] text-[#D2CF9A]/60">Bunyodkor ko'chasi 42, Toshkent</p>
                <p className="text-[10px] text-[#9A7E3B] mt-0.5">09:00 - 21:00 | +998 90 123 45 67</p>
              </div>

              <div className="border-l-2 border-[#9A7E3B] pl-3 py-1">
                <p className="font-semibold text-[#D2CF9A]">StyleStore Yunusobod</p>
                <p className="text-[11px] text-[#D2CF9A]/60">Amir Temur shox ko'chasi 108, Toshkent</p>
                <p className="text-[10px] text-[#9A7E3B] mt-0.5">10:00 - 22:00 | +998 90 123 45 68</p>
              </div>

              <div className="border-l-2 border-[#9A7E3B] pl-3 py-1">
                <p className="font-semibold text-[#D2CF9A]">StyleStore Samarqand</p>
                <p className="text-[11px] text-[#D2CF9A]/60">Registon ko'chasi 15, Samarqand</p>
                <p className="text-[10px] text-[#9A7E3B] mt-0.5">09:30 - 21:30 | +998 90 123 45 69</p>
              </div>
            </div>
          </div>

          {/* Col 3: Quick Collections */}
          <div>
            <h4 className="text-xs uppercase tracking-widest text-[#9A7E3B] font-semibold mb-4 font-nav">
              {t('cat_subtitle')}
            </h4>
            <ul className="space-y-2.5 text-xs text-[#D2CF9A]/75 font-sans">
              <li>
                <Link to="/catalog?gender=women" className="hover:text-[#9A7E3B] transition">
                  {t('nav_women')}
                </Link>
              </li>
              <li>
                <Link to="/catalog?gender=men" className="hover:text-[#9A7E3B] transition">
                  {t('nav_men')}
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=jackets-coats" className="hover:text-[#9A7E3B] transition">
                  Coats & Luxury Outerwear
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=shoes-sneakers" className="hover:text-[#9A7E3B] transition">
                  Handcrafted Footwear
                </Link>
              </li>
              <li>
                <Link to="/catalog?discount=true" className="hover:text-[#D2CF9A] transition font-medium text-[#9A7E3B]">
                  {t('nav_special_offers')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Concierge & Contact */}
          <div>
            <h4 className="text-xs uppercase tracking-widest text-[#9A7E3B] font-semibold mb-4 font-nav">
              Concierge Care
            </h4>
            <ul className="space-y-3 text-xs text-[#D2CF9A]/75 font-sans">
              <li className="flex items-center space-x-2">
                <Phone size={14} className="text-[#9A7E3B]" />
                <span>+998 (71) 200-00-00</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail size={14} className="text-[#9A7E3B]" />
                <span>concierge@stylestore.uz</span>
              </li>
              <li className="flex items-center space-x-2">
                <Clock size={14} className="text-[#9A7E3B]" />
                <span>Daily: 09:00 - 22:00</span>
              </li>
              <li className="pt-2">
                <Link to="/orders" className="hover:text-[#9A7E3B] transition block">
                  {t('nav_my_orders')}
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-[#9A7E3B] transition block">
                  {t('nav_my_account')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar with Discreet Admin Trigger */}
        <div className="mt-12 pt-8 border-t border-[#323D25] flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#D2CF9A]/60 font-sans">
          <p>© 2026 STYLESTORE Haute Couture Atelier. {t('footer_rights')}</p>

          <div className="flex items-center space-x-5 mt-4 sm:mt-0">
            <span className="hover:text-[#D2CF9A] cursor-pointer transition-colors">Privacy Policy</span>
            <span className="hover:text-[#D2CF9A] cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-[#D2CF9A] cursor-pointer transition-colors">Payment Security</span>
            <Link to="/server-settings" className="hover:text-[#D2CF9A] transition-colors">
              Server
            </Link>

            {/* Subtle, Discreet Admin Access Link */}
            <Link
              to="/admin/login"
              className="inline-flex items-center space-x-1.5 text-[#9A7E3B]/70 hover:text-[#D2CF9A] transition-colors py-1 px-2.5 rounded bg-[#1E2515] hover:bg-[#323D25] border border-[#323D25] group"
              title="Staff Management Portal"
              aria-label="Staff Management Portal"
            >
              <Lock size={11} className="text-[#9A7E3B]/70 group-hover:text-[#D2CF9A] transition-colors" />
              <span className="text-[10px] uppercase tracking-wider font-nav font-medium text-[#9A7E3B]/70 group-hover:text-[#D2CF9A]">
                {t('footer_staff')}
              </span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
