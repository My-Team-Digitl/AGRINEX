import type { AgriProject, Article, Language, Product } from '../types';

const ASSET_BASE = import.meta.env.BASE_URL;

export const IMG_HERO = `${ASSET_BASE}src/assets/images/agrinex_hero_chtouka_1797509680603.jpg`;
export const IMG_IRRIGATION = `${ASSET_BASE}src/assets/images/agrinex_irrigation_tech_1797509681316.jpg`;
export const IMG_FERTILIZER = `${ASSET_BASE}src/assets/images/agrinex_fertilizer_seeds_1797509682127.jpg`;
export const IMG_LOGISTICS = `${ASSET_BASE}src/assets/images/agrinex_agritech_logistics_1797509682992.jpg`;
export const IMG_ADVISOR = `${ASSET_BASE}src/assets/images/agrinex_advisor_portrait_1797509682105.jpg`;
export const IMG_GREENHOUSE = `${ASSET_BASE}src/assets/images/agrinex_case_study_greenhouse_1797509683240.jpg`;

export const LOCATIONS = [
  'Toutes les zones',
  'Biougra Centre',
  'Chtouka Nord (Dessalement)',
  'Belfaa',
  'Aït Amira',
  'Massa',
  'Agadir Corridor Export',
];

const LOCATION_LABELS: Record<string, { fr: string; en: string; ar: string }> = {
  'Toutes les zones': { fr: 'Toutes les zones', en: 'All zones', ar: 'جميع المناطق' },
  'Biougra Centre': { fr: 'Biougra Centre', en: 'Central Biougra', ar: 'وسط بيوكرى' },
  'Chtouka Nord (Dessalement)': {
    fr: 'Chtouka Nord (Dessalement)',
    en: 'North Chtouka (Desalination)',
    ar: 'شمال شتوكة (التحلية)',
  },
  Belfaa: { fr: 'Belfaa', en: 'Belfaa', ar: 'بلفاع' },
  'Aït Amira': { fr: 'Aït Amira', en: 'Ait Amira', ar: 'آيت عميرة' },
  Massa: { fr: 'Massa', en: 'Massa', ar: 'ماسة' },
  'Agadir Corridor Export': {
    fr: 'Agadir Corridor Export',
    en: 'Agadir Export Corridor',
    ar: 'ممر التصدير أكادير',
  },
};

export function locLabel(loc: string, lang: Language): string {
  const entry = LOCATION_LABELS[loc];
  if (!entry) return loc;
  return lang === 'fr' ? entry.fr : lang === 'ar' ? entry.ar : entry.en;
}

