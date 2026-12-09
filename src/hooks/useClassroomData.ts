import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  type AttendanceEntry,
  type ClassRoom,
  type LearningOutcome,
  type LessonNote,
  type OutcomeProgress,
  type Student,
} from '../types/classroom';

export function useClassroomData(
  uid: string | undefined,
  authReady: boolean,
  activeClassId: string | null,
  selectedDate: string
) {
  const [classes, setClasses] = useState<ClassRoom[]>([]);
  const [classesLoaded, setClassesLoaded] = useState(false);

  const [students, setStudents] = useState<Student[]>([]);
  const [allAttendance, setAllAttendance] = useState<AttendanceEntry[]>([]);
  const [outcomes, setOutcomes] = useState<LearningOutcome[]>([]);
  const [outcomeProgress, setOutcomeProgress] = useState<OutcomeProgress[]>([]);
  const [lessonNotes, setLessonNotes] = useState<LessonNote[]>([]);
  const [classDataLoaded, setClassDataLoaded] = useState(false);

  // 1. Subscribe to teacher's classrooms (single-field equality -> no composite index needed)
  useEffect(() => {
    if (!authReady || !uid) {
      setClasses([]);
      setClassesLoaded(authReady);
      return;
    }

    const path = 'classes';
    const q = query(
      collection(db, path),
      where('teacherId', '==', uid),
      limit(25)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ClassRoom, 'id'>),
        }));
        list.sort((a, b) => a.name.localeCompare(b.name, 'tr'));
        setClasses(list);
        setClassesLoaded(true);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  }, [authReady, uid]);

  // 2. Subscribe to subcollections for the active classroom
  useEffect(() => {
    if (!authReady || !uid || !activeClassId) {
      setStudents([]);
      setOutcomes([]);
      setOutcomeProgress([]);
      setLessonNotes([]);
      setAllAttendance([]);
      setClassDataLoaded(true);
      return;
    }

    setClassDataLoaded(false);
    let pendingCount = 5;
    const markLoaded = () => {
      pendingCount -= 1;
      if (pendingCount <= 0) setClassDataLoaded(true);
    };

    const studentsPath = `classes/${activeClassId}/students`;
    const unsubStudents = onSnapshot(
      query(
        collection(db, 'classes', activeClassId, 'students'),
        where('teacherId', '==', uid),
        limit(80)
      ),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Student, 'id'>),
        }));
        list.sort((a, b) => {
          const numA = parseInt(a.studentNumber, 10);
          const numB = parseInt(b.studentNumber, 10);
          if (!Number.isNaN(numA) && !Number.isNaN(numB) && numA !== numB) {
            return numA - numB;
          }
          return a.fullName.localeCompare(b.fullName, 'tr');
        });
        setStudents(list);
        markLoaded();
      },
      (error) => handleFirestoreError(error, OperationType.LIST, studentsPath)
    );

    const outcomesPath = `classes/${activeClassId}/outcomes`;
    const unsubOutcomes = onSnapshot(
      query(
        collection(db, 'classes', activeClassId, 'outcomes'),
        where('teacherId', '==', uid),
        limit(100)
      ),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<LearningOutcome, 'id'>),
        }));
        list.sort(
          (a, b) =>
            a.subject.localeCompare(b.subject, 'tr') ||
            a.code.localeCompare(b.code, 'tr')
        );
        setOutcomes(list);
        markLoaded();
      },
      (error) => handleFirestoreError(error, OperationType.LIST, outcomesPath)
    );

    const progressPath = `classes/${activeClassId}/outcomeProgress`;
    const unsubProgress = onSnapshot(
      query(
        collection(db, 'classes', activeClassId, 'outcomeProgress'),
        where('teacherId', '==', uid),
        limit(500)
      ),
      (snap) => {
        setOutcomeProgress(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<OutcomeProgress, 'id'>),
          }))
        );
        markLoaded();
      },
      (error) => handleFirestoreError(error, OperationType.LIST, progressPath)
    );

    const notesPath = `classes/${activeClassId}/lessonNotes`;
    const unsubNotes = onSnapshot(
      query(
        collection(db, 'classes', activeClassId, 'lessonNotes'),
        where('teacherId', '==', uid),
        limit(80)
      ),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<LessonNote, 'id'>),
        }));
        list.sort((a, b) => {
          if (a.pinnedToBoard !== b.pinnedToBoard) {
            return a.pinnedToBoard ? -1 : 1;
          }
          return b.lessonDate.localeCompare(a.lessonDate);
        });
        setLessonNotes(list);
        markLoaded();
      },
      (error) => handleFirestoreError(error, OperationType.LIST, notesPath)
    );

    const attPath = `classes/${activeClassId}/attendanceEntries`;
    const unsubAtt = onSnapshot(
      query(
        collection(db, 'classes', activeClassId, 'attendanceEntries'),
        where('teacherId', '==', uid),
        limit(500)
      ),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AttendanceEntry, 'id'>),
        }));
        list.sort((a, b) => b.date.localeCompare(a.date));
        setAllAttendance(list);
        markLoaded();
      },
      (error) => handleFirestoreError(error, OperationType.LIST, attPath)
    );

    return () => {
      unsubStudents();
      unsubOutcomes();
      unsubProgress();
      unsubNotes();
      unsubAtt();
    };
  }, [authReady, uid, activeClassId]);

  const attendanceEntries = useMemo(
    () => allAttendance.filter((entry) => entry.date === selectedDate),
    [allAttendance, selectedDate]
  );

  return {
    classes,
    classesLoaded,
    students,
    attendanceEntries,
    recentAttendance: allAttendance,
    outcomes,
    outcomeProgress,
    lessonNotes,
    classDataLoaded,
  };
}
