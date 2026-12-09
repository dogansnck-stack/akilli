import React, { useMemo, useState } from 'react';
import {
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import {
  ATTENDANCE_META,
  type AttendanceEntry,
  AVATAR_STYLE,
  type AvatarColor,
  getInitials,
  type LearningOutcome,
  MASTERY_META,
  type OutcomeProgress,
  SCHEMA_LIMITS,
  type Student,
} from '../types/classroom';

interface StudentsRosterViewProps {
  students: Student[];
  recentAttendance: AttendanceEntry[];
  outcomes: LearningOutcome[];
  outcomeProgress: OutcomeProgress[];
  onCreateStudent: (input: {
    fullName: string;
    studentNumber: string;
    avatarColor: AvatarColor;
    pedagogicalNote: string;
  }) => Promise<void>;
  onUpdateStudent: (
    studentId: string,
    input: {
      fullName: string;
      studentNumber: string;
      avatarColor: AvatarColor;
      pedagogicalNote: string;
    }
  ) => Promise<void>;
  onDeleteStudent: (studentId: string) => Promise<void>;
  busyAction: boolean;
}

const AVATAR_OPTIONS: Array<{ value: AvatarColor; label: string }> = [
  { value: 'cobalt', label: 'Mavi' },
  { value: 'emerald', label: 'Yeşil' },
  { value: 'amber', label: 'Amber' },
  { value: 'rose', label: 'Mercan' },
  { value: 'violet', label: 'Mor' },
  { value: 'teal', label: 'Turkuaz' },
];

export function StudentsRosterView({
  students,
  recentAttendance,
  outcomes,
  outcomeProgress,
  onCreateStudent,
  onUpdateStudent,
  onDeleteStudent,
  busyAction,
}: StudentsRosterViewProps) {
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [profileStudent, setProfileStudent] = useState<Student | null>(null);

  const [fullName, setFullName] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [avatarColor, setAvatarColor] = useState<AvatarColor>('cobalt');
  const [pedagogicalNote, setPedagogicalNote] = useState('');

  const studentStats = useMemo(() => {
    const map: Record<
      string,
      { attTotal: number; attPresentOrLate: number; masteredCount: number; developingCount: number }
    > = {};

    for (const s of students) {
      map[s.id] = { attTotal: 0, attPresentOrLate: 0, masteredCount: 0, developingCount: 0 };
    }

    for (const e of recentAttendance) {
      const target = map[e.studentId];
      if (!target) continue;
      target.attTotal += 1;
      if (e.status === 'present' || e.status === 'late') {
        target.attPresentOrLate += 1;
      }
    }

    for (const p of outcomeProgress) {
      const target = map[p.studentId];
      if (!target) continue;
      if (p.level === 'mastered') target.masteredCount += 1;
      else if (p.level === 'developing') target.developingCount += 1;
    }

    return map;
  }, [students, recentAttendance, outcomeProgress]);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr');
    if (!q) return students;
    return students.filter(
      (s) =>
        s.fullName.toLocaleLowerCase('tr').includes(q) ||
        s.studentNumber.toLocaleLowerCase('tr').includes(q)
    );
  }, [students, search]);

  const openCreateForm = () => {
    setEditingStudent(null);
    setFullName('');
    setStudentNumber('');
    setAvatarColor(AVATAR_OPTIONS[students.length % AVATAR_OPTIONS.length].value);
    setPedagogicalNote('');
    setShowForm(true);
  };

  const openEditForm = (s: Student) => {
    setEditingStudent(s);
    setFullName(s.fullName);
    setStudentNumber(s.studentNumber);
    setAvatarColor(s.avatarColor);
    setPedagogicalNote(s.pedagogicalNote);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !studentNumber.trim()) return;
    if (editingStudent) {
      await onUpdateStudent(editingStudent.id, {
        fullName,
        studentNumber,
        avatarColor,
        pedagogicalNote,
      });
    } else {
      await onCreateStudent({
        fullName,
        studentNumber,
        avatarColor,
        pedagogicalNote,
      });
    }
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <section className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Sınıf Öğrenci Listesi
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              Toplam {students.length} öğrenci · Bireysel devam ve kazanım karnesini görmek için öğrenciyi açın
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Öğrenci ara..."
                className="pl-10 pr-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600 w-56"
              />
            </div>

            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              Öğrenci Ekle
            </button>
          </div>
        </div>
      </section>

      {/* Roster Table */}
      {students.length === 0 ? (
        <div className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
          <p className="text-base font-medium text-slate-700 dark:text-slate-300 mb-2">
            Bu sınıfta henüz öğrenci yok.
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
            Öğrencilerinizi ekleyerek yoklama ve kazanım takibine başlayın.
          </p>
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            İlk Öğrenciyi Ekle
          </button>
        </div>
      ) : (
        <section className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <th className="py-3.5 px-5">No</th>
                  <th className="py-3.5 px-5">Öğrenci</th>
                  <th className="py-3.5 px-5">Devam Oranı</th>
                  <th className="py-3.5 px-5">Kazanım Durumu</th>
                  <th className="py-3.5 px-5">Pedagojik Not</th>
                  <th className="py-3.5 px-5 text-right">İşlem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredStudents.map((st) => {
                  const stat = studentStats[st.id];
                  const attRate =
                    stat && stat.attTotal > 0
                      ? `%${Math.round((stat.attPresentOrLate / stat.attTotal) * 100)}`
                      : '—';
                  const outcomeText =
                    outcomes.length > 0
                      ? `${stat?.masteredCount ?? 0}/${outcomes.length} Kazanıldı`
                      : '—';

                  return (
                    <tr
                      key={st.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {st.studentNumber}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-9 h-9 rounded-xl text-xs font-bold flex items-center justify-center shrink-0 ${AVATAR_STYLE[st.avatarColor]}`}
                          >
                            {getInitials(st.fullName)}
                          </span>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {st.fullName}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                        {attRate}
                      </td>
                      <td className="py-3.5 px-5 tabular-nums text-slate-700 dark:text-slate-300">
                        {outcomeText}
                      </td>
                      <td className="py-3.5 px-5 text-xs text-slate-600 dark:text-slate-400 max-w-xs truncate">
                        {st.pedagogicalNote || '—'}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setProfileStudent(st)}
                            title="Öğrenci Özeti"
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Özet
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditForm(st)}
                            title="Düzenle"
                            className="p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteStudent(st.id)}
                            title="Sil"
                            className="p-2 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Add/Edit Student Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingStudent ? 'Öğrenciyi Düzenle' : 'Yeni Öğrenci Ekle'}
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
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Ad Soyad
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.studentNameMax}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Örn: Mert Aydın"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Okul No
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.studentNumberMax}
                    value={studentNumber}
                    onChange={(e) => setStudentNumber(e.target.value)}
                    placeholder="105"
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Kart Rengi
                </label>
                <div className="flex flex-wrap gap-2">
                  {AVATAR_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setAvatarColor(opt.value)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        avatarColor === opt.value
                          ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 border-transparent'
                          : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Sınıf İçi Gözlem Notu (İsteğe Bağlı)
                </label>
                <textarea
                  rows={2}
                  maxLength={SCHEMA_LIMITS.pedagogicalNoteMax}
                  value={pedagogicalNote}
                  onChange={(e) => setPedagogicalNote(e.target.value)}
                  placeholder="Örn: Ön sırada daha iyi odaklanıyor, görsel materyallerle hızlı öğreniyor."
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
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
                  {editingStudent ? 'Güncelle' : 'Öğrenciyi Kaydet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Individual Student Visual Profile Modal */}
      {profileStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 my-8 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span
                  className={`w-12 h-12 rounded-xl text-base font-bold flex items-center justify-center ${AVATAR_STYLE[profileStudent.avatarColor]}`}
                >
                  {getInitials(profileStudent.fullName)}
                </span>
                <div>
                  <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    No {profileStudent.studentNumber}
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {profileStudent.fullName}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setProfileStudent(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {profileStudent.pedagogicalNote && (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 text-sm text-slate-700 dark:text-slate-200">
                {profileStudent.pedagogicalNote}
              </div>
            )}

            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                Kazanım Durumu ({outcomes.length})
              </h3>
              {outcomes.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Henüz tanımlı kazanım yok.
                </p>
              ) : (
                <div className="space-y-2">
                  {outcomes.map((o) => {
                    const p = outcomeProgress.find(
                      (item) =>
                        item.outcomeId === o.id && item.studentId === profileStudent.id
                    );
                    const lvl = p?.level ?? 'not_started';
                    const meta = MASTERY_META[lvl];
                    return (
                      <div
                        key={o.id}
                        className="flex items-center justify-between gap-4 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800"
                      >
                        <div className="min-w-0">
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {o.subject} · <span className="font-mono">{o.code}</span>
                          </div>
                          <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                            {o.title}
                          </div>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-lg border text-xs font-semibold shrink-0 ${meta.bgClass} ${meta.borderClass} ${meta.textClass}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                Son Yoklama Kayıtları
              </h3>
              {recentAttendance.filter((a) => a.studentId === profileStudent.id).length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Henüz yoklama kaydı yok.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {recentAttendance
                    .filter((a) => a.studentId === profileStudent.id)
                    .slice(0, 10)
                    .map((entry) => {
                      const meta = ATTENDANCE_META[entry.status];
                      return (
                        <div
                          key={entry.id}
                          className={`px-3 py-1.5 rounded-xl border text-xs ${meta.bgClass} ${meta.borderClass}`}
                        >
                          <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                            {entry.date}
                          </span>{' '}
                          <span className={`font-semibold ${meta.textClass}`}>
                            {meta.label}
                          </span>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
