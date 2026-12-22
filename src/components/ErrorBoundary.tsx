import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      const htmlLang = typeof document !== 'undefined' ? document.documentElement.lang : 'fr';
      const isAr = htmlLang === 'ar';
      const isEn = htmlLang === 'en';
      return (
        <div className="min-h-screen bg-[#F8F7F2] text-[#0D2537] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#C49A6C]/40 rounded-xl p-8">
            <h1 className="text-xl font-semibold mb-2">
              {isAr
                ? 'حدث خطأ تقني'
                : isEn
                  ? 'A technical error occurred'
                  : 'Une erreur technique est survenue'}
            </h1>
            <p className="text-sm text-[#0D2537]/75 mb-5">{this.state.message}</p>
            <button
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="px-4 py-2 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-sm font-medium hover:bg-[#0D2537]/90 transition-colors"
            >
              {isAr ? 'إعادة تحميل الواجهة' : isEn ? 'Reload the interface' : 'Recharger l’interface'}
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
