export type AvatarColor = 'cobalt' | 'emerald' | 'amber' | 'rose' | 'violet' | 'teal';
export type AttendanceStatus = 'present' | 'late' | 'absent' | 'excused';
export type MasteryLevel = 'not_started' | 'developing' | 'mastered';
export type NoteTheme = 'cobalt' | 'emerald' | 'amber' | 'violet';

export const SCHEMA_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  datePattern: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  classNameMax: 60,
  gradeLevelMax: 40,
  academicYearMax: 20,
  studentNameMax: 80,
  studentNumberMax: 20,
  pedagogicalNoteMax: 200,
  attendanceNoteMax: 120,
  subjectMax: 50,
  outcomeCodeMax: 30,
  outcomeTitleMax: 200,
  targetDateMax: 20,
  noteTitleMax: 140,
  noteSummaryMax: 1200,
  noteKeyPointsMax: 8,
  noteKeyPointItemMax: 200,
  noteHomeworkMax: 240,
} as const;

export interface ClassRoom {
  id: string;
  teacherId: string;
  name: string;
  gradeLevel: string;
  academicYear: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Student {
  id: string;
  teacherId: string;
  classId: string;
  fullName: string;
  studentNumber: string;
  avatarColor: AvatarColor;
  pedagogicalNote: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AttendanceEntry {
  id: string;
  teacherId: string;
  classId: string;
  studentId: string;
  date: string;
  status: AttendanceStatus;
  note: string;
  updatedAt?: unknown;
}

export interface LearningOutcome {
  id: string;
  teacherId: string;
  classId: string;
  subject: string;
  code: string;
  title: string;
  targetDate: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OutcomeProgress {
  id: string;
  teacherId: string;
  classId: string;
  outcomeId: string;
  studentId: string;
  level: MasteryLevel;
  updatedAt?: unknown;
}

export interface LessonNote {
  id: string;
  teacherId: string;
  classId: string;
  subject: string;
  title: string;
  lessonDate: string;
  summary: string;
  keyPoints: string[];
  homework: string;
  pinnedToBoard: boolean;
  visualTheme: NoteTheme;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const ATTENDANCE_META: Record<
  AttendanceStatus,
  {
    label: string;
    shortLabel: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
    activeBtnClass: string;
  }
> = {
  present: {
    label: 'Var',
    shortLabel: 'Var',
    bgClass: 'bg-emerald-50 dark:bg-emerald-950/50',
    textClass: 'text-emerald-700 dark:text-emerald-300',
    borderClass: 'border-emerald-200 dark:border-emerald-800',
    activeBtnClass: 'bg-emerald-600 text-white border-emerald-600',
  },
  late: {
    label: 'Geç Geldi',
    shortLabel: 'Geç',
    bgClass: 'bg-amber-50 dark:bg-amber-950/50',
    textClass: 'text-amber-700 dark:text-amber-300',
    borderClass: 'border-amber-200 dark:border-amber-800',
    activeBtnClass: 'bg-amber-600 text-white border-amber-600',
  },
  absent: {
    label: 'Yok',
    shortLabel: 'Yok',
    bgClass: 'bg-rose-50 dark:bg-rose-950/50',
    textClass: 'text-rose-700 dark:text-rose-300',
    borderClass: 'border-rose-200 dark:border-rose-800',
    activeBtnClass: 'bg-rose-600 text-white border-rose-600',
  },
  excused: {
    label: 'İzinli',
    shortLabel: 'İzinli',
    bgClass: 'bg-sky-50 dark:bg-sky-950/50',
    textClass: 'text-sky-700 dark:text-sky-300',
    borderClass: 'border-sky-200 dark:border-sky-800',
    activeBtnClass: 'bg-sky-600 text-white border-sky-600',
  },
};

export const MASTERY_META: Record<
  MasteryLevel,
  {
    label: string;
    shortLabel: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
    barColor: string;
  }
> = {
  not_started: {
    label: 'Destek Gerekli',
    shortLabel: 'Destek',
    bgClass: 'bg-slate-100 dark:bg-slate-800',
    textClass: 'text-slate-600 dark:text-slate-300',
    borderClass: 'border-slate-200 dark:border-slate-700',
    barColor: 'bg-slate-400',
  },
  developing: {
    label: 'Gelişiyor',
    shortLabel: 'Gelişiyor',
    bgClass: 'bg-amber-50 dark:bg-amber-950/50',
    textClass: 'text-amber-700 dark:text-amber-300',
    borderClass: 'border-amber-200 dark:border-amber-800',
    barColor: 'bg-amber-500',
  },
  mastered: {
    label: 'Kazanıldı',
    shortLabel: 'Kazanıldı',
    bgClass: 'bg-emerald-50 dark:bg-emerald-950/50',
    textClass: 'text-emerald-700 dark:text-emerald-300',
    borderClass: 'border-emerald-200 dark:border-emerald-800',
    barColor: 'bg-emerald-600',
  },
};

export const AVATAR_STYLE: Record<AvatarColor, string> = {
  cobalt: 'bg-blue-600 text-white',
  emerald: 'bg-emerald-600 text-white',
  amber: 'bg-amber-600 text-white',
  rose: 'bg-rose-600 text-white',
  violet: 'bg-violet-600 text-white',
  teal: 'bg-teal-600 text-white',
};

export const NOTE_THEME_STYLE: Record<
  NoteTheme,
  {
    label: string;
    surfaceClass: string;
    accentTextClass: string;
    dotBgClass: string;
  }
> = {
  cobalt: {
    label: 'Mavi Tahta',
    surfaceClass: 'bg-blue-50/60 dark:bg-blue-950/25 border-blue-200/80 dark:border-blue-900',
    accentTextClass: 'text-blue-700 dark:text-blue-300',
    dotBgClass: 'bg-blue-600',
  },
  emerald: {
    label: 'Yeşil Tahta',
    surfaceClass: 'bg-emerald-50/60 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-900',
    accentTextClass: 'text-emerald-700 dark:text-emerald-300',
    dotBgClass: 'bg-emerald-600',
  },
  amber: {
    label: 'Amber Tahta',
    surfaceClass: 'bg-amber-50/60 dark:bg-amber-950/25 border-amber-200/80 dark:border-amber-900',
    accentTextClass: 'text-amber-700 dark:text-amber-300',
    dotBgClass: 'bg-amber-600',
  },
  violet: {
    label: 'Mor Tahta',
    surfaceClass: 'bg-violet-50/60 dark:bg-violet-950/25 border-violet-200/80 dark:border-violet-900',
    accentTextClass: 'text-violet-700 dark:text-violet-300',
    dotBgClass: 'bg-violet-600',
  },
};

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatTurkishDate(isoDate: string): string {
  if (!SCHEMA_LIMITS.datePattern.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    weekday: 'long',
  }).format(dateObj);
}

export function formatShortTurkishDate(isoDate: string): string {
  if (!SCHEMA_LIMITS.datePattern.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-').map(Number);
  const dateObj = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'short',
  }).format(dateObj);
}

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Ö';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
