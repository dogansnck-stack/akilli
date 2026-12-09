import { useMemo } from 'react';
import {
  ArrowRight,
  BookOpenText,
  Check,
  CheckCheck,
  Clock,
  FileCheck,
  Maximize2,
  Pin,
  Target,
  Users,
  X,
} from 'lucide-react';
import {
  ATTENDANCE_META,
  type AttendanceEntry,
  AVATAR_STYLE,
  formatShortTurkishDate,
  formatTurkishDate,
  getInitials,
  type LearningOutcome,
  type LessonNote,
  NOTE_THEME_STYLE,
  type OutcomeProgress,
  type Student,
} from '../types/classroom';

export type SmartboardTab = 'overview' | 'attendance' | 'outcomes' | 'notes' | 'students';

interface DailyOverviewViewProps {
  selectedDate: string;
  students: Student[];
  attendanceEntries: AttendanceEntry[];
  recentAttendance: AttendanceEntry[];
  outcomes: LearningOutcome[];
  outcomeProgress: OutcomeProgress[];
  lessonNotes: LessonNote[];
  onNavigate: (tab: SmartboardTab) => void;
  onMarkAllPresent: () => Promise<void>;
  onPresentNote: (note: LessonNote) => void;
  busyAction: boolean;
}

export function DailyOverviewView({
  selectedDate,
  students,
  attendanceEntries,
  recentAttendance,
  outcomes,
  outcomeProgress,
  lessonNotes,
  onNavigate,
  onMarkAllPresent,
  onPresentNote,
  busyAction,
}: DailyOverviewViewProps) {
  const attendanceMap = useMemo(() => {
    const map: Record<string, AttendanceEntry> = {};
    for (const entry of attendanceEntries) {
      map[entry.studentId] = entry;
    }
    return map;
  }, [attendanceEntries]);

  const attCounts = useMemo(() => {
    let present = 0;
    let late = 0;
    let absent = 0;
    let excused = 0;
    let unmarked = 0;

    for (const s of students) {
      const entry = attendanceMap[s.id];
      if (!entry) unmarked += 1;
      else if (entry.status === 'present') present += 1;
      else if (entry.status === 'late') late += 1;
      else if (entry.status === 'absent') absent += 1;
      else if (entry.status === 'excused') excused += 1;
    }
    const marked = present + late + absent + excused;
    const rate = students.length > 0 && marked > 0 ? Math.round(((present + late) / students.length) * 100) : 0;
    return { present, late, absent, excused, unmarked, marked, rate };
  }, [students, attendanceMap]);

  const outcomeSummary = useMemo(() => {
    if (outcomes.length === 0 || students.length === 0) {
      return { avgMasteryPct: 0, masteredCells: 0, totalCells: 0, perOutcome: [] as Array<{ outcome: LearningOutcome; mastered: number; developing: number; notStarted: number; pct: number }> };
    }

    const progressMap: Record<string, OutcomeProgress> = {};
    for (const p of outcomeProgress) {
      progressMap[`${p.outcomeId}_${p.studentId}`] = p;
    }

    let masteredCells = 0;
    const totalCells = outcomes.length * students.length;

    const perOutcome = outcomes.map((outcome) => {
      let mastered = 0;
      let developing = 0;
      let notStarted = 0;
      for (const s of students) {
        const level = progressMap[`${outcome.id}_${s.id}`]?.level ?? 'not_started';
        if (level === 'mastered') {
          mastered += 1;
          masteredCells += 1;
        } else if (level === 'developing') {
          developing += 1;
        } else {
          notStarted += 1;
        }
      }
      const pct = Math.round(((mastered + developing * 0.5) / students.length) * 100);
      return { outcome, mastered, developing, notStarted, pct };
    });

    const avgMasteryPct =
      perOutcome.length > 0
        ? Math.round(perOutcome.reduce((sum, item) => sum + item.pct, 0) / perOutcome.length)
        : 0;

    return { avgMasteryPct, masteredCells, totalCells, perOutcome };
  }, [outcomes, students, outcomeProgress]);

  const boardNotes = useMemo(() => {
    const pinned = lessonNotes.filter((n) => n.pinnedToBoard);
    return pinned.length > 0 ? pinned.slice(0, 4) : lessonNotes.slice(0, 2);
  }, [lessonNotes]);

  // Last 5 recorded dates for mini visual attendance chart
  const recentDaysStats = useMemo(() => {
    const byDate: Record<string, { present: number; late: number; total: number }> = {};
    for (const entry of recentAttendance) {
      if (!byDate[entry.date]) byDate[entry.date] = { present: 0, late: 0, total: 0 };
      byDate[entry.date].total += 1;
      if (entry.status === 'present') byDate[entry.date].present += 1;
      if (entry.status === 'late') byDate[entry.date].late += 1;
    }
    return Object.entries(byDate)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .slice(-6)
      .map(([date, stats]) => ({
        date,
        label: formatShortTurkishDate(date),
        pct: stats.total > 0 ? Math.round(((stats.present + stats.late) / stats.total) * 100) : 0,
      }));
  }, [recentAttendance]);

  const attentionStudents = useMemo(
    () =>
      students.filter((s) => {
        const st = attendanceMap[s.id]?.status;
        return st === 'absent' || st === 'late' || st === 'excused';
      }),
    [students, attendanceMap]
  );

  return (
    <div className="space-y-6">
      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            <span>Bugünkü Katılım</span>
            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {attCounts.marked === 0 ? '—' : `%${attCounts.rate}`}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
            {attCounts.marked === 0
              ? 'Yoklama henüz alınmadı'
              : `${attCounts.present} Var · ${attCounts.late} Geç · ${attCounts.absent} Yok`}
          </p>
        </div>

        <div className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            <span>Sınıf Mevcudu</span>
            <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {students.length}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            Kayıtlı öğrenci sayısı
          </p>
        </div>

        <div className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            <span>Kazanım İlerlemesi</span>
            <Target className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {outcomes.length === 0 ? '—' : `%${outcomeSummary.avgMasteryPct}`}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
            {outcomes.length} aktif kazanım izleniyor
          </p>
        </div>

        <div className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            <span>Tahta Ders Notları</span>
            <BookOpenText className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          </div>
          <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
            {lessonNotes.length}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
            {lessonNotes.filter((n) => n.pinnedToBoard).length} not tahtaya sabitli
          </p>
        </div>
      </section>

      {/* Main 2-Column Smartboard Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Dominant Column (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Today's Attendance Visual Card */}
          <section className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Günlük Yoklama Durumu
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {formatTurkishDate(selectedDate)}
                </p>
              </div>
              <div className="flex items-center gap-2.5">
                {students.length > 0 && attCounts.unmarked > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllPresent}
                    disabled={busyAction}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <CheckCheck className="w-4 h-4" />
                    Tümünü Var İşaretle
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('attendance')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Yoklamayı Aç
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {students.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                Henüz öğrenci eklenmemiş. Öğrenciler sekmesinden sınıf listenizi oluşturun.
              </div>
            ) : (
              <>
                {/* Stacked Visual Attendance Bar */}
                <div className="h-4 w-full rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 flex mb-4">
                  {attCounts.present > 0 && (
                    <div
                      style={{ width: `${(attCounts.present / students.length) * 100}%` }}
                      className="bg-emerald-600 transition-all duration-200"
                      title={`Var: ${attCounts.present}`}
                    />
                  )}
                  {attCounts.late > 0 && (
                    <div
                      style={{ width: `${(attCounts.late / students.length) * 100}%` }}
                      className="bg-amber-500 transition-all duration-200"
                      title={`Geç: ${attCounts.late}`}
                    />
                  )}
                  {attCounts.excused > 0 && (
                    <div
                      style={{ width: `${(attCounts.excused / students.length) * 100}%` }}
                      className="bg-sky-500 transition-all duration-200"
                      title={`İzinli: ${attCounts.excused}`}
                    />
                  )}
                  {attCounts.absent > 0 && (
                    <div
                      style={{ width: `${(attCounts.absent / students.length) * 100}%` }}
                      className="bg-rose-600 transition-all duration-200"
                      title={`Yok: ${attCounts.absent}`}
                    />
                  )}
                </div>

                {/* Explicit Semantic Counters (Icon + Text + Number) */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                  <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-900">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                      <Check className="w-3.5 h-3.5" /> Var
                    </span>
                    <span className="text-sm font-bold font-mono tabular-nums text-emerald-900 dark:text-emerald-200">
                      {attCounts.present}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-900">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                      <Clock className="w-3.5 h-3.5" /> Geç
                    </span>
                    <span className="text-sm font-bold font-mono tabular-nums text-amber-900 dark:text-amber-200">
                      {attCounts.late}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-rose-50/70 dark:bg-rose-950/40 border border-rose-200/70 dark:border-rose-900">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-800 dark:text-rose-300">
                      <X className="w-3.5 h-3.5" /> Yok
                    </span>
                    <span className="text-sm font-bold font-mono tabular-nums text-rose-900 dark:text-rose-200">
                      {attCounts.absent}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-sky-50/70 dark:bg-sky-950/40 border border-sky-200/70 dark:border-sky-900">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-800 dark:text-sky-300">
                      <FileCheck className="w-3.5 h-3.5" /> İzinli
                    </span>
                    <span className="text-sm font-bold font-mono tabular-nums text-sky-900 dark:text-sky-200">
                      {attCounts.excused}
                    </span>
                  </div>
                </div>

                {attentionStudents.length > 0 && (
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2.5">
                      Bugün Gelmeyen / Geç Kalan Öğrenciler
                    </p>
                    <div className="flex flex-wrap gap-2.5">
                      {attentionStudents.map((st) => {
                        const entry = attendanceMap[st.id];
                        const meta = ATTENDANCE_META[entry.status];
                        return (
                          <div
                            key={st.id}
                            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border ${meta.bgClass} ${meta.borderClass}`}
                          >
                            <span
                              className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center ${AVATAR_STYLE[st.avatarColor]}`}
                            >
                              {getInitials(st.fullName)}
                            </span>
                            <div className="text-xs">
                              <div className="font-semibold text-slate-900 dark:text-white">
                                {st.fullName}
                              </div>
                              <div className={`font-medium ${meta.textClass}`}>
                                {meta.label}
                                {entry.note ? ` · ${entry.note}` : ''}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Pinned Lesson Summary Notes on the Smartboard */}
          <section className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Tahtadaki Ders Özet Notları
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Sınıfa yansıtılmak üzere sabitlenen güncel ders özetleri
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('notes')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Tüm Notlar
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {boardNotes.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                  Henüz tahtaya eklenmiş bir ders özet notu bulunmuyor.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('notes')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
                >
                  İlk Ders Notunu Ekle
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {boardNotes.map((note) => {
                  const theme = NOTE_THEME_STYLE[note.visualTheme] || NOTE_THEME_STYLE.cobalt;
                  return (
                    <article
                      key={note.id}
                      className={`rounded-2xl border p-5 flex flex-col justify-between ${theme.surfaceClass}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs mb-2">
                          <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium">
                            <span className={theme.accentTextClass}>{note.subject}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {formatShortTurkishDate(note.lessonDate)}
                            </span>
                          </div>
                          {note.pinnedToBoard && (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-300">
                              <Pin className="w-3.5 h-3.5" /> Sabitli
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2 leading-snug">
                          {note.title}
                        </h3>
                        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed mb-4 line-clamp-3">
                          {note.summary}
                        </p>

                        {note.keyPoints.length > 0 && (
                          <ul className="space-y-1.5 mb-4">
                            {note.keyPoints.slice(0, 3).map((pt, idx) => (
                              <li
                                key={idx}
                                className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200"
                              >
                                <span className="font-mono font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                                  0{idx + 1}.
                                </span>
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between gap-2">
                        <span className="text-xs text-slate-600 dark:text-slate-300 truncate">
                          {note.homework ? `Ödev: ${note.homework}` : 'Ödev belirtilmedi'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onPresentNote(note)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-white bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                          Tahtada Büyüt
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Companion Column (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Learning Outcomes Visual Progress */}
          <section className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <div className="flex items-center justify-between gap-2 mb-5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Kazanım Özeti
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('outcomes')}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Matrisi Aç
              </button>
            </div>

            {outcomes.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
                Henüz kazanım eklenmedi. Kazanımlar sekmesinden ders hedefleri tanımlayabilirsiniz.
              </p>
            ) : (
              <div className="space-y-4">
                {outcomeSummary.perOutcome.slice(0, 5).map(({ outcome, mastered, developing, pct }) => (
                  <div key={outcome.id} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-600 dark:text-slate-300 truncate">
                        {outcome.subject} · <span className="font-mono">{outcome.code}</span>
                      </span>
                      <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white shrink-0">
                        %{pct}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white leading-snug line-clamp-2">
                      {outcome.title}
                    </p>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
                      {students.length > 0 && mastered > 0 && (
                        <div
                          style={{ width: `${(mastered / students.length) * 100}%` }}
                          className="bg-emerald-600"
                        />
                      )}
                      {students.length > 0 && developing > 0 && (
                        <div
                          style={{ width: `${(developing / students.length) * 100}%` }}
                          className="bg-amber-500"
                        />
                      )}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      {mastered} Kazanıldı · {developing} Gelişiyor
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Recent Attendance Trend Bar Chart */}
          <section className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
              Son Günlerde Katılım Oranı
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
              Alınan yoklama günlerine göre sınıf devamlılığı
            </p>

            {recentDaysStats.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
                Yoklama alındıkça günlük katılım grafiği burada oluşur.
              </p>
            ) : (
              <div className="grid grid-cols-6 gap-2 items-end h-32 pt-4">
                {recentDaysStats.map((day) => (
                  <div key={day.date} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      %{day.pct}
                    </span>
                    <div className="w-full max-w-[28px] bg-slate-100 dark:bg-slate-800 rounded-lg h-20 flex items-end overflow-hidden">
                      <div
                        style={{ height: `${Math.max(day.pct, 8)}%` }}
                        className="w-full bg-blue-600 dark:bg-blue-500 rounded-lg transition-all duration-200"
                      />
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-full">
                      {day.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
