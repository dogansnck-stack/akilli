import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Grid2X2,
  LayoutList,
  Pencil,
  Plus,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  AVATAR_STYLE,
  formatShortTurkishDate,
  getInitials,
  getTodayIsoDate,
  type LearningOutcome,
  MASTERY_META,
  type MasteryLevel,
  type OutcomeProgress,
  SCHEMA_LIMITS,
  type Student,
} from '../types/classroom';

interface OutcomesBoardViewProps {
  students: Student[];
  outcomes: LearningOutcome[];
  outcomeProgress: OutcomeProgress[];
  onCreateOutcome: (input: {
    subject: string;
    code: string;
    title: string;
    targetDate: string;
  }) => Promise<void>;
  onUpdateOutcome: (
    outcomeId: string,
    input: { subject: string; code: string; title: string; targetDate: string }
  ) => Promise<void>;
  onDeleteOutcome: (outcomeId: string) => Promise<void>;
  onSetProgress: (
    outcomeId: string,
    studentId: string,
    level: MasteryLevel,
    existing?: OutcomeProgress
  ) => Promise<void>;
  onSetOutcomeAll: (outcome: LearningOutcome, level: MasteryLevel) => Promise<void>;
  busyAction: boolean;
}

const NEXT_LEVEL: Record<MasteryLevel, MasteryLevel> = {
  not_started: 'developing',
  developing: 'mastered',
  mastered: 'not_started',
};

