import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  FolderPlus,
  LogIn,
  LogOut,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { AttendanceBoardView } from './components/AttendanceBoardView';
import { DailyOverviewView, type SmartboardTab } from './components/DailyOverviewView';
import { EmptyClassSetup } from './components/EmptyClassSetup';
import { LandingSignIn } from './components/LandingSignIn';
import { LessonNotesView } from './components/LessonNotesView';
import { NotePresentationModal } from './components/NotePresentationModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OutcomesBoardView } from './components/OutcomesBoardView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { StudentsRosterView } from './components/StudentsRosterView';
import { useFirebaseAuth } from './context/FirebaseContext';
import { useClassroomData } from './hooks/useClassroomData';
import {
  createClassRoom,
  createLessonNote,
  createOutcome,
  createStudent,
  deleteLessonNote,
  deleteOutcome,
  deleteStudent,
  markAllStudentsAttendance,
  seedSampleClassroom,
  setAttendanceStatus,
  setOutcomeLevelForAll,
  setStudentOutcomeLevel,
  updateLessonNote,
  updateOutcome,
  updateStudent,
} from './services/classroomService';
import {
  type AttendanceEntry,
  type AttendanceStatus,
  type AvatarColor,
  formatTurkishDate,
  getTodayIsoDate,
  type LearningOutcome,
  type LessonNote,
  type MasteryLevel,
  type NoteTheme,
  type OutcomeProgress,
  SCHEMA_LIMITS,
} from './types/classroom';

const NAV_ITEMS: Array<{ id: SmartboardTab; label: string }> = [
  { id: 'overview', label: 'Günlük Bakış' },
  { id: 'attendance', label: 'Yoklama' },
  { id: 'outcomes', label: 'Kazanımlar' },
  { id: 'notes', label: 'Ders Notları' },
  { id: 'students', label: 'Öğrenciler' },
];

