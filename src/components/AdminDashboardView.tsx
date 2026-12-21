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
} from '../data/seedData';
import {
  exportRowsToCsv,
  exportRowsToPdf,
  generateOrderInvoicePdf,
  parseCsvText,
} from '../utils/exports';

type AdminTab = 'products' | 'projects' | 'articles' | 'orders' | 'meetings' | 'members';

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
  const [members, setMembers] = useState<UserProfile[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [backupStatus, setBackupStatus] = useState<BackupStatus | null>(null);

  // Product Form State
  const [editProdId, setEditProdId] = useState<string | null>(null);
  const [pTitleFr, setPTitleFr] = useState('');
  const [pTitleEn, setPTitleEn] = useState('');
  const [pDescFr, setPDescFr] = useState('');
  const [pDescEn, setPDescEn] = useState('');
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
  const [prSummaryFr, setPrSummaryFr] = useState('');
  const [prCat, setPrCat] = useState('Serres Maraîchères');
  const [prLoc, setPrLoc] = useState('Biougra Centre');
  const [prLat, setPrLat] = useState('30.2144');
  const [prLng, setPrLng] = useState('-9.3708');
  const [prBudget, setPrBudget] = useState('450000');
  const [prRoi, setPrRoi] = useState('22% / an');
  const [prHectares, setPrHectares] = useState('5 ha');

  // Article Form State
  const [aTitleFr, setATitleFr] = useState('');
  const [aTitleEn, setATitleEn] = useState('');
  const [aExcerptFr, setAExcerptFr] = useState('');
  const [aContentFr, setAContentFr] = useState('');
  const [aCat, setACat] = useState('Stratégie & Eau');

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
        const [ordersData, meetingsData, usersData, backup] = await Promise.all([
          api.admin.listOrders(),
          api.admin.listMeetings(),
          api.admin.listUsers(),
          api.admin.backupStatus(),
        ]);
        setOrders(ordersData);
        setMeetings(meetingsData);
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
            {lang === 'fr' ? 'Console Administration AGRINEX' : 'AGRINEX Admin Console'}
          </h1>
          <p className="text-sm text-[#0D2537]/75">
            {lang === 'fr'
              ? `Connectez-vous avec le compte administrateur vérifié (${ADMIN_EMAIL}) pour ajouter ou modifier produits, articles, prix, photos et exporter vos données CSV/Excel/PDF sans toucher au code.`
              : `Sign in with the verified admin account (${ADMIN_EMAIL}) to manage products, articles, prices, photos, and CSV/Excel/PDF exports without touching code.`}
          </p>
          <button
            onClick={onNavigateMember}
            className="px-5 py-2.5 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-sm font-semibold"
          >
            {lang === 'fr' ? 'Aller à la connexion' : 'Go to Sign In'}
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
          summaryFr: pr.summaryFr,
          summaryEn: pr.summaryEn,
          category: pr.category,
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
          excerptFr: art.excerptFr,
          excerptEn: art.excerptEn,
          contentFr: art.contentFr,
          contentEn: art.contentEn,
          category: art.category,
          readTime: art.readTime,
          imageUrl: art.imageUrl,
          publishedAt: art.publishedAt,
        });
      }
      await onRefreshCatalog();
      setStatusMsg('Catalogue initial (produits, projets, articles) synchronisé dans PostgreSQL.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Erreur de synchronisation');
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = editProdId || `prod_${Date.now()}`;
    const payload = {
      id,
      titleFr: pTitleFr.trim(),
      titleEn: (pTitleEn || pTitleFr).trim(),
      descriptionFr: pDescFr.trim(),
      descriptionEn: (pDescEn || pDescFr).trim(),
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
    setPDescFr('');
    setPDescEn('');
    await onRefreshCatalog();
    setStatusMsg(`Produit ${id} enregistré sans toucher au code.`);
  };

  const handleDeleteProduct = async (id: string) => {
    await api.admin.deleteProduct(id);
    await onRefreshCatalog();
    setStatusMsg(`Produit ${id} supprimé.`);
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
        descriptionFr: (r.descriptionFr || '').slice(0, 1500),
        descriptionEn: (r.descriptionEn || r.descriptionFr || '').slice(0, 1500),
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
    setStatusMsg(`${count} produits importés depuis CSV vers PostgreSQL.`);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `proj_${Date.now()}`;
    await api.admin.upsertProject(id, {
      titleFr: prTitleFr.trim(),
      titleEn: (prTitleEn || prTitleFr).trim(),
      summaryFr: prSummaryFr.trim(),
      summaryEn: prSummaryFr.trim(),
      category: prCat,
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
    setPrSummaryFr('');
    await onRefreshCatalog();
    setStatusMsg('Projet ajouté sur la carte Google Maps.');
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = `art_${Date.now()}`;
    await api.admin.upsertArticle(id, {
      titleFr: aTitleFr.trim(),
      titleEn: (aTitleEn || aTitleFr).trim(),
      excerptFr: aExcerptFr.trim(),
      excerptEn: aExcerptFr.trim(),
      contentFr: aContentFr.trim(),
      contentEn: aContentFr.trim(),
      category: aCat,
      readTime: '5 min',
      imageUrl: IMG_HERO,
      publishedAt: new Date().toISOString().slice(0, 10),
    });
    setATitleFr('');
    setATitleEn('');
    setAExcerptFr('');
    setAContentFr('');
    await onRefreshCatalog();
    setStatusMsg('Article publié sur le blog.');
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
          ? `${updated.fullName || updated.email} est maintenant co-admin.`
          : `${updated.fullName || updated.email} n'est plus co-admin.`
      );
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Erreur lors de la mise à jour du rôle admin');
    }
  };

  const isProtectedAdminEmail = (email: string) => {
    const lower = email.toLowerCase();
    return lower === ADMIN_EMAIL.toLowerCase() || lower === RESERVE_ADMIN_EMAIL.toLowerCase();
  };

  const formatBackupDate = (iso: string) =>
    new Date(iso).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-GB', {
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
        ['id', 'titleFr', 'titleEn', 'category', 'location', 'priceMad', 'stock', 'productType', 'featured'],
        products.map((p) => [
          p.id,
          p.titleFr,
          p.titleEn || '',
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
        ['id', 'titleFr', 'titleEn', 'category', 'location', 'lat', 'lng', 'minBudgetMad', 'projectedRoi', 'hectares', 'auditStatus'],
        projects.map((p) => [
          p.id,
          p.titleFr,
          p.titleEn || '',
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
        ['id', 'titleFr', 'titleEn', 'category', 'readTime', 'publishedAt'],
        articles.map((a) => [
          a.id,
          a.titleFr,
          a.titleEn || '',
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
        lang === 'fr'
          ? `Sauvegarde mensuelle enregistrée (6 fichiers CSV/Excel : produits, projets, articles, commandes, réunions, membres). Prochaine échéance : ${formatBackupDate(result.status.dueAt)}.`
          : `Monthly backup recorded (6 CSV/Excel files: products, projects, articles, orders, meetings, members). Next due: ${formatBackupDate(result.status.dueAt)}.`
      );
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde');
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="bg-[#0D2537] text-[#F8F7F2] rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#F2C94C]">
            AGRINEX No-Code Back-Office · {user.email}
          </p>
          <h1 className="text-2xl font-bold mt-1">
            {lang === 'fr'
              ? 'Gestion Catalogue, Projets, Blog & Exports (CSV / Excel / PDF)'
              : 'Manage Catalog, Projects, Blog & Exports (CSV / Excel / PDF)'}
          </h1>
        </div>
        <button
          onClick={handleSeedDatabase}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#688B44] text-white text-xs font-semibold hover:bg-[#688B44]/90 self-start lg:self-auto"
        >
          <Database className="w-4 h-4" />
          <span>Synchroniser catalogue initial → PostgreSQL</span>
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
                  ? lang === 'fr'
                    ? 'Rappel de sauvegarde mensuelle'
                    : 'Monthly backup reminder'
                  : lang === 'fr'
                    ? 'Sauvegarde mensuelle à jour'
                    : 'Monthly backup up to date'}
              </p>
              <p className="text-[#0D2537]/75">
                {backupStatus.lastBackupAt
                  ? lang === 'fr'
                    ? `Dernière sauvegarde : ${formatBackupDate(backupStatus.lastBackupAt)}${
                        backupStatus.daysSinceLastBackup !== null
                          ? ` (il y a ${backupStatus.daysSinceLastBackup} jour${
                              backupStatus.daysSinceLastBackup > 1 ? 's' : ''
                            })`
                          : ''
                      }${
                        backupStatus.history[0]?.performedByEmail
                          ? ` · par ${backupStatus.history[0].performedByEmail}`
                          : ''
                      }. Prochaine échéance : ${formatBackupDate(backupStatus.dueAt)}.`
                    : `Last backup: ${formatBackupDate(backupStatus.lastBackupAt)}${
                        backupStatus.daysSinceLastBackup !== null
                          ? ` (${backupStatus.daysSinceLastBackup} day${
                              backupStatus.daysSinceLastBackup > 1 ? 's' : ''
                            } ago)`
                          : ''
                      }. Next due: ${formatBackupDate(backupStatus.dueAt)}.`
                  : lang === 'fr'
                    ? 'Aucune sauvegarde enregistrée. Exportez le catalogue, les commandes, réunions et membres en CSV/Excel pour sécuriser vos données PostgreSQL.'
                    : 'No backup recorded yet. Export catalog, orders, meetings and members to CSV/Excel to secure your PostgreSQL data.'}
              </p>
              {backupStatus.isDue && (
                <p className="text-[#0D2537]/70">
                  {lang === 'fr'
                    ? 'Un export complet CSV/Excel (produits, projets, articles, commandes, réunions, membres) est recommandé chaque mois.'
                    : 'A full CSV/Excel export (products, projects, articles, orders, meetings, members) is recommended every month.'}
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
              {lang === 'fr'
                ? 'Sauvegarde complète CSV / Excel'
                : 'Full CSV / Excel backup'}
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
            { id: 'products', label: `Produits (${products.length})` },
            { id: 'projects', label: `Projets Carte (${projects.length})` },
            { id: 'articles', label: `Blog (${articles.length})` },
            { id: 'orders', label: `Commandes (${orders.length})` },
            { id: 'meetings', label: `Réunions (${meetings.length})` },
            { id: 'members', label: `Membres (${members.length})` },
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
                    ['id', 'titleFr', 'category', 'location', 'priceMad', 'stock', 'productType'],
                    products.map((p) => [
                      p.id,
                      p.titleFr,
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
                <span>Exporter CSV / Excel</span>
              </button>
              <button
                onClick={() =>
                  exportRowsToPdf(
                    'Catalogue Produits',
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
                <span>Exporter PDF</span>
              </button>
            </div>

            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#C49A6C]/45 bg-[#F8F7F2] text-xs font-semibold cursor-pointer">
              <Upload className="w-4 h-4 text-[#688B44]" />
              <span>Importer CSV Produits</span>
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
                {editProdId ? `Modifier produit (${editProdId})` : 'Ajouter un nouveau produit / service'}
              </span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <input
                type="text"
                required
                value={pTitleFr}
                onChange={(e) => setPTitleFr(e.target.value)}
                placeholder="Titre FR *"
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <input
                type="text"
                value={pTitleEn}
                onChange={(e) => setPTitleEn(e.target.value)}
                placeholder="Titre EN"
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <select
                value={pType}
                onChange={(e) => setPType(e.target.value as ProductType)}
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              >
                <option value="physical">Physique</option>
                <option value="digital">Numérique</option>
                <option value="subscription">Abonnement</option>
              </select>
              <select
                value={pCat}
                onChange={(e) => setPCat(e.target.value as ProductCategory)}
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              >
                <option value="engrais">Engrais</option>
                <option value="semences">Semences</option>
                <option value="irrigation">Irrigation / Outils</option>
                <option value="transport">Transport</option>
                <option value="etudes">Études</option>
                <option value="abonnements">Abonnements</option>
              </select>
              <input
                type="text"
                value={pLoc}
                onChange={(e) => setPLoc(e.target.value)}
                placeholder="Localisation"
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <input
                type="number"
                required
                value={pPrice}
                onChange={(e) => setPPrice(e.target.value)}
                placeholder="Prix MAD"
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm tabular-nums"
              />
              <input
                type="number"
                required
                value={pStock}
                onChange={(e) => setPStock(e.target.value)}
                placeholder="Stock"
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm tabular-nums"
              />
              <select
                value={pImage}
                onChange={(e) => setPImage(e.target.value)}
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              >
                <option value={IMG_FERTILIZER}>Photo: Engrais & Semences</option>
                <option value={IMG_IRRIGATION}>Photo: Station Irrigation</option>
                <option value={IMG_LOGISTICS}>Photo: Camion Frigorifique</option>
                <option value={IMG_HERO}>Photo: Serres Biougra</option>
                <option value={IMG_GREENHOUSE}>Photo: Intérieur Serre</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                value={pSizes}
                onChange={(e) => setPSizes(e.target.value)}
                placeholder="Tailles (séparées par virgule)"
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <input
                type="text"
                value={pColors}
                onChange={(e) => setPColors(e.target.value)}
                placeholder="Couleurs / Formules (virgule)"
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
            </div>
            <textarea
              rows={2}
              value={pDescFr}
              onChange={(e) => setPDescFr(e.target.value)}
              placeholder="Description technique"
              className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-xs font-semibold"
            >
              {editProdId ? 'Mettre à jour produit' : 'Publier produit'}
            </button>
          </form>

          <div className="bg-white border border-[#C49A6C]/35 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F7F2] border-b border-[#C49A6C]/25 text-[#0D2537]">
                <tr>
                  <th className="p-3.5">Produit</th>
                  <th className="p-3.5">Catégorie</th>
                  <th className="p-3.5">Zone</th>
                  <th className="p-3.5 text-right">Prix (MAD)</th>
                  <th className="p-3.5 text-right">Stock</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C49A6C]/20">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="p-3.5 font-medium text-[#0D2537]">{p.titleFr}</td>
                    <td className="p-3.5 text-[#688B44]">{p.category}</td>
                    <td className="p-3.5">{p.location}</td>
                    <td className="p-3.5 text-right tabular-nums font-semibold">
                      {p.priceMad.toLocaleString('fr-FR')}
                    </td>
                    <td className="p-3.5 text-right tabular-nums">{p.stock}</td>
                    <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => {
                          setEditProdId(p.id);
                          setPTitleFr(p.titleFr);
                          setPTitleEn(p.titleEn);
                          setPDescFr(p.descriptionFr);
                          setPDescEn(p.descriptionEn);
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
                        Éditer
                      </button>
                      <button
                        onClick={() => void handleDeleteProduct(p.id)}
                        className="text-red-700 inline-flex items-center"
                        aria-label="Supprimer"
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
              Ajouter une opportunité d’investissement sur Google Maps
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <input
                type="text"
                required
                value={prTitleFr}
                onChange={(e) => setPrTitleFr(e.target.value)}
                placeholder="Titre projet FR *"
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <input
                type="text"
                value={prLoc}
                onChange={(e) => setPrLoc(e.target.value)}
                placeholder="Zone (ex: Biougra Centre)"
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <input
                type="text"
                value={prCat}
                onChange={(e) => setPrCat(e.target.value)}
                placeholder="Catégorie"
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
                placeholder="Ticket min MAD"
                className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm tabular-nums"
              />
            </div>
            <textarea
              rows={2}
              value={prSummaryFr}
              onChange={(e) => setPrSummaryFr(e.target.value)}
              placeholder="Résumé technique & juridique"
              className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-xs font-semibold"
            >
              Publier sur la carte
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
          <h2 className="text-base font-bold text-[#0D2537]">Publier un article de blog</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <input
              type="text"
              required
              value={aTitleFr}
              onChange={(e) => setATitleFr(e.target.value)}
              placeholder="Titre article FR *"
              className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
            <input
              type="text"
              value={aCat}
              onChange={(e) => setACat(e.target.value)}
              placeholder="Catégorie"
              className="px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
          </div>
          <input
            type="text"
            value={aExcerptFr}
            onChange={(e) => setAExcerptFr(e.target.value)}
            placeholder="Accroche courte"
            className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
          />
          <textarea
            rows={4}
            required
            value={aContentFr}
            onChange={(e) => setAContentFr(e.target.value)}
            placeholder="Contenu complet de l’article..."
            className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-xs font-semibold"
          >
            Publier article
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
              <span>Export Commandes CSV/Excel</span>
            </button>
          </div>
          <div className="bg-white border border-[#C49A6C]/35 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F7F2] border-b border-[#C49A6C]/25">
                <tr>
                  <th className="p-3.5">Réf</th>
                  <th className="p-3.5">Client</th>
                  <th className="p-3.5">Ville</th>
                  <th className="p-3.5 text-right">Total MAD</th>
                  <th className="p-3.5">Statut</th>
                  <th className="p-3.5 text-right">Facture</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#C49A6C]/20">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="p-3.5 font-mono">{o.orderNumber}</td>
                    <td className="p-3.5">{o.customerName}</td>
                    <td className="p-3.5">{o.city}</td>
                    <td className="p-3.5 text-right tabular-nums font-semibold">
                      {o.totalMad.toLocaleString('fr-FR')}
                    </td>
                    <td className="p-3.5">
                      <select
                        value={o.status}
                        onChange={(e) =>
                          void handleUpdateOrderStatus(o, e.target.value as OrderRecord['status'])
                        }
                        className="px-2 py-1 rounded border border-[#C49A6C]/40 bg-[#F8F7F2]"
                      >
                        <option value="pending">pending</option>
                        <option value="confirmed">confirmed</option>
                        <option value="shipped">shipped</option>
                        <option value="delivered">delivered</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                    </td>
                    <td className="p-3.5 text-right">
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
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F7F2] border-b border-[#C49A6C]/25">
              <tr>
                <th className="p-3.5">Demandeur</th>
                <th className="p-3.5">Transaction</th>
                <th className="p-3.5">Partie prenante</th>
                <th className="p-3.5">Date & Heure</th>
                <th className="p-3.5">Statut</th>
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
                  <td className="p-3.5 text-[#688B44] font-semibold">{m.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 6: MEMBERS */}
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
              <span>Export Membres CSV/Excel</span>
            </button>
          </div>
          <div className="bg-white border border-[#C49A6C]/35 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8F7F2] border-b border-[#C49A6C]/25">
                <tr>
                  <th className="p-3.5">Nom</th>
                  <th className="p-3.5">Profil</th>
                  <th className="p-3.5">Email / Tél</th>
                  <th className="p-3.5">Zone</th>
                  <th className="p-3.5">Statut</th>
                  <th className="p-3.5">Co-admin</th>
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
                        {m.verified ? 'Vérifié' : 'Valider dossier'}
                      </button>
                    </td>
                    <td className="p-3.5">
                      {isProtectedAdminEmail(m.email) ? (
                        <span className="inline-flex px-2.5 py-1 rounded text-xs font-semibold bg-[#0D2537] text-[#F2C94C]">
                          Admin protégé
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
                          {m.isAdmin ? 'Retirer co-admin' : 'Promouvoir co-admin'}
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
