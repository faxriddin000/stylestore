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
    <div className="space-y-0 pb-0 overflow-hidden bg-[#D2CF9A]">
      {/* ───────────────────────────────────────────────────────────
          1. HERO BANNER (Deep Olive Obsidian #28301C & Clear Background)
      ─────────────────────────────────────────────────────────── */}
      <section className="relative bg-[#28301C] text-[#D2CF9A] min-h-[90vh] flex items-center overflow-hidden">
        {/* Background Atmosphere Image with Crisp Breathable Directional Gradient */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1920&auto=format&fit=crop&q=85"
            alt="STYLESTORE Haute Couture"
            className="w-full h-full object-cover object-center opacity-80 brightness-105 contrast-105 scale-105 transition-transform duration-[12000ms] ease-out hover:scale-100"
          />
          {/* Directional left-to-right gradient with deepened left side for crisp text readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#28301C]/90 via-[#28301C]/55 to-[#28301C]/15" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#28301C]/70 via-transparent to-black/20" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 sm:py-36">
          <div className="max-w-3xl space-y-7 animate-in fade-in duration-1000">
            <div className="inline-flex items-center space-x-2 border border-[#9A7E3B]/40 bg-[#323D25]/75 px-4 py-1.5 backdrop-blur-md">
              <Sparkles size={13} className="text-[#9A7E3B]" />
              <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#9A7E3B] font-nav font-semibold">
                {t('hero_tag')}
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-normal tracking-tight text-[#D2CF9A] leading-[1.08]">
              {t('hero_title_1')} <br />
              <span className="italic font-normal text-[#E6D395] drop-shadow-[0_2px_10px_rgba(40,48,28,0.85)] font-serif">
                {t('hero_title_2')}
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#D2CF9A]/90 font-light leading-relaxed max-w-xl font-sans">
              {t('hero_desc')}
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center space-y-3.5 sm:space-y-0 sm:space-x-5">
              {/* Primary CTA Button: Antique Brushed Gold (#9A7E3B) with Bold Obsidian (#28301C) Text */}
              <Link
                to="/catalog"
                className="inline-flex items-center justify-center px-9 py-4 bg-[#9A7E3B] text-[#28301C] font-nav font-bold text-xs uppercase tracking-nav hover:bg-[#AB8C42] hover:shadow-[0_0_25px_rgba(154,126,59,0.5)] border border-[#9A7E3B] transition-all duration-300 shadow-xl"
              >
                <span>{t('hero_btn_explore')}</span>
                <ArrowRight size={15} className="ml-2.5" />
              </Link>

              {/* Secondary CTA Button: Bordered in #9A7E3B/70 with #D2CF9A text */}
              <Link
                to="/catalog?discount=true"
                className="inline-flex items-center justify-center px-9 py-4 border border-[#9A7E3B]/70 text-[#D2CF9A] font-nav font-medium text-xs uppercase tracking-nav hover:border-[#D2CF9A] hover:bg-[#323D25]/50 backdrop-blur-sm transition-all duration-300"
              >
                {t('hero_btn_offers')}
              </Link>
            </div>
          </div>
        </div>

        {/* Floating Brand Pillars Bar (Deep Olive Obsidian #28301C) */}
        <div className="hidden lg:grid absolute bottom-0 inset-x-0 z-10 grid-cols-4 border-t border-[#323D25] bg-[#28301C]/90 backdrop-blur-md text-[#D2CF9A] text-xs py-4 px-8 max-w-7xl mx-auto font-nav">
          <div className="flex items-center space-x-3 border-r border-[#323D25] pr-4">
            <ShieldCheck size={18} className="text-[#9A7E3B]" />
            <span className="uppercase tracking-wider text-[11px]">{t('pillar_auth')}</span>
          </div>
          <div className="flex items-center space-x-3 border-r border-[#323D25] px-4">
            <Clock size={18} className="text-[#9A7E3B]" />
            <span className="uppercase tracking-wider text-[11px]">{t('pillar_stock')}</span>
          </div>
          <div className="flex items-center space-x-3 border-r border-[#323D25] px-4">
            <Truck size={18} className="text-[#9A7E3B]" />
            <span className="uppercase tracking-wider text-[11px]">{t('pillar_courier')}</span>
          </div>
          <div className="flex items-center space-x-3 pl-4">
            <RotateCcw size={18} className="text-[#9A7E3B]" />
            <span className="uppercase tracking-wider text-[11px]">{t('pillar_exchange')}</span>
          </div>
        </div>
      </section>

      {/* ───────────────────────────────────────────────────────────
          2. CATEGORY CAROUSEL (Warm Champagne Cream #D2CF9A) - Large Editorial Cards
      ─────────────────────────────────────────────────────────── */}
      <section className="bg-[#D2CF9A] border-y border-[#9A7E3B]/30 py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <ScrollReveal direction="up">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-4 border-b border-[#28301C]/20">
              <div>
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#9A7E3B] font-nav font-bold block mb-1.5">
                  {t('cat_subtitle')}
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#28301C] tracking-tight">
                  {t('cat_title')}
                </h2>
              </div>
              <Link
                to="/catalog"
                className="text-xs uppercase tracking-nav font-nav text-[#28301C] hover:text-[#9A7E3B] font-semibold flex items-center space-x-1.5 mt-4 sm:mt-0 group transition-colors"
              >
                <span>{t('cat_view_all')}</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="up" delayMs={150}>
            {/* Taller, expansive editorial cards on desktop */}
            <Carousel
              autoPlay={true}
              autoPlayInterval={2800}
              showDots={true}
              showArrows={true}
              darkTheme={false}
              itemClassName="w-[84vw] sm:w-[46vw] lg:w-[420px]"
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
                    className="group relative block overflow-hidden h-[420px] sm:h-[480px] lg:h-[520px] w-full bg-[#323D25] border border-[#D2CF9A]/20 shadow-[0_18px_40px_-10px_rgba(40,48,28,0.45)] hover:border-[#9A7E3B] hover:-translate-y-2 hover:shadow-[0_24px_50px_-10px_rgba(40,48,28,0.65)] transition-all duration-500"
                  >
                    <img
                      src={bgImg}
                      alt={cat.name}
                      className="absolute inset-0 w-full h-full object-cover object-center opacity-85 group-hover:opacity-95 group-hover:scale-105 transition duration-700 ease-out"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#28301C]/95 via-[#323D25]/40 to-transparent" />
                    <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8 z-10 w-full">
                      <span className="text-[10px] uppercase tracking-[0.25em] text-[#9A7E3B] font-nav font-semibold block mb-1">
                        {t('cat_collection')}
                      </span>
                      <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#D2CF9A] group-hover:text-[#9A7E3B] transition-colors leading-tight">
                        {cat.name}
                      </h3>
                      <span className="text-[11px] text-[#D2CF9A] uppercase tracking-widest font-nav flex items-center space-x-1.5 mt-3 opacity-90 group-hover:opacity-100 transition-opacity duration-300">
                        <span>{t('cat_discover')}</span>
                        <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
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
          3. NEW ARRIVALS CAROUSEL (Rich Forest Olive #323D25 - 2.8s AutoPlay)
      ─────────────────────────────────────────────────────────── */}
      <section className="bg-[#323D25] border-b border-[#28301C] py-20 text-[#D2CF9A]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <ScrollReveal direction="up">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-4 border-b border-[#28301C]">
              <div>
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#9A7E3B] font-nav font-bold block mb-1.5">
                  {t('new_subtitle')}
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#D2CF9A] tracking-tight">
                  {t('new_title')}
                </h2>
              </div>
              <Link
                to="/catalog?sort=newest"
                className="text-xs uppercase tracking-nav font-nav text-[#D2CF9A] hover:text-[#9A7E3B] font-semibold flex items-center space-x-1.5 mt-4 sm:mt-0 group transition-colors"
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
                autoPlayInterval={2800}
                showDots={true}
                showArrows={true}
                darkTheme={true}
                itemClassName="w-[280px] sm:w-[310px] lg:w-[325px]"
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
          4. BRAND PHILOSOPHY BANNER (Deep Olive Obsidian #28301C)
      ─────────────────────────────────────────────────────────── */}
      <section className="bg-[#28301C] text-[#D2CF9A] border-y border-[#323D25] py-24 relative overflow-hidden">
        {/* Subtle ambient light */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#9A7E3B]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <ScrollReveal direction="left">
              <div className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] overflow-hidden bg-[#323D25] border border-[#9A7E3B]/30 shadow-2xl group">
                <img
                  src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1200&auto=format&fit=crop&q=80"
                  alt="STYLESTORE Tailoring Atelier"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-1000 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#28301C]/90 via-transparent to-transparent" />
                <div className="absolute top-5 left-5 bg-[#28301C]/90 border border-[#9A7E3B]/50 backdrop-blur-md px-3.5 py-1.5 text-[10px] font-nav uppercase tracking-nav font-bold text-[#D2CF9A]">
                  {t('philo_badge')}
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="right" delayMs={200}>
              <div className="space-y-7">
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#9A7E3B] font-nav font-bold block">
                  {t('philo_tag')}
                </span>
                <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#D2CF9A] leading-[1.12] tracking-tight">
                  {t('philo_title_1')} <br />
                  <span className="italic font-normal text-[#E6D395] font-serif">{t('philo_title_2')}</span>
                </h2>
                <p className="text-sm text-[#D2CF9A]/85 leading-relaxed font-light font-sans">
                  {t('philo_desc')}
                </p>

                <div className="space-y-3.5 pt-2 font-sans">
                  <div className="flex items-center space-x-3 text-xs text-[#D2CF9A]">
                    <CheckCircle2 size={16} className="text-[#9A7E3B] flex-shrink-0" />
                    <span>{t('philo_bullet_1')}</span>
                  </div>
                  <div className="flex items-center space-x-3 text-xs text-[#D2CF9A]">
                    <CheckCircle2 size={16} className="text-[#9A7E3B] flex-shrink-0" />
                    <span>{t('philo_bullet_2')}</span>
                  </div>
                  <div className="flex items-center space-x-3 text-xs text-[#D2CF9A]">
                    <CheckCircle2 size={16} className="text-[#9A7E3B] flex-shrink-0" />
                    <span>{t('philo_bullet_3')}</span>
                  </div>
                </div>

                <div className="pt-4">
                  <Link
                    to="/catalog"
                    className="inline-flex items-center px-8 py-4 bg-[#9A7E3B] text-[#28301C] text-xs font-nav uppercase tracking-nav font-bold hover:bg-[#AB8C42] border border-[#9A7E3B] transition-all duration-300 shadow-lg"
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
          5. BEST SELLERS CAROUSEL (Warm Champagne Cream #D2CF9A - 2.8s AutoPlay)
      ─────────────────────────────────────────────────────────── */}
      <section className="bg-[#D2CF9A] border-b border-[#9A7E3B]/30 py-20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <ScrollReveal direction="up">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-4 border-b border-[#28301C]/20">
              <div>
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#9A7E3B] font-nav font-bold block mb-1.5">
                  {t('best_subtitle')}
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#28301C] tracking-tight">
                  {t('best_title')}
                </h2>
              </div>
              <Link
                to="/catalog?sort=best-selling"
                className="text-xs uppercase tracking-nav font-nav text-[#28301C] hover:text-[#9A7E3B] font-semibold flex items-center space-x-1.5 mt-4 sm:mt-0 group transition-colors"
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
                autoPlayInterval={2800}
                showDots={true}
                showArrows={true}
                darkTheme={false}
                itemClassName="w-[280px] sm:w-[310px] lg:w-[325px]"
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
          6. SPECIAL OFFERS & PROMOTIONS (Deep Olive Obsidian #28301C - 2.8s AutoPlay)
      ─────────────────────────────────────────────────────────── */}
      {specialOffers.length > 0 && (
        <section className="bg-[#28301C] text-[#D2CF9A] border-y border-[#323D25] py-20">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
            <ScrollReveal direction="up">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-4 border-b border-[#323D25]">
                <div>
                  <div className="inline-flex items-center space-x-2 bg-[#323D25] border border-[#9A7E3B]/50 px-3 py-1 mb-2">
                    <Sparkles size={11} className="text-[#9A7E3B]" />
                    <span className="text-[10px] uppercase tracking-widest text-[#D2CF9A] font-nav font-bold">
                      {t('special_badge')}
                    </span>
                  </div>
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#D2CF9A] tracking-tight">
                    {t('special_title')}
                  </h2>
                </div>
                <Link
                  to="/catalog?discount=true"
                  className="text-xs uppercase tracking-nav font-nav text-[#9A7E3B] hover:text-[#D2CF9A] font-semibold flex items-center space-x-1.5 mt-4 sm:mt-0 group transition-colors"
                >
                  <span>{t('special_view_all')}</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="up" delayMs={200}>
              <Carousel
                autoPlay={true}
                autoPlayInterval={2800}
                showDots={true}
                showArrows={true}
                darkTheme={true}
                itemClassName="w-[280px] sm:w-[310px] lg:w-[325px]"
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
          7. FLAGSHIP BOUTIQUES LOCATOR (Deep Olive Obsidian #28301C)
      ─────────────────────────────────────────────────────────── */}
      <section className="bg-[#28301C] text-[#D2CF9A] py-20 border-t border-[#323D25]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal direction="up">
            <div className="text-center max-w-xl mx-auto mb-14 space-y-2">
              <span className="text-[11px] uppercase tracking-[0.25em] text-[#9A7E3B] font-nav font-bold block">
                {t('boutiques_tag')}
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#D2CF9A] tracking-tight">
                {t('boutiques_title')}
              </h2>
              <p className="text-xs text-[#D2CF9A]/70 font-sans">
                {t('boutiques_desc')}
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {branches.map((branch, idx) => (
              <ScrollReveal key={branch._id} direction="up" delayMs={idx * 150}>
                <div className="bg-[#323D25] border border-[#D2CF9A]/20 p-7 space-y-5 hover:border-[#9A7E3B] hover:shadow-2xl transition-all duration-300 group flex flex-col justify-between h-full">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2 text-[#9A7E3B]">
                      <MapPin size={18} className="flex-shrink-0" />
                      <h3 className="font-serif text-lg font-semibold text-[#D2CF9A] tracking-wide group-hover:text-[#9A7E3B] transition-colors">
                        {branch.name}
                      </h3>
                    </div>
                    <p className="text-xs text-[#D2CF9A]/80 leading-relaxed font-sans font-light">
                      {branch.address}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#28301C] text-[11px] text-[#D2CF9A]/70 space-y-1.5 font-sans">
                    <p className="flex justify-between">
                      <span className="text-[#9A7E3B] font-nav uppercase tracking-wider text-[10px]">
                        {t('boutiques_hours')}
                      </span>
                      <span className="text-[#D2CF9A]">
                        {branch.workingHours.open} - {branch.workingHours.close}
                      </span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-[#9A7E3B] font-nav uppercase tracking-wider text-[10px]">
                        {t('boutiques_concierge')}
                      </span>
                      <span className="text-[#D2CF9A]">{branch.phone}</span>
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