export const SEED_PROJECTS: AgriProject[] = [
  {
    id: 'proj_chtouka_tomato',
    titleFr: 'Complexe Serres Tomates Export — Biougra Sud',
    titleEn: 'Export Tomato Greenhouse Complex — South Biougra',
    titleAr: 'مجمع دفيئات الطماطم للتصدير — جنوب بيوكرى',
    summaryFr:
      'Exploitation de 8 hectares équipée en goutte-à-goutte haute précision, raccordée au réseau d’eau dessalée de Chtouka. Titre foncier vérifié et contrat d’enlèvement export Europe pré-négocié.',
    summaryEn:
      '8-hectare precision drip-irrigated estate connected to the Chtouka desalination network. Verified land title and pre-negotiated EU export off-take contract.',
    summaryAr:
      'مزرعة على 8 هكتارات مجهزة بالسقي بالتنقيط عالي الدقة ومرتبطة بشبكة المياه المحلاة بشتوكة. رسم عقاري موثق وعقد تسويق وتصدير مسبق نحو أوروبا.',
    category: 'Serres Maraîchères',
    categoryAr: 'دفيئات الخضر',
    location: 'Biougra Centre',
    lat: 30.2144,
    lng: -9.3708,
    minBudgetMad: 450000,
    projectedRoi: '21% – 26% / an',
    hectares: '8 ha',
    auditStatus: 'audited',
    imageUrl: IMG_GREENHOUSE,
  },
  {
    id: 'proj_belfaa_berries',
    titleFr: 'Ferme Fruits Rouges & Myrtilles — Belfaa',
    titleEn: 'Red Berries & Blueberry Farm — Belfaa',
    titleAr: 'مزرعة الفواكه الحمراء والتوت الأزرق — بلفاع',
    summaryFr:
      'Unité hors-sol de myrtilles et framboises sous abri canarien avec station de fertigation automatisée. Accompagnement agronomique complet et certification GlobalG.A.P.',
    summaryEn:
      'Substrate blueberry and raspberry facility under Canary-type greenhouses with automated fertigation. Full agronomic supervision and GlobalG.A.P. compliance.',
    summaryAr:
      'وحدة توت أزرق وتوت العليق خارج التربة تحت دفيئات كنارية مع محطة تسميد آلي. مواكبة فلاحية كاملة وشهادة GlobalG.A.P.',
    category: 'Cultures à Haute Valeur',
    categoryAr: 'محاصيل عالية القيمة',
    location: 'Belfaa',
    lat: 30.0445,
    lng: -9.5562,
    minBudgetMad: 780000,
    projectedRoi: '24% – 30% / an',
    hectares: '5.5 ha',
    auditStatus: 'audited',
    imageUrl: IMG_HERO,
  },
  {
    id: 'proj_ait_amira_solar',
    titleFr: 'Domaine Primeurs & Pompage Solaire — Aït Amira',
    titleEn: 'Early Produce & Solar Pumping Estate — Ait Amira',
    titleAr: 'ضيعة الخضر المبكرة والضخ بالطاقة الشمسية — آيت عميرة',
    summaryFr:
      'Conversion énergétique et extension maraîchère sur 12 hectares. Audit hydrogéologique validé, baisse de 42% des coûts énergétiques grâce au parc photovoltaïque dédié.',
    summaryEn:
      'Energy conversion and early-produce expansion across 12 hectares. Validated hydrogeological audit with 42% energy cost reduction via dedicated solar array.',
    summaryAr:
      'تحويل طاقي وتوسيع خضري على 12 هكتاراً. تدقيق هيدروجيولوجي مصادق عليه وانخفاض 42% في تكاليف الطاقة بفضل محطة كهروضوئية مخصصة.',
    category: 'Irrigation Solaire',
    categoryAr: 'السقي بالطاقة الشمسية',
    location: 'Aït Amira',
    lat: 30.2389,
    lng: -9.4864,
    minBudgetMad: 320000,
    projectedRoi: '18% – 22% / an',
    hectares: '12 ha',
    auditStatus: 'audited',
    imageUrl: IMG_IRRIGATION,
  },
  {
    id: 'proj_massa_organic',
    titleFr: 'Coopérative Maraîchage Bio — Vallée du Massa',
    titleEn: 'Organic Vegetable Hub — Massa Valley',
    titleAr: 'تعاونية الخضر العضوية — وادي ماسة',
    summaryFr:
      'Partenariat B2B pour l’extension de parcelles biologiques certifiées destinées au marché français et néerlandais. Traçabilité parcellaire et logistique portuaire.',
    summaryEn:
      'B2B co-investment expanding certified organic plots serving French and Dutch retail chains. Full plot-level traceability and port logistics.',
    summaryAr:
      'شراكة B2B لتوسيع قطع عضوية معتمدة موجهة للسوق الفرنسية والهولندية. تتبع على مستوى القطع واللوجستيك المينائي.',
    category: 'Culture Biologique',
    categoryAr: 'الزراعة العضوية',
    location: 'Massa',
    lat: 30.0319,
    lng: -9.6401,
    minBudgetMad: 250000,
    projectedRoi: '17% – 21% / an',
    hectares: '6 ha',
    auditStatus: 'in_review',
    imageUrl: IMG_FERTILIZER,
  },
  {
    id: 'proj_agadir_coldchain',
    titleFr: 'Plateforme Conditionnement & Frigo — Corridor Agadir',
    titleEn: 'Cold-Chain Packing Hub — Agadir Export Corridor',
    titleAr: 'منصة التعبئة والتبريد — ممر أكادير',
    summaryFr:
      'Co-investissement dans une station de pré-refroidissement et calibrage pour les producteurs de Chtouka-Aït Baha. Revenus locatifs sécurisés par contrats annuels.',
    summaryEn:
      'Co-investment in a pre-cooling and grading facility serving Chtouka-Ait Baha growers. Recurring revenue backed by annual export contracts.',
    summaryAr:
      'استثمار مشترك في محطة تبريد مسبق وتصنيف لفائدة منتجي شتوكة أيت باها. مداخيل كرائية مؤمنة بعقود سنوية.',
    category: 'Logistique & Frigo',
    categoryAr: 'اللوجستيك والتبريد',
    location: 'Agadir Corridor Export',
    lat: 30.3396,
    lng: -9.4612,
    minBudgetMad: 1200000,
    projectedRoi: '19% – 23% / an',
    hectares: '4,200 m² couverts',
    auditStatus: 'audited',
    imageUrl: IMG_LOGISTICS,
  },
  {
    id: 'proj_chtouka_nursery',
    titleFr: 'Pépinière Plants Greffés Certifiés — Chtouka Nord',
    titleEn: 'Certified Grafted Seedling Nursery — North Chtouka',
    titleAr: 'مشتلة الشتلات المطعمة المعتمدة — شمال شتوكة',
    summaryFr:
      'Production de plants maraîchers greffés haute résistance pour les exploitants de la plaine de Biougra. Demande structurelle supérieure à l’offre régionale.',
    summaryEn:
      'High-resistance grafted vegetable seedling production for Biougra plain growers. Structural regional demand exceeding current capacity.',
    summaryAr:
      'إنتاج شتلات خضروات مطعمة عالية المقاومة لفائدة فلاحي سهل بيوكرى. طلب هيكلي يفوق العرض الجهوي.',
    category: 'Pépinière & Semences',
    categoryAr: 'المشاتل والبذور',
    location: 'Chtouka Nord (Dessalement)',
    lat: 30.165,
    lng: -9.588,
    minBudgetMad: 520000,
    projectedRoi: '22% – 27% / an',
    hectares: '3.2 ha',
    auditStatus: 'audited',
    imageUrl: IMG_CASE_FALLBACK(IMG_GREENHOUSE),
  },
];

