import React, { useMemo, useState } from 'react';
import {
  BookOpenText,
  Maximize2,
  Pencil,
  Pin,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  formatShortTurkishDate,
  getTodayIsoDate,
  type LessonNote,
  NOTE_THEME_STYLE,
  type NoteTheme,
  SCHEMA_LIMITS,
} from '../types/classroom';

interface LessonNotesViewProps {
  lessonNotes: LessonNote[];
  onCreateNote: (input: {
    subject: string;
    title: string;
    lessonDate: string;
    summary: string;
    keyPoints: string[];
    homework: string;
    pinnedToBoard: boolean;
    visualTheme: NoteTheme;
  }) => Promise<void>;
  onUpdateNote: (
    noteId: string,
    input: Partial<Omit<LessonNote, 'id' | 'teacherId' | 'classId' | 'createdAt' | 'updatedAt'>>
  ) => Promise<void>;
  onDeleteNote: (noteId: string) => Promise<void>;
  onPresentNote: (note: LessonNote) => void;
  busyAction: boolean;
}

export function LessonNotesView({
  lessonNotes,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  onPresentNote,
  busyAction,
}: LessonNotesViewProps) {
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [search, setSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingNote, setEditingNote] = useState<LessonNote | null>(null);
  const [subject, setSubject] = useState('Matematik');
  const [title, setTitle] = useState('');
  const [lessonDate, setLessonDate] = useState(getTodayIsoDate());
  const [summary, setSummary] = useState('');
  const [keyPointsText, setKeyPointsText] = useState('');
  const [homework, setHomework] = useState('');
  const [pinnedToBoard, setPinnedToBoard] = useState(true);
  const [visualTheme, setVisualTheme] = useState<NoteTheme>('cobalt');

  const subjects = useMemo(() => {
    const set = new Set<string>();
    for (const n of lessonNotes) set.add(n.subject);
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'tr'));
  }, [lessonNotes]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr');
    return lessonNotes.filter((n) => {
      if (subjectFilter !== 'all' && n.subject !== subjectFilter) return false;
      if (!q) return true;
      return (
        n.title.toLocaleLowerCase('tr').includes(q) ||
        n.subject.toLocaleLowerCase('tr').includes(q) ||
        n.summary.toLocaleLowerCase('tr').includes(q)
      );
    });
  }, [lessonNotes, subjectFilter, search]);

  const openCreateForm = () => {
    setEditingNote(null);
    setSubject('Matematik');
    setTitle('');
    setLessonDate(getTodayIsoDate());
    setSummary('');
    setKeyPointsText('');
    setHomework('');
    setPinnedToBoard(true);
    setVisualTheme('cobalt');
    setShowForm(true);
  };

  const openEditForm = (note: LessonNote) => {
    setEditingNote(note);
    setSubject(note.subject);
    setTitle(note.title);
    setLessonDate(note.lessonDate);
    setSummary(note.summary);
    setKeyPointsText(note.keyPoints.join('\n'));
    setHomework(note.homework);
    setPinnedToBoard(note.pinnedToBoard);
    setVisualTheme(note.visualTheme);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !title.trim() || !summary.trim()) return;
    const keyPoints = keyPointsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, SCHEMA_LIMITS.noteKeyPointsMax);

    if (editingNote) {
      await onUpdateNote(editingNote.id, {
        subject,
        title,
        lessonDate,
        summary,
        keyPoints,
        homework,
        pinnedToBoard,
        visualTheme,
      });
    } else {
      await onCreateNote({
        subject,
        title,
        lessonDate,
        summary,
        keyPoints,
        homework,
        pinnedToBoard,
        visualTheme,
      });
    }
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <section className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Ders Özet Notları ve Tahta Kartları
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Dersin ana kavramlarını, maddeli özetlerini ve ödevlerini sınıfa yansıtılabilir kartlar olarak hazırlayın
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Konu veya not ara..."
                className="pl-10 pr-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600 w-56"
              />
            </div>

            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Yeni Ders Notu
            </button>
          </div>
        </div>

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
              Tümü ({lessonNotes.length})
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

      {/* Add / Edit Note Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 my-8">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingNote ? 'Ders Notunu Düzenle' : 'Yeni Ders Özet Notu'}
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Ders
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.subjectMax}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Örn: Fen Bilimleri"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Ders Tarihi
                  </label>
                  <input
                    type="date"
                    required
                    value={lessonDate}
                    onChange={(e) => setLessonDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Kart Rengi
                  </label>
                  <select
                    value={visualTheme}
                    onChange={(e) => setVisualTheme(e.target.value as NoteTheme)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    {Object.entries(NOTE_THEME_STYLE).map(([key, style]) => (
                      <option key={key} value={key}>
                        {style.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Konu Başlığı
                </label>
                <input
                  type="text"
                  required
                  maxLength={SCHEMA_LIMITS.noteTitleMax}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Örn: Paydaları Farklı Kesirlerde Toplama"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Ders Özeti
                </label>
                <textarea
                  required
                  rows={3}
                  maxLength={SCHEMA_LIMITS.noteSummaryMax}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Derste işlenen temel kavramları sade ve anlaşılır biçimde özetleyin..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Önemli Maddeler (Her satıra 1 madde, en fazla 8 madde)
                </label>
                <textarea
                  rows={4}
                  value={keyPointsText}
                  onChange={(e) => setKeyPointsText(e.target.value)}
                  placeholder={'Paydalar eşitlenmeden paylar doğrudan toplanmaz.\nSonuç en sade kesir biçimine getirilir.'}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Ödev / Sonraki Adım (İsteğe Bağlı)
                </label>
                <input
                  type="text"
                  maxLength={SCHEMA_LIMITS.noteHomeworkMax}
                  value={homework}
                  onChange={(e) => setHomework(e.target.value)}
                  placeholder="Örn: Çalışma kitabı sayfa 42 alıştırmaları"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={pinnedToBoard}
                  onChange={(e) => setPinnedToBoard(e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 focus:ring-blue-600"
                />
                <span>Günlük Bakış tahtasına sabitle</span>
              </label>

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
                  {editingNote ? 'Değişiklikleri Kaydet' : 'Notu Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notes Visual Grid */}
      {lessonNotes.length === 0 ? (
        <div className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <BookOpenText className="w-8 h-8 text-slate-400 mx-auto mb-3" />
          <p className="text-base font-medium text-slate-700 dark:text-slate-300 mb-2">
            Henüz ders özet notu eklenmemiş.
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
            Konu özetlerini ve önemli maddeleri ekleyerek akıllı tahtada öğrencilere net bir görünüm sunun.
          </p>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            İlk Ders Notunu Oluştur
          </button>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Arama veya filtreye uygun ders notu bulunamadı.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredNotes.map((note) => {
            const theme = NOTE_THEME_STYLE[note.visualTheme] || NOTE_THEME_STYLE.cobalt;
            return (
              <article
                key={note.id}
                className={`rounded-2xl border p-6 flex flex-col justify-between ${theme.surfaceClass}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <span className={theme.accentTextClass}>{note.subject}</span>
                      <span aria-hidden="true" className="text-slate-400">·</span>
                      <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {formatShortTurkishDate(note.lessonDate)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateNote(note.id, { pinnedToBoard: !note.pinnedToBoard })
                        }
                        title={note.pinnedToBoard ? 'Tahtadan kaldır' : 'Tahtaya sabitle'}
                        className={`p-2 rounded-lg transition-colors cursor-pointer ${
                          note.pinnedToBoard
                            ? 'text-blue-700 dark:text-blue-300 bg-white/80 dark:bg-slate-800/80'
                            : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        <Pin className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditForm(note)}
                        title="Düzenle"
                        className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteNote(note.id)}
                        title="Sil"
                        className="p-2 rounded-lg text-slate-500 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2.5 leading-snug">
                    {note.title}
                  </h2>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed mb-4">
                    {note.summary}
                  </p>

                  {note.keyPoints.length > 0 && (
                    <div className="bg-white/80 dark:bg-[#0F172A]/70 border border-slate-200/70 dark:border-slate-700/70 rounded-xl p-4 mb-4 space-y-2">
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Anahtar Noktalar
                      </div>
                      <ul className="space-y-1.5">
                        {note.keyPoints.map((pt, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-sm text-slate-800 dark:text-slate-100"
                          >
                            <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400 pt-0.5 shrink-0">
                              0{idx + 1}.
                            </span>
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-200/70 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-700 dark:text-slate-300">
                    {note.homework ? (
                      <span>
                        <strong className="font-semibold">Ödev:</strong> {note.homework}
                      </span>
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400">
                        Ödev notu girilmedi
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onPresentNote(note)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-900 dark:text-white bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    Tahtada Göster
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
