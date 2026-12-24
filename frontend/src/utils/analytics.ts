const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;

type GtagFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GtagFn;
  }
}

let analyticsInitialized = false;

/** Returns the configured GA4 measurement ID (e.g. G-XXXXXXXXXX), or an empty string. */
export function getGaMeasurementId(): string {
  const raw = String(import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();
  return GA_ID_PATTERN.test(raw) ? raw : '';
}

/**
 * Loads gtag.js and configures Google Analytics 4 when VITE_GA_MEASUREMENT_ID is set.
 * Safe to call multiple times; SPA page views are sent separately via trackPageView().
 */
export function initAnalytics(): string {
  const gaId = getGaMeasurementId();
  if (!gaId || analyticsInitialized || typeof window === 'undefined') return gaId;
  analyticsInitialized = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js expects the Arguments object pushed into dataLayer
    window.dataLayer!.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', gaId, { send_page_view: false });

  const existingScript = document.querySelector<HTMLScriptElement>(
    'script[data-agrinex-ga="true"]'
  );
  if (!existingScript) {
    const script = document.createElement('script');
    script.async = true;
    script.dataset.agrinexGa = 'true';
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);
  }

  return gaId;
}

/** Sends a GA4 page_view event for the current SPA view. */
export function trackPageView(page: string, lang: string): void {
  if (typeof window === 'undefined' || !window.gtag) return;
  const gaId = getGaMeasurementId();
  if (!gaId) return;

  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  window.gtag('event', 'page_view', {
    send_to: gaId,
    page_title: `AGRINEX — ${page}`,
    page_location: `${baseUrl}?page=${encodeURIComponent(page)}`,
    page_path: `/${page}`,
    page_language: lang,
  });
}
