import { useMemo, useState } from 'react';
import {
  Check,
  CheckCheck,
  Clock,
  FileCheck,
  MessageSquare,
  Search,
  X,
} from 'lucide-react';
import {
  ATTENDANCE_META,
  type AttendanceEntry,
  type AttendanceStatus,
  AVATAR_STYLE,
  formatTurkishDate,
  getInitials,
  SCHEMA_LIMITS,
  type Student,
} from '../types/classroom';

interface AttendanceBoardViewProps {
  selectedDate: string;
  students: Student[];
  attendanceEntries: AttendanceEntry[];
  onSetStatus: (
    studentId: string,
    status: AttendanceStatus,
    note: string,
    existing?: AttendanceEntry
  ) => Promise<void>;
  onMarkAllPresent: () => Promise<void>;
  busyAction: boolean;
}

type FilterMode = 'all' | AttendanceStatus | 'unmarked';

export function AttendanceBoardView({
  selectedDate,
  students,
  attendanceEntries,
  onSetStatus,
  onMarkAllPresent,
  busyAction,
}: AttendanceBoardViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [editingNoteStudentId, setEditingNoteStudentId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const entryMap = useMemo(() => {
    const map: Record<string, AttendanceEntry> = {};
    for (const e of attendanceEntries) {
      map[e.studentId] = e;
    }
    return map;
  }, [attendanceEntries]);

  const counts = useMemo(() => {
    const c = { present: 0, late: 0, absent: 0, excused: 0, unmarked: 0 };
    for (const s of students) {
      const e = entryMap[s.id];
      if (!e) c.unmarked += 1;
      else c[e.status] += 1;
    }
    return c;
  }, [students, entryMap]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr');
    return students.filter((s) => {
      const entry = entryMap[s.id];
      const matchesFilter =
        filter === 'all'
          ? true
          : filter === 'unmarked'
          ? !entry
          : entry?.status === filter;

      if (!matchesFilter) return false;
      if (!q) return true;
      return (
        s.fullName.toLocaleLowerCase('tr').includes(q) ||
        s.studentNumber.toLocaleLowerCase('tr').includes(q)
      );
    });
  }, [students, entryMap, filter, search]);

  const statusButtons: Array<{
    key: AttendanceStatus;
    label: string;
    icon: typeof Check;
  }> = [
    { key: 'present', label: 'Var', icon: Check },
    { key: 'late', label: 'Geç', icon: Clock },
    { key: 'absent', label: 'Yok', icon: X },
    { key: 'excused', label: 'İzinli', icon: FileCheck },
  ];

  const handleSaveNote = async (student: Student) => {
    const existing = entryMap[student.id];
    const targetStatus: AttendanceStatus = existing?.status ?? 'present';
    await onSetStatus(student.id, targetStatus, noteDraft, existing);
    setEditingNoteStudentId(null);
    setNoteDraft('');
  };

  return (
    <div className="space-y-6">
      {/* Header & Bulk Action Bar */}
      <section className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-5">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Akıllı Tahta Yoklama Panosu
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {formatTurkishDate(selectedDate)} · Dokunarak öğrenci durumunu anında güncelleyin
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Ad veya numara ara..."
                className="pl-10 pr-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600 w-56"
              />
            </div>

            <button
              type="button"
              onClick={onMarkAllPresent}
              disabled={busyAction || students.length === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CheckCheck className="w-4 h-4" />
              Tümünü Var İşaretle
            </button>
          </div>
        </div>

        {/* Visual Progress Bar + Segmented Filter */}
        {students.length > 0 && (
          <div className="space-y-4">
            <div className="h-3.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex">
              {counts.present > 0 && (
                <div
                  style={{ width: `${(counts.present / students.length) * 100}%` }}
                  className="bg-emerald-600 transition-all duration-200"
                />
              )}
              {counts.late > 0 && (
                <div
                  style={{ width: `${(counts.late / students.length) * 100}%` }}
                  className="bg-amber-500 transition-all duration-200"
                />
              )}
              {counts.excused > 0 && (
                <div
                  style={{ width: `${(counts.excused / students.length) * 100}%` }}
                  className="bg-sky-500 transition-all duration-200"
                />
              )}
              {counts.absent > 0 && (
                <div
                  style={{ width: `${(counts.absent / students.length) * 100}%` }}
                  className="bg-rose-600 transition-all duration-200"
                />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl w-fit">
              {(
                [
                  { id: 'all', label: `Tümü (${students.length})` },
                  { id: 'present', label: `Var (${counts.present})` },
                  { id: 'late', label: `Geç (${counts.late})` },
                  { id: 'absent', label: `Yok (${counts.absent})` },
                  { id: 'excused', label: `İzinli (${counts.excused})` },
                  { id: 'unmarked', label: `Bekleyen (${counts.unmarked})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums cursor-pointer ${
                    filter === tab.id
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Large Touch-Friendly Smartboard Student Grid */}
      {students.length === 0 ? (
        <div className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <p className="text-base font-medium text-slate-700 dark:text-slate-300">
            Bu sınıfta henüz kayıtlı öğrenci bulunmuyor.
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Öğrenciler sekmesinden sınıf listesini ekleyerek yoklama almaya başlayabilirsiniz.
          </p>
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          Seçili filtre veya aramaya uygun öğrenci bulunamadı.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredStudents.map((student) => {
            const entry = entryMap[student.id];
            const currentStatus = entry?.status;
            const meta = currentStatus ? ATTENDANCE_META[currentStatus] : null;
            const isEditingNote = editingNoteStudentId === student.id;

            return (
              <article
                key={student.id}
                className={`bg-white dark:bg-[#131C2E] border rounded-2xl p-5 transition-colors ${
                  meta
                    ? meta.borderClass
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-xl text-base font-bold flex items-center justify-center shrink-0 ${AVATAR_STYLE[student.avatarColor]}`}
                    >
                      {getInitials(student.fullName)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                        <span>No {student.studentNumber}</span>
                        <span aria-hidden="true">·</span>
                        <span className={meta ? `font-sans font-semibold ${meta.textClass}` : 'font-sans'}>
                          {meta ? meta.label : 'İşaretlenmedi'}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white truncate">
                        {student.fullName}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (isEditingNote) {
                        setEditingNoteStudentId(null);
                      } else {
                        setEditingNoteStudentId(student.id);
                        setNoteDraft(entry?.note ?? '');
                      }
                    }}
                    title="Yoklama notu ekle"
                    className={`p-2.5 rounded-xl border transition-colors shrink-0 cursor-pointer ${
                      entry?.note
                        ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4" />
                  </button>
                </div>

                {/* 4 Large Touch Buttons (min 44px height for smartboard fingers) */}
                <div className="grid grid-cols-4 gap-2">
                  {statusButtons.map(({ key, label, icon: Icon }) => {
                    const active = currentStatus === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() =>
                          onSetStatus(student.id, key, entry?.note ?? '', entry)
                        }
                        className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? ATTENDANCE_META[key].activeBtnClass
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                {entry?.note && !isEditingNote && (
                  <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 rounded-lg px-3 py-2 border border-slate-100 dark:border-slate-800">
                    Not: {entry.note}
                  </p>
                )}

                {isEditingNote && (
                  <div className="mt-3 flex items-center gap-2">
                    <input
                      type="text"
                      maxLength={SCHEMA_LIMITS.attendanceNoteMax}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Örn: Veli izinli, 2. ders geldi"
                      className="flex-1 px-3 py-2 text-xs rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveNote(student)}
                      className="px-3 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
                    >
                      Kaydet
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