export function OutcomesBoardView({
  students,
  outcomes,
  outcomeProgress,
  onCreateOutcome,
  onUpdateOutcome,
  onDeleteOutcome,
  onSetProgress,
  onSetOutcomeAll,
  busyAction,
}: OutcomesBoardViewProps) {
  const [viewMode, setViewMode] = useState<'cards' | 'matrix'>('cards');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [expandedOutcomeId, setExpandedOutcomeId] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingOutcome, setEditingOutcome] = useState<LearningOutcome | null>(null);
  const [subject, setSubject] = useState('Matematik');
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [targetDate, setTargetDate] = useState(getTodayIsoDate());

  const progressMap = useMemo(() => {
    const map: Record<string, OutcomeProgress> = {};
    for (const p of outcomeProgress) {
      map[`${p.outcomeId}_${p.studentId}`] = p;
    }
    return map;
  }, [outcomeProgress]);

  const subjects = useMemo(() => {
    const set = new Set<string>();
    for (const o of outcomes) set.add(o.subject);
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'tr'));
  }, [outcomes]);

  const filteredOutcomes = useMemo(() => {
    if (subjectFilter === 'all') return outcomes;
    return outcomes.filter((o) => o.subject === subjectFilter);
  }, [outcomes, subjectFilter]);

  const openCreateForm = () => {
    setEditingOutcome(null);
    setSubject('Matematik');
    setCode('');
    setTitle('');
    setTargetDate(getTodayIsoDate());
    setShowForm(true);
  };

  const openEditForm = (outcome: LearningOutcome) => {
    setEditingOutcome(outcome);
    setSubject(outcome.subject);
    setCode(outcome.code);
    setTitle(outcome.title);
    setTargetDate(outcome.targetDate || getTodayIsoDate());
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !code.trim() || !title.trim()) return;
    if (editingOutcome) {
      await onUpdateOutcome(editingOutcome.id, { subject, code, title, targetDate });
    } else {
      await onCreateOutcome({ subject, code, title, targetDate });
    }
    setShowForm(false);
  };

  const renderLevelIcon = (level: MasteryLevel) => {
    if (level === 'mastered') return <CheckCircle2 className="w-3.5 h-3.5" />;
    if (level === 'developing') return <TrendingUp className="w-3.5 h-3.5" />;
    return <AlertCircle className="w-3.5 h-3.5" />;
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <section className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Öğrenci Kazanım Takibi
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Öğrenci adına dokunarak kazanım düzeyini Destek, Gelişiyor ve Kazanıldı arasında değiştirin
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <LayoutList className="w-3.5 h-3.5" />
                Kart Görünümü
              </button>
              <button
                type="button"
                onClick={() => setViewMode('matrix')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'matrix'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Grid2X2 className="w-3.5 h-3.5" />
                Matris Tablo
              </button>
            </div>

            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Kazanım Ekle
            </button>
          </div>
        </div>

        {/* Subject Filter Tabs */}
        {subjects.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl w-fit">
            <button
              type="button"
              onClick={() => setSubjectFilter('all')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subjectFilter === 'all'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Tüm Dersler ({outcomes.length})
            </button>
            {subjects.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubjectFilter(sub)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  subjectFilter === sub
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Add / Edit Outcome Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingOutcome ? 'Kazanımı Düzenle' : 'Yeni Kazanım Ekle'}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Ders Adı
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.subjectMax}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Örn: Matematik"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Kazanım Kodu
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.outcomeCodeMax}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Örn: M.6.1.4.2"
                    className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Kazanım Açıklaması
                </label>
                <textarea
                  required
                  rows={3}
                  maxLength={SCHEMA_LIMITS.outcomeTitleMax}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Öğrencinin ulaşması beklenen kazanımı yazın..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Hedef Tarih
                </label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-xl cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
                >
                  {editingOutcome ? 'Güncelle' : 'Kazanımı Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Content */}
      {outcomes.length === 0 ? (
        <div className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <p className="text-base font-medium text-slate-700 dark:text-slate-300 mb-2">
            Henüz takip edilen bir kazanım yok.
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
            Matematik, Fen Bilimleri veya Türkçe gibi dersler için kazanım ekleyip öğrenci bazlı ilerlemeyi görselleştirin.
          </p>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            İlk Kazanımı Ekle
          </button>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="space-y-4">
          {filteredOutcomes.map((outcome) => {
            let mastered = 0;
            let developing = 0;
            let notStarted = 0;

            for (const s of students) {
              const lvl = progressMap[`${outcome.id}_${s.id}`]?.level ?? 'not_started';
              if (lvl === 'mastered') mastered += 1;
              else if (lvl === 'developing') developing += 1;
              else notStarted += 1;
            }

            const pct =
              students.length > 0
                ? Math.round(((mastered + developing * 0.5) / students.length) * 100)
                : 0;
            const isExpanded =
              expandedOutcomeId === outcome.id || filteredOutcomes.length <= 2;

            return (
              <article
                key={outcome.id}
                className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-blue-700 dark:text-blue-400">
                        {outcome.subject}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{outcome.code}</span>
                      {outcome.targetDate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            Hedef: {formatShortTurkishDate(outcome.targetDate)}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {outcome.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSetOutcomeAll(outcome, 'mastered')}
                      disabled={busyAction || students.length === 0}
                      className="px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Tümünü Kazanıldı Yap
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedOutcomeId(
                          expandedOutcomeId === outcome.id ? null : outcome.id
                        )
                      }
                      className="px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {isExpanded ? 'Öğrencileri Gizle' : `Öğrenciler (${students.length})`}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditForm(outcome)}
                      title="Düzenle"
                      className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteOutcome(outcome.id)}
                      title="Sil"
                      className="p-2 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Visual Segmented Mastery Bar */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="text-slate-600 dark:text-slate-300">
                      {mastered} Kazanıldı · {developing} Gelişiyor · {notStarted} Destek Gerekli
                    </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      %{pct} Sınıf Başarısı
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                    {students.length > 0 && mastered > 0 && (
                      <div
                        style={{ width: `${(mastered / students.length) * 100}%` }}
                        className="bg-emerald-600 transition-all duration-200"
                      />
                    )}
                    {students.length > 0 && developing > 0 && (
                      <div
                        style={{ width: `${(developing / students.length) * 100}%` }}
                        className="bg-amber-500 transition-all duration-200"
                      />
                    )}
                  </div>
                </div>

                {/* Expandable Smartboard Student Mastery Grid */}
                {isExpanded && students.length > 0 && (
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
                    {students.map((student) => {
                      const existing = progressMap[`${outcome.id}_${student.id}`];
                      const currentLevel: MasteryLevel = existing?.level ?? 'not_started';
                      const meta = MASTERY_META[currentLevel];

                      return (
                        <button
                          key={student.id}
                          type="button"
                          onClick={() =>
                            onSetProgress(
                              outcome.id,
                              student.id,
                              NEXT_LEVEL[currentLevel],
                              existing
                            )
                          }
                          className={`min-h-[52px] flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${meta.bgClass} ${meta.borderClass}`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-8 h-8 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${AVATAR_STYLE[student.avatarColor]}`}
                            >
                              {getInitials(student.fullName)}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                {student.fullName}
                              </div>
                              <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                No {student.studentNumber}
                              </div>
                            </div>
                          </div>
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${meta.textClass}`}
                          >
                            {renderLevelIcon(currentLevel)}
                            {meta.shortLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        /* Matrix View */
        <section className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
                  <th className="py-3.5 px-4 text-xs font-semibold text-slate-600 dark:text-slate-300 sticky left-0 bg-slate-50 dark:bg-slate-900 z-10 min-w-[200px]">
                    Öğrenci
                  </th>
                  {filteredOutcomes.map((o) => (
                    <th
                      key={o.id}
                      className="py-3.5 px-3 text-xs font-semibold text-slate-700 dark:text-slate-200 min-w-[140px]"
                    >
                      <div className="text-[11px] text-blue-700 dark:text-blue-400">
                        {o.subject} · <span className="font-mono">{o.code}</span>
                      </div>
                      <div className="truncate max-w-[160px]" title={o.title}>
                        {o.title}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {students.map((student) => (
                  <tr
                    key={student.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                  >
                    <td className="py-3 px-4 sticky left-0 bg-white dark:bg-[#131C2E] z-10">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-7 h-7 rounded-lg text-[11px] font-bold flex items-center justify-center shrink-0 ${AVATAR_STYLE[student.avatarColor]}`}
                        >
                          {getInitials(student.fullName)}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {student.fullName}
                          </div>
                          <div className="text-[11px] font-mono tabular-nums text-slate-500">
                            No {student.studentNumber}
                          </div>
                        </div>
                      </div>
                    </td>
                    {filteredOutcomes.map((outcome) => {
                      const existing = progressMap[`${outcome.id}_${student.id}`];
                      const currentLevel: MasteryLevel = existing?.level ?? 'not_started';
                      const meta = MASTERY_META[currentLevel];

                      return (
                        <td key={outcome.id} className="py-2.5 px-3">
                          <button
                            type="button"
                            onClick={() =>
                              onSetProgress(
                                outcome.id,
                                student.id,
                                NEXT_LEVEL[currentLevel],
                                existing
                              )
                            }
                            className={`w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${meta.bgClass} ${meta.borderClass} ${meta.textClass}`}
                          >
                            {renderLevelIcon(currentLevel)}
                            {meta.shortLabel}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
