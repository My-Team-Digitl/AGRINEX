import React, { useState } from 'react';
import { Menu, X, MapPin, Clock, Phone, Mail, Shield, MessageCircle, Globe, ShoppingBag } from 'lucide-react';
import { AgrinexLogo } from './Logo';
import type { Language, PageId } from '../types';
import { LANGUAGES, copy, pick } from '../utils/i18n';
import { dispatchTransactionalEmail } from '../utils/exports';

export function TopHeader({
  lang,
  onChangeLang,
  currentPage,
  onNavigate,
  isSignedIn,
  isAdmin,
}: {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  isSignedIn: boolean;
  isAdmin?: boolean;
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
          aria-label={pick(lang, 'AGRINEX Accueil', 'AGRINEX Home', 'AGRINEX الرئيسية')}
        >
          <AgrinexLogo size={32} />
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          className="hidden md:flex items-center gap-6"
          aria-label={pick(lang, 'Navigation principale', 'Main navigation', 'التنقل الرئيسي')}
        >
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
            aria-label={pick(lang, 'Menu', 'Menu', 'القائمة')}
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
              className="block w-full text-start px-3 py-2.5 rounded-lg text-sm font-medium text-[#0D2537] hover:bg-white"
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
            {isAdmin && (
              <button
                onClick={() => go('admin')}
                className="px-3 py-2 rounded-lg text-xs font-medium bg-white border border-[#C49A6C]/30 text-[#0D2537]"
              >
                {t.subNav.admin}
              </button>
            )}
          </div>
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#C49A6C]/25">
            <span className="text-xs font-medium text-[#0D2537]/70">
              {pick(lang, 'Langue', 'Language', 'اللغة')}
            </span>
            <div
              className="inline-flex items-center rounded-md border border-[#C49A6C]/35 text-[#0D2537] font-medium overflow-hidden shrink-0"
              role="group"
              aria-label={pick(lang, 'Choisir la langue', 'Choose language', 'اختر اللغة')}
            >
              {LANGUAGES.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => onChangeLang(l.id)}
                  aria-pressed={lang === l.id}
                  title={l.native}
                  className={`px-3 py-1.5 text-xs transition-colors whitespace-nowrap ${
                    lang === l.id
                      ? 'bg-[#0D2537] text-[#F8F7F2] font-semibold'
                      : 'hover:bg-white text-[#0D2537]/75'
                  }`}
                >
                  {l.short}
                </button>
              ))}
            </div>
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
  onChangeLang,
  currentPage,
  onNavigate,
  cartCount,
  onOpenCart,
  isAdmin,
}: {
  lang: Language;
  onChangeLang: (lang: Language) => void;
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
    ...(isAdmin
      ? [
          {
            id: 'admin' as PageId,
            label: `${t.subNav.admin} · ${pick(lang, 'Accès', 'Access', 'دخول')}`,
          },
        ]
      : []),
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
          <div
            className="inline-flex items-center rounded-md border border-[#C49A6C]/35 text-[#0D2537] font-medium overflow-hidden shrink-0"
            role="group"
            aria-label={pick(lang, 'Choisir la langue', 'Choose language', 'اختر اللغة')}
          >
            <span className="px-2 py-1 bg-[#F8F7F2] text-[#688B44]" aria-hidden="true">
              <Globe className="w-3.5 h-3.5" />
            </span>
            {LANGUAGES.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => onChangeLang(l.id)}
                aria-pressed={lang === l.id}
                title={l.native}
                className={`px-2 py-1 transition-colors whitespace-nowrap ${
                  lang === l.id
                    ? 'bg-[#0D2537] text-[#F8F7F2] font-semibold'
                    : 'hover:bg-[#F8F7F2] text-[#0D2537]/75'
                }`}
              >
                {l.short}
              </button>
            ))}
          </div>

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
      pick(
        lang,
        'Inscription Newsletter AGRINEX',
        'AGRINEX Newsletter Subscription',
        'الاشتراك في نشرة AGRINEX'
      ),
      pick(
        lang,
        `Nouvel abonné newsletter: ${newsletterEmail.trim()}`,
        `New newsletter subscriber: ${newsletterEmail.trim()}`,
        `مشترك جديد في النشرة: ${newsletterEmail.trim()}`
      )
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
            {pick(lang, 'Tiers de confiance institutionnel reliant investisseurs Maroc & Europe, porteurs de projets, techniciens et logistique à Biougra et Chtouka-Aït Baha.', 'Institutional third-party partner connecting Morocco & EU investors, audited agricultural estates, technicians, and cold-chain logistics.', 'طرف ثالث مؤسسي موثوق يربط المستثمرين من المغرب وأوروبا وحاملي المشاريع والتقنيين واللوجستيك في بيوكرى وشتوكة أيت باها.')}
          </p>
          <div className="space-y-2 text-xs text-[#F8F7F2]/80 pt-1">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#F2C94C] shrink-0 mt-0.5" />
              <span>
                {pick(
                  lang,
                  'Avenue Mohammed V, Quartier Administratif, 87200 Biougra, Chtouka-Aït Baha, Maroc',
                  'Avenue Mohammed V, Administrative District, 87200 Biougra, Chtouka-Ait Baha, Morocco',
                  'شارع محمد الخامس، الحي الإداري، 87200 بيوكرى، شتوكة أيت باها، المغرب'
                )}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#F2C94C] shrink-0" />
              <span>
                {pick(lang, 'Lun – Ven : 08h30 – 18h00 · Sam : 09h00 – 13h00', 'Mon – Fri: 08:30 – 18:00 · Sat: 09:00 – 13:00', 'الإثنين – الجمعة: 08:30 – 18:00 · السبت: 09:00 – 13:00')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#F2C94C] shrink-0" />
              <span>+212 5 28 81 00 00 · WhatsApp +212 6 00 00 00 00</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#F2C94C] shrink-0" />
              <span>Agrinex.support1@gmail.com</span>
            </div>
          </div>
        </div>

        {/* Col 2: Navigation & Guides */}
        <div>
          <h3 className="text-sm font-semibold text-[#F2C94C] mb-4">
            {pick(lang, 'Navigation Plateforme', 'Platform Navigation', 'التنقل في المنصة')}
          </h3>
          <ul className="space-y-2.5 text-sm text-[#F8F7F2]/80">
            {[
              { id: 'home' as PageId, fr: 'Accueil & Carte Biougra', en: 'Home & Biougra Map', ar: 'الرئيسية وخريطة بيوكرى' },
              { id: 'services' as PageId, fr: 'Services & Réunions', en: 'Services & Meetings', ar: 'الخدمات والاجتماعات' },
              { id: 'catalog' as PageId, fr: 'Catalogue Intrants & Études', en: 'Marketplace & Studies', ar: 'الكتالوج والدراسات' },
              { id: 'pricing' as PageId, fr: 'Tarifs & Commissions', en: 'Pricing & Fees', ar: 'الأسعار والعمولات' },
              { id: 'about' as PageId, fr: 'À propos & Études de cas', en: 'About & Case Studies', ar: 'من نحن ودراسات الحالة' },
              { id: 'blog' as PageId, fr: 'Blog Agritech', en: 'Agritech Insights', ar: 'مدونة التكنولوجيا الفلاحية' },
              { id: 'faq' as PageId, fr: 'Questions Fréquentes (FAQ)', en: 'FAQ', ar: 'الأسئلة الشائعة' },
              { id: 'member' as PageId, fr: 'Inscription Multi-Profils', en: 'Multi-Profile Sign Up', ar: 'التسجيل متعدد الملفات' },
            ].map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => {
                    onNavigate(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#F2C94C] transition-colors text-start"
                >
                  {pick(lang, item.fr, item.en, item.ar)}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 3: Privacy & Legal */}
        <div>
          <h3 className="text-sm font-semibold text-[#F2C94C] mb-4">
            {pick(lang, 'Confidentialité & Légal', 'Privacy & Legal', 'الخصوصية والقانوني')}
          </h3>
          <div className="p-3.5 rounded-lg bg-white/5 border border-white/10 space-y-2.5 text-xs text-[#F8F7F2]/80 mb-4">
            <div className="flex items-center gap-2 font-semibold text-[#F8F7F2]">
              <Shield className="w-4 h-4 text-[#688B44]" />
              <span>
                {pick(lang, 'Protection des Données Personnelles', 'Privacy of Personal Information', 'حماية البيانات الشخصية')}
              </span>
            </div>
            <p className="leading-relaxed">
              {pick(lang, 'Vos pièces d’identité (CIN, Passeport, Carte Grise, Permis) sont chiffrées, isolées et utilisées exclusivement pour la vérification de conformité (Loi 09-08 Maroc & RGPD UE).', 'Your identity and vehicle documents (ID, Passport, Registration, License) are isolated and strictly used for compliance verification (Morocco Law 09-08 & EU GDPR).', 'وثائق هويتك (البطاقة الوطنية، جواز السفر، البطاقة الرمادية، رخصة السياقة) مشفرة ومعزولة وتُستخدم حصرياً للتحقق من المطابقة (القانون 09-08 المغربي واللائحة الأوروبية GDPR).')}
            </p>
            <button
              onClick={() => {
                onNavigate('privacy');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-[#F2C94C] underline hover:opacity-85"
            >
              {pick(lang, 'Lire la politique complète & mentions légales', 'Read full privacy policy & legal notice', 'اقرأ السياسة الكاملة والإشعارات القانونية')}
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
            {pick(lang, 'Bulletin Opportunités Biougra', 'Biougra Opportunities Brief', 'نشرة فرص بيوكرى')}
          </h3>
          <p className="text-xs text-[#F8F7F2]/75 leading-relaxed mb-4">
            {pick(lang, 'Recevez chaque mois les nouveaux projets audités à Chtouka-Aït Baha et les analyses de rentabilité export.', 'Receive monthly audited projects in Chtouka-Ait Baha and export profitability briefs.', 'تلقَّ شهرياً المشاريع المدققة الجديدة في شتوكة أيت باها وتحليلات مردودية التصدير.')}
          </p>
          <form onSubmit={handleNewsletter} className="space-y-2.5">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder={pick(lang, 'Votre email professionnel', 'Your business email', 'بريدك المهني')}
              className="w-full px-3 py-2.5 rounded-lg bg-white/10 border border-white/20 text-sm text-[#F8F7F2] placeholder:text-[#F8F7F2]/50 focus:outline-none focus:border-[#F2C94C]"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#F2C94C] text-[#0D2537] text-sm font-semibold hover:bg-[#F2C94C]/90 transition-colors"
            >
              {pick(lang, 'S’abonner à la veille', 'Subscribe to Brief', 'اشترك في النشرة')}
            </button>
          </form>
          {newsletterDone && (
            <p className="text-xs text-[#F2C94C] mt-2">
              {pick(lang, 'Inscription enregistrée. Notification transmise.', 'Subscription recorded. Notification sent.', 'تم تسجيل الاشتراك. تم إرسال الإشعار.')}
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-white/10 py-5 px-4 sm:px-6 text-xs text-[#F8F7F2]/60">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>© {new Date().getFullYear()} AGRINEX — Biougra · Chtouka-Aït Baha · Morocco.</span>
          <div className="flex items-center gap-4">
            <button onClick={() => onNavigate('privacy')} className="hover:text-[#F8F7F2]">
              {pick(lang, 'Mentions légales & RGPD', 'Legal & Privacy', 'الإشعارات القانونية وGDPR')}
            </button>
            <button onClick={() => onNavigate('contact')} className="hover:text-[#F8F7F2]">
              {pick(lang, 'Support B2B', 'B2B Support', 'دعم B2B')}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
