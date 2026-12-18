import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import type {
  AgriProject,
  Article,
  CartItem,
  Language,
  PageId,
  Product,
  UserProfile,
} from './types';
import { ADMIN_EMAIL, auth, db } from './firebase';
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

export default function App() {
  const [lang, setLang] = useState<Language>('fr');
  const [page, setPage] = useState<PageId>('home');
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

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

  // Optional Google Analytics 4 injection when VITE_GA_MEASUREMENT_ID is configured
  useEffect(() => {
    const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID;
    if (!gaId) return;
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);
  }, []);

  // Firebase Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadCatalogFromFirestore = useCallback(async () => {
    try {
      const [prodSnap, projSnap, artSnap] = await Promise.all([
        getDocs(query(collection(db, 'products'), limit(50))),
        getDocs(query(collection(db, 'projects'), limit(30))),
        getDocs(query(collection(db, 'articles'), limit(30))),
      ]);

      if (!prodSnap.empty) {
        setProducts(prodSnap.docs.map((d) => ({ ...(d.data() as Product), id: d.id })));
      }
      if (!projSnap.empty) {
        setProjects(projSnap.docs.map((d) => ({ ...(d.data() as AgriProject), id: d.id })));
      }
      if (!artSnap.empty) {
        setArticles(artSnap.docs.map((d) => ({ ...(d.data() as Article), id: d.id })));
      }
    } catch {
      // Keep baseline seeded catalog if Firestore collections have not yet been seeded
    }
  }, []);

  useEffect(() => {
    void loadCatalogFromFirestore();
  }, [loadCatalogFromFirestore]);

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
  const isAdmin =
    Boolean(userProfile?.isAdmin) || (Boolean(user?.emailVerified) && user?.email === ADMIN_EMAIL);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F2] text-[#0D2537]">
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <TopHeader
        lang={lang}
        currentPage={page}
        onNavigate={setPage}
        isSignedIn={Boolean(user)}
      />

      <UtilityRibbon
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'fr' ? 'en' : 'fr'))}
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
            onRefreshCatalog={loadCatalogFromFirestore}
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