function IMG_CASE_FALLBACK(url: string) {
  return url;
}

export const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod_npk_chtouka',
    titleFr: 'Engrais Soluble NPK 20-20-20 + Oligo-éléments',
    titleEn: 'Soluble NPK 20-20-20 Fertilizer + Trace Elements',
    titleAr: 'سماد ذواب NPK 20-20-20 + عناصر نادرة',
    descriptionFr:
      'Formulation hydrosoluble haute pureté adaptée à la fertigation des serres de Chtouka-Aït Baha. Solubilité totale, indice de sel réduit et certificat d’analyse ONSSA inclus.',
    descriptionEn:
      'High-purity water-soluble formulation tailored for Chtouka-Ait Baha greenhouse fertigation. Full solubility, low salt index, ONSSA analysis certificate included.',
    descriptionAr:
      'تركيبة عالية النقاوة قابلة للذوبان في الماء ملائمة للتسميد بالسقي في دفيئات شتوكة أيت باها. ذوبان كامل ومؤشر ملح منخفض وشهادة تحليل ONSSA مرفقة.',
    productType: 'physical',
    category: 'engrais',
    location: 'Biougra Centre',
    priceMad: 640,
    stock: 185,
    sizes: ['10 kg', '25 kg', 'Palette 1 000 kg'],
    colors: ['Formule Croissance', 'Formule Floraison'],
    imageUrl: IMG_FERTILIZER,
    featured: true,
  },
  {
    id: 'prod_seeds_tomato_f1',
    titleFr: 'Semences Hybrides Tomate Grappe Export F1',
    titleEn: 'Export Cluster Tomato F1 Hybrid Seeds',
    titleAr: 'بذور طماطم هجينة F1 للتصدير',
    descriptionFr:
      'Variété à haut rendement résistante au TYLCV et au stress salin, testée en station pilote à Biougra. Taux de germination certifié à 96 %.',
    descriptionEn:
      'High-yield variety resistant to TYLCV and salinity stress, field-tested in Biougra. Certified 96% germination rate.',
    descriptionAr:
      'صنف عالي المردود مقاوم لفيروس TYLCV والإجهاد الملحي، مجرب في محطة تجريبية ببيوكرى. نسبة إنبات معتمدة 96%.',
    productType: 'physical',
    category: 'semences',
    location: 'Chtouka Nord (Dessalement)',
    priceMad: 1850,
    stock: 72,
    sizes: ['1 000 graines', '5 000 graines', '10 000 graines'],
    colors: ['Calibre Standard', 'Cerise Allongée'],
    imageUrl: IMG_FERTILIZER,
    featured: true,
  },
  {
    id: 'prod_drip_kit_ha',
    titleFr: 'Station Fertigation & Kit Goutte-à-Goutte 1 Hectare',
    titleEn: '1-Hectare Precision Drip & Fertigation Kit',
    titleAr: 'محطة تسميد وعدة السقي بالتنقيط لهكتار واحد',
    descriptionFr:
      'Ensemble complet avec filtration à disques inox, vannes de régulation et gaines autorégulantes 16 mm. Installation supervisée par un technicien agréé AGRINEX.',
    descriptionEn:
      'Complete system with stainless disc filtration, pressure regulators, and 16mm pressure-compensating drip lines. Supervised installation by AGRINEX technician.',
    descriptionAr:
      'نظام كامل مع ترشيح أقراص من الفولاذ المقاوم للصدأ وصمامات تنظيم وخراطيم ذاتية التنظيم 16 مم. تركيب تحت إشراف تقني معتمد من AGRINEX.',
    productType: 'physical',
    category: 'irrigation',
    location: 'Aït Amira',
    priceMad: 18900,
    stock: 14,
    sizes: ['1 Hectare', '2 Hectares', '5 Hectares'],
    colors: ['Inox Standard', 'Version Solaire'],
    imageUrl: IMG_IRRIGATION,
    featured: true,
  },
  {
    id: 'prod_cold_transport',
    titleFr: 'Affrètement Camion Frigorifique Biougra ↔ Tanger Med',
    titleEn: 'Refrigerated Truck Charter Biougra ↔ Tangier Med',
    titleAr: 'كراء شاحنة مبردة بيوكرى ↔ طنجة المتوسط',
    descriptionFr:
      'Transport sous température dirigée (+4°C à +8°C) avec enregistreur GPS et carte grise / permis vérifiés par AGRINEX. Départ garanti sous 24h.',
    descriptionEn:
      'Temperature-controlled freight (+4°C to +8°C) with GPS logger and verified vehicle registration/driver license. Guaranteed 24h dispatch.',
    descriptionAr:
      'نقل تحت حرارة موجهة (+4°م إلى +8°م) مع مسجل GPS وبطاقة رمادية ورخصة سياقة موثقتين من AGRINEX. انطلاق مضمون خلال 24 ساعة.',
    productType: 'physical',
    category: 'transport',
    location: 'Agadir Corridor Export',
    priceMad: 8400,
    stock: 9,
    sizes: ['Camion Transit 3.5T', 'Semi-Remorque 22T'],
    colors: ['Frais +6°C', 'Surgelé -18°C'],
    imageUrl: IMG_LOGISTICS,
    featured: true,
  },
  {
    id: 'prod_study_chtouka_pdf',
    titleFr: 'Dossier Technique & Rentabilité : Serre 5 Ha à Biougra (PDF)',
    titleEn: 'Technical & ROI Feasibility Study: 5 Ha Biougra Greenhouse (PDF)',
    titleAr: 'ملف تقني ومردودية: دفيئة 5 هكتارات ببيوكرى (PDF)',
    descriptionFr:
      'Étude numérique immédiate : CAPEX détaillé, coûts eau dessalée, besoins en main-d’œuvre, compte d’exploitation prévisionnel sur 5 ans et checklist juridique marocaine.',
    descriptionEn:
      'Instant digital report: full CAPEX breakdown, desalinated water tariff model, labor ratios, 5-year P&L forecast, and Moroccan legal compliance checklist.',
    descriptionAr:
      'دراسة رقمية فورية: CAPEX مفصل وتكاليف المياه المحلاة واحتياجات اليد العاملة والحساب التوقعي للاستغلال على 5 سنوات ولائحة الامتثال القانوني المغربي.',
    productType: 'digital',
    category: 'etudes',
    location: 'Biougra Centre',
    priceMad: 1200,
    stock: 999,
    sizes: ['Édition FR + EN (PDF + Excel)'],
    colors: ['Licence Solo', 'Licence Société'],
    imageUrl: IMG_HERO,
    featured: false,
  },
  {
    id: 'prod_sub_monitoring',
    titleFr: 'Abonnement Tiers de Confiance : Audit & Suivi Mensuel',
    titleEn: 'Third-Party Trust Subscription: Monthly Audit & Monitoring',
    titleAr: 'اشتراك الطرف الثالث الموثوق: تدقيق ومتابعة شهرية',
    descriptionFr:
      'Un agronome et un auditeur AGRINEX inspectent votre parcelle chaque mois à Biougra/Chtouka : rapport photo daté, contrôle des factures d’intrants et suivi des rendements.',
    descriptionEn:
      'An AGRINEX agronomist and auditor inspect your plot monthly in Biougra/Chtouka: geo-dated photo report, input invoice verification, and yield tracking.',
    descriptionAr:
      'مهندس فلاحي ومدقق من AGRINEX يعاينان قطعتك شهرياً ببيوكرى/شتوكة: تقرير مصور مؤرخ ومراقبة فواتير المدخلات وتتبع المردودية.',
    productType: 'subscription',
    category: 'abonnements',
    location: 'Biougra Centre',
    priceMad: 4500,
    stock: 40,
    sizes: ['Mensuel (1–5 ha)', 'Trimestriel (5–15 ha)'],
    colors: ['Rapport FR/EN', 'Avec Visio Tripartite'],
    imageUrl: IMG_GREENHOUSE,
    featured: true,
  },
];

