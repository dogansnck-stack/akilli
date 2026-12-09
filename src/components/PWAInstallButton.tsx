import { useState } from 'react';
import { Download, MonitorSmartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        Tahtaya Yükle
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <MonitorSmartphone className="w-3.5 h-3.5" />
        {isIOS ? 'Ana Ekrana Ekle' : 'Uygulamayı İndir / Kur'}
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {isIOS ? 'iPhone / iPad Kurulumu' : 'Akıllı Tahtaya ve Web’e Kurulum'}
              </h2>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                <li>1. Safari alt araç çubuğundaki Paylaş simgesine dokunun.</li>
                <li>2. Aşağı kaydırıp <strong>Ana Ekrana Ekle</strong> seçeneğini seçin.</li>
                <li>3. Sağ üstten <strong>Ekle</strong> butonuna dokunarak kurulumu tamamlayın.</li>
              </ol>
            ) : (
              <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
                    Akıllı Tahtaya Uygulama Gibi Kurmak İçin
                  </h3>
                  <p>
                    Paylaşılan web bağlantısını Chrome veya Edge tarayıcısında açın ve adres çubuğunun sağındaki{' '}
                    <strong>Uygulamayı Yükle</strong> simgesine tıklayın. Böylece masaüstünde tam ekran çalışan bağımsız bir uygulama kısayolu oluşur.
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                  <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
                    Web Sitesi Dosyalarını İndirmek İçin
                  </h3>
                  <p>
                    AI Studio üst menüsündeki <strong>Download App</strong> düğmesiyle projenin tüm kaynak dosyalarını ZIP olarak indirebilir ve kendi sunucunuzda yayınlayabilirsiniz.
                  </p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
            >
              Anladım
            </button>
          </div>
        </div>
      )}
    </>
  );
}
