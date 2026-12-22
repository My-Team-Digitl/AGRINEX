import type { Language } from '../types';

export const LANGUAGES: { id: Language; short: string; native: string; dir: 'ltr' | 'rtl' }[] = [
  { id: 'fr', short: 'FR', native: 'Français', dir: 'ltr' },
  { id: 'en', short: 'EN', native: 'English', dir: 'ltr' },
  { id: 'ar', short: 'AR', native: 'العربية', dir: 'rtl' },
];

export function isRtl(lang: Language): boolean {
  return lang === 'ar';
}

export function dirOf(lang: Language): 'ltr' | 'rtl' {
  return isRtl(lang) ? 'rtl' : 'ltr';
}

export function localeOf(lang: Language): string {
  return lang === 'fr' ? 'fr-FR' : lang === 'ar' ? 'ar-MA' : 'en-GB';
}

/** Three-way literal translation helper (FR / EN / AR). */
export function pick(lang: Language, fr: string, en: string, ar: string): string {
  return lang === 'fr' ? fr : lang === 'ar' ? ar : en;
}

/** Picks the right localized content field, falling back to EN then FR when Arabic is missing. */
export function tField(lang: Language, fr: string, en: string, ar?: string): string {
  if (lang === 'ar') return (ar && ar.trim()) || en || fr;
  if (lang === 'fr') return fr || en || ar || '';
  return en || fr || ar || '';
}

export function orderStatusLabel(lang: Language, status: string): string {
  switch (status) {
    case 'pending':
      return pick(lang, 'En attente', 'Pending', 'قيد الانتظار');
    case 'confirmed':
      return pick(lang, 'Confirmée', 'Confirmed', 'مؤكد');
    case 'shipped':
      return pick(lang, 'Expédiée', 'Shipped', 'تم الشحن');
    case 'delivered':
      return pick(lang, 'Livrée', 'Delivered', 'تم التسليم');
    case 'cancelled':
      return pick(lang, 'Annulée', 'Cancelled', 'ملغى');
    default:
      return status;
  }
}

export function meetingStatusLabel(lang: Language, status: string): string {
  switch (status) {
    case 'scheduled':
      return pick(lang, 'Planifiée', 'Scheduled', 'مجدول');
    case 'confirmed':
      return pick(lang, 'Confirmée', 'Confirmed', 'مؤكد');
    case 'completed':
      return pick(lang, 'Terminée', 'Completed', 'مكتمل');
    case 'cancelled':
      return pick(lang, 'Annulée', 'Cancelled', 'ملغى');
    default:
      return status;
  }
}

export function productCategoryLabel(lang: Language, category: string): string {
  switch (category) {
    case 'engrais':
      return pick(lang, 'Engrais', 'Fertilizers', 'الأسمدة');
    case 'semences':
      return pick(lang, 'Semences', 'Seeds', 'البذور');
    case 'irrigation':
      return pick(lang, 'Irrigation', 'Irrigation', 'السقي');
    case 'transport':
      return pick(lang, 'Transport', 'Transport', 'النقل');
    case 'etudes':
      return pick(lang, 'Études', 'Studies', 'الدراسات');
    case 'abonnements':
      return pick(lang, 'Abonnements', 'Subscriptions', 'الاشتراكات');
    default:
      return category;
  }
}