export const SEED_ARTICLES: Article[] = [
  {
    id: 'art_dessalement_chtouka',
    titleFr: 'Pourquoi le dessalement de Chtouka sécurise l’investissement horticole jusqu’en 2040',
    titleEn: 'Why Chtouka Desalination Secures Horticultural Investments Through 2040',
    titleAr: 'لماذا تضمن تحلية مياه شتوكة الاستثمار البستني حتى 2040',
    excerptFr:
      'Analyse chiffrée de la résilience hydrique à Biougra et impact sur la valorisation du foncier agricole export.',
    excerptEn:
      'Quantitative analysis of water resilience in Biougra and its impact on export agricultural land valuation.',
    excerptAr:
      'تحليل رقمي لمرونة المياه ببيوكرى وأثره على تثمين الأراضي الفلاحية الموجهة للتصدير.',
    contentFr:
      'La plaine de Chtouka-Aït Baha bénéficie d’un avantage structurel unique en Méditerranée : le raccordement direct des exploitations maraîchères à l’unité de dessalement d’eau de mer. Pour les investisseurs européens et de la diaspora marocaine, ce levier élimine le risque majeur de tarissement des nappes phréatiques et stabilise les rendements d’exportation sur 12 mois.',
    contentEn:
      'The Chtouka-Ait Baha plain holds a unique structural advantage in the Mediterranean: direct irrigation supply from the seawater desalination facility. For European and diaspora investors, this removes groundwater depletion risk and stabilizes year-round export yields.',
    contentAr:
      'يتمتع سهل شتوكة أيت باها بميزة هيكلية فريدة في المتوسط: الربط المباشر للمزارع البستانية بمحطة تحلية مياه البحر. بالنسبة للمستثمرين الأوروبيين ومغاربة العالم، يزيل هذا الرافعة الخطر الأكبر لنضوب الفرشات المائية ويستقر مردودية التصدير على مدار 12 شهراً.',
    category: 'Stratégie & Eau',
    categoryAr: 'الاستراتيجية والمياه',
    readTime: '5 min',
    imageUrl: IMG_HERO,
    publishedAt: '2026-11-18',
  },
  {
    id: 'art_eviter_intermediaires',
    titleFr: 'Investir au Maroc à distance : comment écarter les intermédiaires informels',
    titleEn: 'Investing Remotely in Morocco: Eliminating Informal Intermediary Risk',
    titleAr: 'الاستثمار عن بُعد في المغرب: كيف تتجنب الوسطاء غير الرسميين',
    excerptFr:
      'Les 5 clauses juridiques et vérifications documentaires indispensables avant de signer un bail ou une prise de participation.',
    excerptEn:
      'The 5 essential legal clauses and documentary checks required before signing an agricultural lease or equity stake.',
    excerptAr:
      '5 بنود قانونية وتحققيات وثائقية أساسية قبل توقيع عقد كراء أو المساهمة.',
    contentFr:
      'Près de 68 % des litiges agricoles rencontrés par les investisseurs non-résidents proviennent d’accords verbaux ou d’intermédiaires non mandatés. AGRINEX impose la vérification systématique de la conservation foncière, des cartes d’identité certifiées, des devis comparatifs d’intrants et des réunions tripartites tracées.',
    contentEn:
      'Nearly 68% of disputes faced by non-resident agricultural investors stem from verbal agreements or unmandated brokers. AGRINEX enforces systematic land registry verification, certified ID checks, comparative input quotes, and documented tripartite meetings.',
    contentAr:
      'نحو 68% من النزاعات الفلاحية التي يواجهها المستثمرون غير المقيمين تنشأ عن اتفاقات شفهية أو وسطاء غير مفوضين. تفرض AGRINEX التحقق المنهجي من المحافظة العقارية وبطاقات الهوية الموثقة والعروض المقارنة للمدخلات والاجتماعات الثلاثية الموثقة.',
    category: 'Juridique & Gouvernance',
    categoryAr: 'القانون والحكامة',
    readTime: '6 min',
    imageUrl: IMG_ADVISOR,
    publishedAt: '2026-11-29',
  },
  {
    id: 'art_logistique_agadir_eu',
    titleFr: 'Corridor Biougra – Europe : optimiser la chaîne du froid et le transport export',
    titleEn: 'Biougra – Europe Corridor: Optimizing Cold-Chain & Export Logistics',
    titleAr: 'ممر بيوكرى – أوروبا: تحسين سلسلة التبريد ونقل التصدير',
    excerptFr:
      'De la récolte sous serre à Chtouka jusqu’aux plateformes de Perpignan et Rotterdam en moins de 72 heures.',
    excerptEn:
      'From Chtouka greenhouse harvest to Perpignan and Rotterdam distribution hubs in under 72 hours.',
    excerptAr:
      'من الحصاد داخل دفيئات شتوكة إلى منصات بيربينيان وروتردام في أقل من 72 ساعة.',
    contentFr:
      'La rentabilité d’un projet agricole repose autant sur la logistique que sur l’agronomie. En sélectionnant des transporteurs vérifiés (carte grise, agrément sanitaire, suivi thermique continu), AGRINEX réduit de 14 % les pertes post-récolte sur les flux primeurs.',
    contentEn:
      'Agricultural profitability depends as much on logistics as on agronomy. By vetting carriers (registration, sanitary compliance, continuous thermal telemetry), AGRINEX cuts post-harvest losses on early produce flows by 14%.',
    contentAr:
      'تعتمد مردودية المشروع الفلاحي على اللوجستيك بقدر اعتمادها على الهندسة الفلاحية. باختيار ناقلين موثقين (البطاقة الرمادية والترخيص الصحي والتتبع الحراري المستمر)، تخفض AGRINEX بنسبة 14% خسائر ما بعد الحصاد في تدفقات الخضر المبكرة.',
    category: 'Logistique & Export',
    categoryAr: 'اللوجستيك والتصدير',
    readTime: '4 min',
    imageUrl: IMG_LOGISTICS,
    publishedAt: '2026-12-06',
  },
];

