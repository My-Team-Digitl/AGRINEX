import React, { useState } from 'react';
import {
  Search,
  ShoppingBag,
  ArrowLeft,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Download,
  X,
  Truck,
  ShieldCheck,
  Mail,
} from 'lucide-react';
import type { AuthUser } from '../api';
import { api } from '../api';
import type {
  CartItem,
  EmailReceipt,
  Language,
  OrderRecord,
  PageId,
  Product,
} from '../types';
import { LOCATIONS, locLabel } from '../data/seedData';
import { pick, productCategoryLabel, tField } from '../utils/i18n';
import { dispatchTransactionalEmail, generateOrderInvoicePdf } from '../utils/exports';

export function CatalogView({
  lang,
  products,
  onSelectProduct,
}: {
  lang: Language;
  products: Product[];
  onSelectProduct: (p: Product) => void;
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [location, setLocation] = useState('Toutes les zones');
  const [maxPrice, setMaxPrice] = useState<number>(25000);

  const categories: { id: string; fr: string; en: string; ar: string }[] = [
    { id: 'all', fr: 'Toutes catégories', en: 'All categories', ar: 'جميع الفئات' },
    { id: 'engrais', fr: 'Engrais', en: 'Fertilizers', ar: 'الأسمدة' },
    { id: 'semences', fr: 'Semences (Seeds)', en: 'Certified Seeds', ar: 'البذور المعتمدة' },
    { id: 'irrigation', fr: 'Outils & Irrigation', en: 'Tools & Irrigation', ar: 'الأدوات والسقي' },
    { id: 'transport', fr: 'Transport Frigo', en: 'Cold Transport', ar: 'النقل المبرد' },
    { id: 'etudes', fr: 'Études Numériques', en: 'Digital Studies', ar: 'الدراسات الرقمية' },
    { id: 'abonnements', fr: 'Abonnements Suivi', en: 'Monitoring Plans', ar: 'اشتراكات المتابعة' },
  ];

  const filtered = products.filter((p) => {
    if (category !== 'all' && p.category !== category) return false;
    if (location !== 'Toutes les zones' && p.location !== location) return false;
    if (p.priceMad > maxPrice) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay =
        `${p.titleFr} ${p.titleEn} ${p.titleAr ?? ''} ${p.descriptionFr} ${p.descriptionEn} ${p.descriptionAr ?? ''} ${p.location}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#688B44] mb-1">
            {pick(lang, 'Catalogue B2B AGRINEX', 'AGRINEX B2B Marketplace', 'كتالوج AGRINEX B2B')}
          </p>
          <h1 className="text-3xl font-bold text-[#0D2537]">
            {pick(lang, 'Intrants agricoles, outils, transport & études', 'Agricultural inputs, equipment, freight & studies', 'المدخلات الفلاحية والأدوات والنقل والدراسات')}
          </h1>
        </div>
        <p className="text-xs text-[#0D2537]/70">
          {pick(lang, 'Paiement sécurisé Cash on Delivery · Facture PDF instantanée', 'Verified Cash on Delivery · Instant PDF Invoice', 'دفع آمن عند التسليم · فاتورة PDF فورية')}
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-[#C49A6C]/35 rounded-xl p-5 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div>
          <label className="block text-xs font-medium text-[#0D2537]/70 mb-1.5">
            {pick(lang, 'Recherche', 'Search', 'البحث')}
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-[#0D2537]/45 absolute start-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={pick(lang, 'Engrais, tomate, camion...', 'NPK, seeds, truck...', 'أسمدة، طماطم، شاحنة...')}
              className="w-full ps-9 pe-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm focus:outline-none focus:border-[#0D2537]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#0D2537]/70 mb-1.5">
            {pick(lang, 'Catégorie', 'Category', 'الفئة')}
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm focus:outline-none focus:border-[#0D2537]"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {pick(lang, c.fr, c.en, c.ar)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#0D2537]/70 mb-1.5">
            {pick(lang, 'Localisation', 'Location', 'الموقع')}
          </label>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm focus:outline-none focus:border-[#0D2537]"
          >
            {LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {locLabel(loc, lang)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex justify-between text-xs font-medium text-[#0D2537]/70 mb-1.5 tabular-nums">
            <span>{pick(lang, 'Prix max', 'Max price', 'أقصى سعر')}</span>
            <span>{maxPrice.toLocaleString(pick(lang, 'fr-FR', 'en-GB', 'ar-MA'))} MAD</span>
          </div>
          <input
            type="range"
            min={500}
            max={25000}
            step={500}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-[#688B44]"
          />
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-[#C49A6C]/50 rounded-xl p-12 text-center space-y-3">
          <p className="text-base font-medium text-[#0D2537]">
            {pick(lang, 'Aucun produit ou service ne correspond à vos filtres.', 'No products or services match your current filters.', 'لا يوجد منتج أو خدمة تطابق الفلاتر.')}
          </p>
          <button
            onClick={() => {
              setCategory('all');
              setLocation('Toutes les zones');
              setMaxPrice(25000);
              setSearch('');
            }}
            className="px-4 py-2 rounded-lg bg-[#0D2537] text-white text-xs font-medium"
          >
            {pick(lang, 'Réinitialiser les filtres', 'Reset filters', 'إعادة تعيين الفلاتر')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p) => (
            <div
              key={p.id}
              onClick={() => onSelectProduct(p)}
              className="cursor-pointer bg-white border border-[#C49A6C]/35 rounded-xl overflow-hidden flex flex-col hover:-translate-y-0.5 transition-transform"
            >
              <div className="aspect-[4/3] bg-[#F8F7F2] overflow-hidden">
                <img
                  src={p.imageUrl}
                  alt={tField(lang, p.titleFr, p.titleEn, p.titleAr)}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-[#688B44] mb-1">
                    {p.productType === 'physical'
                      ? pick(lang, 'Physique', 'Physical', 'مادي')
                      : p.productType === 'digital'
                        ? pick(lang, 'Numérique', 'Digital', 'رقمي')
                        : pick(lang, 'Abonnement', 'Subscription', 'اشتراك')}{' '}
                    · {locLabel(p.location, lang)}
                  </div>
                  <h2 className="text-base font-semibold text-[#0D2537] mb-1.5">
                    {tField(lang, p.titleFr, p.titleEn, p.titleAr)}
                  </h2>
                  <p className="text-xs text-[#0D2537]/70 line-clamp-2">
                    {tField(lang, p.descriptionFr, p.descriptionEn, p.descriptionAr)}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#C49A6C]/20">
                  <span className="text-base font-bold text-[#0D2537] tabular-nums">
                    {p.priceMad.toLocaleString(pick(lang, 'fr-FR', 'en-GB', 'ar-MA'))} MAD
                  </span>
                  <span className="text-xs font-medium text-[#688B44] tabular-nums">
                    {p.stock > 0
                      ? pick(lang, `En stock (${p.stock})`, `In stock (${p.stock})`, `متوفر (${p.stock})`)
                      : pick(lang, 'Rupture', 'Out of stock', 'نفد المخزون')}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProductDetailView({
  lang,
  product,
  onBack,
  onAddToCart,
}: {
  lang: Language;
  product: Product;
  onBack: () => void;
  onAddToCart: (item: CartItem) => void;
}) {
  const [size, setSize] = useState(product.sizes[0] || 'Standard');
  const [color, setColor] = useState(product.colors[0] || 'Standard');
  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const handleAdd = () => {
    onAddToCart({
      product,
      quantity: qty,
      selectedSize: size,
      selectedColor: color,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#0D2537]/75 hover:text-[#0D2537]"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{pick(lang, 'Retour au catalogue', 'Back to catalog', 'العودة إلى الكتالوج')}</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 bg-white border border-[#C49A6C]/35 rounded-xl overflow-hidden">
          <img
            src={product.imageUrl}
            alt={tField(lang, product.titleFr, product.titleEn, product.titleAr)}
            referrerPolicy="no-referrer"
            className="w-full aspect-[4/3] object-cover"
          />
        </div>

        <div className="lg:col-span-6 bg-white border border-[#C49A6C]/35 rounded-xl p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#688B44] mb-1.5">
              {productCategoryLabel(lang, product.category)} · {locLabel(product.location, lang)} ·{' '}
              {product.productType === 'physical'
                ? pick(lang, 'Livraison sur site', 'On-site delivery', 'التسليم في الموقع')
                : product.productType === 'digital'
                  ? pick(lang, 'Téléchargement numérique', 'Digital download', 'تحميل رقمي')
                  : pick(lang, 'Abonnement récurrent', 'Recurring plan', 'اشتراك متجدد')}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0D2537]">
              {tField(lang, product.titleFr, product.titleEn, product.titleAr)}
            </h1>
          </div>

          <div className="flex items-baseline justify-between border-y border-[#C49A6C]/25 py-4">
            <div>
              <span className="text-3xl font-bold text-[#0D2537] tabular-nums">
                {product.priceMad.toLocaleString(pick(lang, 'fr-FR', 'en-GB', 'ar-MA'))} MAD
              </span>
              <span className="ms-2 text-xs text-[#0D2537]/60 tabular-nums">
                (≈ {Math.round(product.priceMad / 10.8)} EUR)
              </span>
            </div>
            <span className="text-xs font-semibold text-[#688B44] tabular-nums">
              {pick(lang, `Stock disponible : ${product.stock}`, `Stock available: ${product.stock}`, `المخزون المتوفر: ${product.stock}`)}
            </span>
          </div>

          <p className="text-sm text-[#0D2537]/80 leading-relaxed">
            {tField(lang, product.descriptionFr, product.descriptionEn, product.descriptionAr)}
          </p>

          {/* Variants: Size & Color / Spec */}
          <div className="space-y-4">
            {product.sizes.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-[#0D2537] mb-2">
                  {pick(lang, 'Taille / Conditionnement', 'Size / Packaging', 'الحجم / التعبئة')}
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                        size === s
                          ? 'bg-[#0D2537] text-white border-[#0D2537]'
                          : 'bg-[#F8F7F2] text-[#0D2537] border-[#C49A6C]/40 hover:border-[#0D2537]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.colors.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-[#0D2537] mb-2">
                  {pick(lang, 'Variante / Couleur / Formule', 'Variant / Color / Spec', 'المتغير / اللون / التركيبة')}
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors ${
                        color === c
                          ? 'bg-[#688B44] text-white border-[#688B44]'
                          : 'bg-[#F8F7F2] text-[#0D2537] border-[#C49A6C]/40 hover:border-[#0D2537]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quantity + Add to Cart */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div className="inline-flex items-center border border-[#C49A6C]/45 rounded-lg bg-[#F8F7F2]">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-2.5 text-[#0D2537]"
                aria-label={pick(lang, 'Diminuer', 'Decrease', 'تقليل')}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-4 text-sm font-semibold tabular-nums">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                className="p-2.5 text-[#0D2537]"
                aria-label={pick(lang, 'Augmenter', 'Increase', 'زيادة')}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={handleAdd}
              disabled={product.stock <= 0}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-sm font-semibold hover:bg-[#0D2537]/90 disabled:opacity-50 transition-colors"
            >
              <ShoppingBag className="w-4 h-4 text-[#F2C94C]" />
              <span>
                {addedFeedback
                  ? pick(lang, 'Ajouté au panier', 'Added to cart', 'أُضيف إلى السلة')
                  : pick(lang, 'Ajouter au panier (Paiement à la livraison)', 'Add to Cart (Cash on Delivery)', 'أضف إلى السلة (الدفع عند التسليم)')}
              </span>
            </button>
          </div>

          <div className="p-3.5 rounded-lg bg-[#F8F7F2] border border-[#C49A6C]/30 flex items-start gap-2.5 text-xs text-[#0D2537]/80">
            <Truck className="w-4 h-4 text-[#688B44] shrink-0 mt-0.5" />
            <span>
              {pick(lang, 'Mode de paiement : Cash on Delivery (paiement à la réception contrôlée sur exploitation à Biougra/Chtouka ou remise facture proforma). Facture PDF générée automatiquement.', 'Payment method: Cash on Delivery upon verified delivery in Biougra/Chtouka or proforma dispatch. Automatic PDF invoice included.', 'طريقة الدفع: Cash on Delivery (الدفع عند الاستلام المراقب في المزرعة ببيوكرى/شتوكة أو عند تقديم الفاتورة الأولية). يتم إنشاء فاتورة PDF تلقائياً.')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CartDrawerModal({
  open,
  onClose,
  lang,
  items,
  onUpdateQty,
  onRemove,
  onClearCart,
  user,
  onNavigate,
}: {
  open: boolean;
  onClose: () => void;
  lang: Language;
  items: CartItem[];
  onUpdateQty: (idx: number, qty: number) => void;
  onRemove: (idx: number) => void;
  onClearCart: () => void;
  user: AuthUser | null;
  onNavigate: (page: PageId) => void;
}) {
  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Biougra');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [emailReceipt, setEmailReceipt] = useState<EmailReceipt | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const totalMad = items.reduce((acc, it) => acc + it.product.priceMad * it.quantity, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!user || !user.emailVerified) {
      setErrorMsg(
        pick(lang, 'Veuillez vous connecter et vérifier votre email dans l’Espace Membre pour enregistrer la commande.', 'Please sign in and verify your email in Member Space to place your order.', 'يرجى تسجيل الدخول والتحقق من بريدك الإلكتروني في فضاء الأعضاء لتسجيل الطلب.')
      );
      return;
    }
    if (items.length === 0) return;

    setSubmitting(true);
    try {
      const orderNum = `AGX-${Date.now().toString().slice(-6)}`;
      const accountEmail = user.email;
      const payload = {
        orderNumber: orderNum,
        customerName: name.trim(),
        customerEmail: accountEmail,
        customerPhone: phone.trim(),
        deliveryAddress: address.trim(),
        city: city.trim(),
        paymentMethod: 'cash_on_delivery' as const,
        status: 'pending' as const,
        totalMad,
        items: items.map((it) => ({
          productId: it.product.id,
          title: tField(lang, it.product.titleFr, it.product.titleEn, it.product.titleAr),
          quantity: it.quantity,
          size: it.selectedSize,
          color: it.selectedColor,
          unitPriceMad: it.product.priceMad,
        })),
        notes: notes.trim(),
      };

      const finalOrder = await api.orders.create(payload);
      const receipt = await dispatchTransactionalEmail(
        'order_confirmation',
        finalOrder.customerEmail || accountEmail,
        pick(
          lang,
          `Confirmation Commande ${orderNum} — AGRINEX`,
          `Order Confirmation ${orderNum} — AGRINEX`,
          `تأكيد الطلب ${orderNum} — AGRINEX`
        ),
        pick(
          lang,
          `Commande COD de ${totalMad.toLocaleString('fr-FR')} MAD pour ${name.trim()} (${city.trim()}).`,
          `COD order of ${totalMad.toLocaleString('en-GB')} MAD for ${name.trim()} (${city.trim()}).`,
          `طلب بالدفع عند التسليم بقيمة ${totalMad.toLocaleString('ar-MA')} درهم لفائدة ${name.trim()} (${city.trim()}).`
        ),
        { orderNumber: orderNum, totalMad }
      );
      setEmailReceipt(receipt);
      setConfirmedOrder(finalOrder);
      onClearCart();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : pick(lang, 'Erreur commande', 'Order error', 'خطأ في الطلب')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0D2537]/50 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-lg bg-[#F8F7F2] h-full overflow-y-auto p-6 flex flex-col justify-between border-s border-[#C49A6C]/35">
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-[#C49A6C]/30 pb-4">
            <h2 className="text-lg font-bold text-[#0D2537]">
              {confirmedOrder
                ? pick(lang, 'Commande confirmée', 'Order Confirmed', 'تم تأكيد الطلب')
                : pick(lang, 'Panier & Paiement à la livraison', 'Cart & Cash on Delivery', 'السلة والدفع عند التسليم')}
            </h2>
            <button
              onClick={() => {
                setConfirmedOrder(null);
                onClose();
              }}
              className="p-1.5 rounded-lg hover:bg-white text-[#0D2537]"
              aria-label={pick(lang, 'Fermer panier', 'Close cart', 'إغلاق السلة')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {confirmedOrder ? (
            <div className="bg-white border border-[#C49A6C]/35 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#688B44] font-semibold">
                <CheckCircle2 className="w-5 h-5" />
                <span>
                  {pick(lang, 'Commande enregistrée', 'Order recorded', 'تم تسجيل الطلب')} ·{' '}
                  {confirmedOrder.orderNumber}
                </span>
              </div>
              <p className="text-sm text-[#0D2537]/80">
                {pick(lang, `Merci ${confirmedOrder.customerName}. Votre commande en paiement à la livraison (${confirmedOrder.totalMad.toLocaleString('fr-FR')} MAD) est transmise à notre hub logistique.`, `Thank you ${confirmedOrder.customerName}. Your Cash on Delivery order (${confirmedOrder.totalMad.toLocaleString('en-GB')} MAD) has been queued.`, `شكراً ${confirmedOrder.customerName}. تم إرسال طلبك بالدفع عند التسليم (${confirmedOrder.totalMad.toLocaleString('ar-MA')} درهم) إلى مركزنا اللوجستي.`)}
              </p>

              {emailReceipt && (
                <div className="p-3.5 rounded-lg bg-[#F8F7F2] border border-[#C49A6C]/30 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 font-semibold text-[#0D2537]">
                    <Mail className="w-3.5 h-3.5 text-[#688B44]" />
                    <span>
                      {pick(lang, 'Email transactionnel envoyé', 'Transactional email dispatched', 'تم إرسال البريد الإلكتروني')}{' '}
                      ({emailReceipt.id})
                    </span>
                  </div>
                  <p className="text-[#0D2537]/70">
                    {pick(lang, 'Destinataire', 'Recipient', 'المستلم')}: {emailReceipt.to} · {pick(lang, 'Copie Admin', 'Admin copy', 'نسخة المشرف')}: {emailReceipt.ccAdmin}
                  </p>
                </div>
              )}

              <button
                onClick={() => generateOrderInvoicePdf(confirmedOrder)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-sm font-semibold"
              >
                <Download className="w-4 h-4 text-[#F2C94C]" />
                <span>
                  {pick(lang, 'Télécharger la facture PDF', 'Download PDF Invoice', 'تحميل فاتورة PDF')}
                </span>
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="bg-white border border-[#C49A6C]/30 rounded-xl p-8 text-center space-y-3">
              <p className="text-sm text-[#0D2537]/75">
                {pick(lang, 'Votre panier est actuellement vide.', 'Your cart is empty.', 'سلتك فارغة حالياً.')}
              </p>
              <button
                onClick={() => {
                  onClose();
                  onNavigate('catalog');
                }}
                className="px-4 py-2 rounded-lg bg-[#0D2537] text-white text-xs font-semibold"
              >
                {pick(lang, 'Parcourir le catalogue', 'Browse catalog', 'تصفح الكتالوج')}
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {items.map((it, idx) => (
                  <div
                    key={`${it.product.id}-${it.selectedSize}-${it.selectedColor}`}
                    className="bg-white border border-[#C49A6C]/30 rounded-xl p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0D2537] truncate">
                        {tField(lang, it.product.titleFr, it.product.titleEn, it.product.titleAr)}
                      </p>
                      <p className="text-xs text-[#0D2537]/65">
                        {it.selectedSize} · {it.selectedColor}
                      </p>
                      <p className="text-xs font-semibold text-[#688B44] mt-1 tabular-nums">
                        {(it.product.priceMad * it.quantity).toLocaleString(pick(lang, 'fr-FR', 'en-GB', 'ar-MA'))} MAD
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => onUpdateQty(idx, Math.max(1, it.quantity - 1))}
                        className="p-1 rounded border border-[#C49A6C]/35"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-semibold tabular-nums">{it.quantity}</span>
                      <button
                        onClick={() => onUpdateQty(idx, it.quantity + 1)}
                        className="p-1 rounded border border-[#C49A6C]/35"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onRemove(idx)}
                        className="p-1 text-red-700 hover:bg-red-50 rounded"
                        aria-label={pick(lang, 'Supprimer', 'Delete', 'حذف')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleCheckout}
                className="bg-white border border-[#C49A6C]/35 rounded-xl p-5 space-y-3.5"
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#C49A6C]/20">
                  <span className="text-sm font-semibold text-[#0D2537]">
                    {pick(lang, 'Total Cash on Delivery', 'Total Cash on Delivery', 'المجموع عند التسليم')}
                  </span>
                  <span className="text-lg font-bold text-[#0D2537] tabular-nums">
                    {totalMad.toLocaleString(pick(lang, 'fr-FR', 'en-GB', 'ar-MA'))} MAD
                  </span>
                </div>

                {!user || !user.emailVerified ? (
                  <div className="p-3 rounded-lg bg-[#F2C94C]/25 border border-[#C49A6C]/40 text-xs text-[#0D2537] space-y-2">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <ShieldCheck className="w-4 h-4 text-[#0D2537]" />
                      <span>
                        {pick(lang, 'Connexion vérifiée requise pour commander', 'Verified sign-in required to checkout', 'يلزم تسجيل دخول موثق لإتمام الطلب')}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate('member');
                      }}
                      className="px-3 py-1.5 rounded bg-[#0D2537] text-white font-semibold"
                    >
                      {pick(lang, 'Se connecter / Créer un compte', 'Sign In / Sign Up', 'تسجيل الدخول / إنشاء حساب')}
                    </button>
                  </div>
                ) : null}

                {errorMsg && (
                  <p className="text-xs text-red-700 bg-red-50 p-2.5 rounded-lg">{errorMsg}</p>
                )}

                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={pick(lang, 'Nom complet ou Société', 'Full Name or Company', 'الاسم الكامل أو الشركة')}
                  className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 text-sm"
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="email"
                    required
                    value={user?.email || email}
                    onChange={(e) => {
                      if (!user) setEmail(e.target.value);
                    }}
                    readOnly={Boolean(user)}
                    title={
                      user
                        ? pick(lang, 'Email de votre compte AGRINEX (non modifiable)', 'Your AGRINEX account email (read-only)', 'بريد حسابك في AGRINEX (غير قابل للتعديل)')
                        : undefined
                    }
                    placeholder="Email"
                    className={`w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 text-sm ${
                      user ? 'bg-[#F8F7F2] text-[#0D2537]/70 cursor-not-allowed' : ''
                    }`}
                  />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={pick(lang, 'Téléphone', 'Phone', 'الهاتف')}
                    className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={pick(lang, 'Ville / Zone', 'City / Zone', 'المدينة / المنطقة')}
                    className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={pick(lang, 'Adresse / Parcelle', 'Delivery Address', 'العنوان / القطعة')}
                    className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 text-sm"
                  />
                </div>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={pick(lang, 'Instructions livraison (optionnel)', 'Delivery notes (optional)', 'تعليمات التسليم (اختياري)')}
                  className="w-full px-3 py-2 rounded-lg border border-[#C49A6C]/40 text-sm"
                />

                <button
                  type="submit"
                  disabled={submitting || !user || !user.emailVerified}
                  className="w-full py-2.5 rounded-lg bg-[#688B44] text-white text-sm font-semibold hover:bg-[#688B44]/90 disabled:opacity-50"
                >
                  {submitting
                    ? pick(lang, 'Validation en cours...', 'Processing...', 'جارٍ التحقق...')
                    : pick(lang, 'Confirmer commande (Cash on Delivery)', 'Confirm Order (Cash on Delivery)', 'تأكيد الطلب (الدفع عند التسليم)')}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
