import { CheckCircle2, ClipboardCheck, BookOpenText, Target, LogIn } from 'lucide-react';
import heroClassroomImg from '../assets/images/hero_smartboard_classroom_1796797700184.jpg';
import { PWAInstallButton } from './PWAInstallButton';

interface LandingSignInProps {
  onSignIn: () => void;
  authBusy: boolean;
  authError: string | null;
}

export function LandingSignIn({ onSignIn, authBusy, authError }: LandingSignInProps) {
  return (
    <main className="max-w-[1360px] mx-auto px-6 py-10 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 lg:p-10">
          <div>
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400 tracking-wide mb-3">
              Akıllı Tahta Sınıf Yönetim Platformu
            </p>
            <h1 className="text-3xl lg:text-[40px] font-bold tracking-tight text-slate-900 dark:text-white leading-[1.15] [text-wrap:balance] mb-5">
              Yoklama, kazanım ve ders özetleri tek tahtada.
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mb-8">
              Her ders başında tek dokunuşla yoklama alın, öğrencilerin kazanım ilerlemesini sınıf genelinde görün ve günün ders özet notlarını büyük puntolu tahta görünümüyle paylaşın.
            </p>

            <div className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-6 mb-8">
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shrink-0 mt-0.5">
                  <ClipboardCheck className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Akıllı Tahta Yoklama Panosu
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Büyük dokunmatik öğrenci kartlarıyla Var, Geç, Yok ve İzinli durumlarını saniyeler içinde işaretleyin.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-700 dark:text-blue-300 shrink-0 mt-0.5">
                  <Target className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Görsel Kazanım Matrisi
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Her öğrencinin konu bazlı kazanım seviyesini Destek, Gelişiyor ve Kazanıldı adımlarıyla takip edin.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-700 dark:text-amber-300 shrink-0 mt-0.5">
                  <BookOpenText className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Ders Özet Kartları ve Sunum Modu
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Önemli kavramları, ödevleri ve günün özet notlarını sınıf tahtasına sabitleyip tam ekran yansıtın.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div>
            {authError && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300">
                {authError}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onSignIn}
                disabled={authBusy}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                {authBusy ? 'Bağlanıyor...' : 'Google Hesabı ile Giriş Yap'}
              </button>
              <PWAInstallButton />
            </div>
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Kayıtlarınız bulutta güvenle saklanır
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 flex">
          <div className="w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 relative min-h-[340px]">
            <img
              src={heroClassroomImg}
              alt="Akıllı tahta üzerinde ders grafikleri ve özet notları gösteren modern sınıf ortamı"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </main>
  );
}