export const CASE_STUDIES = [
  {
    id: 'cs1',
    titleFr: 'Serre Tomates Cerises 6 Ha — Biougra Centre',
    titleEn: '6 Ha Cherry Tomato Greenhouse — Central Biougra',
    titleAr: 'دفيئة طماطم كرزية 6 هكتارات — وسط بيوكرى',
    investorFr: 'Holding Agro-Invest Lyon (France)',
    investorEn: 'Agro-Invest Holding Lyon (France)',
    investorAr: 'مجموعة Agro-Invest ليون (فرنسا)',
    metric: '+34 % rendement net en 18 mois',
    metricEn: '+34% net yield in 18 months',
    metricAr: '+34 % مردود صافٍ في 18 شهراً',
    beforeFr: 'Blocage administratif de 9 mois et surcoûts d’intrants via un courtier informel.',
    beforeEn: '9-month administrative stall and input markups through an informal broker.',
    beforeAr: 'تعطل إداري 9 أشهر وتكاليف إضافية للمدخلات عبر وسيط غير رسمي.',
    afterFr:
      'Reprise du dossier par AGRINEX : bail notarié validé en 21 jours, sourcing direct engrais/semences (-18 % de coût) et suivi mensuel export.',
    afterEn:
      'Takeover by AGRINEX: notarized lease closed in 21 days, direct input sourcing (-18% cost), and monthly export audit.',
    afterAr:
      'تولت AGRINEX الملف: عقد كراء موثق تمت المصادقة عليه في 21 يوماً، وتوريد مباشر للأسمدة والبذور (-18% تكلفة) ومتابعة شهرية للتصدير.',
    image: IMG_GREENHOUSE,
  },
  {
    id: 'cs2',
    titleFr: 'Conversion Solaire & Fertigation — Aït Amira',
    titleEn: 'Solar Conversion & Fertigation — Ait Amira',
    titleAr: 'التحويل الشمسي والتسميد بالسقي — آيت عميرة',
    investorFr: 'Famille Benali (MRE Bruxelles & Agadir)',
    investorEn: 'Benali Family (Brussels & Agadir Diaspora)',
    investorAr: 'عائلة بنعلي (مغاربة العالم، بروكسل وأكادير)',
    metric: '-42 % facture énergétique annuelle',
    metricEn: '-42% annual energy cost',
    metricAr: '-42 % من فاتورة الطاقة السنوية',
    beforeFr: 'Incertitude technique à distance sur le choix des pompes et du technicien local.',
    beforeEn: 'Remote technical uncertainty around pump sizing and local contractor selection.',
    beforeAr: 'غموض تقني عن بُعد في اختيار المضخات والتقني المحلي.',
    afterFr:
      'Mise en relation tripartite avec un technicien irrigation certifié AGRINEX, réception technique filmée et traçabilité complète des paiements.',
    afterEn:
      'Tripartite onboarding with an AGRINEX-vetted irrigation engineer, filmed commissioning, and full payment traceability.',
    afterAr:
      'ربط ثلاثي مع تقني سقي معتمد من AGRINEX وتوثيق مصور للتشغيل وتتبع كامل للمدفوعات.',
    image: IMG_IRRIGATION,
  },
];

