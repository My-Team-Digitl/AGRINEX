import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Database,
  Download,
  FileSpreadsheet,
  FileText,
  Plus,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AgriProject,
  Article,
  Language,
  LeadRecord,
  MeetingRecord,
  OrderRecord,
  Product,
  ProductCategory,
  ProductType,
  UserProfile,
} from '../types';
import { ADMIN_EMAIL, RESERVE_ADMIN_EMAIL, api, type AuthUser, type BackupStatus } from '../api';
import {
  IMG_FERTILIZER,
  IMG_GREENHOUSE,
  IMG_HERO,
  IMG_IRRIGATION,
  IMG_LOGISTICS,
  SEED_ARTICLES,
  SEED_PRODUCTS,
  SEED_PROJECTS,
  locLabel,
} from '../data/seedData';
import {
  exportRowsToCsv,
  exportRowsToPdf,
  generateOrderInvoicePdf,
  parseCsvText,
} from '../utils/exports';
import {
  meetingStatusLabel,
  orderStatusLabel,
  pick,
  productCategoryLabel,
  tField,
} from '../utils/i18n';

type AdminTab = 'products' | 'projects' | 'articles' | 'orders' | 'meetings' | 'leads' | 'members';

export function AdminDashboardView({
  lang,
  user,
  products,
  projects,
  articles,
  onRefreshCatalog,
  onNavigateMember,
}: {
  lang: Language;
  user: AuthUser | null;
  products: Product[];
  projects: AgriProject[];
  articles: Article[];
  onRefreshCatalog: () => Promise<void>;
  onNavigateMember: () => void;
}) {
  const [tab, setTab] = useState<AdminTab>('products');
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [meetings, setMeetings] = useState<MeetingRecord[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [members, setMembers] = useState<UserProfile[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [backupStatus, setBackupStatus] = useState<BackupStatus | null>(null);

  // Product Form State
  const [editProdId, setEditProdId] = useState<string | null>(null);
  const [pTitleFr, setPTitleFr] = useState('');
  const [pTitleEn, setPTitleEn] = useState('');
  const [pTitleAr, setPTitleAr] = useState('');
  const [pDescFr, setPDescFr] = useState('');
  const [pDescEn, setPDescEn] = useState('');
  const [pDescAr, setPDescAr] = useState('');
  const [pType, setPType] = useState<ProductType>('physical');
  const [pCat, setPCat] = useState<ProductCategory>('engrais');
  const [pLoc, setPLoc] = useState('Biougra Centre');
  const [pPrice, setPPrice] = useState('650');
  const [pStock, setPStock] = useState('50');
  const [pSizes, setPSizes] = useState('10 kg, 25 kg');
  const [pColors, setPColors] = useState('Standard');
  const [pImage, setPImage] = useState(IMG_FERTILIZER);

  // Project Form State
  const [prTitleFr, setPrTitleFr] = useState('');
  const [prTitleEn, setPrTitleEn] = useState('');
  const [prTitleAr, setPrTitleAr] = useState('');
  const [prSummaryFr, setPrSummaryFr] = useState('');
  const [prSummaryEn, setPrSummaryEn] = useState('');
  const [prSummaryAr, setPrSummaryAr] = useState('');
  const [prCat, setPrCat] = useState('Serres Maraîchères');
  const [prCatAr, setPrCatAr] = useState('');
  const [prLoc, setPrLoc] = useState('Biougra Centre');
  const [prLat, setPrLat] = useState('30.2144');
  const [prLng, setPrLng] = useState('-9.3708');
  const [prBudget, setPrBudget] = useState('450000');
  const [prRoi, setPrRoi] = useState('22% / an');
  const [prHectares, setPrHectares] = useState('5 ha');

  // Article Form State
  const [aTitleFr, setATitleFr] = useState('');
  const [aTitleEn, setATitleEn] = useState('');
  const [aTitleAr, setATitleAr] = useState('');
  const [aExcerptFr, setAExcerptFr] = useState('');
  const [aExcerptEn, setAExcerptEn] = useState('');
  const [aExcerptAr, setAExcerptAr] = useState('');
  const [aContentFr, setAContentFr] = useState('');
  const [aContentEn, setAContentEn] = useState('');
  const [aContentAr, setAContentAr] = useState('');
  const [aCat, setACat] = useState('Stratégie & Eau');
  const [aCatAr, setACatAr] = useState('');

  const isAuthorizedAdmin =
    Boolean(user?.isAdmin) ||
    (Boolean(user) &&
      Boolean(user?.emailVerified) &&
      (user?.email.toLowerCase() === ADMIN_EMAIL.toLowerCase() ||
        user?.email.toLowerCase() === RESERVE_ADMIN_EMAIL.toLowerCase()));

  useEffect(() => {
    if (!isAuthorizedAdmin) return;
    const fetchOps = async () => {
      try {
        const [ordersData, meetingsData, leadsData, usersData, backup] = await Promise.all([
          api.admin.listOrders(),
          api.admin.listMeetings(),
          api.admin.listLeads(),
          api.admin.listUsers(),
          api.admin.backupStatus(),
        ]);
        setOrders(ordersData);
        setMeetings(meetingsData);
        setLeads(leadsData);
        setMembers(usersData);
        setBackupStatus(backup);
      } catch (err) {
        console.error('Admin fetch warning:', err);
      }
    };
    void fetchOps();
  }, [isAuthorizedAdmin]);

  if (!user || !isAuthorizedAdmin) {
    return (
      <div className="max-w-[700px] mx-auto px-4 py-14">
        <div className="bg-white border border-[#C49A6C]/35 rounded-xl p-8 space-y-4 text-center">
          <ShieldAlert className="w-8 h-8 text-[#C49A6C] mx-auto" />
          <h1 className="text-xl font-bold text-[#0D2537]">
            {pick(lang, 'Console Administration AGRINEX', 'AGRINEX Admin Console', 'لوحة إدارة AGRINEX')}
          </h1>
          <p className="text-sm text-[#0D2537]/75">
            {pick(lang, `Connectez-vous avec le compte administrateur vérifié (${ADMIN_EMAIL}) pour ajouter ou modifier produits, articles, prix, photos et exporter vos données CSV/Excel/PDF sans toucher au code.`, `Sign in with the verified admin account (${ADMIN_EMAIL}) to manage products, articles, prices, photos, and CSV/Excel/PDF exports without touching code.`, `سجّل الدخول بحساب المشرف الموثق (${ADMIN_EMAIL}) لإضافة أو تعديل المنتجات والمقالات والأسعار والصور وتصدير بياناتك CSV/Excel/PDF دون الحاجة إلى تعديل الكود.`)}
          </p>
          <button
            onClick={onNavigateMember}
            className="px-5 py-2.5 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-sm font-semibold"
          >
            {pick(lang, 'Aller à la connexion', 'Go to Sign In', 'الانتقال إلى تسجيل الدخول')}
          </button>
        </div>
      </div>
    );
  }

  const handleSeedDatabase = async () => {
    setStatusMsg(null);
    try {
      for (const p of SEED_PRODUCTS) {
        await api.admin.upsertProduct(p.id, { ...p });
      }
      for (const pr of SEED_PROJECTS) {
        await api.admin.upsertProject(pr.id, {
          titleFr: pr.titleFr,
          titleEn: pr.titleEn,
          titleAr: pr.titleAr,
          summaryFr: pr.summaryFr,
          summaryEn: pr.summaryEn,
          summaryAr: pr.summaryAr,
          category: pr.category,
          categoryAr: pr.categoryAr,
          location: pr.location,
          lat: pr.lat,
          lng: pr.lng,
          minBudgetMad: pr.minBudgetMad,
          projectedRoi: pr.projectedRoi,
          hectares: pr.hectares,
          auditStatus: pr.auditStatus,
          imageUrl: pr.imageUrl,
        });
      }
      for (const art of SEED_ARTICLES) {
        await api.admin.upsertArticle(art.id, {
          titleFr: art.titleFr,
          titleEn: art.titleEn,
          titleAr: art.titleAr,
          excerptFr: art.excerptFr,
          excerptEn: art.excerptEn,
          excerptAr: art.excerptAr,
          contentFr: art.contentFr,
          contentEn: art.contentEn,
          contentAr: art.contentAr,
          category: art.category,
          categoryAr: art.categoryAr,
          readTime: art.readTime,
          imageUrl: art.imageUrl,
          publishedAt: art.publishedAt,
        });
      }
      await onRefreshCatalog();
      setStatusMsg(
        pick(
          lang,
          'Catalogue initial (produits, projets, articles) synchronisé dans PostgreSQL.',
          'Initial catalog (products, projects, articles) synced to PostgreSQL.',
          'تمت مزامنة الكتالوج الأولي (المنتجات والمشاريع والمقالات) مع PostgreSQL.'
        )
      );
    } catch (err) {
      setStatusMsg(
        err instanceof Error
          ? err.message
          : pick(lang, 'Erreur de synchronisation', 'Sync error', 'خطأ في المزامنة')
      );
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = editProdId || `prod_${Date.now()}`;
    const payload = {
      id,
      titleFr: pTitleFr.trim(),
      titleEn: (pTitleEn || pTitleFr).trim(),
      titleAr: pTitleAr.trim(),
      descriptionFr: pDescFr.trim(),
      descriptionEn: (pDescEn || pDescFr).trim(),
      descriptionAr: pDescAr.trim(),
      productType: pType,
      category: pCat,
      location: pLoc,
      priceMad: Number(pPrice) || 0,
      stock: Math.max(0, Math.round(Number(pStock) || 0)),
      sizes: pSizes.split(',').map((s) => s.trim()).filter(Boolean),
      colors: pColors.split(',').map((c) => c.trim()).filter(Boolean),
      imageUrl: pImage.trim() || IMG_FERTILIZER,
      featured: true,
    };

    await api.admin.upsertProduct(id, payload);

    setEditProdId(null);
    setPTitleFr('');
    setPTitleEn('');
    setPTitleAr('');
    setPDescFr('');
    setPDescEn('');
    setPDescAr('');
    await onRefreshCatalog();
    setStatusMsg(
      pick(
        lang,
        `Produit ${id} enregistré sans toucher au code.`,
        `Product ${id} saved without touching code.`,
        `تم حفظ المنتج ${id} دون تعديل الكود.`
      )
    );
  };

  const handleDeleteProduct = async (id: string) => {
    await api.admin.deleteProduct(id);
    await onRefreshCatalog();
    setStatusMsg(
      pick(lang, `Produit ${id} supprimé.`, `Product ${id} deleted.`, `تم حذف المنتج ${id}.`)
    );
  };

  const handleImportCsvProducts = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const rows = parseCsvText(text);
    let count = 0;
    for (const r of rows.slice(0, 25)) {
      if (!r.titleFr) continue;
      const id = r.id || `prod_csv_${Date.now()}_${count}`;
      await api.admin.upsertProduct(id, {
        titleFr: r.titleFr.slice(0, 150),
        titleEn: (r.titleEn || r.titleFr).slice(0, 150),
        titleAr: (r.titleAr || '').slice(0, 150),
        descriptionFr: (r.descriptionFr || '').slice(0, 1500),
        descriptionEn: (r.descriptionEn || r.descriptionFr || '').slice(0, 1500),
        descriptionAr: (r.descriptionAr || '').slice(0, 1500),
        productType: (['physical', 'digital', 'subscription'].includes(r.productType)
          ? r.productType
          : 'physical') as ProductType,
        category: ([
          'engrais',
          'semences',
          'irrigation',
          'transport',
          'etudes',
          'abonnements',
        ].includes(r.category)
          ? r.category
          : 'engrais') as ProductCategory,
        location: r.location || 'Biougra Centre',
        priceMad: Number(r.priceMad) || 500,
        stock: Math.max(0, Math.round(Number(r.stock) || 10)),
        sizes: (r.sizes || 'Standard').split('|').map((s) => s.trim()),
        colors: (r.colors || 'Standard').split('|').map((s) => s.trim()),
        imageUrl: r.imageUrl || IMG_FERTILIZER,
        featured: true,
      });
      count++;
    }
    await onRefreshCatalog();
    setStatusMsg(
      pick(
        lang,
        `${count} produits importés depuis CSV vers PostgreSQL.`,
        `${count} products imported from CSV to PostgreSQL.`,
        `تم استيراد ${count} منتجاً من CSV إلى PostgreSQL.`
      )
    );
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `proj_${Date.now()}`;
    await api.admin.upsertProject(id, {
      titleFr: prTitleFr.trim(),
      titleEn: (prTitleEn || prTitleFr).trim(),
      titleAr: prTitleAr.trim(),
      summaryFr: prSummaryFr.trim(),
      summaryEn: (prSummaryEn || prSummaryFr).trim(),
      summaryAr: prSummaryAr.trim(),
      category: prCat,
      categoryAr: prCatAr.trim(),
      location: prLoc,
      lat: Number(prLat) || 30.2144,
      lng: Number(prLng) || -9.3708,
      minBudgetMad: Number(prBudget) || 300000,
      projectedRoi: prRoi,
      hectares: prHectares,
      auditStatus: 'audited',
      imageUrl: IMG_GREENHOUSE,
    });
    setPrTitleFr('');
    setPrTitleEn('');
    setPrTitleAr('');
    setPrSummaryFr('');
    setPrSummaryEn('');
    setPrSummaryAr('');
    setPrCatAr('');
    await onRefreshCatalog();
    setStatusMsg(
      pick(
        lang,
        'Projet ajouté sur la carte Google Maps.',
        'Project added to the Google Maps view.',
        'تمت إضافة المشروع إلى خريطة Google Maps.'
      )
    );
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `art_${Date.now()}`;
    await api.admin.upsertArticle(id, {
      titleFr: aTitleFr.trim(),
      titleEn: (aTitleEn || aTitleFr).trim(),
      titleAr: aTitleAr.trim(),
      excerptFr: aExcerptFr.trim(),
      excerptEn: (aExcerptEn || aExcerptFr).trim(),
      excerptAr: aExcerptAr.trim(),
      contentFr: aContentFr.trim(),
      contentEn: (aContentEn || aContentFr).trim(),
      contentAr: aContentAr.trim(),
      category: aCat,
      categoryAr: aCatAr.trim(),
      readTime: '5 min',
      imageUrl: IMG_HERO,
      publishedAt: new Date().toISOString().slice(0, 10),
    });
    setATitleFr('');
    setATitleEn('');
    setATitleAr('');
    setAExcerptFr('');
    setAExcerptEn('');
    setAExcerptAr('');
    setAContentFr('');
    setAContentEn('');
    setAContentAr('');
    setACatAr('');
    await onRefreshCatalog();
    setStatusMsg(
      pick(lang, 'Article publié sur le blog.', 'Article published on the blog.', 'تم نشر المقال على المدونة.')
    );
  };

  const handleUpdateOrderStatus = async (order: OrderRecord, status: OrderRecord['status']) => {
    await api.admin.updateOrderStatus(order.id, status);
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
  };

  const handleVerifyMember = async (member: UserProfile) => {
    await api.admin.setUserVerified(member.uid, !member.verified);
    setMembers((prev) =>
      prev.map((m) => (m.uid === member.uid ? { ...m, verified: !m.verified } : m))
    );
  };

  const handleToggleCoAdmin = async (member: UserProfile) => {
    setStatusMsg(null);
    try {
      const updated = await api.admin.setUserAdmin(member.uid, !member.isAdmin);
      setMembers((prev) => prev.map((m) => (m.uid === member.uid ? updated : m)));
      setStatusMsg(
        updated.isAdmin
          ? pick(
              lang,
              `${updated.fullName || updated.email} est maintenant co-admin.`,
              `${updated.fullName || updated.email} is now a co-admin.`,
              `${updated.fullName || updated.email} أصبح الآن مسؤولاً مشاركاً.`
            )
          : pick(
              lang,
              `${updated.fullName || updated.email} n'est plus co-admin.`,
              `${updated.fullName || updated.email} is no longer a co-admin.`,
              `${updated.fullName || updated.email} لم يعد مسؤولاً مشاركاً.`
            )
      );
    } catch (err) {
      setStatusMsg(
        err instanceof Error
          ? err.message
          : pick(
              lang,
              'Erreur lors de la mise à jour du rôle admin',
              'Error updating the admin role',
              'خطأ أثناء تحديث دور المسؤول'
            )
      );
    }
  };

  const isProtectedAdminEmail = (email: string) => {
    const lower = email.toLowerCase();
    return lower === ADMIN_EMAIL.toLowerCase() || lower === RESERVE_ADMIN_EMAIL.toLowerCase();
  };

  const formatBackupDate = (iso: string) =>
    new Date(iso).toLocaleString(pick(lang, 'fr-FR', 'en-GB', 'ar-MA'), {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const handleFullBackup = async () => {
    setStatusMsg(null);
    try {
      const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

      exportRowsToCsv(
        'agrinex-backup-produits.csv',
        ['id', 'titleFr', 'titleEn', 'titleAr', 'category', 'location', 'priceMad', 'stock', 'productType', 'featured'],
        products.map((p) => [
          p.id,
          p.titleFr,
          p.titleEn || '',
          p.titleAr || '',
          p.category,
          p.location,
          p.priceMad,
          p.stock,
          p.productType,
          p.featured,
        ])
      );
      await delay(150);

      exportRowsToCsv(
        'agrinex-backup-projets.csv',
        ['id', 'titleFr', 'titleEn', 'titleAr', 'category', 'location', 'lat', 'lng', 'minBudgetMad', 'projectedRoi', 'hectares', 'auditStatus'],
        projects.map((p) => [
          p.id,
          p.titleFr,
          p.titleEn || '',
          p.titleAr || '',
          p.category,
          p.location,
          p.lat,
          p.lng,
          p.minBudgetMad,
          p.projectedRoi || '',
          p.hectares || '',
          p.auditStatus,
        ])
      );
      await delay(150);

      exportRowsToCsv(
        'agrinex-backup-articles.csv',
        ['id', 'titleFr', 'titleEn', 'titleAr', 'category', 'readTime', 'publishedAt'],
        articles.map((a) => [
          a.id,
          a.titleFr,
          a.titleEn || '',
          a.titleAr || '',
          a.category,
          a.readTime || '',
          a.publishedAt || '',
        ])
      );
      await delay(150);

      exportRowsToCsv(
        'agrinex-backup-commandes.csv',
        ['orderNumber', 'customerName', 'customerEmail', 'customerPhone', 'city', 'totalMad', 'status'],
        orders.map((o) => [
          o.orderNumber,
          o.customerName,
          o.customerEmail,
          o.customerPhone,
          o.city,
          o.totalMad,
          o.status,
        ])
      );
      await delay(150);

      exportRowsToCsv(
        'agrinex-backup-reunions.csv',
        ['requesterName', 'requesterEmail', 'requesterPhone', 'requesterProfile', 'targetParty', 'transactionType', 'location', 'meetingDate', 'meetingTime', 'status'],
        meetings.map((m) => [
          m.requesterName,
          m.requesterEmail,
          m.requesterPhone || '',
          m.requesterProfile,
          m.targetParty,
          m.transactionType,
          m.location,
          m.meetingDate,
          m.meetingTime,
          m.status,
        ])
      );
      await delay(150);

      exportRowsToCsv(
        'agrinex-backup-membres.csv',
        ['fullName', 'email', 'phone', 'profileType', 'city', 'country', 'verified', 'isAdmin'],
        members.map((m) => [
          m.fullName,
          m.email,
          m.phone || '',
          m.profileType,
          m.city || '',
          m.country || '',
          m.verified,
          m.isAdmin,
        ])
      );
      await delay(150);

      const result = await api.admin.recordBackup({
        scope: 'full_csv',
        counts: {
          products: products.length,
          projects: projects.length,
          articles: articles.length,
          orders: orders.length,
          meetings: meetings.length,
          members: members.length,
        },
      });
      setBackupStatus(result.status);
      setStatusMsg(
        pick(lang, `Sauvegarde mensuelle enregistrée (6 fichiers CSV/Excel : produits, projets, articles, commandes, réunions, membres). Prochaine échéance : ${formatBackupDate(result.status.dueAt)}.`, `Monthly backup recorded (6 CSV/Excel files: products, projects, articles, orders, meetings, members). Next due: ${formatBackupDate(result.status.dueAt)}.`, `تم تسجيل النسخة الاحتياطية الشهرية (6 ملفات CSV/Excel: المنتجات، المشاريع، المقالات، الطلبات، الاجتماعات، الأعضاء). الموعد القادم: ${formatBackupDate(result.status.dueAt)}.`)
      );
    } catch (err) {
      setStatusMsg(
        err instanceof Error
          ? err.message
          : pick(lang, 'Erreur lors de la sauvegarde', 'Backup error', 'خطأ أثناء إنشاء النسخة الاحتياطية')
      );
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="bg-[#0D2537] text-[#F8F7F2] rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#F2C94C]">
            {pick(lang, 'AGRINEX No-Code Back-Office', 'AGRINEX No-Code Back-Office', 'لوحة تحكم AGRINEX بدون كود')} · {user.email}
          </p>
          <h1 className="text-2xl font-bold mt-1">
            {pick(lang, 'Gestion Catalogue, Projets, Blog & Exports (CSV / Excel / PDF)', 'Manage Catalog, Projects, Blog & Exports (CSV / Excel / PDF)', 'إدارة الكتالوج والمشاريع والمدونة والتصدير (CSV / Excel / PDF)')}
          </h1>
        </div>
        <button
          onClick={handleSeedDatabase}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#688B44] text-white text-xs font-semibold hover:bg-[#688B44]/90 self-start lg:self-auto"
        >
          <Database className="w-4 h-4" />
          <span>
            {pick(
              lang,
              'Synchroniser catalogue initial → PostgreSQL',
              'Sync initial catalog → PostgreSQL',
              'مزامنة الكتالوج الأولي → PostgreSQL'
            )}
          </span>
        </button>
      </div>

      {backupStatus && (
        <div
          className={`rounded-xl border p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
            backupStatus.isDue
              ? 'bg-[#F2C94C]/20 border-[#C49A6C]'
              : 'bg-white border-[#688B44]/40'
          }`}
        >
          <div className="flex items-start gap-3">
            {backupStatus.isDue ? (
              <AlertTriangle className="w-5 h-5 text-[#9A6B1F] shrink-0 mt-0.5" />
            ) : (
              <CalendarClock className="w-5 h-5 text-[#688B44] shrink-0 mt-0.5" />
            )}
            <div className="space-y-1 text-xs">
              <p className="font-bold text-[#0D2537] text-sm">
                {backupStatus.isDue
                  ? pick(lang, 'Rappel de sauvegarde mensuelle', 'Monthly backup reminder', 'تذكير بالنسخة الاحتياطية الشهرية')
                  : pick(lang, 'Sauvegarde mensuelle à jour', 'Monthly backup up to date', 'النسخة الاحتياطية الشهرية محدثة')}
              </p>
              <p className="text-[#0D2537]/75">
                {backupStatus.lastBackupAt
                  ? pick(
                      lang,
                      `Dernière sauvegarde : ${formatBackupDate(backupStatus.lastBackupAt)}${
                        backupStatus.daysSinceLastBackup !== null
                          ? ` (il y a ${backupStatus.daysSinceLastBackup} jour${
                              backupStatus.daysSinceLastBackup > 1 ? 's' : ''
                            })`
                          : ''
                      }${
                        backupStatus.history[0]?.performedByEmail
                          ? ` · par ${backupStatus.history[0].performedByEmail}`
                          : ''
                      }. Prochaine échéance : ${formatBackupDate(backupStatus.dueAt)}.`,
                      `Last backup: ${formatBackupDate(backupStatus.lastBackupAt)}${
                        backupStatus.daysSinceLastBackup !== null
                          ? ` (${backupStatus.daysSinceLastBackup} day${
                              backupStatus.daysSinceLastBackup > 1 ? 's' : ''
                            } ago)`
                          : ''
                      }${
                        backupStatus.history[0]?.performedByEmail
                          ? ` · by ${backupStatus.history[0].performedByEmail}`
                          : ''
                      }. Next due: ${formatBackupDate(backupStatus.dueAt)}.`,
                      `آخر نسخة احتياطية: ${formatBackupDate(backupStatus.lastBackupAt)}${
                        backupStatus.daysSinceLastBackup !== null
                          ? ` (منذ ${backupStatus.daysSinceLastBackup} يوم)`
                          : ''
                      }${
                        backupStatus.history[0]?.performedByEmail
                          ? ` · بواسطة ${backupStatus.history[0].performedByEmail}`
                          : ''
                      }. الموعد القادم: ${formatBackupDate(backupStatus.dueAt)}.`
                    )
                  : pick(lang, 'Aucune sauvegarde enregistrée. Exportez le catalogue, les commandes, réunions et membres en CSV/Excel pour sécuriser vos données PostgreSQL.', 'No backup recorded yet. Export catalog, orders, meetings and members to CSV/Excel to secure your PostgreSQL data.', 'لا توجد نسخة احتياطية مسجلة. صدّر الكتالوج والطلبات والاجتماعات والأعضاء بصيغة CSV/Excel لتأمين بيانات PostgreSQL.')}
              </p>
              {backupStatus.isDue && (
                <p className="text-[#0D2537]/70">
                  {pick(lang, 'Un export complet CSV/Excel (produits, projets, articles, commandes, réunions, membres) est recommandé chaque mois.', 'A full CSV/Excel export (products, projects, articles, orders, meetings, members) is recommended every month.', 'يُنصح بإجراء تصدير كامل CSV/Excel (المنتجات، المشاريع، المقالات، الطلبات، الاجتماعات، الأعضاء) كل شهر.')}
                </p>
              )}
            </div>
          </div>
          <button
            onClick={() => void handleFullBackup()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#688B44] text-white text-xs font-semibold hover:bg-[#688B44]/90 shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>
              {pick(lang, 'Sauvegarde complète CSV / Excel', 'Full CSV / Excel backup', 'نسخة احتياطية كاملة CSV / Excel')}
            </span>
          </button>
        </div>
      )}

      {statusMsg && (
        <div className="p-3.5 rounded-lg bg-[#688B44]/15 border border-[#688B44]/40 text-xs font-medium text-[#0D2537] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#688B44]" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#C49A6C]/30 pb-3">
        {(
          [
            {
              id: 'products',
              label: pick(
                lang,
                `Produits (${products.length})`,
                `Products (${products.length})`,
                `المنتجات (${products.length})`
              ),
            },
            {
              id: 'projects',
              label: pick(
                lang,
                `Projets Carte (${projects.length})`,
                `Map Projects (${projects.length})`,
                `مشاريع الخريطة (${projects.length})`
              ),
            },
            {
              id: 'articles',
              label: pick(lang, `Blog (${articles.length})`, `Blog (${articles.length})`, `المدونة (${articles.length})`),
            },
            {
              id: 'orders',
              label: pick(
                lang,
                `Commandes (${orders.length})`,
                `Orders (${orders.length})`,
                `الطلبات (${orders.length})`
              ),
            },
            {
              id: 'meetings',
              label: pick(
                lang,
                `Réunions (${meetings.length})`,
                `Meetings (${meetings.length})`,
                `الاجتماعات (${meetings.length})`
              ),
            },
            {
              id: 'leads',
              label: pick(
                lang,
                `Demandes (${leads.length})`,
                `Inquiries (${leads.length})`,
                `الطلبات (${leads.length})`
              ),
            },
            {
              id: 'members',
              label: pick(
                lang,
                `Membres (${members.length})`,
                `Members (${members.length})`,
                `الأعضاء (${members.length})`
              ),
            },
          ] as { id: AdminTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              tab === t.id
                ? 'bg-[#0D2537] text-[#F8F7F2]'
                : 'bg-white border border-[#C49A6C]/35 text-[#0D2537]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PRODUCTS CRUD + CSV/EXCEL/PDF */}
      {tab === 'products' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#C49A6C]/35 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() =>
                  exportRowsToCsv(
                    'agrinex-produits-excel.csv',
                    ['id', 'titleFr', 'titleEn', 'titleAr', 'category', 'location', 'priceMad', 'stock', 'productType'],
                    products.map((p) => [
                      p.id,
                      p.titleFr,
                      p.titleEn || '',
                      p.titleAr || '',
                      p.category,
                      p.location,
                      p.priceMad,
                      p.stock,
                      p.productType,
                    ])
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#688B44] text-white text-xs font-semibold"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>{pick(lang, 'Exporter CSV / Excel', 'Export CSV / Excel', 'تصدير CSV / Excel')}</span>
              </button>
              <button
                onClick={() =>
                  exportRowsToPdf(
                    pick(lang, 'Catalogue Produits', 'Product Catalog', 'كتالوج المنتجات'),
                    ['ID', 'Titre', 'Categorie', 'Zone', 'Prix MAD', 'Stock'],
                    products.map((p) => [
                      p.id,
                      p.titleFr,
                      p.category,
                      p.location,
                      p.priceMad,
                      p.stock,
                    ]),
                    'agrinex-catalogue.pdf'
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0D2537] text-white text-xs font-semibold"
              >
                <FileText className="w-4 h-4 text-[#F2C94C]" />
                <span>{pick(lang, 'Exporter PDF', 'Export PDF', 'تصدير PDF')}</span>
              </button>
            </div>

            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#C49A6C]/45 bg-[#F8F7F2] text-xs font-semibold cursor-pointer">
              <Upload className="w-4 h-4 text-[#688B44]" />
              <span>{pick(lang, 'Importer CSV Produits', 'Import Products CSV', 'استيراد CSV للمنتجات')}</span>
              <input
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => void handleImportCsvProducts(e.target.files?.[0])}
              />
            </label>
          </div>

          <form
            onSubmit={handleSaveProduct}
            className="bg-white border border-[#C49A6C]/35 rounded-xl p-6 space-y-4"
          >
            <h2 className="text-base font-bold text-[#0D2537] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#688B44]" />
              <span>
                {editProdId
                  ? pick(
                      lang,
                      `Modifier produit (${editProdId})`,
                      `Edit product (${editProdId})`,
                      `تعديل المنتج (${editProdId})`
                    )
                  : pick(
                      lang,
                      'Ajouter un nouveau produit / service',
                      'Add a new product / service',
                      'إضافة منتج / خدمة جديدة'
                    )}
              </span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <input
                type="text"
                required
                value={pTitleFr}
                onChange={(e) => setPTitleFr(e.target.value)}
                placeholder={pick(lang, 'Titre FR *', 'Title FR *', 'العنوان بالفرنسية *')}
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <input
                type="text"
                value={pTitleEn}
                onChange={(e) => setPTitleEn(e.target.value)}
                placeholder={pick(lang, 'Titre EN', 'Title EN', 'العنوان بالإنجليزية')}
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <input
                type="text"
                value={pTitleAr}
                onChange={(e) => setPTitleAr(e.target.value)}
                placeholder={pick(lang, 'Titre AR', 'Title AR', 'العنوان بالعربية')}
                dir="rtl"
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <select
                value={pType}
                onChange={(e) => setPType(e.target.value as ProductType)}
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              >
                <option value="physical">{pick(lang, 'Physique', 'Physical', 'مادي')}</option>
                <option value="digital">{pick(lang, 'Numérique', 'Digital', 'رقمي')}</option>
                <option value="subscription">{pick(lang, 'Abonnement', 'Subscription', 'اشتراك')}</option>
              </select>
              <select
                value={pCat}
                onChange={(e) => setPCat(e.target.value as ProductCategory)}
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              >
                <option value="engrais">{pick(lang, 'Engrais', 'Fertilizers', 'أسمدة')}</option>
                <option value="semences">{pick(lang, 'Semences', 'Seeds', 'بذور')}</option>
                <option value="irrigation">{pick(lang, 'Irrigation / Outils', 'Irrigation / Tools', 'السقي / الأدوات')}</option>
                <option value="transport">{pick(lang, 'Transport', 'Transport', 'النقل')}</option>
                <option value="etudes">{pick(lang, 'Études', 'Studies', 'الدراسات')}</option>
                <option value="abonnements">{pick(lang, 'Abonnements', 'Subscriptions', 'الاشتراكات')}</option>
              </select>
              <input
                type="text"
                value={pLoc}
                onChange={(e) => setPLoc(e.target.value)}
                placeholder={pick(lang, 'Localisation', 'Location', 'الموقع')}
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <input
                type="number"
                required
                value={pPrice}
                onChange={(e) => setPPrice(e.target.value)}
                placeholder={pick(lang, 'Prix MAD', 'Price MAD', 'السعر بالدرهم')}
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm tabular-nums"
              />
              <input
                type="number"
                required
                value={pStock}
                onChange={(e) => setPStock(e.target.value)}
                placeholder={pick(lang, 'Stock', 'Stock', 'المخزون')}
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm tabular-nums"
              />
              <select
                value={pImage}
                onChange={(e) => setPImage(e.target.value)}
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              >
                <option value={IMG_FERTILIZER}>{pick(lang, 'Photo: Engrais & Semences', 'Photo: Fertilizers & Seeds', 'صورة: أسمدة وبذور')}</option>
                <option value={IMG_IRRIGATION}>{pick(lang, 'Photo: Station Irrigation', 'Photo: Irrigation Station', 'صورة: محطة السقي')}</option>
                <option value={IMG_LOGISTICS}>{pick(lang, 'Photo: Camion Frigorifique', 'Photo: Refrigerated Truck', 'صورة: شاحنة مبردة')}</option>
                <option value={IMG_HERO}>{pick(lang, 'Photo: Serres Biougra', 'Photo: Biougra Greenhouses', 'صورة: دفيئات بيوكرى')}</option>
                <option value={IMG_GREENHOUSE}>{pick(lang, 'Photo: Intérieur Serre', 'Photo: Greenhouse Interior', 'صورة: داخل الدفيئة')}</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                value={pSizes}
                onChange={(e) => setPSizes(e.target.value)}
                placeholder={pick(lang, 'Tailles (séparées par virgule)', 'Sizes (comma-separated)', 'الأحجام (مفصولة بفاصلة)')}
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <input
                type="text"
                value={pColors}
                onChange={(e) => setPColors(e.target.value)}
                placeholder={pick(lang, 'Couleurs / Formules (virgule)', 'Colors / Formulas (comma)', 'الألوان / التركيبات (بفاصلة)')}
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <textarea
                rows={2}
                value={pDescFr}
                onChange={(e) => setPDescFr(e.target.value)}
                placeholder={pick(lang, 'Description technique FR', 'Technical description FR', 'الوصف التقني بالفرنسية')}
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <textarea
                rows={2}
                value={pDescEn}
                onChange={(e) => setPDescEn(e.target.value)}
                placeholder={pick(lang, 'Description technique EN', 'Technical description EN', 'الوصف التقني بالإنجليزية')}
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <textarea
                rows={2}
                value={pDescAr}
                onChange={(e) => setPDescAr(e.target.value)}
                placeholder={pick(lang, 'Description technique AR', 'Technical description AR', 'الوصف التقني بالعربية')}
                dir="rtl"
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-xs font-semibold"
            >
              {editProdId
                ? pick(lang, 'Mettre à jour produit', 'Update product', 'تحديث المنتج')
                : pick(lang, 'Publier produit', 'Publish product', 'نشر المنتج')}
            </button>
          </form>

          <div className="bg-white border border-[#C49A6C]/35 rounded-xl overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-[#F8F7F2] border-b border-[#C49A6C]/25 text-[#0D2537]">
                <tr>
                  <th className="p-3.5">{pick(lang, 'Produit', 'Product', 'المنتج')}</th>
                  <th className="p-3.5">{pick(lang, 'Catégorie', 'Category', 'الفئة')}</th>
                  <th className="p-3.5">{pick(lang, 'Zone', 'Zone', 'المنطقة')}</th>
                  <th className="p-3.5 text-end">{pick(lang, 'Prix (MAD)', 'Price (MAD)', 'السعر (درهم)')}</th>
                  <th className="p-3.5 text-end">{pick(lang, 'Stock', 'Stock', 'المخزون')}</th>
                  <th className="p-3.5 text-end">{pick(lang, 'Actions', 'Actions', 'إجراءات')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C49A6C]/20">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="p-3.5 font-medium text-[#0D2537]">
                      {tField(lang, p.titleFr, p.titleEn, p.titleAr)}
                    </td>
                    <td className="p-3.5 text-[#688B44]">
                      {productCategoryLabel(lang, p.category)}
                    </td>
                    <td className="p-3.5">{locLabel(p.location, lang)}</td>
                    <td className="p-3.5 text-end tabular-nums font-semibold">
                      {p.priceMad.toLocaleString(pick(lang, 'fr-FR', 'en-GB', 'ar-MA'))}
                    </td>
                    <td className="p-3.5 text-end tabular-nums">{p.stock}</td>
                    <td className="p-3.5 text-end space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => {
                          setEditProdId(p.id);
                          setPTitleFr(p.titleFr);
                          setPTitleEn(p.titleEn);
                          setPTitleAr(p.titleAr || '');
                          setPDescFr(p.descriptionFr);
                          setPDescEn(p.descriptionEn);
                          setPDescAr(p.descriptionAr || '');
                          setPType(p.productType);
                          setPCat(p.category);
                          setPLoc(p.location);
                          setPPrice(String(p.priceMad));
                          setPStock(String(p.stock));
                          setPSizes(p.sizes.join(', '));
                          setPColors(p.colors.join(', '));
                          setPImage(p.imageUrl);
                        }}
                        className="text-[#0D2537] underline"
                      >
                        {pick(lang, 'Éditer', 'Edit', 'تعديل')}
                      </button>
                      <button
                        onClick={() => void handleDeleteProduct(p.id)}
                        className="text-red-700 inline-flex items-center"
                        aria-label={pick(lang, 'Supprimer', 'Delete', 'حذف')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: PROJECTS MAP CRUD */}
      {tab === 'projects' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveProject}
            className="bg-white border border-[#C49A6C]/35 rounded-xl p-6 space-y-4"
          >
            <h2 className="text-base font-bold text-[#0D2537]">
              {pick(
                lang,
                'Ajouter une opportunité d’investissement sur Google Maps',
                'Add an investment opportunity to Google Maps',
                'إضافة فرصة استثمارية على Google Maps'
              )}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <input
                type="text"
                required
                value={prTitleFr}
                onChange={(e) => setPrTitleFr(e.target.value)}
                placeholder={pick(lang, 'Titre projet FR *', 'Project title FR *', 'عنوان المشروع بالفرنسية *')}
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <input
                type="text"
                value={prTitleEn}
                onChange={(e) => setPrTitleEn(e.target.value)}
                placeholder={pick(lang, 'Titre projet EN', 'Project title EN', 'عنوان المشروع بالإنجليزية')}
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <input
                type="text"
                value={prTitleAr}
                onChange={(e) => setPrTitleAr(e.target.value)}
                placeholder={pick(lang, 'Titre projet AR', 'Project title AR', 'عنوان المشروع بالعربية')}
                dir="rtl"
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <input
                type="text"
                value={prLoc}
                onChange={(e) => setPrLoc(e.target.value)}
                placeholder={pick(lang, 'Zone (ex: Biougra Centre)', 'Zone (e.g. Central Biougra)', 'المنطقة (مثلاً: وسط بيوكرى)')}
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <input
                type="text"
                value={prCat}
                onChange={(e) => setPrCat(e.target.value)}
                placeholder={pick(lang, 'Catégorie', 'Category', 'الفئة')}
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <input
                type="text"
                value={prCatAr}
                onChange={(e) => setPrCatAr(e.target.value)}
                placeholder={pick(lang, 'Catégorie AR', 'Category AR', 'الفئة بالعربية')}
                dir="rtl"
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <input
                type="number"
                step="0.0001"
                value={prLat}
                onChange={(e) => setPrLat(e.target.value)}
                placeholder="Latitude (30.2144)"
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm tabular-nums"
              />
              <input
                type="number"
                step="0.0001"
                value={prLng}
                onChange={(e) => setPrLng(e.target.value)}
                placeholder="Longitude (-9.3708)"
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm tabular-nums"
              />
              <input
                type="number"
                value={prBudget}
                onChange={(e) => setPrBudget(e.target.value)}
                placeholder={pick(lang, 'Ticket min MAD', 'Min ticket MAD', 'الحد الأدنى للاستثمار بالدرهم')}
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm tabular-nums"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <textarea
                rows={2}
                value={prSummaryFr}
                onChange={(e) => setPrSummaryFr(e.target.value)}
                placeholder={pick(lang, 'Résumé technique & juridique FR', 'Technical & legal summary FR', 'الملخص التقني والقانوني بالفرنسية')}
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <textarea
                rows={2}
                value={prSummaryEn}
                onChange={(e) => setPrSummaryEn(e.target.value)}
                placeholder={pick(lang, 'Résumé technique & juridique EN', 'Technical & legal summary EN', 'الملخص التقني والقانوني بالإنجليزية')}
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <textarea
                rows={2}
                value={prSummaryAr}
                onChange={(e) => setPrSummaryAr(e.target.value)}
                placeholder={pick(lang, 'Résumé technique & juridique AR', 'Technical & legal summary AR', 'الملخص التقني والقانوني بالعربية')}
                dir="rtl"
                className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-xs font-semibold"
            >
              {pick(lang, 'Publier sur la carte', 'Publish to map', 'نشر على الخريطة')}
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: BLOG CRUD */}
      {tab === 'articles' && (
        <form
          onSubmit={handleSaveArticle}
          className="bg-white border border-[#C49A6C]/35 rounded-xl p-6 space-y-4"
        >
          <h2 className="text-base font-bold text-[#0D2537]">
            {pick(lang, 'Publier un article de blog', 'Publish a blog article', 'نشر مقال في المدونة')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <input
              type="text"
              required
              value={aTitleFr}
              onChange={(e) => setATitleFr(e.target.value)}
              placeholder={pick(lang, 'Titre article FR *', 'Article title FR *', 'عنوان المقال بالفرنسية *')}
              className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
            <input
              type="text"
              value={aTitleEn}
              onChange={(e) => setATitleEn(e.target.value)}
              placeholder={pick(lang, 'Titre article EN', 'Article title EN', 'عنوان المقال بالإنجليزية')}
              className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
            <input
              type="text"
              value={aTitleAr}
              onChange={(e) => setATitleAr(e.target.value)}
              placeholder={pick(lang, 'Titre article AR', 'Article title AR', 'عنوان المقال بالعربية')}
              dir="rtl"
              className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
            <input
              type="text"
              value={aCat}
              onChange={(e) => setACat(e.target.value)}
              placeholder={pick(lang, 'Catégorie FR', 'Category FR', 'الفئة بالفرنسية')}
              className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
            <input
              type="text"
              value={aCatAr}
              onChange={(e) => setACatAr(e.target.value)}
              placeholder={pick(lang, 'Catégorie AR', 'Category AR', 'الفئة بالعربية')}
              dir="rtl"
              className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <input
              type="text"
              value={aExcerptFr}
              onChange={(e) => setAExcerptFr(e.target.value)}
              placeholder={pick(lang, 'Accroche courte FR', 'Short excerpt FR', 'مقتطف قصير بالفرنسية')}
              className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
            <input
              type="text"
              value={aExcerptEn}
              onChange={(e) => setAExcerptEn(e.target.value)}
              placeholder={pick(lang, 'Accroche courte EN', 'Short excerpt EN', 'مقتطف قصير بالإنجليزية')}
              className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
            <input
              type="text"
              value={aExcerptAr}
              onChange={(e) => setAExcerptAr(e.target.value)}
              placeholder={pick(lang, 'Accroche courte AR', 'Short excerpt AR', 'مقتطف قصير بالعربية')}
              dir="rtl"
              className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <textarea
              rows={4}
              required
              value={aContentFr}
              onChange={(e) => setAContentFr(e.target.value)}
              placeholder={pick(lang, 'Contenu complet de l’article FR...', 'Full article content FR...', 'المحتوى الكامل للمقال بالفرنسية...')}
              className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
            <textarea
              rows={4}
              value={aContentEn}
              onChange={(e) => setAContentEn(e.target.value)}
              placeholder={pick(lang, 'Contenu complet de l’article EN...', 'Full article content EN...', 'المحتوى الكامل للمقال بالإنجليزية...')}
              className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
            <textarea
              rows={4}
              value={aContentAr}
              onChange={(e) => setAContentAr(e.target.value)}
              placeholder={pick(lang, 'Contenu complet de l’article AR...', 'Full article content AR...', 'المحتوى الكامل للمقال بالعربية...')}
              dir="rtl"
              className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-xs font-semibold"
          >
            {pick(lang, 'Publier article', 'Publish article', 'نشر المقال')}
          </button>
        </form>
      )}

      {/* TAB 4: ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              onClick={() =>
                exportRowsToCsv(
                  'agrinex-commandes.csv',
                  ['orderNumber', 'customerName', 'phone', 'city', 'totalMad', 'status'],
                  orders.map((o) => [
                    o.orderNumber,
                    o.customerName,
                    o.customerPhone,
                    o.city,
                    o.totalMad,
                    o.status,
                  ])
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#688B44] text-white text-xs font-semibold"
            >
              <Download className="w-4 h-4" />
              <span>{pick(lang, 'Export Commandes CSV/Excel', 'Export Orders CSV/Excel', 'تصدير الطلبات CSV/Excel')}</span>
            </button>
          </div>
          <div className="bg-white border border-[#C49A6C]/35 rounded-xl overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-[#F8F7F2] border-b border-[#C49A6C]/25">
                <tr>
                  <th className="p-3.5">{pick(lang, 'Réf', 'Ref', 'المرجع')}</th>
                  <th className="p-3.5">{pick(lang, 'Client', 'Customer', 'العميل')}</th>
                  <th className="p-3.5">{pick(lang, 'Ville', 'City', 'المدينة')}</th>
                  <th className="p-3.5 text-end">{pick(lang, 'Total MAD', 'Total MAD', 'المجموع بالدرهم')}</th>
                  <th className="p-3.5">{pick(lang, 'Statut', 'Status', 'الحالة')}</th>
                  <th className="p-3.5 text-end">{pick(lang, 'Facture', 'Invoice', 'الفاتورة')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C49A6C]/20">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="p-3.5 font-mono">{o.orderNumber}</td>
                    <td className="p-3.5">{o.customerName}</td>
                    <td className="p-3.5">{o.city}</td>
                    <td className="p-3.5 text-end tabular-nums font-semibold">
                      {o.totalMad.toLocaleString(pick(lang, 'fr-FR', 'en-GB', 'ar-MA'))}
                    </td>
                    <td className="p-3.5">
                      <select
                        value={o.status}
                        onChange={(e) =>
                          void handleUpdateOrderStatus(o, e.target.value as OrderRecord['status'])
                        }
                        className="px-2 py-1 rounded border border-[#C49A6C]/40 bg-[#F8F7F2]"
                      >
                        <option value="pending">{orderStatusLabel(lang, 'pending')}</option>
                        <option value="confirmed">{orderStatusLabel(lang, 'confirmed')}</option>
                        <option value="shipped">{orderStatusLabel(lang, 'shipped')}</option>
                        <option value="delivered">{orderStatusLabel(lang, 'delivered')}</option>
                        <option value="cancelled">{orderStatusLabel(lang, 'cancelled')}</option>
                      </select>
                    </td>
                    <td className="p-3.5 text-end">
                      <button
                        onClick={() => generateOrderInvoicePdf(o)}
                        className="underline font-semibold text-[#0D2537]"
                      >
                        PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: MEETINGS */}
      {tab === 'meetings' && (
        <div className="bg-white border border-[#C49A6C]/35 rounded-xl overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-[#F8F7F2] border-b border-[#C49A6C]/25">
              <tr>
                <th className="p-3.5">{pick(lang, 'Demandeur', 'Requester', 'مقدم الطلب')}</th>
                <th className="p-3.5">{pick(lang, 'Transaction', 'Transaction', 'المعاملة')}</th>
                <th className="p-3.5">{pick(lang, 'Partie prenante', 'Counterparty', 'الطرف المعني')}</th>
                <th className="p-3.5">{pick(lang, 'Date & Heure', 'Date & Time', 'التاريخ والساعة')}</th>
                <th className="p-3.5">{pick(lang, 'Statut', 'Status', 'الحالة')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C49A6C]/20">
              {meetings.map((m) => (
                <tr key={m.id}>
                  <td className="p-3.5 font-medium">{m.requesterName}</td>
                  <td className="p-3.5">{m.transactionType}</td>
                  <td className="p-3.5">{m.targetParty}</td>
                  <td className="p-3.5 tabular-nums">
                    {m.meetingDate} {m.meetingTime}
                  </td>
                  <td className="p-3.5 text-[#688B44] font-semibold">
                    {meetingStatusLabel(lang, m.status)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 6: LEADS (private inquiries, admin-only view) */}
      {tab === 'leads' && (
        <div className="bg-white border border-[#C49A6C]/35 rounded-xl overflow-x-auto">
          <table className="w-full text-start text-xs">
            <thead className="bg-[#F8F7F2] border-b border-[#C49A6C]/25">
              <tr>
                <th className="p-3.5">{pick(lang, 'Expéditeur', 'Sender', 'المرسل')}</th>
                <th className="p-3.5">{pick(lang, 'Contact', 'Contact', 'الاتصال')}</th>
                <th className="p-3.5">{pick(lang, 'Sujet', 'Subject', 'الموضوع')}</th>
                <th className="p-3.5">{pick(lang, 'Message', 'Message', 'الرسالة')}</th>
                <th className="p-3.5">{pick(lang, 'Date', 'Date', 'التاريخ')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C49A6C]/20">
              {leads.map((l) => (
                <tr key={l.id}>
                  <td className="p-3.5 font-medium">{l.name}</td>
                  <td className="p-3.5">
                    {l.email}
                    {l.phone ? ` · ${l.phone}` : ''}
                  </td>
                  <td className="p-3.5">{l.subject}</td>
                  <td className="p-3.5 max-w-xs whitespace-pre-line">{l.message}</td>
                  <td className="p-3.5 tabular-nums">
                    {l.createdAt
                      ? new Date(String(l.createdAt)).toLocaleDateString(pick(lang, 'fr-FR', 'en-GB', 'ar-MA'))
                      : '-'}
                  </td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-5 text-center text-[#0D2537]/60">
                    {pick(lang, 'Aucune demande pour le moment.', 'No inquiries yet.', 'لا توجد طلبات بعد.')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 7: MEMBERS */}
      {tab === 'members' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              onClick={() =>
                exportRowsToCsv(
                  'agrinex-membres.csv',
                  ['fullName', 'email', 'phone', 'profileType', 'city', 'country', 'verified'],
                  members.map((m) => [
                    m.fullName,
                    m.email,
                    m.phone || '',
                    m.profileType,
                    m.city || '',
                    m.country || '',
                    m.verified,
                  ])
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#688B44] text-white text-xs font-semibold"
            >
              <Download className="w-4 h-4" />
              <span>{pick(lang, 'Export Membres CSV/Excel', 'Export Members CSV/Excel', 'تصدير الأعضاء CSV/Excel')}</span>
            </button>
          </div>
          <div className="bg-white border border-[#C49A6C]/35 rounded-xl overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-[#F8F7F2] border-b border-[#C49A6C]/25">
                <tr>
                  <th className="p-3.5">{pick(lang, 'Nom', 'Name', 'الاسم')}</th>
                  <th className="p-3.5">{pick(lang, 'Profil', 'Profile', 'الملف')}</th>
                  <th className="p-3.5">{pick(lang, 'Email / Tél', 'Email / Phone', 'البريد / الهاتف')}</th>
                  <th className="p-3.5">{pick(lang, 'Zone', 'Zone', 'المنطقة')}</th>
                  <th className="p-3.5">{pick(lang, 'Statut', 'Status', 'الحالة')}</th>
                  <th className="p-3.5">{pick(lang, 'Co-admin', 'Co-admin', 'مسؤول مشارك')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C49A6C]/20">
                {members.map((m) => (
                  <tr key={m.uid}>
                    <td className="p-3.5 font-medium">{m.fullName}</td>
                    <td className="p-3.5">{m.role || m.profileType}</td>
                    <td className="p-3.5">
                      {m.email} · {m.phone || '-'}
                    </td>
                    <td className="p-3.5">
                      {m.city}, {m.country}
                    </td>
                    <td className="p-3.5">
                      <button
                        onClick={() => void handleVerifyMember(m)}
                        className={`px-2.5 py-1 rounded text-xs font-semibold ${
                          m.verified
                            ? 'bg-[#688B44] text-white'
                            : 'bg-[#F8F7F2] border border-[#C49A6C]/45 text-[#0D2537]'
                        }`}
                      >
                        {m.verified
                          ? pick(lang, 'Vérifié', 'Verified', 'موثق')
                          : pick(lang, 'Valider dossier', 'Approve file', 'المصادقة على الملف')}
                      </button>
                    </td>
                    <td className="p-3.5">
                      {isProtectedAdminEmail(m.email) ? (
                        <span className="inline-flex px-2.5 py-1 rounded text-xs font-semibold bg-[#0D2537] text-[#F2C94C]">
                          {pick(lang, 'Admin protégé', 'Protected admin', 'مسؤول محمي')}
                        </span>
                      ) : (
                        <button
                          onClick={() => void handleToggleCoAdmin(m)}
                          className={`px-2.5 py-1 rounded text-xs font-semibold ${
                            m.isAdmin
                              ? 'bg-[#0D2537] text-white'
                              : 'bg-[#F8F7F2] border border-[#C49A6C]/45 text-[#0D2537]'
                          }`}
                        >
                          {m.isAdmin
                            ? pick(lang, 'Retirer co-admin', 'Remove co-admin', 'إزالة صلاحية المسؤول المشارك')
                            : pick(lang, 'Promouvoir co-admin', 'Promote to co-admin', 'ترقية إلى مسؤول مشارك')}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
