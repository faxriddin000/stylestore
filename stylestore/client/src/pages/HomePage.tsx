import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  Truck,
  RotateCcw,
  Clock,
} from 'lucide-react';
import api from '../services/api';
import { Product, Category, Branch } from '../types';
import { ProductCard } from '../components/common/ProductCard';
import { ProductCardSkeleton } from '../components/common/Skeleton';
import { Carousel } from '../components/common/Carousel';
import { ScrollReveal } from '../components/common/ScrollReveal';
import { useLanguage } from '../context/LanguageContext';

export const HomePage: React.FC = () => {
  const { t } = useLanguage();

  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [specialOffers, setSpecialOffers] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      setLoading(true);
      try {
        const [newRes, bestRes, discRes, catRes, branchRes] = await Promise.all([
          api.get('/products?sort=newest&limit=8'),
          api.get('/products?sort=best-selling&limit=8'),
          api.get('/products?discount=true&limit=8'),
          api.get('/categories'),
          api.get('/branches'),
        ]);

        if (newRes.data.success) setNewArrivals(newRes.data.data);
        if (bestRes.data.success) setBestSellers(bestRes.data.data);
        if (discRes.data.success) setSpecialOffers(discRes.data.data);
        if (catRes.data.success) setCategories(catRes.data.data);
        if (branchRes.data.success) setBranches(branchRes.data.data);
      } catch (err) {
        console.error('Error fetching home page data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  const categoryImages: Record<string, string> = {
    't-shirts-polos': 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80',
    'jeans-pants': 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800&auto=format&fit=crop&q=80',
    'dresses-skirts': 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=800&auto=format&fit=crop&q=80',
    'jackets-coats': 'https://images.unsplash.com/photo-1544441893-675973e31985?w=800&auto=format&fit=crop&q=80',
    'shoes-sneakers': 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80',
    'accessories': 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=800&auto=format&fit=crop&q=80',
  };

  return (
    <div className="space-y-0 pb-0 overflow-hidden bg-[#F4EDE4]">
      {/* ───────────────────────────────────────────────────────────
          1. HERO BANNER (Deep Espresso & Warm Amber Silhouette)
      ─────────────────────────────────────────────────────────── */}
      <section className="relative bg-[#141210] text-white min-h-[90vh] flex items-center overflow-hidden">
        {/* Background Atmosphere Image with Warm Amber Vignette */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1920&auto=format&fit=crop&q=85"
            alt="STYLESTORE Haute Couture"
            className="w-full h-full object-cover object-center opacity-30 scale-105 transition-transform duration-[12000ms] ease-out hover:scale-100"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#141210] via-[#141210]/85 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141210] via-transparent to-black/40" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 sm:py-36">
          <div className="max-w-3xl space-y-7 animate-in fade-in duration-1000">
            <div className="inline-flex items-center space-x-2 border border-[#8C6239]/60 bg-[#1A1512]/70 px-4 py-1.5 backdrop-blur-md">
              <Sparkles size={13} className="text-[#C5A46D]" />
              <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#C5A46D] font-nav font-semibold">
                {t('hero_tag')}
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-tight text-[#FAF6F0] leading-[1.05]">
              {t('hero_title_1')} <br />
              <span className="italic font-normal text-[#C5A46D]">{t('hero_title_2')}</span>
            </h1>

            <p className="text-sm sm:text-base text-[#D5C7B5] font-light leading-relaxed max-w-xl font-sans">
              {t('hero_desc')}
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center space-y-3.5 sm:space-y-0 sm:space-x-5">
              <Link
                to="/catalog"
                className="inline-flex items-center justify-center px-9 py-4 bg-[#8C6239] text-[#FAF6F0] font-nav font-bold text-xs uppercase tracking-nav hover:bg-[#C5A46D] hover:text-black transition-all duration-300 shadow-xl"
              >
                <span>{t('hero_btn_explore')}</span>
                <ArrowRight size={15} className="ml-2.5" />
              </Link>

              <Link
                to="/catalog?discount=true"
                className="inline-flex items-center justify-center px-9 py-4 border border-[#8C6239]/70 text-[#E8DEC8] font-nav font-medium text-xs uppercase tracking-nav hover:border-[#C5A46D] hover:bg-[#1A1512]/50 backdrop-blur-sm transition-all duration-300"
              >
                {t('hero_btn_offers')}
              </Link>
            </div>
          </div>
        </div>

        {/* Floating Brand Pillars Bar (Deep Espresso) */}
        <div className="hidden lg:grid absolute bottom-0 inset-x-0 z-10 grid-cols-4 border-t border-[#2A211A] bg-[#161311]/80 backdrop-blur-md text-[#D5C7B5] text-xs py-4 px-8 max-w-7xl mx-auto font-nav">
          <div className="flex items-center space-x-3 border-r border-[#2A211A] pr-4">
            <ShieldCheck size={18} className="text-[#C5A46D]" />
            <span className="uppercase tracking-wider text-[11px]">{t('pillar_auth')}</span>
          </div>
          <div className="flex items-center space-x-3 border-r border-[#2A211A] px-4">
            <Clock size={18} className="text-[#C5A46D]" />
            <span className="uppercase tracking-wider text-[11px]">{t('pillar_stock')}</span>
          </div>
          <div className="flex items-center space-x-3 border-r border-[#2A211A] px-4">
            <Truck size={18} className="text-[#C5A46D]" />
            <span className="uppercase tracking-wider text-[11px]">{t('pillar_courier')}</span>
          </div>
          <div className="flex items-center space-x-3 pl-4">
            <RotateCcw size={18} className="text-[#C5A46D]" />
            <span className="uppercase tracking-wider text-[11px]">{t('pillar_exchange')}</span>
          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────
          2. CATEGORY CAROUSEL (Warm Cream / Latte #F4EDE4)
      ─────────────────────────────────────────────────────────── */}
      <section className="bg-[#F4EDE4] border-y border-[#DFD3C3] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-4 border-b border-[#DFD3C3]">
              <div>
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#8C6239] font-nav font-bold block mb-1.5">
                  {t('cat_subtitle')}
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#231C16]">
                  {t('cat_title')}
                </h2>
              </div>
              <Link
                to="/catalog"
                className="text-xs uppercase tracking-nav font-nav text-[#231C16] hover:text-[#8C6239] font-semibold flex items-center space-x-1.5 mt-4 sm:mt-0 group transition-colors"
              >
                <span>{t('cat_view_all')}</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="up" delayMs={150}>
            <Carousel
              autoPlay={true}
              autoPlayInterval={4000}
              showDots={true}
              showArrows={true}
              itemClassName="w-48 sm:w-56 md:w-60 lg:w-[215px]"
            >
              {categories.map((cat) => {
                const bgImg =
                  categoryImages[cat.slug] ||
                  cat.image ||
                  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600';
                return (
                  <Link
                    key={cat._id}
                    to={`/catalog?category=${cat.slug}`}
                    className="group relative block overflow-hidden aspect-[3/4] bg-[#231C16] border border-[#DFD3C3] shadow-sm hover:border-[#8C6239] transition-all duration-500 hover:shadow-[0_14px_30px_rgba(111,78,55,0.22)]"
                  >
                    <img
                      src={bgImg}
                      alt={cat.name}
                      className="absolute inset-0 w-full h-full object-cover object-center opacity-80 group-hover:opacity-95 group-hover:scale-110 transition duration-700 ease-out"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#141210]/90 via-[#141210]/35 to-transparent" />
                    <div className="absolute bottom-0 inset-x-0 p-5 z-10 w-full">
                      <span className="text-[9px] uppercase tracking-[0.25em] text-[#C5A46D] font-nav font-semibold block mb-1">
                        {t('cat_collection')}
                      </span>
                      <h3 className="font-serif text-lg font-bold text-white group-hover:text-[#C5A46D] transition-colors leading-tight">
                        {cat.name}
                      </h3>
                      <span className="text-[10px] text-[#E8DEC8] uppercase tracking-widest font-nav flex items-center space-x-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <span>{t('cat_discover')}</span>
                        <ArrowRight size={11} />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </Carousel>
          </ScrollReveal>
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────
          3. NEW ARRIVALS CAROUSEL (Soft Cappuccino #E8DEC8 - 3.5s AutoPlay)
      ─────────────────────────────────────────────────────────── */}
      <section className="bg-[#E8DEC8] border-b border-[#D5C7B5] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-4 border-b border-[#D5C7B5]">
              <div>
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#8C6239] font-nav font-bold block mb-1.5">
                  {t('new_subtitle')}
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#231C16]">
                  {t('new_title')}
                </h2>
              </div>
              <Link
                to="/catalog?sort=newest"
                className="text-xs uppercase tracking-nav font-nav text-[#231C16] hover:text-[#8C6239] font-semibold flex items-center space-x-1.5 mt-4 sm:mt-0 group transition-colors"
              >
                <span>{t('new_view_all')}</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </ScrollReveal>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <ScrollReveal direction="up" delayMs={200}>
              <Carousel
                autoPlay={true}
                autoPlayInterval={3500} // Smooth 3.5s auto-play with pause-on-hover
                showDots={true}
                showArrows={true}
                itemClassName="w-64 sm:w-72 md:w-80 lg:w-[280px]"
              >
                {newArrivals.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </Carousel>
            </ScrollReveal>
          )}
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────
          4. BRAND PHILOSOPHY BANNER (Deep Espresso #161311)
      ─────────────────────────────────────────────────────────── */}
      <section className="bg-[#161311] text-white border-y border-[#281F18] py-24 relative overflow-hidden">
        {/* Subtle geometric warm amber ambient line */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#8C6239]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <ScrollReveal direction="left">
              <div className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] overflow-hidden bg-[#231C16] border border-[#2D221A] shadow-2xl group">
                <img
                  src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1200&auto=format&fit=crop&q=80"
                  alt="STYLESTORE Tailoring Atelier"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-1000 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141210]/85 via-transparent to-transparent" />
                <div className="absolute top-5 left-5 bg-[#141210]/90 border border-[#8C6239]/50 backdrop-blur-md px-3.5 py-1.5 text-[10px] font-nav uppercase tracking-nav font-bold text-[#C5A46D]">
                  {t('philo_badge')}
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="right" delayMs={200}>
              <div className="space-y-7">
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#C5A46D] font-nav font-bold block">
                  {t('philo_tag')}
                </span>
                <h2 className="font-serif text-3xl sm:text-5xl font-bold text-[#FAF6F0] leading-[1.12]">
                  {t('philo_title_1')} <br />
                  <span className="italic font-normal text-[#C5A46D]">{t('philo_title_2')}</span>
                </h2>
                <p className="text-sm text-[#D5C7B5] leading-relaxed font-light font-sans">
                  {t('philo_desc')}
                </p>

                <div className="space-y-3.5 pt-2 font-sans">
                  <div className="flex items-center space-x-3 text-xs text-[#E8DEC8]">
                    <CheckCircle2 size={16} className="text-[#C5A46D] flex-shrink-0" />
                    <span>{t('philo_bullet_1')}</span>
                  </div>
                  <div className="flex items-center space-x-3 text-xs text-[#E8DEC8]">
                    <CheckCircle2 size={16} className="text-[#C5A46D] flex-shrink-0" />
                    <span>{t('philo_bullet_2')}</span>
                  </div>
                  <div className="flex items-center space-x-3 text-xs text-[#E8DEC8]">
                    <CheckCircle2 size={16} className="text-[#C5A46D] flex-shrink-0" />
                    <span>{t('philo_bullet_3')}</span>
                  </div>
                </div>

                <div className="pt-4">
                  <Link
                    to="/catalog"
                    className="inline-flex items-center px-8 py-4 bg-[#8C6239] text-[#FAF6F0] text-xs font-nav uppercase tracking-nav font-bold hover:bg-[#C5A46D] hover:text-black transition-all duration-300 shadow-lg"
                  >
                    <span>{t('philo_btn')}</span>
                    <ArrowRight size={14} className="ml-2" />
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────
          5. BEST SELLERS CAROUSEL (Warm Latte #F4EDE4 - 3.5s AutoPlay)
      ─────────────────────────────────────────────────────────── */}
      <section className="bg-[#F4EDE4] border-b border-[#DFD3C3] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-4 border-b border-[#DFD3C3]">
              <div>
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#8C6239] font-nav font-bold block mb-1.5">
                  {t('best_subtitle')}
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#231C16]">
                  {t('best_title')}
                </h2>
              </div>
              <Link
                to="/catalog?sort=best-selling"
                className="text-xs uppercase tracking-nav font-nav text-[#231C16] hover:text-[#8C6239] font-semibold flex items-center space-x-1.5 mt-4 sm:mt-0 group transition-colors"
              >
                <span>{t('best_view_all')}</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </ScrollReveal>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <ScrollReveal direction="up" delayMs={200}>
              <Carousel
                autoPlay={true}
                autoPlayInterval={3500} // Smooth 3.5s auto-play with pause-on-hover
                showDots={true}
                showArrows={true}
                itemClassName="w-64 sm:w-72 md:w-80 lg:w-[280px]"
              >
                {bestSellers.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </Carousel>
            </ScrollReveal>
          )}
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────
          6. SPECIAL OFFERS & PROMOTIONS (Deep Roasted Mocha #1A1512 - 3.5s AutoPlay)
      ─────────────────────────────────────────────────────────── */}
      {specialOffers.length > 0 && (
        <section className="bg-[#1A1512] text-white border-y border-[#2D221A] py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal direction="up">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-4 border-b border-[#2D221A]">
                <div>
                  <div className="inline-flex items-center space-x-2 bg-[#5E1925]/80 border border-[#8C6239]/50 px-3 py-1 mb-2">
                    <Sparkles size={11} className="text-[#C5A46D]" />
                    <span className="text-[10px] uppercase tracking-widest text-[#E8DEC8] font-nav font-bold">
                      {t('special_badge')}
                    </span>
                  </div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#FAF6F0]">
                    {t('special_title')}
                  </h2>
                </div>
                <Link
                  to="/catalog?discount=true"
                  className="text-xs uppercase tracking-nav font-nav text-[#C5A46D] hover:text-white font-semibold flex items-center space-x-1.5 mt-4 sm:mt-0 group transition-colors"
                >
                  <span>{t('special_view_all')}</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="up" delayMs={200}>
              <Carousel
                autoPlay={true}
                autoPlayInterval={3500} // Smooth 3.5s auto-play with pause-on-hover
                showDots={true}
                showArrows={true}
                itemClassName="w-64 sm:w-72 md:w-80 lg:w-[280px]"
              >
                {specialOffers.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </Carousel>
            </ScrollReveal>
          </div>
        </section>
      )}

      {/* ───────────────────────────────────────────────────────────
          7. FLAGSHIP BOUTIQUES LOCATOR (Deep Espresso #12100E)
      ─────────────────────────────────────────────────────────── */}
      <section className="bg-[#12100E] text-white py-20 border-t border-[#231C16]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="text-center max-w-xl mx-auto mb-14 space-y-2">
              <span className="text-[11px] uppercase tracking-[0.25em] text-[#C5A46D] font-nav font-bold block">
                {t('boutiques_tag')}
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#FAF6F0]">
                {t('boutiques_title')}
              </h2>
              <p className="text-xs text-[#A69989] font-sans">
                {t('boutiques_desc')}
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {branches.map((branch, idx) => (
              <ScrollReveal key={branch._id} direction="up" delayMs={idx * 150}>
                <div className="bg-[#1A1512] border border-[#2D221A] p-7 space-y-5 hover:border-[#8C6239] hover:shadow-2xl transition-all duration-300 group flex flex-col justify-between h-full">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-[#C5A46D]">
                      <MapPin size={18} className="flex-shrink-0" />
                      <h3 className="font-serif text-lg font-bold text-[#FAF6F0] tracking-wide group-hover:text-[#C5A46D] transition-colors">
                        {branch.name}
                      </h3>
                    </div>
                    <p className="text-xs text-[#D5C7B5] leading-relaxed font-sans font-light">
                      {branch.address}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#2D221A] text-[11px] text-[#A69989] space-y-1.5 font-sans">
                    <p className="flex justify-between">
                      <span className="text-[#7A6A58] font-nav uppercase tracking-wider text-[10px]">
                        {t('boutiques_hours')}
                      </span>
                      <span className="text-[#E8DEC8]">
                        {branch.workingHours.open} - {branch.workingHours.close}
                      </span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-[#7A6A58] font-nav uppercase tracking-wider text-[10px]">
                        {t('boutiques_concierge')}
                      </span>
                      <span className="text-[#E8DEC8]">{branch.phone}</span>
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