export const TESTIMONIALS = [
  {
    name: 'Marc-Antoine Delacroix',
    roleFr: 'Directeur des Participations, EuroMed AgriCapital (Marseille)',
    roleEn: 'Investment Director, EuroMed AgriCapital (Marseille)',
    roleAr: 'مدير المساهمات، EuroMed AgriCapital (مرسيليا)',
    rating: '5.0',
    quoteFr:
      '« Avant AGRINEX, nous hésitions à déployer du capital dans le Souss par crainte des intermédiaires opaques. Leur vérification foncière à Biougra et les réunions tripartites structurées ont transformé notre entrée sur le marché marocain. »',
    quoteEn:
      '"Before AGRINEX, we hesitated to deploy capital in Souss due to opaque brokers. Their land verification in Biougra and structured tripartite meetings made our Moroccan market entry seamless."',
    quoteAr:
      '«قبل AGRINEX، كنا نتردد في نشر رأس المال بسوس خوفاً من الوسطاء المبهمين. لقد غيّر تحققهم العقاري ببيوكرى والاجتماعات الثلاثية المنظمة دخولنا إلى السوق المغربية.»',
  },
  {
    name: 'Khadija Ouhammou',
    roleFr: 'Gérante d’exploitation & Exportatrice, Chtouka-Aït Baha',
    roleEn: 'Farm Director & Exporter, Chtouka-Ait Baha',
    roleAr: 'مسيرة استغلال ومصدّرة، شتوكة أيت باها',
    rating: '4.9',
    quoteFr:
      '« Grâce à AGRINEX, notre projet d’extension de 5 hectares a trouvé un co-investisseur européen en 6 semaines, avec nos contrats d’engrais et notre transport frigorifique centralisés au même endroit. »',
    quoteEn:
      '"Through AGRINEX, our 5-hectare expansion secured a European co-investor in 6 weeks, with fertilizer sourcing and refrigerated transport coordinated in one place."',
    quoteAr:
      '«بفضل AGRINEX، وجد مشروع توسعتنا على 5 هكتارات مستثمراً أوروبياً شريكاً في 6 أسابيع، مع عقود الأسمدة والنقل المبرد مركزة في مكان واحد.»',
  },
  {
    name: 'Driss El Mansouri',
    roleFr: 'Investisseur MRE (Rotterdam) & Partenaire Foncier Belfaa',
    roleEn: 'Diaspora Investor (Rotterdam) & Land Partner Belfaa',
    roleAr: 'مستثمر من مغاربة العالم (روتردام) وشريك عقاري بلفاع',
    rating: '5.0',
    quoteFr:
      '« La transparence sur la paperasse, les justificatifs vérifiés des transporteurs et les rapports mensuels d’avancement nous donnent enfin une tranquillité d’esprit totale depuis l’étranger. »',
    quoteEn:
      '"Transparency on legal paperwork, vetted transporter credentials, and monthly progress reports finally give us complete peace of mind from abroad."',
    quoteAr:
      '«الشفافية في الوثائق القانونية وإثباتات الناقلين الموثقة والتقارير الشهرية للتقدم تمنحنا أخيراً طمأنينة تامة من الخارج.»',
  },
];

