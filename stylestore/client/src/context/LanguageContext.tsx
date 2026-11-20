import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'UZ' | 'RU' | 'EN';

export interface Translations {
  [key: string]: {
    UZ: string;
    RU: string;
    EN: string;
  };
}

export const DICTIONARY: Translations = {
  // Announcement Bar
  announcement_tag: {
    UZ: "Yangi Mavsum 2026:",
    RU: "Новый Сезон 2026:",
    EN: "Pre-Fall 2026:",
  },
  announcement_text: {
    UZ: "500,000 so'mdan yuqori buyurtmalarga butun O'zbekiston bo'ylab bepul ekspress yetkazib berish",
    RU: "Бесплатная экспресс-доставка по всему Узбекистану при заказе от 500 000 сум",
    EN: "Complimentary Flagship Boutique Pickups & Express Courier Above 500,000 UZS",
  },

  // Navbar
  nav_brand_sub: {
    UZ: "Atelye & Butiklar Tarmog'i",
    RU: "Ателье и Сеть Бутиков",
    EN: "Atelier & Flagships",
  },
  nav_home: {
    UZ: "BOSH SAHIFA",
    RU: "ГЛАВНАЯ",
    EN: "HOME",
  },
  nav_catalog: {
    UZ: "KATALOG",
    RU: "КАТАЛОГ",
    EN: "CATALOG",
  },
  nav_women: {
    UZ: "AYOLLAR",
    RU: "ЖЕНЩИНАМ",
    EN: "WOMEN",
  },
  nav_men: {
    UZ: "ERKAKLAR",
    RU: "МУЖЧИНАМ",
    EN: "MEN",
  },
  nav_special_offers: {
    UZ: "MAXSUS TAKLIFLAR",
    RU: "СПЕЦПРЕДЛОЖЕНИЯ",
    EN: "SPECIAL OFFERS",
  },
  nav_new_in: {
    UZ: "YANGILIKLAR",
    RU: "НОВИНКИ",
    EN: "NEW IN",
  },
  nav_branches: {
    UZ: "FILIALLARIMIZ",
    RU: "НАШИ ФИЛИАЛЫ",
    EN: "OUR BRANCHES",
  },
  nav_search_placeholder: {
    UZ: "Palto, kostyum, liboslarni qidirish...",
    RU: "Поиск пальто, костюмов, платьев...",
    EN: "Search coats, silks, suits...",
  },
  nav_searching: {
    UZ: "Katalog bo'ylab qidirilmoqda...",
    RU: "Поиск по каталогу...",
    EN: "Scanning inventory...",
  },
  nav_view_all_results: {
    UZ: "Barcha natijalarni ko'rish →",
    RU: "Смотреть все результаты →",
    EN: "View all catalog results →",
  },
  nav_sign_in: {
    UZ: "Kirish",
    RU: "Войти",
    EN: "Sign In",
  },
  nav_register: {
    UZ: "Ro'yxatdan o'tish",
    RU: "Регистрация",
    EN: "Register",
  },
  nav_my_account: {
    UZ: "Mening Profilim",
    RU: "Личный Кабинет",
    EN: "Client Profile",
  },
  nav_my_orders: {
    UZ: "Buyurtmalarim",
    RU: "Мои Заказы",
    EN: "Garment Orders",
  },
  nav_staff_portal: {
    UZ: "Xodimlar Paneli",
    RU: "Панель Сотрудника",
    EN: "Staff Console",
  },
  nav_sign_out: {
    UZ: "Chiqish",
    RU: "Выйти",
    EN: "Sign Out",
  },

  // Hero Section
  hero_tag: {
    UZ: "Yuqori Moda To'plami • Mavsum 2026",
    RU: "Коллекция Высокой Моды • Сезон 2026",
    EN: "Haute Couture Edition • Season 2026",
  },
  hero_title_1: {
    UZ: "Nafislik va Zamonaviy",
    RU: "Поэзия и Искусство",
    EN: "The Poetry of",
  },
  hero_title_2: {
    UZ: "Tikuvchilik San'ati",
    RU: "Современного Кроя",
    EN: "Modern Tailoring",
  },
  hero_desc: {
    UZ: "O'zbekistonning nozik mato an'analari va xalqaro modelyerlik uyg'unligi. Real vaqt rejimida filiallarni tekshirish va qulay yetkazib berish.",
    RU: "Вершина узбекского ткацкого мастерства и мировых силуэтов. Мгновенная проверка наличия по бутикам и консьерж-доставка.",
    EN: "Experience the pinnacle of Uzbek craftsmanship and international silhouettes. Instant multi-branch inventory tracking with complimentary concierge delivery.",
  },
  hero_btn_explore: {
    UZ: "Kolleksiyani Ko'rish",
    RU: "Смотреть Коллекцию",
    EN: "Explore Collection",
  },
  hero_btn_offers: {
    UZ: "Aksiyalar & Takliflar",
    RU: "Специальные Акции",
    EN: "Special Offers",
  },

  // Brand Pillars
  pillar_auth: {
    UZ: "100% Asl Sifat Kafolati",
    RU: "100% Подлинность Изделий",
    EN: "Guaranteed Authentic",
  },
  pillar_stock: {
    UZ: "Real Vaqtdagi Filial Zaxirasi",
    RU: "Реальные Остатки в Бутиках",
    EN: "Real-time Branch Stock",
  },
  pillar_courier: {
    UZ: "Bepul Ekspress Kuryer",
    RU: "Бесплатная Экспресс-Доставка",
    EN: "Complimentary Courier",
  },
  pillar_exchange: {
    UZ: "Oson Almashtirish & Sinab Ko'rish",
    RU: "Удобная Примерка и Обмен",
    EN: "Seamless Boutique Exchange",
  },

  // Categories Section
  cat_subtitle: {
    UZ: "Saralangan To'plamlar",
    RU: "Избранные Гардеробы",
    EN: "Curated Wardrobes",
  },
  cat_title: {
    UZ: "Kategoriyalar Bo'yicha Tanlang",
    RU: "Категории Коллекций",
    EN: "Explore By Category",
  },
  cat_view_all: {
    UZ: "Barcha Kategoriyalar",
    RU: "Все Категории",
    EN: "View Full Catalog",
  },
  cat_discover: {
    UZ: "Ko'rish",
    RU: "Открыть",
    EN: "Discover",
  },
  cat_collection: {
    UZ: "Kolleksiya",
    RU: "Коллекция",
    EN: "Collection",
  },

  // New Arrivals
  new_subtitle: {
    UZ: "Atelyedan Yangi Chiqqan",
    RU: "Свежие Поступления",
    EN: "Fresh Off The Atelier",
  },
  new_title: {
    UZ: "Yangi Mahsulotlar",
    RU: "Новые Поступления",
    EN: "New Arrivals",
  },
  new_view_all: {
    UZ: "Barcha Yangiliklar",
    RU: "Смотреть Все Новинки",
    EN: "Browse All Additions",
  },

  // Philosophy
  philo_tag: {
    UZ: "STYLESTORE Falsafasi",
    RU: "Философия STYLESTORE",
    EN: "The STYLESTORE Philosophy",
  },
  philo_badge: {
    UZ: "Meros va Yuqori Avtomatlashtirish",
    RU: "Традиции и Автоматизация",
    EN: "Heritage & High Automation",
  },
  philo_title_1: {
    UZ: "Nafislik Uchun Yaratilgan.",
    RU: "Создано для Изящества.",
    EN: "Designed for Distinction.",
  },
  philo_title_2: {
    UZ: "Mukammallik Uchun Avtomatlashgan.",
    RU: "Автоматизировано до Идеала.",
    EN: "Automated for Perfection.",
  },
  philo_desc: {
    UZ: "Har bir kiyimimiz aniq nisbatlar, mustahkam choklar va tengsiz qulaylik bilan yaratilgan. Bir nechta filiallar tizimi orqali buyurtmani onlayn bron qiling va Toshkent yoki Samarqanddagi butiklarimizdan olib keting.",
    RU: "Каждое изделие в нашем каталоге создается с безупречным вниманием к пропорциям, плотности швов и комфорту. Забронируйте онлайн и заберите заказ в наших бутиках в Ташкенте или Самарканде.",
    EN: "Every garment in our catalog is created with relentless attention to proportion, stitch density, and comfort. Backed by our automated real-time multi-branch retail network, reserve items online and collect them seamlessly at any of our flagship boutiques in Tashkent or Samarqand.",
  },
  philo_bullet_1: {
    UZ: "Ortiqcha sotishdan himoyalangan real vaqtli filial zaxiralari",
    RU: "Мгновенный учет остатков с гарантией от перепродажи",
    EN: "Real-time branch inventory with zero overselling guarantee",
  },
  philo_bullet_2: {
    UZ: "Do'konda kiyib ko'rish yoki tezkor kuryer xizmati",
    RU: "Примерка в бутике или доставка курьером на следующий день",
    EN: "Try on in store with branch reservation or next-day courier delivery",
  },
  philo_bullet_3: {
    UZ: "Muammosiz almashtirish va mijozlarga g'amxo'r yordam",
    RU: "Простой обмен и персональный консьерж-сервис",
    EN: "Hassle-free exchanges and dedicated customer concierge",
  },
  philo_btn: {
    UZ: "Barcha Kiyimlarni Ko'rish",
    RU: "Смотреть Все Модели",
    EN: "Explore All Garments",
  },

  // Best Sellers
  best_subtitle: {
    UZ: "Mijozlarimiz Sevimlilari",
    RU: "Фавориты Покупателей",
    EN: "Client Favorites",
  },
  best_title: {
    UZ: "Eng Ko'p Sotilganlar",
    RU: "Бестселлеры",
    EN: "Best Sellers",
  },
  best_view_all: {
    UZ: "Barcha Sevimli Kiyimlar",
    RU: "Все Бестселлеры",
    EN: "View All Best Sellers",
  },

  // Special Offers
  special_badge: {
    UZ: "Cheklangan Vaqtdagi Aksiya",
    RU: "Ограниченное Предложение",
    EN: "Limited Time Privileges",
  },
  special_title: {
    UZ: "Maxsus Takliflar & Mavsumiy Chegirmalar",
    RU: "Спецпредложения и Сезонные Скидки",
    EN: "Special Offers & Seasonal Reductions",
  },
  special_view_all: {
    UZ: "Barcha Chegirmalar",
    RU: "Все Скидки Каталога",
    EN: "Explore All Sale Items",
  },

  // Boutiques Locator
  boutiques_tag: {
    UZ: "Chakana Butiklarimiz",
    RU: "Фирменные Бутики",
    EN: "Retail Boutiques",
  },
  boutiques_title: {
    UZ: "Flagman Do'konlarimizga Tashrif Buyuring",
    RU: "Посетите Наши Флагманские Бутики",
    EN: "Visit Our Flagship Boutiques",
  },
  boutiques_desc: {
    UZ: "Maxsus xonalarda kiyib ko'ring yoki saytdan bron qilib o'zingizga qulay vaqtda olib keting.",
    RU: "Оцените индивидуальную примерку или забронируйте на сайте для самовывоза в удобное время.",
    EN: "Experience private fittings or select store pickup at checkout to reserve stock immediately.",
  },
  boutiques_hours: {
    UZ: "Ish vaqti:",
    RU: "Часы работы:",
    EN: "Hours:",
  },
  boutiques_concierge: {
    UZ: "Aloqa:",
    RU: "Консьерж:",
    EN: "Concierge:",
  },

  // Product Card
  card_select_options: {
    UZ: "Variantlarni Tanlash",
    RU: "Выбрать Параметры",
    EN: "Select Options",
  },
  card_archived: {
    UZ: "Arxivlangan",
    RU: "Архив",
    EN: "Archived",
  },
  card_view: {
    UZ: "Ko'rish",
    RU: "Смотреть",
    EN: "View",
  },
  card_colors: {
    UZ: "rang",
    RU: "цветов",
    EN: "colors",
  },

  // Footer
  footer_express: {
    UZ: "Ekspress Yetkazib Berish",
    RU: "Экспресс-Доставка",
    EN: "Express Delivery",
  },
  footer_express_sub: {
    UZ: "Butun O'zbekiston bo'ylab tezkor yetkazish",
    RU: "Быстрая доставка по всему Узбекистану",
    EN: "Fast courier delivery across Uzbekistan",
  },
  footer_auth: {
    UZ: "100% Asl Sifat",
    RU: "100% Подлинность",
    EN: "100% Authentic Fashion",
  },
  footer_auth_sub: {
    UZ: "Sertifikatlangan premium matolar",
    RU: "Сертифицированные премиальные ткани",
    EN: "Certified premium fabrics & designs",
  },
  footer_pickup: {
    UZ: "Filialdan Olib Ketish",
    RU: "Самовывоз из Бутиков",
    EN: "Multi-Branch Pickup",
  },
  footer_pickup_sub: {
    UZ: "Onlayn bron qiling, Toshkent yoki Samarqanddan oling",
    RU: "Бронируйте онлайн, забирайте в Ташкенте и Самарканде",
    EN: "Reserve online, pickup in Tashkent or Samarqand",
  },
  footer_about_text: {
    UZ: "Zamonaviy nafislik va saralangan kiyimlar to'plami. Bir nechta filiallar integratsiyasi bilan lyuks xarid tajribasi.",
    RU: "Изысканная элегантность и современный крой. Новый стандарт ритейла с синхронизацией бутиков и моментальным бронированием.",
    EN: "Curated contemporary elegance and luxury apparel. Redefining high-fashion retail with multi-branch synchronization and seamless order fulfillment.",
  },
  footer_newsletter_title: {
    UZ: "Yangiliklardan Xabardor Bo'ling",
    RU: "Будьте в Курсе Новинок",
    EN: "Stay in the know",
  },
  footer_newsletter_placeholder: {
    UZ: "Elektron pochtangiz",
    RU: "Ваш email",
    EN: "Enter your email",
  },
  footer_join: {
    UZ: "A'zo Bo'lish",
    RU: "Подписаться",
    EN: "Join",
  },
  footer_branches_title: {
    UZ: "Do'konlarimiz Manzillari",
    RU: "Адреса Наших Бутиков",
    EN: "Our Retail Branches",
  },
  footer_rights: {
    UZ: "Barcha huquqlar himoyalangan.",
    RU: "Все права защищены.",
    EN: "All rights reserved.",
  },
  footer_staff: {
    UZ: "Xodim",
    RU: "Персонал",
    EN: "Staff",
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('stylestore_lang');
    if (saved === 'UZ' || saved === 'RU' || saved === 'EN') {
      return saved;
    }
    return 'UZ'; // Default to Uzbek
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('stylestore_lang', lang);
  };

  const t = (key: string): string => {
    const item = DICTIONARY[key];
    if (!item) return key;
    return item[language] || item['EN'] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