export default function App() {
  const { user, authReady, authBusy, authError, signInWithGoogle, logOut } =
    useFirebaseAuth();

  const [activeTab, setActiveTab] = useState<SmartboardTab>('overview');
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayIsoDate());
  const [activeClassId, setActiveClassId] = useState<string | null>(() => {
    try {
      return localStorage.getItem('siniftahtasi_active_class');
    } catch {
      return null;
    }
  });
  const [darkBoard, setDarkBoard] = useState<boolean>(() => {
    try {
      return localStorage.getItem('siniftahtasi_dark') === 'true';
    } catch {
      return false;
    }
  });

  const [busyAction, setBusyAction] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [presentingNote, setPresentingNote] = useState<LessonNote | null>(null);
  const [showNewClassModal, setShowNewClassModal] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newClassGrade, setNewClassGrade] = useState('6. Sınıf');
  const [newClassYear, setNewClassYear] = useState('2026-2027');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkBoard);
    try {
      localStorage.setItem('siniftahtasi_dark', String(darkBoard));
    } catch {
      // ignore storage failure
    }
  }, [darkBoard]);

  const uid = user?.uid;
  const {
    classes,
    classesLoaded,
    students,
    attendanceEntries,
    recentAttendance,
    outcomes,
    outcomeProgress,
    lessonNotes,
    classDataLoaded,
  } = useClassroomData(uid, authReady, activeClassId, selectedDate);

  // Keep activeClassId synced to available classes
  useEffect(() => {
    if (!classesLoaded) return;
    if (classes.length === 0) {
      setActiveClassId(null);
      return;
    }
    const exists = activeClassId && classes.some((c) => c.id === activeClassId);
    if (!exists) {
      const nextId = classes[0].id;
      setActiveClassId(nextId);
      try {
        localStorage.setItem('siniftahtasi_active_class', nextId);
      } catch {
        // ignore
      }
    }
  }, [classes, classesLoaded, activeClassId]);

  const handleSelectClass = (classId: string) => {
    setActiveClassId(classId);
    try {
      localStorage.setItem('siniftahtasi_active_class', classId);
    } catch {
      // ignore
    }
  };

  const activeClass = useMemo(
    () => classes.find((c) => c.id === activeClassId) ?? null,
    [classes, activeClassId]
  );

  const attendanceMap = useMemo(() => {
    const map: Record<string, AttendanceEntry> = {};
    for (const entry of attendanceEntries) {
      map[entry.studentId] = entry;
    }
    return map;
  }, [attendanceEntries]);

  const progressMap = useMemo(() => {
    const map: Record<string, OutcomeProgress> = {};
    for (const p of outcomeProgress) {
      map[p.id] = p;
    }
    return map;
  }, [outcomeProgress]);

  const runAction = async (fn: () => Promise<void>) => {
    setActionError(null);
    setBusyAction(true);
    try {
      await fn();
    } catch (err) {
      setActionError(
        err instanceof Error && err.message.includes('Quota exceeded')
          ? 'Günlük veritabanı kullanım kotasına ulaşıldı.'
          : 'İşlem kaydedilirken bir hata oluştu. Lütfen tekrar deneyin.'
      );
    } finally {
      setBusyAction(false);
    }
  };

  const handleCreateNewClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid || !newClassName.trim()) return;
    await runAction(async () => {
      const createdId = await createClassRoom(uid, {
        name: newClassName,
        gradeLevel: newClassGrade,
        academicYear: newClassYear,
      });
      handleSelectClass(createdId);
      setShowNewClassModal(false);
      setNewClassName('');
    });
  };

  return (
    <div className="min-h-screen bg-[#F6F8FA] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 transition-colors duration-150">
      {/* Strictly 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#131C2E]/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            SınıfTahtası
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          {user && activeClass && (
            <nav
              aria-label="Ana Bölümler"
              className="hidden md:flex items-center gap-6 text-sm font-medium"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                      isActive
                        ? 'text-blue-700 dark:text-blue-400 border-blue-600 dark:border-blue-400 font-semibold'
                        : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            {!authReady ? (
              <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                Yükleniyor...
              </span>
            ) : user ? (
              <button
                type="button"
                onClick={logOut}
                disabled={authBusy}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Çıkış Yap
              </button>
            ) : (
              <button
                type="button"
                onClick={signInWithGoogle}
                disabled={authBusy}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                {authBusy ? 'Bağlanıyor...' : 'Giriş Yap'}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      {!authReady ? (
        <div className="max-w-[1400px] mx-auto px-6 py-16">
          <div className="h-48 rounded-2xl bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 animate-pulse" />
        </div>
      ) : !user ? (
        <LandingSignIn
          onSignIn={signInWithGoogle}
          authBusy={authBusy}
          authError={authError}
        />
      ) : !classesLoaded ? (
        <div className="max-w-[1400px] mx-auto px-6 py-10 space-y-6">
          <div className="h-16 rounded-2xl bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 rounded-2xl bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 animate-pulse"
              />
            ))}
          </div>
        </div>
      ) : classes.length === 0 ? (
        <EmptyClassSetup
          busy={busyAction}
          onCreateClass={async (input) => {
            await runAction(async () => {
              const id = await createClassRoom(user.uid, input);
              handleSelectClass(id);
            });
          }}
          onSeedSample={async () => {
            await runAction(async () => {
              const id = await seedSampleClassroom(user.uid);
              handleSelectClass(id);
            });
          }}
        />
      ) : (
        <main className="max-w-[1400px] mx-auto px-6 py-6 space-y-6">
          {/* Smartboard Workspace Control Strip (Class Selector, Date, Board Theme, Mobile Nav) */}
          <section className="bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="class-select"
                  className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap"
                >
                  Aktif Sınıf:
                </label>
                <select
                  id="class-select"
                  value={activeClass?.id ?? ''}
                  onChange={(e) => handleSelectClass(e.target.value)}
                  className="px-3.5 py-2 text-sm font-semibold rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
                >
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name} · {cls.gradeLevel}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setShowNewClassModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                Yeni Sınıf
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <Calendar className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                  aria-label="Yoklama Tarihi"
                  className="text-xs font-mono tabular-nums bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer"
                />
                <span className="hidden xl:inline text-xs text-slate-500 dark:text-slate-400 border-l border-slate-200 dark:border-slate-700 pl-2">
                  {formatTurkishDate(selectedDate)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setDarkBoard((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {darkBoard ? (
                  <>
                    <Sun className="w-3.5 h-3.5 text-amber-400" />
                    Aydınlık Tahta
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-slate-600" />
                    Koyu Tahta
                  </>
                )}
              </button>

              <PWAInstallButton />
            </div>

            {/* Mobile Tab Navigation */}
            <div className="w-full flex md:hidden items-center gap-1 overflow-x-auto pt-2 border-t border-slate-100 dark:border-slate-800">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </section>

          {actionError && (
            <div className="px-4 py-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-300 flex items-center justify-between">
              <span>{actionError}</span>
              <button
                type="button"
                onClick={() => setActionError(null)}
                className="p-1 rounded hover:bg-rose-100 dark:hover:bg-rose-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {!classDataLoaded ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-28 rounded-2xl bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 animate-pulse"
                  />
                ))}
              </div>
              <div className="h-72 rounded-2xl bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 animate-pulse" />
            </div>
          ) : activeClass ? (
            <>
              {activeTab === 'overview' && (
                <DailyOverviewView
                  selectedDate={selectedDate}
                  students={students}
                  attendanceEntries={attendanceEntries}
                  recentAttendance={recentAttendance}
                  outcomes={outcomes}
                  outcomeProgress={outcomeProgress}
                  lessonNotes={lessonNotes}
                  onNavigate={setActiveTab}
                  onPresentNote={setPresentingNote}
                  busyAction={busyAction}
                  onMarkAllPresent={() =>
                    runAction(() =>
                      markAllStudentsAttendance(
                        user.uid,
                        activeClass.id,
                        students,
                        selectedDate,
                        'present',
                        attendanceMap
                      )
                    )
                  }
                />
              )}

              {activeTab === 'attendance' && (
                <AttendanceBoardView
                  selectedDate={selectedDate}
                  students={students}
                  attendanceEntries={attendanceEntries}
                  busyAction={busyAction}
                  onSetStatus={(studentId: string, status: AttendanceStatus, note: string, existing?: AttendanceEntry) =>
                    runAction(() =>
                      setAttendanceStatus(
                        user.uid,
                        activeClass.id,
                        studentId,
                        selectedDate,
                        status,
                        note,
                        existing
                      )
                    )
                  }
                  onMarkAllPresent={() =>
                    runAction(() =>
                      markAllStudentsAttendance(
                        user.uid,
                        activeClass.id,
                        students,
                        selectedDate,
                        'present',
                        attendanceMap
                      )
                    )
                  }
                />
              )}

              {activeTab === 'outcomes' && (
                <OutcomesBoardView
                  students={students}
                  outcomes={outcomes}
                  outcomeProgress={outcomeProgress}
                  busyAction={busyAction}
                  onCreateOutcome={(input) =>
                    runAction(async () => {
                      await createOutcome(user.uid, activeClass.id, input);
                    })
                  }
                  onUpdateOutcome={(outcomeId, input) =>
                    runAction(() => updateOutcome(activeClass.id, outcomeId, input))
                  }
                  onDeleteOutcome={(outcomeId) =>
                    runAction(() => deleteOutcome(activeClass.id, outcomeId))
                  }
                  onSetProgress={(outcomeId: string, studentId: string, level: MasteryLevel, existing?: OutcomeProgress) =>
                    runAction(() =>
                      setStudentOutcomeLevel(
                        user.uid,
                        activeClass.id,
                        outcomeId,
                        studentId,
                        level,
                        existing
                      )
                    )
                  }
                  onSetOutcomeAll={(outcome: LearningOutcome, level: MasteryLevel) =>
                    runAction(() =>
                      setOutcomeLevelForAll(
                        user.uid,
                        activeClass.id,
                        outcome,
                        students,
                        level,
                        progressMap
                      )
                    )
                  }
                />
              )}

              {activeTab === 'notes' && (
                <LessonNotesView
                  lessonNotes={lessonNotes}
                  busyAction={busyAction}
                  onPresentNote={setPresentingNote}
                  onCreateNote={(input: {
                    subject: string;
                    title: string;
                    lessonDate: string;
                    summary: string;
                    keyPoints: string[];
                    homework: string;
                    pinnedToBoard: boolean;
                    visualTheme: NoteTheme;
                  }) =>
                    runAction(async () => {
                      await createLessonNote(user.uid, activeClass.id, input);
                    })
                  }
                  onUpdateNote={(noteId, input) =>
                    runAction(() => updateLessonNote(activeClass.id, noteId, input))
                  }
                  onDeleteNote={(noteId) =>
                    runAction(() => deleteLessonNote(activeClass.id, noteId))
                  }
                />
              )}

              {activeTab === 'students' && (
                <StudentsRosterView
                  students={students}
                  recentAttendance={recentAttendance}
                  outcomes={outcomes}
                  outcomeProgress={outcomeProgress}
                  busyAction={busyAction}
                  onCreateStudent={(input: {
                    fullName: string;
                    studentNumber: string;
                    avatarColor: AvatarColor;
                    pedagogicalNote: string;
                  }) =>
                    runAction(async () => {
                      await createStudent(user.uid, activeClass.id, input);
                    })
                  }
                  onUpdateStudent={(studentId, input) =>
                    runAction(() => updateStudent(activeClass.id, studentId, input))
                  }
                  onDeleteStudent={(studentId) =>
                    runAction(() => deleteStudent(activeClass.id, studentId))
                  }
                />
              )}
            </>
          ) : null}
        </main>
      )}

      {/* New Class Modal */}
      {showNewClassModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-[#131C2E] border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Yeni Sınıf Oluştur
              </h2>
              <button
                type="button"
                onClick={() => setShowNewClassModal(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateNewClass} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Sınıf Adı
                </label>
                <input
                  type="text"
                  required
                  maxLength={SCHEMA_LIMITS.classNameMax}
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="Örn: 7-B Sınıfı"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                    Sınıf Düzeyi
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.gradeLevelMax}
                    value={newClassGrade}
                    onChange={(e) => setNewClassGrade(e.target.value)}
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
                    value={newClassYear}
                    onChange={(e) => setNewClassYear(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewClassModal(false)}
                  className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-xl cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors cursor-pointer"
                >
                  Oluştur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fullscreen Smartboard Note Presentation Overlay */}
      {presentingNote && (
        <NotePresentationModal
          note={presentingNote}
          allNotes={lessonNotes}
          onSelectNote={setPresentingNote}
          onClose={() => setPresentingNote(null)}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
