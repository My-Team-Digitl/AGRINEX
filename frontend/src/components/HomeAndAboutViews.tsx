import React, { useState } from 'react';
import {
  ShieldCheck,
  MapPin,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Star,
  Award,
  CheckCircle2,
  Info,
  X,
  Calendar,
} from 'lucide-react';
import type { AgriProject, Language, PageId, Product } from '../types';
import {
  CASE_STUDIES,
  IMG_ADVISOR,
  IMG_HERO,
  LOCATIONS,
  TESTIMONIALS,
  locLabel,
} from '../data/seedData';
import { copy, pick, productCategoryLabel, tField } from '../utils/i18n';
import { InvestmentMap } from './InvestmentMap';

export function HomeView({
  lang,
  projects,
  products,
  onNavigate,
  onSelectProduct,
  onBookMeeting,
}: {
  lang: Language;
  projects: AgriProject[];
  products: Product[];
  onNavigate: (page: PageId) => void;
  onSelectProduct: (product: Product) => void;
  onBookMeeting: (targetParty: string, location: string) => void;
}) {
  const t = copy[lang];
  const [locFilter, setLocFilter] = useState('Toutes les zones');
  const [catFilter, setCatFilter] = useState('all');
  const [budgetFilter, setBudgetFilter] = useState('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    projects[0]?.id ?? null
  );
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [showGuaranteeModal, setShowGuaranteeModal] = useState(false);

  const projectCategories = ['all', ...Array.from(new Set(projects.map((p) => p.category)))];
  const categoryLabel = (c: string) => {
    if (c === 'all') return pick(lang, 'Toutes les filières', 'All sectors', 'جميع القطاعات');
    const found = projects.find((p) => p.category === c);
    return tField(lang, c, c, found?.categoryAr);
  };

  const filteredProjects = projects.filter((p) => {
    if (locFilter !== 'Toutes les zones' && p.location !== locFilter) return false;
    if (catFilter !== 'all' && p.category !== catFilter) return false;
    if (budgetFilter === 'under500' && p.minBudgetMad >= 500000) return false;
    if (budgetFilter === '500to1m' && (p.minBudgetMad < 500000 || p.minBudgetMad > 1000000))
      return false;
    if (budgetFilter === 'over1m' && p.minBudgetMad <= 1000000) return false;
    return true;
  });

  const featuredProducts = products.slice(0, 4);

  return (
    <div className="space-y-20">
      {/* 1. Hero Section */}
      <section className="pt-8 sm:pt-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between py-2">
              <div className="space-y-5">
                <p className="text-xs font-medium text-[#688B44] tracking-wide">
                  {t.hero.kicker}
                </p>
                <h1
                  className="font-bold text-[#0D2537] tracking-tight leading-[1.08]"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.35rem)' }}
                >
                  {t.hero.title}
                </h1>
                <p className="text-base text-[#0D2537]/80 leading-relaxed max-w-xl">
                  {t.hero.subtitle}
                </p>
              </div>

              <div className="pt-8 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => onNavigate('member')}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-sm font-semibold hover:bg-[#0D2537]/90 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{t.hero.ctaPrimary}</span>
                    <ArrowRight className="w-4 h-4 text-[#F2C94C]" />
                  </button>
                  <a
                    href="#carte-biougra"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white border border-[#C49A6C]/45 text-[#0D2537] text-sm font-medium hover:bg-[#F8F7F2] transition-colors whitespace-nowrap shrink-0"
                  >
                    <MapPin className="w-4 h-4 text-[#688B44]" />
                    <span>{t.hero.ctaSecondary}</span>
                  </a>
                </div>

                <button
                  onClick={() => setShowGuaranteeModal(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#688B44] hover:text-[#0D2537] transition-colors"
                >
                  <Info className="w-3.5 h-3.5" />
                  <span>{t.hero.learnMore}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] lg:min-h-[420px] rounded-xl overflow-hidden border border-[#C49A6C]/35 bg-[#0D2537]/10">
                <img
                  src={IMG_HERO}
                  alt={pick(lang, 'Serres agricoles modernes à Biougra, Chtouka-Aït Baha', 'Modern agricultural greenhouses in Biougra, Chtouka-Ait Baha', 'دفيئات فلاحية عصرية ببيوكرى، شتوكة أيت باها')}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#0D2537]/90 via-[#0D2537]/45 to-transparent text-[#F8F7F2]">
                  <p className="text-xs font-medium text-[#F2C94C]">{t.slogan}</p>
                  <p className="text-sm font-medium mt-0.5">
                    {pick(lang, 'Plaine de Chtouka-Aït Baha · Bassin horticole raccordé au dessalement', 'Chtouka-Ait Baha Plain · Desalination-backed export horticulture', 'سهل شتوكة أيت باها · حوض بستني مرتبط بمحطة تحلية المياه')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Full-Width KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            {t.kpis.map((kpi, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#C49A6C]/30 rounded-xl p-5 flex flex-col justify-between"
              >
                <span className="text-2xl font-bold text-[#0D2537] tabular-nums">{kpi.value}</span>
                <div className="mt-2">
                  <p className="text-sm font-medium text-[#0D2537]">{kpi.label}</p>
                  <p className="text-xs text-[#0D2537]/60 mt-0.5">{kpi.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Institutional Guarantee Mechanism (4 numbered pillars) */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#688B44] mb-1">
              {pick(lang, 'Architecture Tiers de Confiance', 'Third-Party Trust Architecture', 'هيكلة الطرف الثالث الموثوق')}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0D2537]">
              {pick(lang, 'Comment AGRINEX remplace l’intermédiation informelle', 'How AGRINEX replaces informal brokerage', 'كيف تعوض AGRINEX الوساطة غير الرسمية')}
            </h2>
          </div>
          <button
            onClick={() => onNavigate('services')}
            className="text-sm font-semibold text-[#0D2537] hover:text-[#688B44] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <span>{pick(lang, 'Voir nos services complets', 'Explore full services', 'اطّلع على خدماتنا الكاملة')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              num: '01.',
              titleFr: 'Audit & Vérification Foncière',
              titleEn: 'Land & Financial Due Diligence',
              titleAr: 'التدقيق والتحقق العقاري',
              descFr:
                'Contrôle des titres de propriété, accès hydrique (forages/dessalement), étude de sol et validation de rentabilité réelle avant mise en ligne.',
              descEn:
                'Verification of land titles, water rights (boreholes/desalination), soil analysis, and realistic yield modeling before listing.',
              descAr:
                'مراقبة عقود الملكية والحق في المياه (الآبار/تحلية المياه) ودراسة التربة والتحقق من المردودية الحقيقية قبل النشر.',
            },
            {
              num: '02.',
              titleFr: 'Paperasse & Conformité Juridique',
              titleEn: 'Legal Filings & Paperwork',
              titleAr: 'الوثائق والامتثال القانوني',
              descFr:
                'Gestion centralisée des contrats bilingues, procurations notariées, statuts de société, cartes grises transport et pièces d’identité vérifiées.',
              descEn:
                'Centralized management of bilingual contracts, notarized mandates, corporate filings, carrier registrations, and verified stakeholder IDs.',
              descAr:
                'تدبير مركزي للعقود ثنائية اللغة والوكالات الموثقة والنظام الأساسي للشركات والبطاقات الرمادية للنقل ووثائق الهوية الموثقة.',
            },
            {
              num: '03.',
              titleFr: 'Mise en Relation Tripartite',
              titleEn: 'Moderated Tripartite Meetings',
              titleAr: 'الربط الثلاثي بين الأطراف',
              descFr:
                'Chaque rencontre entre investisseur, porteur de projet, technicien ou transporteur est préparée et encadrée par un conseiller AGRINEX.',
              descEn:
                'Every meeting between investor, project owner, technician, or carrier is structured and moderated by an AGRINEX advisor.',
              descAr:
                'كل لقاء بين المستثمر وحامل المشروع والتقني أو الناقل يُحضَّر ويُؤطَّر من طرف مستشار AGRINEX.',
            },
            {
              num: '04.',
              titleFr: 'Traçabilité & Intrants Certifiés',
              titleEn: 'Traceability & Certified Inputs',
              titleAr: 'التتبع والمدخلات المعتمدة',
              descFr:
                'Approvisionnement transparent en engrais, semences et équipements avec paiement à la livraison et rapports mensuels datés.',
              descEn:
                'Transparent sourcing of fertilizers, seeds, and irrigation gear with Cash on Delivery and geo-dated monthly reports.',
              descAr:
                'توريد شفاف للأسمدة والبذور والتجهيزات مع الدفع عند التسليم وتقارير شهرية مؤرخة.',
            },
          ].map((step) => (
            <div
              key={step.num}
              className="bg-white border border-[#C49A6C]/30 rounded-xl p-6 space-y-3"
            >
              <span className="text-sm font-mono font-semibold text-[#688B44]">{step.num}</span>
              <h3 className="text-lg font-semibold text-[#0D2537]">
                {tField(lang, step.titleFr, step.titleEn, step.titleAr)}
              </h3>
              <p className="text-sm text-[#0D2537]/75 leading-relaxed">
                {tField(lang, step.descFr, step.descEn, step.descAr)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Interactive Google Map & Filtered Investment Zones (Biougra / Chtouka) */}
      <section id="carte-biougra" className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="bg-white border border-[#C49A6C]/35 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#688B44] mb-1">
                {pick(lang, 'Cartographie Interactive · Biougra & Chtouka-Aït Baha', 'Interactive Geospatial Map · Biougra & Chtouka-Ait Baha', 'خرائط تفاعلية · بيوكرى وشتوكة أيت باها')}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0D2537]">
                {pick(lang, 'Opportunités d’investissement auditées sur le terrain', 'Field-audited agricultural investment opportunities', 'فرص استثمارية مدققة ميدانياً')}
              </h2>
            </div>
            <button
              onClick={() => onNavigate('services')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#688B44] text-white text-xs font-semibold hover:bg-[#688B44]/90 transition-colors whitespace-nowrap shrink-0"
            >
              <Calendar className="w-4 h-4" />
              <span>
                {pick(lang, 'Planifier une réunion tripartite', 'Schedule Tripartite Meeting', 'جدولة اجتماع ثلاثي الأطراف')}
              </span>
            </button>
          </div>

          {/* Filters: Localisation / Catégorie / Budget */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[#C49A6C]/20">
            <div>
              <label className="block text-xs font-medium text-[#0D2537]/70 mb-1.5">
                {pick(lang, 'Filtrer par localisation', 'Filter by location', 'تصفية حسب الموقع')}
              </label>
              <select
                value={locFilter}
                onChange={(e) => setLocFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm text-[#0D2537] focus:outline-none focus:border-[#0D2537]"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc} value={loc}>
                    {locLabel(loc, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0D2537]/70 mb-1.5">
                {pick(lang, 'Filtrer par filière / catégorie', 'Filter by category', 'تصفية حسب القطاع / الفئة')}
              </label>
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm text-[#0D2537] focus:outline-none focus:border-[#0D2537]"
              >
                {projectCategories.map((c) => (
                  <option key={c} value={c}>
                    {categoryLabel(c)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#0D2537]/70 mb-1.5">
                {pick(lang, 'Budget d’investissement (MAD)', 'Investment Budget (MAD)', 'ميزانية الاستثمار (درهم)')}
              </label>
              <select
                value={budgetFilter}
                onChange={(e) => setBudgetFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm text-[#0D2537] focus:outline-none focus:border-[#0D2537]"
              >
                <option value="all">{pick(lang, 'Tous les budgets', 'All budgets', 'جميع الميزانيات')}</option>
                <option value="under500">{pick(lang, '< 500 000 MAD', '< 500,000 MAD', '< 500 000 درهم')}</option>
                <option value="500to1m">{pick(lang, '500 000 – 1 000 000 MAD', '500,000 – 1,000,000 MAD', '500 000 – 1 000 000 درهم')}</option>
                <option value="over1m">{pick(lang, '> 1 000 000 MAD', '> 1,000,000 MAD', '> 1 000 000 درهم')}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              <InvestmentMap
                projects={filteredProjects}
                lang={lang}
                selectedProjectId={selectedProjectId}
                onSelectProjectId={setSelectedProjectId}
                onBookMeeting={onBookMeeting}
              />
            </div>

            <div className="lg:col-span-5 space-y-3 max-h-[460px] overflow-y-auto pe-1">
              {filteredProjects.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-[#C49A6C]/50 text-center text-sm text-[#0D2537]/70">
                  {pick(lang, 'Aucun projet ne correspond à ces critères. Réinitialisez un filtre.', 'No projects match these criteria. Reset a filter.', 'لا يوجد أي مشروع يطابق هذه المعايير. أعد تعيين أحد الفلاتر.')}
                </div>
              ) : (
                filteredProjects.map((proj) => {
                  const active = proj.id === selectedProjectId;
                  return (
                    <div
                      key={proj.id}
                      onClick={() => setSelectedProjectId(proj.id)}
                      className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                        active
                          ? 'bg-[#F8F7F2] border-[#0D2537]'
                          : 'bg-white border-[#C49A6C]/30 hover:border-[#0D2537]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-[#688B44] font-medium mb-1">
                        <span>
                          {locLabel(proj.location, lang)} · {tField(lang, proj.category, proj.category, proj.categoryAr)}
                        </span>
                        <span className="tabular-nums text-[#0D2537]/70">{proj.hectares}</span>
                      </div>
                      <h3 className="text-sm font-semibold text-[#0D2537] mb-1">
                        {tField(lang, proj.titleFr, proj.titleEn, proj.titleAr)}
                      </h3>
                      <p className="text-xs text-[#0D2537]/70 line-clamp-2 mb-3">
                        {tField(lang, proj.summaryFr, proj.summaryEn, proj.summaryAr)}
                      </p>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#C49A6C]/20 text-xs">
                        <span className="tabular-nums font-semibold text-[#0D2537]">
                          {proj.minBudgetMad.toLocaleString(pick(lang, 'fr-FR', 'en-GB', 'ar-MA'))} MAD · {proj.projectedRoi}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onBookMeeting(
                              tField(lang, proj.titleFr, proj.titleEn, proj.titleAr),
                              proj.location
                            );
                          }}
                          className="font-semibold text-[#688B44] hover:text-[#0D2537]"
                        >
                          {pick(lang, 'Demander dossier', 'Request Dossier', 'طلب الملف')}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Featured Marketplace Preview */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#688B44] mb-1">
              {pick(lang, 'Approvisionnement & Services Directs', 'Direct Sourcing & Agritech Services', 'التوريد والخدمات المباشرة')}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0D2537]">
              {pick(lang, 'Intrants, semences, transport & abonnements', 'Inputs, seeds, cold-chain transport & monitoring', 'المدخلات والبذور والنقل والاشتراكات')}
            </h2>
          </div>
          <button
            onClick={() => onNavigate('catalog')}
            className="text-sm font-semibold text-[#0D2537] hover:text-[#688B44] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <span>{pick(lang, 'Tout le catalogue', 'Full catalog', 'كامل الكتالوج')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((prod) => (
            <div
              key={prod.id}
              onClick={() => onSelectProduct(prod)}
              className="cursor-pointer bg-white border border-[#C49A6C]/30 rounded-xl overflow-hidden flex flex-col hover:-translate-y-0.5 transition-transform"
            >
              <div className="aspect-[4/3] bg-[#F8F7F2] overflow-hidden">
                <img
                  src={prod.imageUrl}
                  alt={tField(lang, prod.titleFr, prod.titleEn, prod.titleAr)}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-[11px] font-medium text-[#688B44] mb-1">
                    {productCategoryLabel(lang, prod.category)} · {locLabel(prod.location, lang)}
                  </div>
                  <h3 className="text-sm font-semibold text-[#0D2537] leading-snug">
                    {tField(lang, prod.titleFr, prod.titleEn, prod.titleAr)}
                  </h3>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#C49A6C]/20">
                  <span className="text-sm font-bold text-[#0D2537] tabular-nums">
                    {prod.priceMad.toLocaleString(pick(lang, 'fr-FR', 'en-GB', 'ar-MA'))} MAD
                  </span>
                  <span className="text-xs text-[#0D2537]/65 tabular-nums">
                    {pick(lang, `Stock: ${prod.stock}`, `Stock: ${prod.stock}`, `المخزون: ${prod.stock}`)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Social Proof: Case Studies, Google Rating, Testimonials Carousel & Certifications */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Testimonials Carousel + Google 4.9/5 */}
          <div className="lg:col-span-6 bg-[#0D2537] text-[#F8F7F2] rounded-xl p-7 sm:p-8 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <div className="flex items-center gap-1 text-[#F2C94C]">
                  {[0, 1, 2, 3, 4].map((s) => (
                    <Star key={s} className="w-4 h-4 fill-current" />
                  ))}
                  <span className="ms-2 text-sm font-bold text-[#F8F7F2] tabular-nums">4.9 / 5</span>
                </div>
                <p className="text-xs text-[#F8F7F2]/70 mt-1">
                  {pick(lang, 'Note Google vérifiée · 184 avis investisseurs & partenaires', 'Verified Google Rating · 184 investor & partner reviews', 'تقييم Google موثق · 184 مراجعة من المستثمرين والشركاء')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setTestimonialIdx((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
                  }
                  className="p-2 rounded-lg border border-white/20 hover:border-[#F2C94C] transition-colors"
                  aria-label={pick(lang, 'Témoignage précédent', 'Previous testimonial', 'الشهادة السابقة')}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setTestimonialIdx((i) => (i + 1) % TESTIMONIALS.length)}
                  className="p-2 rounded-lg border border-white/20 hover:border-[#F2C94C] transition-colors"
                  aria-label={pick(lang, 'Témoignage suivant', 'Next testimonial', 'الشهادة التالية')}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="py-6 space-y-4">
              <p className="text-base sm:text-lg leading-relaxed text-[#F8F7F2]/95">
                {tField(
                  lang,
                  TESTIMONIALS[testimonialIdx].quoteFr,
                  TESTIMONIALS[testimonialIdx].quoteEn,
                  TESTIMONIALS[testimonialIdx].quoteAr
                )}
              </p>
              <div>
                <p className="text-sm font-semibold text-[#F2C94C]">
                  {TESTIMONIALS[testimonialIdx].name}
                </p>
                <p className="text-xs text-[#F8F7F2]/70">
                  {tField(
                    lang,
                    TESTIMONIALS[testimonialIdx].roleFr,
                    TESTIMONIALS[testimonialIdx].roleEn,
                    TESTIMONIALS[testimonialIdx].roleAr
                  )}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#F8F7F2]/75">
              <span>{pick(lang, 'ONSSA Conformité', 'ONSSA Compliance', 'امتثال ONSSA')}</span>
              <span>·</span>
              <span>GlobalG.A.P. Export</span>
              <span>·</span>
              <span>{pick(lang, 'Chambre Agriculture Souss-Massa', 'Souss-Massa Chamber of Agriculture', 'غرفة الفلاحة سوس ماسة')}</span>
              <span>·</span>
              <span>{pick(lang, 'Audit ISO 9001', 'ISO 9001 Audit', 'تدقيق ISO 9001')}</span>
            </div>
          </div>

          {/* Case Study Spotlight */}
          <div className="lg:col-span-6 space-y-4">
            {CASE_STUDIES.map((cs) => (
              <div
                key={cs.id}
                className="bg-white border border-[#C49A6C]/30 rounded-xl p-5 flex flex-col sm:flex-row gap-4"
              >
                <img
                  src={cs.image}
                  alt={tField(lang, cs.titleFr, cs.titleEn, cs.titleAr)}
                  referrerPolicy="no-referrer"
                  className="w-full sm:w-36 h-32 object-cover rounded-lg shrink-0"
                />
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[#688B44] tabular-nums">
                    {tField(lang, cs.metric, cs.metricEn, cs.metricAr)}
                  </div>
                  <h3 className="text-base font-semibold text-[#0D2537]">
                    {tField(lang, cs.titleFr, cs.titleEn, cs.titleAr)}
                  </h3>
                  <p className="text-xs text-[#0D2537]/65">
                    {tField(lang, cs.investorFr, cs.investorEn, cs.investorAr)}
                  </p>
                  <p className="text-xs text-[#0D2537]/80 leading-relaxed pt-1">
                    {tField(lang, cs.afterFr, cs.afterEn, cs.afterAr)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Instructive Modal (Triggered only on user click) */}
      {showGuaranteeModal && (
        <div className="fixed inset-0 z-50 bg-[#0D2537]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#C49A6C]/40 rounded-xl max-w-lg w-full p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#688B44]">
                  {pick(lang, 'AGRINEX · Tiers de Confiance', 'AGRINEX · Trusted Third Party', 'AGRINEX · الطرف الثالث الموثوق')}
                </p>
                <h3 className="text-xl font-bold text-[#0D2537] mt-1">
                  {pick(lang, 'Notre protocole anti-risque pour investisseurs', 'Our investor risk-mitigation protocol', 'بروتوكولنا لمكافحة المخاطر لدى المستثمرين')}
                </h3>
              </div>
              <button
                onClick={() => setShowGuaranteeModal(false)}
                className="p-1.5 rounded-lg text-[#0D2537]/70 hover:bg-[#F8F7F2]"
                aria-label={pick(lang, 'Fermer', 'Close', 'إغلاق')}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ul className="space-y-3 text-sm text-[#0D2537]/80">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#688B44] shrink-0 mt-0.5" />
                <span>
                  {pick(lang, 'Vérification systématique des titres fonciers, pièces d’identité (CIN/Passeport) et statuts RC avant toute mise en relation.', 'Systematic verification of land deeds, ID/Passport credentials, and corporate registry before any introduction.', 'التحقق المنهجي من الرسوم العقارية ووثائق الهوية (البطاقة الوطنية/جواز السفر) والنظام الأساسي للسجل التجاري قبل أي ربط.')}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#688B44] shrink-0 mt-0.5" />
                <span>
                  {pick(lang, 'Centralisation de la paperasse administrative, baux agricoles et conventions de partenariat bilingues.', 'Centralized handling of administrative paperwork, agricultural leases, and bilingual partnership agreements.', 'مركزية الوثائق الإدارية والعقود الفلاحية واتفاقيات الشراكة ثنائية اللغة.')}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#688B44] shrink-0 mt-0.5" />
                <span>
                  {pick(lang, 'Traçabilité des achats d’intrants, suivi agronomique mensuel et contrôle des transporteurs (carte grise & permis vérifiés).', 'Input procurement traceability, monthly agronomic reporting, and vetted logistics carriers.', 'تتبع مشتريات المدخلات والمتابعة الفلاحية الشهرية ومراقبة الناقلين (البطاقة الرمادية ورخصة السياقة موثقتان).')}
                </span>
              </li>
            </ul>
            <div className="pt-2 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowGuaranteeModal(false);
                  onNavigate('member');
                }}
                className="px-4 py-2 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-sm font-semibold"
              >
                {pick(lang, 'Ouvrir mon dossier', 'Start my dossier', 'فتح ملفي')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AboutView({
  lang,
  onNavigate,
}: {
  lang: Language;
  onNavigate: (page: PageId) => void;
}) {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <p className="text-xs font-medium text-[#688B44]">
            {pick(lang, 'À propos d’AGRINEX · Biougra, Souss-Massa', 'About AGRINEX · Biougra, Souss-Massa', 'عن AGRINEX · بيوكرى، سوس ماسة')}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0D2537]">
            {pick(lang, 'Professionnaliser chaque maillon de l’investissement agricole au Maroc.', 'Bringing institutional rigor to every link of Moroccan agribusiness.', 'إضفاء الطابع المهني على كل حلقة من حلقات الاستثمار الفلاحي بالمغرب.')}
          </h1>
          <p className="text-base text-[#0D2537]/80 leading-relaxed">
            {pick(lang, 'Implantée au cœur de Biougra (province de Chtouka-Aït Baha), la plateforme AGRINEX est née d’un constat simple : le potentiel agricole marocain attire les capitaux nationaux, européens et de la diaspora, mais les intermédiaires informels freinent la confiance et diluent la rentabilité.', 'Headquartered in Biougra (Chtouka-Ait Baha province), AGRINEX solves a structural gap: Moroccan agriculture attracts strong domestic, European, and diaspora capital, yet informal intermediaries erode trust and profitability.', 'انبثقت منصة AGRINEX من قلب بيوكرى (إقليم شتوكة أيت باها) من ملاحظة بسيطة: الإمكانات الفلاحية المغربية تجذب رؤوس الأموال الوطنية والأوروبية وأموال الجالية، لكن الوسطاء غير الرسميين يعرقلون الثقة ويشتتون المردودية.')}
          </p>
          <p className="text-base text-[#0D2537]/80 leading-relaxed">
            {pick(lang, 'En agissant comme partenaire tiers de confiance, AGRINEX audite les projets, gère la conformité administrative et juridique, réunit techniciens qualifiés, agences de main-d’œuvre, fournisseurs d’engrais/semences et transporteurs vérifiés.', 'Acting as a neutral third-party partner, AGRINEX audits estates, manages legal paperwork, and connects qualified technicians, labor agencies, input suppliers, and vetted transporters.', 'بصفتها شريكاً ثالثاً موثوقاً، تدقق AGRINEX المشاريع وتدير الامتثال الإداري والقانوني وتجمع التقنيين المؤهلين ووكالات اليد العاملة وموردي الأسمدة/البذور والناقلين الموثقين.')}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              onClick={() => onNavigate('services')}
              className="px-5 py-2.5 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-sm font-semibold"
            >
              {pick(lang, 'Découvrir nos services', 'View our services', 'اكتشف خدماتنا')}
            </button>
            <button
              onClick={() => onNavigate('contact')}
              className="px-5 py-2.5 rounded-lg bg-white border border-[#C49A6C]/45 text-[#0D2537] text-sm font-medium"
            >
              {pick(lang, 'Rencontrer l’équipe à Biougra', 'Meet the Biougra team', 'لقاء الفريق في بيوكرى')}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-white border border-[#C49A6C]/35 rounded-xl overflow-hidden">
            <img
              src={IMG_ADVISOR}
              alt={pick(lang, 'Direction Conseil AGRINEX Biougra', 'AGRINEX Advisory Desk Biougra', 'مكتب الاستشارة AGRINEX بيوكرى')}
              referrerPolicy="no-referrer"
              className="w-full aspect-square object-cover"
            />
            <div className="p-5 border-t border-[#C49A6C]/25">
              <p className="text-sm font-semibold text-[#0D2537]">
                {pick(lang, 'Direction Structuration & Audit Terrain — Hub Biougra', 'Structuring & Field Audit Desk — Biougra Hub', 'مديرية الهيكلة والتدقيق الميداني — مركز بيوكرى')}
              </p>
              <p className="text-xs text-[#0D2537]/65 mt-1">
                {pick(lang, 'Accompagnement B2B & Investisseurs Maroc / Europe', 'B2B & Cross-Border Morocco / Europe Advisory', 'مواكبة B2B والمستثمرين المغرب / أوروبا')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Certifications & Partner Ecosystems */}
      <div className="bg-white border border-[#C49A6C]/35 rounded-xl p-7">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#0D2537] mb-5">
          <Award className="w-5 h-5 text-[#688B44]" />
          <span>
            {pick(lang, 'Référentiels, Certifications & Écosystème Partenaire', 'Standards, Certifications & Partner Ecosystem', 'المرجعيات والشهادات ومنظومة الشركاء')}
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: pick(lang, 'ONSSA & Maroc Taswiq', 'ONSSA & Maroc Taswiq', 'ONSSA وMaroc Taswiq'),
              desc: pick(
                lang,
                'Traçabilité phytosanitaire & intrants homologués',
                'Phytosanitary traceability & approved inputs',
                'التتبع الصحي النباتي والمدخلات المرخصة'
              ),
            },
            {
              title: 'GlobalG.A.P. Export',
              desc: pick(
                lang,
                'Conformité des serres vers les centrales d’achat UE',
                'Greenhouse compliance for EU retail procurement',
                'مطابقة الدفيئات لمراكز الشراء الأوروبية'
              ),
            },
            {
              title: pick(lang, 'Chambre d’Agriculture', 'Chamber of Agriculture', 'غرفة الفلاحة'),
              desc: pick(
                lang,
                'Ancrage territorial Souss-Massa & Chtouka-Aït Baha',
                'Souss-Massa & Chtouka-Ait Baha local anchoring',
                'التجذر الترابي بسوس ماسة وشتوكة أيت باها'
              ),
            },
            {
              title: pick(lang, 'Conformité Loi 09-08 & RGPD', 'Law 09-08 & GDPR Compliance', 'الامتثال للقانون 09-08 وGDPR'),
              desc: pick(
                lang,
                'Protection stricte des dossiers investisseurs',
                'Strict protection of investor files',
                'حماية صارمة لملفات المستثمرين'
              ),
            },
          ].map((cert) => (
            <div key={cert.title} className="p-4 rounded-lg bg-[#F8F7F2] border border-[#C49A6C]/25">
              <ShieldCheck className="w-4 h-4 text-[#688B44] mb-2" />
              <p className="text-sm font-semibold text-[#0D2537]">{cert.title}</p>
              <p className="text-xs text-[#0D2537]/70 mt-1">{cert.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