export const FAQS = [
  {
    categoryFr: 'Investisseurs & Sécurité',
    categoryEn: 'Investors & Security',
    categoryAr: 'المستثمرون والأمان',
    qFr: 'Comment AGRINEX me protège-t-il des intermédiaires informels ?',
    qEn: 'How does AGRINEX protect me from informal intermediaries?',
    qAr: 'كيف تحميني AGRINEX من الوسطاء غير الرسميين؟',
    aFr: 'AGRINEX vérifie l’identité officielle (CIN/Passeport, RC), les titres fonciers et les autorisations de chaque partie prenante. Toute mise en relation passe par une réunion tripartite encadrée et un dossier documentaire archivé.',
    aEn: 'AGRINEX verifies official IDs (National ID/Passport, Company Registry), land titles, and permits for every participant. Every introduction goes through a moderated tripartite meeting and archived compliance dossier.',
    aAr: 'تتحقق AGRINEX من الهوية الرسمية (البطاقة الوطنية/جواز السفر، السجل التجاري) والرسوم العقارية والتراخيص لكل طرف. كل ربط يمر عبر اجتماع ثلاثي مؤطر وملف وثائقي محفوظ.',
  },
  {
    categoryFr: 'Investisseurs & Sécurité',
    categoryEn: 'Investors & Security',
    categoryAr: 'المستثمرون والأمان',
    qFr: 'Puis-je investir depuis l’Europe ou en tant que MRE sans me déplacer à chaque étape ?',
    qEn: 'Can I invest from Europe or abroad without traveling for every step?',
    qAr: 'هل يمكنني الاستثمار من أوروبا أو كمغربي عالم دون التنقل في كل مرحلة؟',
    aFr: 'Oui. Nous gérons l’audit de terrain à Biougra et Chtouka, les démarches administratives et notariales via procuration encadrée, les réunions visio avec traduction FR/EN, et les inspections mensuelles datées.',
    aEn: 'Yes. We handle field audits in Biougra and Chtouka, legal and notarial filings via structured power of attorney, bilingual video conferences, and dated monthly site inspections.',
    aAr: 'نعم. ندير التدقيق الميداني ببيوكرى وشتوكة والإجراءات الإدارية والتوثيقية عبر وكالة مؤطرة والاجتماعات عبر الفيديو مع ترجمة والمعاينات الشهرية المؤرخة.',
  },
  {
    categoryFr: 'Zone Biougra & Chtouka',
    categoryEn: 'Biougra & Chtouka Region',
    categoryAr: 'منطقة بيوكرى وشتوكة',
    qFr: 'Pourquoi cibler prioritairement Biougra et la province de Chtouka-Aït Baha ?',
    qEn: 'Why prioritize Biougra and the Chtouka-Ait Baha province?',
    qAr: 'لماذا تستهدف AGRINEX بيوكرى وإقليم شتوكة أيت باها أولاً؟',
    aFr: 'Chtouka-Aït Baha assure plus de 85 % des exportations marocaines de tomates et primeurs grâce à son microclimat, son usine de dessalement agricole et la proximité immédiate du pôle logistique d’Agadir.',
    aEn: 'Chtouka-Ait Baha supplies over 85% of Moroccan tomato and early produce exports thanks to its microclimate, dedicated agricultural desalination plant, and immediate proximity to the Agadir logistics hub.',
    aAr: 'تؤمن شتوكة أيت باها أكثر من 85% من صادرات الطماطم والخضر المبكرة المغربية بفضل مناخها الدقيق ومحطة تحلية المياه الفلاحية وقربها المباشر من القطب اللوجستي لأكادير.',
  },
  {
    categoryFr: 'Catalogue & Paiement',
    categoryEn: 'Catalog & Payment',
    categoryAr: 'الكتالوج والدفع',
    qFr: 'Comment fonctionne le paiement à la livraison (Cash on Delivery) ?',
    qEn: 'How does Cash on Delivery (COD) work?',
    qAr: 'كيف يعمل الدفع عند التسليم (Cash on Delivery)؟',
    aFr: 'Vous commandez vos intrants, semences ou équipements en ligne avec choix de variante (taille/conditionnement). Vous recevez immédiatement une facture PDF par email et réglez à la réception contrôlée sur votre exploitation.',
    aEn: 'You order inputs, seeds, or equipment online with variant selection. You immediately receive a PDF invoice by email and pay upon verified delivery at your farm.',
    aAr: 'تطلب مدخلاتك أو بذورك أو تجهيزاتك عبر الإنترنت مع اختيار المتغير (الحجم/التعبئة). تتلقى فوراً فاتورة PDF بالبريد الإلكتروني وتدفع عند الاستلام المراقب في مزرعتك.',
  },
  {
    categoryFr: 'Acteurs & Profils',
    categoryEn: 'Stakeholders & Profiles',
    categoryAr: 'الفاعلون والملفات',
    qFr: 'Quels documents sont demandés aux transporteurs et prestataires ?',
    qEn: 'What documents are required from transporters and service providers?',
    qAr: 'ما الوثائق المطلوبة من الناقلين ومقدمي الخدمات؟',
    aFr: 'Les transporteurs doivent fournir la référence/photo de leur carte grise, leur permis de conduire valide, le type de véhicule et leurs horaires de disponibilité. Les techniciens et agences fournissent leurs qualifications et zones d’intervention.',
    aEn: 'Transporters must submit vehicle registration (carte grise), valid driver license, truck type, and availability hours. Technicians and labor agencies provide certifications and service zones.',
    aAr: 'يجب على الناقلين تقديم مرجع/صورة البطاقة الرمادية ورخصة السياقة السارية ونوع المركبة وساعات التوفر. ويقدم التقنيون ووكالات اليد العاملة مؤهلاتهم ومناطق تدخلهم.',
  },
];
