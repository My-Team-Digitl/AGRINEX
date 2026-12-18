import type { Language } from '../types';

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
} as const;

export function tField(lang: Language, fr: string, en: string): string {
  return lang === 'fr' ? fr : en;
}
