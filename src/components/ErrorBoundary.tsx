import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Beklenmeyen bir uygulama hatası oluştu.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'Veriler yüklenirken veya kaydedilirken bir hata meydana geldi.';
      if (this.state.message.includes('Quota exceeded')) {
        friendly = 'Günlük veritabanı kullanım kotasına ulaşıldı. Yarın tekrar sıfırlanacaktır.';
      } else if (this.state.message.includes('Missing or insufficient permissions')) {
        friendly = 'Bu işlem için yetki doğrulanamadı. Lütfen yeniden giriş yapın.';
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F6F8FA] dark:bg-[#0B1120] p-6">
          <div className="max-w-lg w-full bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center">
            <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
              Bağlantı veya İşlem Hatası
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
              {friendly}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Sayfayı Yenile
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
