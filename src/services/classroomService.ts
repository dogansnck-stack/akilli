import {
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  type AttendanceEntry,
  type AttendanceStatus,
  type AvatarColor,
  getTodayIsoDate,
  type LearningOutcome,
  type LessonNote,
  type MasteryLevel,
  type NoteTheme,
  type OutcomeProgress,
  SCHEMA_LIMITS,
  type Student,
} from '../types/classroom';

function makeId(prefix: string): string {
  const raw =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}_${raw}`;
}

function clampStr(value: string, max: number): string {
  return value.trim().slice(0, max);
}

export async function createClassRoom(
  teacherId: string,
  input: { name: string; gradeLevel: string; academicYear: string }
): Promise<string> {
  const classId = makeId('cls');
  const path = `classes/${classId}`;
  try {
    await setDoc(doc(db, 'classes', classId), {
      teacherId,
      name: clampStr(input.name, SCHEMA_LIMITS.classNameMax) || 'Yeni Sınıf',
      gradeLevel: clampStr(input.gradeLevel, SCHEMA_LIMITS.gradeLevelMax) || 'Genel',
      academicYear: clampStr(input.academicYear, SCHEMA_LIMITS.academicYearMax) || '2026-2027',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return classId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateClassRoom(
  classId: string,
  input: { name: string; gradeLevel: string; academicYear: string }
): Promise<void> {
  const path = `classes/${classId}`;
  try {
    await updateDoc(doc(db, 'classes', classId), {
      name: clampStr(input.name, SCHEMA_LIMITS.classNameMax),
      gradeLevel: clampStr(input.gradeLevel, SCHEMA_LIMITS.gradeLevelMax),
      academicYear: clampStr(input.academicYear, SCHEMA_LIMITS.academicYearMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createStudent(
  teacherId: string,
  classId: string,
  input: {
    fullName: string;
    studentNumber: string;
    avatarColor: AvatarColor;
    pedagogicalNote: string;
  }
): Promise<string> {
  const studentId = makeId('stu');
  const path = `classes/${classId}/students/${studentId}`;
  try {
    await setDoc(doc(db, 'classes', classId, 'students', studentId), {
      teacherId,
      classId,
      fullName: clampStr(input.fullName, SCHEMA_LIMITS.studentNameMax),
      studentNumber: clampStr(input.studentNumber, SCHEMA_LIMITS.studentNumberMax),
      avatarColor: input.avatarColor,
      pedagogicalNote: clampStr(input.pedagogicalNote, SCHEMA_LIMITS.pedagogicalNoteMax),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return studentId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateStudent(
  classId: string,
  studentId: string,
  input: {
    fullName: string;
    studentNumber: string;
    avatarColor: AvatarColor;
    pedagogicalNote: string;
  }
): Promise<void> {
  const path = `classes/${classId}/students/${studentId}`;
  try {
    await updateDoc(doc(db, 'classes', classId, 'students', studentId), {
      fullName: clampStr(input.fullName, SCHEMA_LIMITS.studentNameMax),
      studentNumber: clampStr(input.studentNumber, SCHEMA_LIMITS.studentNumberMax),
      avatarColor: input.avatarColor,
      pedagogicalNote: clampStr(input.pedagogicalNote, SCHEMA_LIMITS.pedagogicalNoteMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStudent(classId: string, studentId: string): Promise<void> {
  const path = `classes/${classId}/students/${studentId}`;
  try {
    await deleteDoc(doc(db, 'classes', classId, 'students', studentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function setAttendanceStatus(
  teacherId: string,
  classId: string,
  studentId: string,
  date: string,
  status: AttendanceStatus,
  note: string,
  existingEntry?: AttendanceEntry
): Promise<void> {
  const entryId = `${date}_${studentId}`;
  const path = `classes/${classId}/attendanceEntries/${entryId}`;
  const safeNote = clampStr(note, SCHEMA_LIMITS.attendanceNoteMax);
  try {
    if (existingEntry) {
      await updateDoc(doc(db, 'classes', classId, 'attendanceEntries', entryId), {
        status,
        note: safeNote,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'classes', classId, 'attendanceEntries', entryId), {
        teacherId,
        classId,
        studentId,
        date,
        status,
        note: safeNote,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function markAllStudentsAttendance(
  teacherId: string,
  classId: string,
  students: Student[],
  date: string,
  status: AttendanceStatus,
  existingMap: Record<string, AttendanceEntry>
): Promise<void> {
  if (students.length === 0) return;
  const path = `classes/${classId}/attendanceEntries`;
  try {
    const batch = writeBatch(db);
    for (const student of students) {
      const entryId = `${date}_${student.id}`;
      const ref = doc(db, 'classes', classId, 'attendanceEntries', entryId);
      const existing = existingMap[student.id];
      if (existing) {
        if (existing.status !== status) {
          batch.update(ref, {
            status,
            note: existing.note || '',
            updatedAt: serverTimestamp(),
          });
        }
      } else {
        batch.set(ref, {
          teacherId,
          classId,
          studentId: student.id,
          date,
          status,
          note: '',
          updatedAt: serverTimestamp(),
        });
      }
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createOutcome(
  teacherId: string,
  classId: string,
  input: { subject: string; code: string; title: string; targetDate: string }
): Promise<string> {
  const outcomeId = makeId('out');
  const path = `classes/${classId}/outcomes/${outcomeId}`;
  try {
    await setDoc(doc(db, 'classes', classId, 'outcomes', outcomeId), {
      teacherId,
      classId,
      subject: clampStr(input.subject, SCHEMA_LIMITS.subjectMax),
      code: clampStr(input.code, SCHEMA_LIMITS.outcomeCodeMax),
      title: clampStr(input.title, SCHEMA_LIMITS.outcomeTitleMax),
      targetDate: clampStr(input.targetDate, SCHEMA_LIMITS.targetDateMax),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return outcomeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOutcome(
  classId: string,
  outcomeId: string,
  input: { subject: string; code: string; title: string; targetDate: string }
): Promise<void> {
  const path = `classes/${classId}/outcomes/${outcomeId}`;
  try {
    await updateDoc(doc(db, 'classes', classId, 'outcomes', outcomeId), {
      subject: clampStr(input.subject, SCHEMA_LIMITS.subjectMax),
      code: clampStr(input.code, SCHEMA_LIMITS.outcomeCodeMax),
      title: clampStr(input.title, SCHEMA_LIMITS.outcomeTitleMax),
      targetDate: clampStr(input.targetDate, SCHEMA_LIMITS.targetDateMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOutcome(classId: string, outcomeId: string): Promise<void> {
  const path = `classes/${classId}/outcomes/${outcomeId}`;
  try {
    await deleteDoc(doc(db, 'classes', classId, 'outcomes', outcomeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function setStudentOutcomeLevel(
  teacherId: string,
  classId: string,
  outcomeId: string,
  studentId: string,
  level: MasteryLevel,
  existingProgress?: OutcomeProgress
): Promise<void> {
  const progressId = `${outcomeId}_${studentId}`;
  const path = `classes/${classId}/outcomeProgress/${progressId}`;
  try {
    if (existingProgress) {
      await updateDoc(doc(db, 'classes', classId, 'outcomeProgress', progressId), {
        level,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'classes', classId, 'outcomeProgress', progressId), {
        teacherId,
        classId,
        outcomeId,
        studentId,
        level,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function setOutcomeLevelForAll(
  teacherId: string,
  classId: string,
  outcome: LearningOutcome,
  students: Student[],
  level: MasteryLevel,
  progressMap: Record<string, OutcomeProgress>
): Promise<void> {
  if (students.length === 0) return;
  const path = `classes/${classId}/outcomeProgress`;
  try {
    const batch = writeBatch(db);
    for (const student of students) {
      const progressId = `${outcome.id}_${student.id}`;
      const ref = doc(db, 'classes', classId, 'outcomeProgress', progressId);
      const existing = progressMap[progressId];
      if (existing) {
        if (existing.level !== level) {
          batch.update(ref, { level, updatedAt: serverTimestamp() });
        }
      } else {
        batch.set(ref, {
          teacherId,
          classId,
          outcomeId: outcome.id,
          studentId: student.id,
          level,
          updatedAt: serverTimestamp(),
        });
      }
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createLessonNote(
  teacherId: string,
  classId: string,
  input: {
    subject: string;
    title: string;
    lessonDate: string;
    summary: string;
    keyPoints: string[];
    homework: string;
    pinnedToBoard: boolean;
    visualTheme: NoteTheme;
  }
): Promise<string> {
  const noteId = makeId('note');
  const path = `classes/${classId}/lessonNotes/${noteId}`;
  const cleanPoints = input.keyPoints
    .map((p) => clampStr(p, SCHEMA_LIMITS.noteKeyPointItemMax))
    .filter(Boolean)
    .slice(0, SCHEMA_LIMITS.noteKeyPointsMax);

  try {
    await setDoc(doc(db, 'classes', classId, 'lessonNotes', noteId), {
      teacherId,
      classId,
      subject: clampStr(input.subject, SCHEMA_LIMITS.subjectMax),
      title: clampStr(input.title, SCHEMA_LIMITS.noteTitleMax),
      lessonDate: input.lessonDate,
      summary: clampStr(input.summary, SCHEMA_LIMITS.noteSummaryMax),
      keyPoints: cleanPoints,
      homework: clampStr(input.homework, SCHEMA_LIMITS.noteHomeworkMax),
      pinnedToBoard: Boolean(input.pinnedToBoard),
      visualTheme: input.visualTheme,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return noteId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateLessonNote(
  classId: string,
  noteId: string,
  input: Partial<Omit<LessonNote, 'id' | 'teacherId' | 'classId' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const path = `classes/${classId}/lessonNotes/${noteId}`;
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (input.subject !== undefined) payload.subject = clampStr(input.subject, SCHEMA_LIMITS.subjectMax);
  if (input.title !== undefined) payload.title = clampStr(input.title, SCHEMA_LIMITS.noteTitleMax);
  if (input.lessonDate !== undefined) payload.lessonDate = input.lessonDate;
  if (input.summary !== undefined) payload.summary = clampStr(input.summary, SCHEMA_LIMITS.noteSummaryMax);
  if (input.keyPoints !== undefined) {
    payload.keyPoints = input.keyPoints
      .map((p) => clampStr(p, SCHEMA_LIMITS.noteKeyPointItemMax))
      .filter(Boolean)
      .slice(0, SCHEMA_LIMITS.noteKeyPointsMax);
  }
  if (input.homework !== undefined) payload.homework = clampStr(input.homework, SCHEMA_LIMITS.noteHomeworkMax);
  if (input.pinnedToBoard !== undefined) payload.pinnedToBoard = Boolean(input.pinnedToBoard);
  if (input.visualTheme !== undefined) payload.visualTheme = input.visualTheme;

  try {
    await updateDoc(doc(db, 'classes', classId, 'lessonNotes', noteId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteLessonNote(classId: string, noteId: string): Promise<void> {
  const path = `classes/${classId}/lessonNotes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'classes', classId, 'lessonNotes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedSampleClassroom(teacherId: string): Promise<string> {
  const classId = makeId('cls');
  const today = getTodayIsoDate();

  try {
    await setDoc(doc(db, 'classes', classId), {
      teacherId,
      name: '6-A Sınıfı',
      gradeLevel: '6. Sınıf',
      academicYear: '2026-2027',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const batch = writeBatch(db);

    const sampleStudents: Array<{
      id: string;
      fullName: string;
      studentNumber: string;
      avatarColor: AvatarColor;
      pedagogicalNote: string;
    }> = [
      {
        id: makeId('stu'),
        fullName: 'Elif Demir',
        studentNumber: '104',
        avatarColor: 'cobalt',
        pedagogicalNote: 'Matematik problem kurmada hızlı, grup liderliği güçlü.',
      },
      {
        id: makeId('stu'),
        fullName: 'Kerem Yılmaz',
        studentNumber: '108',
        avatarColor: 'emerald',
        pedagogicalNote: 'Görsel şemalarla öğrenmede yüksek dikkat.',
      },
      {
        id: makeId('stu'),
        fullName: 'Zeynep Kaya',
        studentNumber: '112',
        avatarColor: 'violet',
        pedagogicalNote: 'Fen deneylerinde aktif gözlem notları tutuyor.',
      },
      {
        id: makeId('stu'),
        fullName: 'Arda Çelik',
        studentNumber: '119',
        avatarColor: 'amber',
        pedagogicalNote: 'Kesir problemlerinde ek somut örnek desteği faydalı.',
      },
      {
        id: makeId('stu'),
        fullName: 'Defne Arslan',
        studentNumber: '125',
        avatarColor: 'teal',
        pedagogicalNote: 'Sözlü anlatım ve sunum becerileri çok gelişmiş.',
      },
    ];

    for (const st of sampleStudents) {
      batch.set(doc(db, 'classes', classId, 'students', st.id), {
        teacherId,
        classId,
        fullName: st.fullName,
        studentNumber: st.studentNumber,
        avatarColor: st.avatarColor,
        pedagogicalNote: st.pedagogicalNote,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'classes', classId, 'outcomes', makeId('out')), {
      teacherId,
      classId,
      subject: 'Matematik',
      code: 'M.6.1.4.2',
      title: 'Kesirlerle toplama ve çıkarma işlemlerini gerektiren problemleri çözer.',
      targetDate: today,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'classes', classId, 'outcomes', makeId('out')), {
      teacherId,
      classId,
      subject: 'Fen Bilimleri',
      code: 'F.6.2.1.1',
      title: 'Destek ve hareket sistemini oluşturan yapıları örneklerle açıklar.',
      targetDate: today,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'classes', classId, 'lessonNotes', makeId('note')), {
      teacherId,
      classId,
      subject: 'Matematik',
      title: 'Paydaları Farklı Kesirlerde Toplama ve Modelleme',
      lessonDate: today,
      summary:
        'Paydaları eşit olmayan kesirler toplanırken veya çıkarılırken önce en küçük ortak katta payda eşitlemesi yapılır. Sayı doğrusu ve alan modeli üzerinden bütün-parça ilişkisi incelendi.',
      keyPoints: [
        'Paydalar eşitlenmeden paylar doğrudan toplanmaz.',
        'Genişletme işleminde hem pay hem payda aynı sayıyla çarpılır.',
        'Sonuç mutlaka en sade kesir biçimine getirilir.',
      ],
      homework: 'Ders kitabı sayfa 74-75 alıştırma soruları (1-6 arası).',
      pinnedToBoard: true,
      visualTheme: 'cobalt',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'classes', classId, 'lessonNotes', makeId('note')), {
      teacherId,
      classId,
      subject: 'Fen Bilimleri',
      title: 'Kuvvetin Ölçülmesi ve Bileşke Kuvvet',
      lessonDate: today,
      summary:
        'Aynı doğrultuda ve aynı yönde etki eden kuvvetler toplanarak bileşke kuvvet bulunur. Zıt yönlü kuvvetlerde ise büyük kuvvetten küçük kuvvet çıkarılır ve yön büyük kuvvetin yönüdür.',
      keyPoints: [
        'Kuvvet dinamometre ile ölçülür ve birimi Newton (N) olarak gösterilir.',
        'Dengelenmiş kuvvetler etkisindeki cisim duruyorsa durmaya devam eder.',
      ],
      homework: 'Günlük yaşamdan dengelenmiş kuvvetlere 3 örnek deftere yazılacak.',
      pinnedToBoard: true,
      visualTheme: 'emerald',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    return classId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `classes/${classId}`);
  }
}
