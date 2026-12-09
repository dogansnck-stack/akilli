import React, { useState } from 'react';
import { FolderPlus, Layers, Sparkles } from 'lucide-react';
import { SCHEMA_LIMITS } from '../types/classroom';

interface EmptyClassSetupProps {
  onCreateClass: (input: { name: string; gradeLevel: string; academicYear: string }) => Promise<void>;
  onSeedSample: () => Promise<void>;
  busy: boolean;
}

export function EmptyClassSetup({
  onCreateClass,
  onSeedSample,
  busy,
}: EmptyClassSetupProps) {
  const [name, setName] = useState('');
  const [gradeLevel, setGradeLevel] = useState('6. Sınıf');
  const [academicYear, setAcademicYear] = useState('2026-2027');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await onCreateClass({ name, gradeLevel, academicYear });
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-8 lg:p-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-8 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
              İlk Sınıfınızı Oluşturun
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl">
              Günlük yoklama, kazanım takibi ve ders özet notları için bir sınıf oluşturun veya örnek bir sınıf yükleyerek akıllı tahtayı hemen deneyin.
            </p>
          </div>
          <button
            type="button"
            onClick={onSeedSample}
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Layers className="w-4 h-4" />
            {busy ? 'Hazırlanıyor...' : 'Örnek Sınıf Yükle (6-A)'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="pt-8 space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <FolderPlus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Kendi Sınıfınızı Ekleyin</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Sınıf Adı
              </label>
              <input
                type="text"
                required
                maxLength={SCHEMA_LIMITS.classNameMax}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Örn: 5-B Sınıfı"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Sınıf Düzeyi
              </label>
              <input
                type="text"
                required
                maxLength={SCHEMA_LIMITS.gradeLevelMax}
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                placeholder="Örn: 5. Sınıf"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Eğitim Yılı
              </label>
              <input
                type="text"
                required
                maxLength={SCHEMA_LIMITS.academicYearMax}
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                placeholder="2026-2027"
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={busy || !name.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-50 rounded-xl transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Sınıfı Oluştur
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
