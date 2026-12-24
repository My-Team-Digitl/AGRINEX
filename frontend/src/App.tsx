import React, { useCallback, useEffect, useState } from 'react';
import { api, type AuthUser } from './api';
import { initAnalytics, trackPageView } from './utils/analytics';
import { dirOf, pick } from './utils/i18n';
import type {
  AgriProject,
  Article,
  CartItem,
  Language,
  PageId,
  Product,
  UserProfile,
} from './types';
import { SEED_ARTICLES, SEED_PRODUCTS, SEED_PROJECTS } from './data/seedData';
import { TopHeader, UtilityRibbon, Footer } from './components/HeaderFooter';
import { HomeView, AboutView } from './components/HomeAndAboutViews';
import {
  CatalogView,
  ProductDetailView,
  CartDrawerModal,
} from './components/MarketplaceViews';
import {
  ServicesView,
  PricingView,
  FaqView,
  BlogView,
  ContactView,
  PrivacyView,
} from './components/ServicesAndInfoViews';
import { MemberPortalView } from './components/MemberPortalView';
import { AdminDashboardView } from './components/AdminDashboardView';

const LANG_KEY = 'agrinex_lang';

function readStoredLang(): Language {
  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (stored === 'fr' || stored === 'en' || stored === 'ar') return stored;
  } catch {
    // Ignore storage errors
  }
  return 'fr';
}

