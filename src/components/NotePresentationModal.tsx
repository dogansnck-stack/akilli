import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  formatTurkishDate,
  type LessonNote,
  NOTE_THEME_STYLE,
} from '../types/classroom';

interface NotePresentationModalProps {
  note: LessonNote;
  allNotes: LessonNote[];
  onSelectNote: (note: LessonNote) => void;
  onClose: () => void;
}

export function NotePresentationModal({
  note,
  allNotes,
  onSelectNote,
  onClose,
}: NotePresentationModalProps) {
  const index = allNotes.findIndex((n) => n.id === note.id);
  const hasPrev = index > 0;
  const hasNext = index >= 0 && index < allNotes.length - 1;
  const theme = NOTE_THEME_STYLE[note.visualTheme] || NOTE_THEME_STYLE.cobalt;

  return (
    <div className="fixed inset-0 z-50 bg-[#F6F8FA] dark:bg-[#0B1120] flex flex-col">
      {/* Presenter Top Bar */}
      <div className="flex items-center justify-between px-6 lg:px-10 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C2E]">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-300">
          <span className={`font-bold ${theme.accentTextClass}`}>{note.subject}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{formatTurkishDate(note.lessonDate)}</span>
        </div>

        <div className="flex items-center gap-2">
          {allNotes.length > 1 && (
            <>
              <button
                type="button"
                disabled={!hasPrev}
                onClick={() => hasPrev && onSelectNote(allNotes[index - 1])}
                className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Önceki
              </button>
              <button
                type="button"
                disabled={!hasNext}
                onClick={() => hasNext && onSelectNote(allNotes[index + 1])}
                className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
              >
                Sonraki
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 cursor-pointer ml-2"
          >
            <X className="w-4 h-4" />
            Tahtadan Çık
          </button>
        </div>
      </div>

      {/* Large Readable Smartboard Canvas */}
      <div className="flex-1 overflow-y-auto px-6 lg:px-16 py-10 flex items-center justify-center">
        <div className="max-w-5xl w-full bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-3xl p-8 lg:p-12 space-y-8">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-white leading-tight [text-wrap:balance] mb-5">
              {note.title}
            </h1>
            <p className="text-lg lg:text-xl text-slate-700 dark:text-slate-200 leading-relaxed">
              {note.summary}
            </p>
          </div>

          {note.keyPoints.length > 0 && (
            <div className={`rounded-2xl border p-6 lg:p-8 ${theme.surfaceClass}`}>
              <h2 className="text-sm font-bold text-slate-600 dark:text-slate-300 mb-4">
                Dersin Anahtar Noktaları
              </h2>
              <ul className="space-y-4">
                {note.keyPoints.map((point, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-4 text-lg lg:text-xl font-medium text-slate-900 dark:text-white"
                  >
                    <span className="font-mono font-bold text-blue-600 dark:text-blue-400 shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {note.homework && (
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-6 py-5">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                Ödev ve Sonraki Ders Hazırlığı
              </div>
              <p className="text-base lg:text-lg font-semibold text-slate-900 dark:text-white">
                {note.homework}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
