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

  // Catalog Page Translations
  catalog_home: {
    UZ: "Bosh sahifa",
    RU: "Главная",
    EN: "Home",
  },
  catalog_collections: {
    UZ: "Kolleksiyalar",
    RU: "Коллекции",
    EN: "Collections",
  },
  catalog_title: {
    UZ: "Katalog & Kolleksiyalar",
    RU: "Каталог & Коллекции",
    EN: "Catalog & Collections",
  },
  catalog_showing_count: {
    UZ: "ta saralangan libos va aksessuarlar",
    RU: "эксклюзивных моделей и аксессуаров",
    EN: "haute couture and everyday pieces",
  },
  catalog_all: {
    UZ: "Barchasi",
    RU: "Все",
    EN: "All",
  },
  catalog_filter_btn: {
    UZ: "Filtrlar",
    RU: "Фильтры",
    EN: "Filters",
  },
  catalog_filter_gender: {
    UZ: "Jinsi",
    RU: "Пол",
    EN: "Gender",
  },
  catalog_filter_price: {
    UZ: "Narx",
    RU: "Цена",
    EN: "Price",
  },
  catalog_filter_brand: {
    UZ: "Brend",
    RU: "Бренд",
    EN: "Brand",
  },
  catalog_filter_color: {
    UZ: "Rang",
    RU: "Цвет",
    EN: "Color",
  },
  catalog_filter_size: {
    UZ: "O'lcham",
    RU: "Размер",
    EN: "Size",
  },
  catalog_filter_sale: {
    UZ: "Aksiya & Chegirma",
    RU: "Спецпредложения",
    EN: "Special Offers",
  },
  catalog_filter_instock: {
    UZ: "Mavjudlari",
    RU: "В наличии",
    EN: "In Stock",
  },
  catalog_search_placeholder: {
    UZ: "Kiyim yoki SKU qidirish...",
    RU: "Поиск модели или SKU...",
    EN: "Search garment or SKU...",
  },
  catalog_sort_by: {
    UZ: "Saralash:",
    RU: "Сортировка:",
    EN: "Sort by:",
  },
  catalog_sort_newest: {
    UZ: "Yangi kelganlar",
    RU: "Новые поступления",
    EN: "Newest Arrivals",
  },
  catalog_sort_price_asc: {
    UZ: "Narx: Arzonroqdan",
    RU: "Цена: по возрастанию",
    EN: "Price: Low to High",
  },
  catalog_sort_price_desc: {
    UZ: "Narx: Qimmatroqdan",
    RU: "Цена: по убыванию",
    EN: "Price: High to Low",
  },
  catalog_sort_best_selling: {
    UZ: "Eng ko'p sotilgan",
    RU: "Хиты продаж",
    EN: "Best Sellers",
  },
  catalog_sort_top_rated: {
    UZ: "Yuqori baholangan",
    RU: "Лучшие отзывы",
    EN: "Top Rated",
  },
  catalog_active_filters: {
    UZ: "Tanlangan filtrlar:",
    RU: "Активные фильтры:",
    EN: "Active Filters:",
  },
  catalog_clear_all: {
    UZ: "Barchasini tozalash",
    RU: "Сбросить все",
    EN: "Clear All",
  },
  catalog_empty_title: {
    UZ: "Mos keluvchi kiyimlar topilmadi",
    RU: "Подходящих моделей не найдено",
    EN: "No matching garments found",
  },
  catalog_empty_desc: {
    UZ: "Tanlangan parametrlar bo'yicha mahsulot topilmadi. Filtrlarni o'zgartirib ko'ring.",
    RU: "По выбранным критериям ничего не найдено. Попробуйте изменить параметры поиска.",
    EN: "We couldn't find any items matching your selected criteria. Try adjusting your filters or search keywords.",
  },
  catalog_empty_reset: {
    UZ: "Barcha filtrlarni bekor qilish",
    RU: "Сбросить все фильтры",
    EN: "Reset All Filters",
  },
  catalog_min_price: {
    UZ: "Min narx (so'm)",
    RU: "Мин. цена (сум)",
    EN: "Min Price (UZS)",
  },
  catalog_max_price: {
    UZ: "Maks narx (so'm)",
    RU: "Макс. цена (сум)",
    EN: "Max Price (UZS)",
  },
  catalog_apply: {
    UZ: "Qo'llash",
    RU: "Применить",
    EN: "Apply",
  },
  catalog_close: {
    UZ: "Yopish",
    RU: "Закрыть",
    EN: "Close",
  },
  catalog_prev: {
    UZ: "Oldingi",
    RU: "Назад",
    EN: "Previous",
  },
  catalog_next: {
    UZ: "Keyingi",
    RU: "Вперед",
    EN: "Next",
  },
  gender_all: {
    UZ: "Barchasi",
    RU: "Все",
    EN: "All",
  },
  gender_men: {
    UZ: "Erkaklar",
    RU: "Мужчинам",
    EN: "Men",
  },
  gender_women: {
    UZ: "Ayollar",
    RU: "Женщинам",
    EN: "Women",
  },
  gender_unisex: {
    UZ: "Uniseks",
    RU: "Унисекс",
    EN: "Unisex",
  },

  // Email OTP Sign-In
  otp_portal_tag: {
    UZ: "Mijozlar Portali",
    RU: "Клиентский Портал",
    EN: "Client Portal",
  },
  otp_title: {
    UZ: "Xush Kelibsiz",
    RU: "Добро Пожаловать",
    EN: "Welcome",
  },
  otp_subtitle_email: {
    UZ: "Elektron pochtangizni kiriting, biz sizga 6 xonali tasdiqlash kodini yuboramiz.",
    RU: "Введите ваш email, и мы отправим вам 6-значный код подтверждения.",
    EN: "Enter your email and we'll send you a 6-digit verification code.",
  },
  otp_email_label: {
    UZ: "Elektron pochta",
    RU: "Электронная почта",
    EN: "Email Address",
  },
  otp_send_code: {
    UZ: "Kod yuborish",
    RU: "Отправить код",
    EN: "Send Verification Code",
  },
  otp_sending: {
    UZ: "Yuborilmoqda...",
    RU: "Отправка...",
    EN: "Sending...",
  },
  otp_code_sent_to: {
    UZ: "Tasdiqlash kodi quyidagi manzilga yuborildi:",
    RU: "Код подтверждения отправлен на:",
    EN: "We sent a verification code to:",
  },
  otp_code_label: {
    UZ: "6 xonali kod",
    RU: "6-значный код",
    EN: "6-Digit Code",
  },
  otp_expires_note: {
    UZ: "Kod 5 daqiqa amal qiladi.",
    RU: "Код действует 5 минут.",
    EN: "The code expires in 5 minutes.",
  },
  otp_new_user_note: {
    UZ: "Siz STYLESTORE'da yangisiz. Hisob yaratish uchun ismingizni kiriting.",
    RU: "Вы впервые в STYLESTORE. Укажите имя, чтобы создать аккаунт.",
    EN: "You're new to STYLESTORE. Add your name to create your account.",
  },
  otp_fullname_label: {
    UZ: "To'liq ism",
    RU: "Полное имя",
    EN: "Full Name",
  },
  otp_fullname_placeholder: {
    UZ: "Jasur Alimov",
    RU: "Жасур Алимов",
    EN: "Jasur Alimov",
  },
  otp_verify: {
    UZ: "Tasdiqlash",
    RU: "Подтвердить",
    EN: "Verify & Sign In",
  },
  otp_verifying: {
    UZ: "Tekshirilmoqda...",
    RU: "Проверка...",
    EN: "Verifying...",
  },
  otp_resend: {
    UZ: "Kodni qayta yuborish",
    RU: "Отправить код повторно",
    EN: "Resend Code",
  },
  otp_resend_in: {
    UZ: "Qayta yuborish: {n} soniya",
    RU: "Повторная отправка через {n} сек.",
    EN: "Resend in {n}s",
  },
  otp_change_email: {
    UZ: "Emailni o'zgartirish",
    RU: "Изменить email",
    EN: "Change Email",
  },
  otp_code_resent: {
    UZ: "Yangi kod yuborildi.",
    RU: "Новый код отправлен.",
    EN: "A new code has been sent.",
  },
  otp_secure_note: {
    UZ: "Parolsiz xavfsiz kirish",
    RU: "Безопасный вход без пароля",
    EN: "Secure passwordless sign-in",
  },
  otp_err_invalid_email: {
    UZ: "To'g'ri elektron pochta manzilini kiriting.",
    RU: "Введите корректный адрес электронной почты.",
    EN: "Please enter a valid email address.",
  },
  otp_err_send_failed: {
    UZ: "Kodni yuborib bo'lmadi. Qaytadan urinib ko'ring.",
    RU: "Не удалось отправить код. Попробуйте ещё раз.",
    EN: "Could not send the code. Please try again.",
  },
  otp_err_unavailable: {
    UZ: "Email orqali kirish vaqtincha ishlamayapti.",
    RU: "Вход по email временно недоступен.",
    EN: "Email sign-in is temporarily unavailable.",
  },
  otp_err_cooldown: {
    UZ: "Yangi kod so'rashdan oldin {n} soniya kuting.",
    RU: "Подождите {n} сек. перед повторным запросом кода.",
    EN: "Please wait {n}s before requesting a new code.",
  },
  otp_err_staff: {
    UZ: "Xodimlar hisoblari xodimlar paneli orqali kiradi.",
    RU: "Сотрудники входят через панель сотрудника.",
    EN: "Staff accounts must sign in through the staff portal.",
  },
  otp_err_deactivated: {
    UZ: "Hisob faolsizlantirilgan. Qo'llab-quvvatlash xizmatiga murojaat qiling.",
    RU: "Аккаунт деактивирован. Обратитесь в поддержку.",
    EN: "Account is deactivated. Please contact support.",
  },
  otp_err_incomplete: {
    UZ: "6 xonali kodni to'liq kiriting.",
    RU: "Введите все 6 цифр кода.",
    EN: "Please enter all 6 digits.",
  },
  otp_err_name: {
    UZ: "To'liq ismingizni kiriting.",
    RU: "Укажите ваше полное имя.",
    EN: "Please enter your full name.",
  },
  otp_err_incorrect: {
    UZ: "Kod noto'g'ri. Qolgan urinishlar: {n}.",
    RU: "Неверный код. Осталось попыток: {n}.",
    EN: "Incorrect code. {n} attempts left.",
  },
  otp_err_locked: {
    UZ: "Urinishlar soni tugadi. Yangi kod so'rang.",
    RU: "Слишком много попыток. Запросите новый код.",
    EN: "Too many incorrect attempts. Please request a new code.",
  },
  otp_err_expired: {
    UZ: "Kod muddati tugagan. Yangi kod so'rang.",
    RU: "Срок действия кода истёк. Запросите новый код.",
    EN: "The code has expired. Please request a new code.",
  },
  otp_err_generic: {
    UZ: "Xatolik yuz berdi. Qaytadan urinib ko'ring.",
    RU: "Произошла ошибка. Попробуйте ещё раз.",
    EN: "Something went wrong. Please try again.",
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