export default function App() {
  const [lang, setLangState] = useState<Language>(readStoredLang);
  const [page, setPage] = useState<PageId>('home');

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dirOf(lang);
  }, [lang]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [emailVerifyStatus, setEmailVerifyStatus] = useState<
    'idle' | 'verifying' | 'success' | 'error'
  >('idle');

  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [projects, setProjects] = useState<AgriProject[]>(SEED_PROJECTS);
  const [articles, setArticles] = useState<Article[]>(SEED_ARTICLES);
  const [selectedProduct, setSelectedProduct] = useState<Product>(SEED_PRODUCTS[0]);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [meetingPrefill, setMeetingPrefill] = useState<{ target?: string; location?: string }>({});
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  // Listen to Google Maps Platform quota events (Case A)
  useEffect(() => {
    const onQuota = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  // Google Analytics 4 when VITE_GA_MEASUREMENT_ID is configured (SPA page tracking)
  useEffect(() => {
    initAnalytics();
    trackPageView(page, lang);
  }, [page, lang]);

  // Session restore from the PostgreSQL API
  useEffect(() => {
    let active = true;
    void api.auth
      .me()
      .then((currentUser) => {
        if (active) setUser(currentUser);
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });

    const onAuthChanged = (event: Event) => {
      const detail = (event as CustomEvent<AuthUser | null>).detail;
      setUser(detail ?? null);
    };
    window.addEventListener('agrinex-auth-changed', onAuthChanged);
    return () => {
      active = false;
      window.removeEventListener('agrinex-auth-changed', onAuthChanged);
    };
  }, []);

  // Handle email verification links: https://site/?verify-email=<token>
  useEffect(() => {
    const url = new URL(window.location.href);
    const token = url.searchParams.get('verify-email');
    if (!token) return;

    url.searchParams.delete('verify-email');
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    setPage('member');
    setEmailVerifyStatus('verifying');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    void api.auth
      .verifyEmail(token)
      .then(async () => {
        setEmailVerifyStatus('success');
        const currentUser = await api.auth.me();
        if (currentUser) setUser(currentUser);
      })
      .catch(() => {
        setEmailVerifyStatus('error');
      });
  }, []);

  const loadCatalog = useCallback(async () => {
    try {
      const data = await api.catalog.get();

      if (data.products.length > 0) {
        setProducts(data.products);
      }
      if (data.projects.length > 0) {
        setProjects(data.projects);
      }
      if (data.articles.length > 0) {
        setArticles(data.articles);
      }
    } catch {
      // Keep baseline seeded catalog if the PostgreSQL catalog is empty or unreachable
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  const handleSelectProduct = (prod: Product) => {
    setSelectedProduct(prod);
    setPage('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookMeeting = (targetParty: string, location: string) => {
    setMeetingPrefill({ target: targetParty, location });
    setPage('services');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (item: CartItem) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (x) =>
          x.product.id === item.product.id &&
          x.selectedSize === item.selectedSize &&
          x.selectedColor === item.selectedColor
      );
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: updated[existingIdx].quantity + item.quantity,
        };
        return updated;
      }
      return [...prev, item];
    });
  };

  const totalCartCount = cart.reduce((acc, c) => acc + c.quantity, 0);
  const isAdmin = Boolean(userProfile?.isAdmin) || Boolean(user?.isAdmin);

  return (
    <div
      dir={dirOf(lang)}
      className="min-h-screen flex flex-col bg-[#F8F7F2] text-[#0D2537]"
    >
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            {pick(
              lang,
              'Quota Google Maps Platform atteint. Si vous êtes propriétaire de l’application, consultez ',
              'Google Maps Platform quota reached. If you are the app owner, visit ',
              'تم بلوغ حصة Google Maps Platform. إذا كنت مالك التطبيق، زر '
            )}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              {pick(lang, 'site développeur Maps', 'maps developer site', 'موقع مطوري Maps')}
            </a>
            {pick(lang, ' pour les instructions de mise à jour de votre compte.', ' for instructions to update your account.', ' للحصول على تعليمات تحديث حسابك.')}
          </span>
        </div>
      )}

      {emailVerifyStatus !== 'idle' && (
        <div
          className={`border-b px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm flex items-center justify-center gap-3 ${
            emailVerifyStatus === 'success'
              ? 'bg-[#688B44]/15 border-[#688B44]/40 text-[#0D2537]'
              : emailVerifyStatus === 'error'
                ? 'bg-red-50 border-red-200 text-red-800'
                : 'bg-white border-[#C49A6C]/35 text-[#0D2537]'
          }`}
        >
          <span>
            {emailVerifyStatus === 'verifying' &&
              pick(
                lang,
                'Vérification de votre adresse email en cours...',
                'Verifying your email address...',
                'جارٍ التحقق من بريدك الإلكتروني...'
              )}
            {emailVerifyStatus === 'success' &&
              pick(
                lang,
                'Votre adresse email a été vérifiée avec succès. Vous pouvez utiliser toutes les fonctionnalités de votre espace membre.',
                'Your email address has been verified successfully. You can now use all member space features.',
                'تم التحقق من بريدك الإلكتروني بنجاح. يمكنك الآن استخدام جميع ميزات مساحة العضو.'
              )}
            {emailVerifyStatus === 'error' &&
              pick(
                lang,
                'Le lien de vérification est invalide ou expiré. Connectez-vous à votre espace membre pour demander un nouvel email.',
                'The verification link is invalid or expired. Sign in to your member space to request a new email.',
                'رابط التحقق غير صالح أو منتهي الصلاحية. سجّل الدخول إلى مساحة العضو لطلب بريد جديد.'
              )}
          </span>
          {emailVerifyStatus !== 'verifying' && (
            <button
              type="button"
              onClick={() => setEmailVerifyStatus('idle')}
              className="underline font-semibold shrink-0"
            >
              {pick(lang, 'Fermer', 'Dismiss', 'إغلاق')}
            </button>
          )}
        </div>
      )}

      <TopHeader
        lang={lang}
        onChangeLang={setLang}
        currentPage={page}
        onNavigate={setPage}
        isSignedIn={Boolean(user)}
        isAdmin={isAdmin}
      />

      <UtilityRibbon
        lang={lang}
        onChangeLang={setLang}
        currentPage={page}
        onNavigate={setPage}
        cartCount={totalCartCount}
        onOpenCart={() => setCartOpen(true)}
        isAdmin={isAdmin}
      />

      <main className="flex-1">
        {page === 'home' && (
          <HomeView
            lang={lang}
            projects={projects}
            products={products}
            onNavigate={setPage}
            onSelectProduct={handleSelectProduct}
            onBookMeeting={handleBookMeeting}
          />
        )}

        {page === 'about' && <AboutView lang={lang} onNavigate={setPage} />}

        {page === 'services' && (
          <ServicesView
            lang={lang}
            user={user}
            prefillTarget={meetingPrefill.target}
            prefillLocation={meetingPrefill.location}
            onNavigate={setPage}
          />
        )}

        {page === 'catalog' && (
          <CatalogView
            lang={lang}
            products={products}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {page === 'product' && (
          <ProductDetailView
            lang={lang}
            product={selectedProduct}
            onBack={() => setPage('catalog')}
            onAddToCart={handleAddToCart}
          />
        )}

        {page === 'pricing' && <PricingView lang={lang} onNavigate={setPage} />}

        {page === 'faq' && <FaqView lang={lang} onNavigate={setPage} />}

        {page === 'blog' && <BlogView lang={lang} articles={articles} />}

        {page === 'contact' && <ContactView lang={lang} user={user} />}

        {page === 'privacy' && <PrivacyView lang={lang} />}

        {page === 'member' && (
          <MemberPortalView
            lang={lang}
            user={user}
            authReady={authReady}
            onProfileSaved={setUserProfile}
          />
        )}

        {page === 'admin' && (
          <AdminDashboardView
            lang={lang}
            user={user}
            products={products}
            projects={projects}
            articles={articles}
            onRefreshCatalog={loadCatalog}
            onNavigateMember={() => setPage('member')}
          />
        )}
      </main>

      <Footer lang={lang} onNavigate={setPage} />

      <CartDrawerModal
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        lang={lang}
        items={cart}
        onUpdateQty={(idx, q) =>
          setCart((prev) => prev.map((it, i) => (i === idx ? { ...it, quantity: q } : it)))
        }
        onRemove={(idx) => setCart((prev) => prev.filter((_, i) => i !== idx))}
        onClearCart={() => setCart([])}
        user={user}
        onNavigate={setPage}
      />
    </div>
  );
}
