import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { CheckpointData, SemesterNote } from '../types/study';
import { INITIAL_SEMESTER_NOTES } from '../data/seedCourses';

function truncate(val: string, max: number, fallback = '-'): string {
  const cleaned = val.trim().slice(0, max);
  return cleaned.length > 0 ? cleaned : fallback.slice(0, max);
}

export interface UserPreferences {
  countdownDays: number;
  darkMode: boolean;
}

export async function ensureUserProfile(
  user: User,
  defaults: UserPreferences
): Promise<UserPreferences> {
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      return {
        countdownDays:
          typeof data.countdownDays === 'number' ? data.countdownDays : defaults.countdownDays,
        darkMode: typeof data.darkMode === 'boolean' ? data.darkMode : defaults.darkMode,
      };
    }

    const payload: Record<string, unknown> = {
      uid: user.uid,
      displayName: truncate(user.displayName || '', 120, 'Mahasiswa Informatika'),
      email: truncate(user.email || '', 200, 'user@umsura.ac.id'),
      countdownDays: Math.max(0, Math.min(365, Math.round(defaults.countdownDays))),
      darkMode: Boolean(defaults.darkMode),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (user.photoURL) {
      payload.photoURL = truncate(user.photoURL, 500);
    }

    await setDoc(userRef, payload);
    return defaults;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserPreferences(
  user: User,
  patch: Partial<UserPreferences>
): Promise<void> {
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    const payload: Record<string, unknown> = {
      displayName: truncate(user.displayName || '', 120, 'Mahasiswa Informatika'),
      email: truncate(user.email || '', 200, 'user@umsura.ac.id'),
      updatedAt: serverTimestamp(),
    };
    if (user.photoURL) {
      payload.photoURL = truncate(user.photoURL, 500);
    }
    if (patch.countdownDays !== undefined) {
      payload.countdownDays = Math.max(0, Math.min(365, Math.round(patch.countdownDays)));
    }
    if (patch.darkMode !== undefined) {
      payload.darkMode = Boolean(patch.darkMode);
    }
    await updateDoc(userRef, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadStudyProgress(uid: string): Promise<{
  checkpoint: CheckpointData | null;
  masteredCardIds: string[] | null;
}> {
  const path = `users/${uid}/progress/state`;
  const ref = doc(db, 'users', uid, 'progress', 'state');
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      return { checkpoint: null, masteredCardIds: null };
    }
    const d = snap.data();
    const checkpoint: CheckpointData = {
      courseId: String(d.courseId || 'sisdig'),
      topicId: String(d.topicId || 'sistem-digital-gerbang-logika'),
      courseTitle: String(d.courseTitle || 'Sistem Digital'),
      topicTitle: String(d.topicTitle || 'Gerbang Logika'),
      sectionLabel: String(d.sectionLabel || 'Tabel Kebenaran'),
      progressPercent: typeof d.progressPercent === 'number' ? d.progressPercent : 65,
      updatedAt: new Date().toISOString(),
    };
    const masteredCardIds = Array.isArray(d.masteredCardIds)
      ? d.masteredCardIds.filter((x): x is string => typeof x === 'string')
      : [];
    return { checkpoint, masteredCardIds };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveStudyProgress(
  uid: string,
  checkpoint: CheckpointData,
  masteredCardIds: string[]
): Promise<void> {
  const path = `users/${uid}/progress/state`;
  const ref = doc(db, 'users', uid, 'progress', 'state');
  try {
    const payload = {
      uid,
      courseId: truncate(checkpoint.courseId || 'sisdig', 64),
      topicId: truncate(checkpoint.topicId || 'sistem-digital-gerbang-logika', 128),
      courseTitle: truncate(checkpoint.courseTitle || 'Sistem Digital', 160),
      topicTitle: truncate(checkpoint.topicTitle || 'Gerbang Logika', 200),
      sectionLabel: truncate(checkpoint.sectionLabel || 'Tabel Kebenaran', 160),
      progressPercent: Math.max(0, Math.min(100, Math.round(checkpoint.progressPercent))),
      masteredCardIds: masteredCardIds.slice(0, 200).map((id) => truncate(id, 128)),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadSemesterNotes(uid: string): Promise<SemesterNote[]> {
  const path = `users/${uid}/notes`;
  try {
    const q = query(
      collection(db, 'users', uid, 'notes'),
      where('uid', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);

    if (snap.empty) {
      // Seed initial semester notes once for a brand-new authenticated student
      const seeded: SemesterNote[] = [];
      for (const item of INITIAL_SEMESTER_NOTES) {
        const noteId = item.id;
        const noteRef = doc(db, 'users', uid, 'notes', noteId);
        await setDoc(noteRef, {
          uid,
          title: truncate(item.title, 200),
          course: truncate(item.course, 100),
          content: truncate(item.content, 4000),
          pinned: Boolean(item.pinned),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        seeded.push(item);
      }
      return seeded;
    }

    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        course: String(data.course || 'Dasar Pemrograman'),
        content: String(data.content || ''),
        pinned: Boolean(data.pinned),
        updatedAt: new Date().toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createSemesterNoteInDb(
  uid: string,
  note: Omit<SemesterNote, 'id' | 'updatedAt'>
): Promise<SemesterNote> {
  const noteId = `note_${Date.now()}`;
  const path = `users/${uid}/notes/${noteId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'notes', noteId), {
      uid,
      title: truncate(note.title, 200),
      course: truncate(note.course, 100),
      content: truncate(note.content, 4000),
      pinned: Boolean(note.pinned),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      ...note,
      id: noteId,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function togglePinSemesterNoteInDb(
  uid: string,
  noteId: string,
  pinned: boolean
): Promise<void> {
  const path = `users/${uid}/notes/${noteId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'notes', noteId), {
      pinned: Boolean(pinned),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSemesterNoteInDb(uid: string, noteId: string): Promise<void> {
  const path = `users/${uid}/notes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'notes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