export const copy = {
  fr: {
    slogan: 'Easy to Invest. Safe to Grow.',
    nav: {
      home: 'Accueil',
      services: 'Services',
      catalog: 'Catalogue',
      about: 'À propos',
      contact: 'Contact',
      signUp: 'Sign Up',
      memberSpace: 'Espace Membre',
    },
    subNav: {
      pricing: 'Tarifs',
      faq: 'FAQ',
      blog: 'Blog',
      admin: 'Admin',
      cart: 'Panier',
      privacy: 'Confidentialité',
    },
    hero: {
      kicker: 'Biougra · Chtouka-Aït Baha · Maroc & Europe',
      title: 'Investissez dans l’agriculture marocaine avec un tiers de confiance certifié.',
      subtitle:
        'AGRINEX réunit investisseurs nationaux et européens, porteurs de projets, techniciens, fournisseurs d’intrants et transporteurs au sein d’un écosystème audité, transparent et sans intermédiaires informels.',
      ctaPrimary: 'Créer mon profil & Investir',
      ctaSecondary: 'Explorer la carte Biougra',
      learnMore: 'Comment nous sécurisons vos capitaux',
    },
    kpis: [
      { value: '142 M MAD', label: 'Capitaux orientés & sécurisés', detail: 'Projets audités Souss-Massa' },
      { value: '100 %', label: 'Traçabilité juridique & technique', detail: 'Zéro intermédiaire informel' },
      { value: '4.9 / 5', label: 'Note Google vérifiée (184 avis)', detail: 'Investisseurs Maroc & Europe' },
      { value: '38 Zones', label: 'Biougra, Chtouka & corridors export', detail: 'Cartographie foncière active' },
    ],
  },
  en: {
    slogan: 'Easy to Invest. Safe to Grow.',
    nav: {
      home: 'Home',
      services: 'Services',
      catalog: 'Catalog',
      about: 'About',
      contact: 'Contact',
      signUp: 'Sign Up',
      memberSpace: 'Member Space',
    },
    subNav: {
      pricing: 'Pricing',
      faq: 'FAQ',
      blog: 'Blog',
      admin: 'Admin',
      cart: 'Cart',
      privacy: 'Privacy',
    },
    hero: {
      kicker: 'Biougra · Chtouka-Ait Baha · Morocco & Europe',
      title: 'Invest in Moroccan agriculture with a certified third-party partner.',
      subtitle:
        'AGRINEX connects domestic and European investors with audited agricultural projects, agronomy technicians, certified input suppliers, and cold-chain logistics — eliminating informal intermediaries.',
      ctaPrimary: 'Create Profile & Invest',
      ctaSecondary: 'Explore Biougra Map',
      learnMore: 'How we protect your capital',
    },
    kpis: [
      { value: '142 M MAD', label: 'Capital structured & secured', detail: 'Audited Souss-Massa assets' },
      { value: '100 %', label: 'Legal & technical traceability', detail: 'Zero informal brokers' },
      { value: '4.9 / 5', label: 'Verified Google Rating (184 reviews)', detail: 'Morocco & EU investors' },
      { value: '38 Zones', label: 'Biougra, Chtouka & export corridors', detail: 'Active geospatial mapping' },
    ],
  },
  ar: {
    slogan: 'استثمر بسهولة. انمُ بأمان.',
    nav: {
      home: 'الرئيسية',
      services: 'الخدمات',
      catalog: 'الكتالوج',
      about: 'من نحن',
      contact: 'اتصل بنا',
      signUp: 'إنشاء حساب',
      memberSpace: 'فضاء الأعضاء',
    },
    subNav: {
      pricing: 'الأسعار',
      faq: 'الأسئلة الشائعة',
      blog: 'المدونة',
      admin: 'الإدارة',
      cart: 'السلة',
      privacy: 'الخصوصية',
    },
    hero: {
      kicker: 'بيوكرى · شتوكة أيت باها · المغرب وأوروبا',
      title: 'استثمر في الفلاحة المغربية مع طرف ثالث موثوق ومعتمد.',
      subtitle:
        'تجمع AGRINEX المستثمرين المغاربة والأوروبيين وحاملي المشاريع والتقنيين وموردي المدخلات والناقلين داخل منظومة مدققة وشفافة وبدون وسطاء غير رسميين.',
      ctaPrimary: 'أنشئ ملفي واستثمر',
      ctaSecondary: 'استكشف خريطة بيوكرى',
      learnMore: 'كيف نحمي أموالكم',
    },
    kpis: [
      { value: '142 مليون درهم', label: 'رؤوس أموال موجهة ومؤمنة', detail: 'مشاريع مدققة بسوس ماسة' },
      { value: '100 %', label: 'تتبع قانوني وتقني', detail: 'صفر وسطاء غير رسميين' },
      { value: '4.9 / 5', label: 'تقييم Google موثق (184 مراجعة)', detail: 'مستثمرون من المغرب وأوروبا' },
      { value: '38 منطقة', label: 'بيوكرى وشتوكة وممرات التصدير', detail: 'خرائط عقارية نشطة' },
    ],
  },
} as const;
