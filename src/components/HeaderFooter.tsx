import React, { useState } from 'react';
import { Menu, X, MapPin, Clock, Phone, Mail, Shield, MessageCircle, Globe, ShoppingBag } from 'lucide-react';
import { AgrinexLogo } from './Logo';
import type { Language, PageId } from '../types';
import { copy } from '../utils/i18n';
import { dispatchTransactionalEmail } from '../utils/exports';

export function TopHeader({
  lang,
  currentPage,
  onNavigate,
  isSignedIn,
}: {
  lang: Language;
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  isSignedIn: boolean;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = copy[lang];

  const navItems: { id: PageId; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'services', label: t.nav.services },
    { id: 'catalog', label: t.nav.catalog },
    { id: 'about', label: t.nav.about },
    { id: 'contact', label: t.nav.contact },
  ];

  const go = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F8F7F2]/95 backdrop-blur-sm border-b border-[#C49A6C]/30">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand mark only */}
        <button
          onClick={() => go('home')}
          className="whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D2537] rounded-md"
          aria-label="AGRINEX Accueil"
        >
          <AgrinexLogo size={32} />
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Navigation principale">
          {navItems.map((item) => {
            const active =
              currentPage === item.id || (item.id === 'catalog' && currentPage === 'product');
            return (
              <button
                key={item.id}
                onClick={() => go(item.id)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors pb-0.5 border-b-2 ${
                  active
                    ? 'text-[#0D2537] border-[#688B44]'
                    : 'text-[#0D2537]/75 border-transparent hover:text-[#0D2537] hover:border-[#C49A6C]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => go('member')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-sm font-medium hover:bg-[#0D2537]/90 transition-colors whitespace-nowrap shrink-0"
          >
            {isSignedIn ? t.nav.memberSpace : t.nav.signUp}
          </button>
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden p-2 rounded-lg border border-[#C49A6C]/40 text-[#0D2537]"
            aria-label="Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#C49A6C]/30 bg-[#F8F7F2] px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => go(item.id)}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#0D2537] hover:bg-white"
            >
              {item.label}
            </button>
          ))}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#C49A6C]/25">
            <button
              onClick={() => go('pricing')}
              className="px-3 py-2 rounded-lg text-xs font-medium bg-white border border-[#C49A6C]/30 text-[#0D2537]"
            >
              {t.subNav.pricing}
            </button>
            <button
              onClick={() => go('faq')}
              className="px-3 py-2 rounded-lg text-xs font-medium bg-white border border-[#C49A6C]/30 text-[#0D2537]"
            >
              {t.subNav.faq}
            </button>
            <button
              onClick={() => go('blog')}
              className="px-3 py-2 rounded-lg text-xs font-medium bg-white border border-[#C49A6C]/30 text-[#0D2537]"
            >
              {t.subNav.blog}
            </button>
            <button
              onClick={() => go('admin')}
              className="px-3 py-2 rounded-lg text-xs font-medium bg-white border border-[#C49A6C]/30 text-[#0D2537]"
            >
              {t.subNav.admin}
            </button>
          </div>
          <button
            onClick={() => go('member')}
            className="w-full py-2.5 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-sm font-medium"
          >
            {isSignedIn ? t.nav.memberSpace : t.nav.signUp}
          </button>
        </div>
      )}
    </header>
  );
}

export function UtilityRibbon({
  lang,
  onToggleLang,
  currentPage,
  onNavigate,
  cartCount,
  onOpenCart,
  isAdmin,
}: {
  lang: Language;
  onToggleLang: () => void;
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  cartCount: number;
  onOpenCart: () => void;
  isAdmin: boolean;
}) {
  const t = copy[lang];
  const secondaryLinks: { id: PageId; label: string }[] = [
    { id: 'pricing', label: t.subNav.pricing },
    { id: 'faq', label: t.subNav.faq },
    { id: 'blog', label: t.subNav.blog },
    { id: 'admin', label: isAdmin ? `${t.subNav.admin} · Accès` : t.subNav.admin },
  ];

  return (
    <div className="bg-white border-b border-[#C49A6C]/25">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-4 overflow-x-auto">
          {secondaryLinks.map((lnk) => (
            <button
              key={lnk.id}
              onClick={() => onNavigate(lnk.id)}
              className={`whitespace-nowrap shrink-0 font-medium transition-colors ${
                currentPage === lnk.id
                  ? 'text-[#688B44]'
                  : 'text-[#0D2537]/70 hover:text-[#0D2537]'
              }`}
            >
              {lnk.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-[#C49A6C]/35 text-[#0D2537] font-medium hover:bg-[#F8F7F2] transition-colors whitespace-nowrap shrink-0"
          >
            <Globe className="w-3.5 h-3.5 text-[#688B44]" />
            <span>{lang === 'fr' ? 'FR / EN' : 'EN / FR'}</span>
          </button>

          <button
            onClick={onOpenCart}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#F2C94C] text-[#0D2537] font-semibold hover:bg-[#F2C94C]/90 transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>
              {t.subNav.cart} ({cartCount})
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function Footer({
  lang,
  onNavigate,
}: {
  lang: Language;
  onNavigate: (page: PageId) => void;
}) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    await dispatchTransactionalEmail(
      'newsletter',
      newsletterEmail.trim(),
      'Inscription Newsletter AGRINEX',
      `Nouvel abonné newsletter: ${newsletterEmail.trim()}`
    );
    setNewsletterDone(true);
    setNewsletterEmail('');
  };

  return (
    <footer className="bg-[#0D2537] text-[#F8F7F2] border-t border-[#C49A6C]/25 mt-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Col 1: Brand & Address */}
        <div className="space-y-4">
          <AgrinexLogo dark size={32} />
          <p className="text-xs font-medium text-[#F2C94C]">Easy to Invest. Safe to Grow.</p>
          <p className="text-sm text-[#F8F7F2]/75 leading-relaxed">
            {lang === 'fr'
              ? 'Tiers de confiance institutionnel reliant investisseurs Maroc & Europe, porteurs de projets, techniciens et logistique à Biougra et Chtouka-Aït Baha.'
              : 'Institutional third-party partner connecting Morocco & EU investors, audited agricultural estates, technicians, and cold-chain logistics.'}
          </p>
          <div className="space-y-2 text-xs text-[#F8F7F2]/80 pt-1">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#F2C94C] shrink-0 mt-0.5" />
              <span>Avenue Mohammed V, Quartier Administratif, 87200 Biougra, Chtouka-Aït Baha, Maroc</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#F2C94C] shrink-0" />
              <span>
                {lang === 'fr'
                  ? 'Lun – Ven : 08h30 – 18h00 · Sam : 09h00 – 13h00'
                  : 'Mon – Fri: 08:30 – 18:00 · Sat: 09:00 – 13:00'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#F2C94C] shrink-0" />
              <span>+212 5 28 81 00 00 · WhatsApp +212 6 00 00 00 00</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#F2C94C] shrink-0" />
              <span>jihaneelbakkali1994@gmail.com</span>
            </div>
          </div>
        </div>

        {/* Col 2: Navigation & Guides */}
        <div>
          <h3 className="text-sm font-semibold text-[#F2C94C] mb-4">
            {lang === 'fr' ? 'Navigation Plateforme' : 'Platform Navigation'}
          </h3>
          <ul className="space-y-2.5 text-sm text-[#F8F7F2]/80">
            {[
              { id: 'home' as PageId, fr: 'Accueil & Carte Biougra', en: 'Home & Biougra Map' },
              { id: 'services' as PageId, fr: 'Services & Réunions', en: 'Services & Meetings' },
              { id: 'catalog' as PageId, fr: 'Catalogue Intrants & Études', en: 'Marketplace & Studies' },
              { id: 'pricing' as PageId, fr: 'Tarifs & Commissions', en: 'Pricing & Fees' },
              { id: 'about' as PageId, fr: 'À propos & Études de cas', en: 'About & Case Studies' },
              { id: 'blog' as PageId, fr: 'Blog Agritech', en: 'Agritech Insights' },
              { id: 'faq' as PageId, fr: 'Questions Fréquentes (FAQ)', en: 'FAQ' },
              { id: 'member' as PageId, fr: 'Inscription Multi-Profils', en: 'Multi-Profile Sign Up' },
            ].map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => {
                    onNavigate(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#F2C94C] transition-colors text-left"
                >
                  {lang === 'fr' ? item.fr : item.en}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 3: Privacy & Legal */}
        <div>
          <h3 className="text-sm font-semibold text-[#F2C94C] mb-4">
            {lang === 'fr' ? 'Confidentialité & Légal' : 'Privacy & Legal'}
          </h3>
          <div className="p-3.5 rounded-lg bg-white/5 border border-white/10 space-y-2.5 text-xs text-[#F8F7F2]/80 mb-4">
            <div className="flex items-center gap-2 font-semibold text-[#F8F7F2]">
              <Shield className="w-4 h-4 text-[#688B44]" />
              <span>
                {lang === 'fr'
                  ? 'Protection des Données Personnelles'
                  : 'Privacy of Personal Information'}
              </span>
            </div>
            <p className="leading-relaxed">
              {lang === 'fr'
                ? 'Vos pièces d’identité (CIN, Passeport, Carte Grise, Permis) sont chiffrées, isolées et utilisées exclusivement pour la vérification de conformité (Loi 09-08 Maroc & RGPD UE).'
                : 'Your identity and vehicle documents (ID, Passport, Registration, License) are isolated and strictly used for compliance verification (Morocco Law 09-08 & EU GDPR).'}
            </p>
            <button
              onClick={() => {
                onNavigate('privacy');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-[#F2C94C] underline hover:opacity-85"
            >
              {lang === 'fr'
                ? 'Lire la politique complète & mentions légales'
                : 'Read full privacy policy & legal notice'}
            </button>
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            <a
              href="https://wa.me/212600000000?text=Bonjour%20AGRINEX%20Biougra"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#688B44] text-white font-medium hover:bg-[#688B44]/90 transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp Direct
            </a>
            <a
              href="https://www.linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-md border border-white/20 hover:border-[#F2C94C] transition-colors"
            >
              LinkedIn
            </a>
          </div>
        </div>

        {/* Col 4: Newsletter */}
        <div>
          <h3 className="text-sm font-semibold text-[#F2C94C] mb-4">
            {lang === 'fr' ? 'Bulletin Opportunités Biougra' : 'Biougra Opportunities Brief'}
          </h3>
          <p className="text-xs text-[#F8F7F2]/75 leading-relaxed mb-4">
            {lang === 'fr'
              ? 'Recevez chaque mois les nouveaux projets audités à Chtouka-Aït Baha et les analyses de rentabilité export.'
              : 'Receive monthly audited projects in Chtouka-Ait Baha and export profitability briefs.'}
          </p>
          <form onSubmit={handleNewsletter} className="space-y-2.5">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder={lang === 'fr' ? 'Votre email professionnel' : 'Your business email'}
              className="w-full px-3 py-2.5 rounded-lg bg-white/10 border border-white/20 text-sm text-[#F8F7F2] placeholder:text-[#F8F7F2]/50 focus:outline-none focus:border-[#F2C94C]"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#F2C94C] text-[#0D2537] text-sm font-semibold hover:bg-[#F2C94C]/90 transition-colors"
            >
              {lang === 'fr' ? 'S’abonner à la veille' : 'Subscribe to Brief'}
            </button>
          </form>
          {newsletterDone && (
            <p className="text-xs text-[#F2C94C] mt-2">
              {lang === 'fr'
                ? 'Inscription enregistrée. Notification transmise.'
                : 'Subscription recorded. Notification sent.'}
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-white/10 py-5 px-4 sm:px-6 text-xs text-[#F8F7F2]/60">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>© {new Date().getFullYear()} AGRINEX — Biougra · Chtouka-Aït Baha · Morocco.</span>
          <div className="flex items-center gap-4">
            <button onClick={() => onNavigate('privacy')} className="hover:text-[#F8F7F2]">
              {lang === 'fr' ? 'Mentions légales & RGPD' : 'Legal & Privacy'}
            </button>
            <button onClick={() => onNavigate('contact')} className="hover:text-[#F8F7F2]">
              {lang === 'fr' ? 'Support B2B' : 'B2B Support'}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
