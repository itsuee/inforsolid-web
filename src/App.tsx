import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import type {
  CheckpointData,
  ModeFilter,
  NavSection,
  QuizResult,
  SemesterNote,
  StudyTopicData,
} from './types/study';
import {
  CORE_COURSES,
  DEFAULT_CHECKPOINT,
  INITIAL_SEMESTER_NOTES,
  SEED_TOPICS,
} from './data/seedCourses';
import {
  buildUpdatedCheckpoint,
  calculateSemesterProgress,
  clampCountdownDays,
  computeCourseProgress,
  computeTopicProgress,
  POMODORO_SESSION_SECONDS,
} from './utils/studyLogic';
import { parseRoute, routeToPath, ROUTES, type AppRoute } from './utils/routing';
import { FOCUS_TRACKS, focusAudio, type FocusTrackId } from './utils/focusAudio';
import { postApiJson } from './utils/apiClient';
import { auth } from './firebase';
import {
  createSemesterNoteInDb,
  deleteSemesterNoteInDb,
  ensureUserProfile,
  loadSemesterNotes,
  loadStudyProgress,
  saveStudyProgress,
  togglePinSemesterNoteInDb,
  updateUserPreferences,
} from './services/userSync';
import { GoogleLoginGate } from './components/GoogleLoginGate';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { HomeHub } from './components/HomeHub';
import { StudyWorkspace } from './components/study/StudyWorkspace';
import { LensaSoalView } from './components/LensaSoalView';
import { ChatAiView } from './components/ChatAiView';
import { CatatanView } from './components/CatatanView';

const STORAGE_KEYS = {
  DARK: 'umsura_dark_mode',
  COUNTDOWN: 'umsura_countdown_days',
  CHECKPOINT: 'umsura_checkpoint',
  NOTES: 'umsura_notes',
  MASTERED_CARDS: 'umsura_mastered_cards',
  QUIZ_RESULTS: 'umsura_quiz_results',
  CUSTOM_TOPICS: 'umsura_custom_topics',
} as const;

const ROUTE_TRANSITION = {
  duration: 0.45,
  ease: [0.16, 1, 0.3, 1] as const,
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Matches a free-text query against the curated seed topics without a hardcoded
 * alias list: every meaningful query word must appear in the topic title/course.
 */
function findSeedTopicByQuery(raw: string): StudyTopicData | undefined {
  const normalize = (text: string) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const words = normalize(raw)
    .split(' ')
    .filter((word) => word.length > 1);
  if (words.length === 0) return undefined;

  return Object.values(SEED_TOPICS).find((topic) => {
    const haystack = normalize(`${topic.title} ${topic.courseName}`);
    return words.every((word) => haystack.includes(word));
  });
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const cloudHydratedUidRef = useRef<string | null>(null);

  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window === 'undefined'
      ? { section: 'rangkum' }
      : parseRoute(window.location.pathname)
  );
  const [modeFilter, setModeFilter] = useState<ModeFilter>('semua');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Theme
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.DARK, false)
  );

  // Editable UAS Countdown
  const [countdownDays, setCountdownDays] = useState<number>(() =>
    clampCountdownDays(readStorage<number>(STORAGE_KEYS.COUNTDOWN, 14))
  );

  // Checkpoint & Notes & Mastered Cards
  const [checkpoint, setCheckpoint] = useState<CheckpointData>(() =>
    readStorage<CheckpointData>(STORAGE_KEYS.CHECKPOINT, DEFAULT_CHECKPOINT)
  );
  const [notes, setNotes] = useState<SemesterNote[]>(() =>
    readStorage<SemesterNote[]>(STORAGE_KEYS.NOTES, INITIAL_SEMESTER_NOTES)
  );
  const [masteredCardIds, setMasteredCardIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.MASTERED_CARDS, [])
  );
  const [quizResults, setQuizResults] = useState<Record<string, QuizResult>>(() =>
    readStorage<Record<string, QuizResult>>(STORAGE_KEYS.QUIZ_RESULTS, {})
  );
  const [customTopics, setCustomTopics] = useState<Record<string, StudyTopicData>>(() =>
    readStorage<Record<string, StudyTopicData>>(STORAGE_KEYS.CUSTOM_TOPICS, {})
  );

  // Active Study Topic is derived from the URL (null = Home Hub)
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  // Pomodoro Timer
  const [pomodoroSeconds, setPomodoroSeconds] = useState(POMODORO_SESSION_SECONDS);
  const [pomodoroRunning, setPomodoroRunning] = useState(false);

  // Musik Fokus state
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [activeTrackId, setActiveTrackId] = useState<FocusTrackId>('rain_campus');
  const [musicVolume, setMusicVolume] = useState(0.35);

  // Listen for Firebase Google Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Hydrate profile, study progress, and notes from Firestore on sign-in
  useEffect(() => {
    if (!user) {
      cloudHydratedUidRef.current = null;
      setCloudError(null);
      return;
    }

    let cancelled = false;
    const syncAccount = async () => {
      try {
        setCloudError(null);
        const [prefs, progress, cloudNotes] = await Promise.all([
          ensureUserProfile(user, { countdownDays, darkMode }),
          loadStudyProgress(user.uid),
          loadSemesterNotes(user.uid),
        ]);
        if (cancelled) return;

        setCountdownDays(clampCountdownDays(prefs.countdownDays));
        setDarkMode(Boolean(prefs.darkMode));
        if (progress.checkpoint) {
          setCheckpoint(progress.checkpoint);
        }
        if (progress.masteredCardIds) {
          setMasteredCardIds(progress.masteredCardIds);
        }
        setNotes(cloudNotes);
        cloudHydratedUidRef.current = user.uid;
      } catch {
        if (!cancelled) {
          setCloudError(
            'Sinkronisasi cloud tertunda. Pastikan akun Google terverifikasi dan koneksi stabil.'
          );
        }
      }
    };

    void syncAccount();
    return () => {
      cancelled = true;
    };
    // Intentionally run once per authenticated user UID
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      window.localStorage.setItem(STORAGE_KEYS.DARK, JSON.stringify(darkMode));
    } catch {
      // ignore storage quota errors
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.COUNTDOWN, JSON.stringify(countdownDays));
    } catch {
      // ignore
    }
  }, [countdownDays]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.CHECKPOINT, JSON.stringify(checkpoint));
    } catch {
      // ignore
    }
  }, [checkpoint]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.MASTERED_CARDS, JSON.stringify(masteredCardIds));
    } catch {
      // ignore
    }
  }, [masteredCardIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.QUIZ_RESULTS, JSON.stringify(quizResults));
    } catch {
      // ignore
    }
  }, [quizResults]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.CUSTOM_TOPICS, JSON.stringify(customTopics));
    } catch {
      // ignore
    }
  }, [customTopics]);

  // Pomodoro interval
  useEffect(() => {
    if (!pomodoroRunning) return;
    const timer = window.setInterval(() => {
      setPomodoroSeconds((prev) => {
        if (prev <= 1) {
          setPomodoroRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [pomodoroRunning]);

  // Cleanup Web Audio on unmount
  useEffect(() => {
    return () => {
      focusAudio.stop();
    };
  }, []);

  const allTopics = useMemo(
    () => ({ ...SEED_TOPICS, ...customTopics }),
    [customTopics]
  );

  const activeNav = route.section;
  const activeTopic = route.topicId ? allTopics[route.topicId] ?? null : null;

  const semesterProgress = useMemo(
    () => calculateSemesterProgress(allTopics, masteredCardIds),
    [allTopics, masteredCardIds]
  );

  const courseProgress = useMemo(
    () => computeCourseProgress(CORE_COURSES, allTopics, masteredCardIds),
    [allTopics, masteredCardIds]
  );

  // Never trust a stored percentage: derive the checkpoint number from real mastery.
  const checkpointDisplay = useMemo(() => {
    const topic = allTopics[checkpoint.topicId];
    if (!topic) return checkpoint;
    return {
      ...checkpoint,
      progressPercent: computeTopicProgress(
        topic,
        masteredCardIds,
        quizResults[checkpoint.topicId]
      ),
    };
  }, [checkpoint, allTopics, masteredCardIds, quizResults]);

  // Keep URL and app state in sync with browser history (back/forward).
  useEffect(() => {
    const onPopState = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Unknown topic deep links fall back to the home hub instead of a blank page.
  useEffect(() => {
    if (route.topicId && !activeTopic) {
      window.history.replaceState({}, '', ROUTES.home);
      setRoute({ section: 'rangkum' });
    }
  }, [route.topicId, activeTopic]);

  // Route-aware document title.
  useEffect(() => {
    const sectionTitles: Record<NavSection, string> = {
      rangkum: 'Rangkum Materi',
      lensa: 'Lensa Soal',
      chat: 'Chat AI',
      catatan: 'Catatan Semester',
    };
    document.title = activeTopic
      ? `${activeTopic.title} · Ruang Belajar Kuliah`
      : `${sectionTitles[activeNav]} · Ruang Belajar Kuliah`;
  }, [activeNav, activeTopic]);

  // Reset scroll position on page change.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [route.section, route.topicId]);

  const courseForTopic = (topic: StudyTopicData) =>
    CORE_COURSES.find((course) =>
      topic.courseName.toLowerCase().includes(course.title.toLowerCase())
    );

  const navigate = (next: AppRoute, options?: { replace?: boolean }) => {
    const path = routeToPath(next);
    if (window.location.pathname !== path) {
      if (options?.replace) {
        window.history.replaceState({}, '', path);
      } else {
        window.history.pushState({}, '', path);
      }
    }
    setRoute(next);
  };

  const persistProgress = (nextCheckpoint: CheckpointData, nextMastered: string[]) => {
    if (!user || cloudHydratedUidRef.current !== user.uid) return;
    void saveStudyProgress(user.uid, nextCheckpoint, nextMastered).catch(() => {
      setCloudError('Gagal menyimpan progres sesi ke cloud.');
    });
  };

  const handleToggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    if (user && cloudHydratedUidRef.current === user.uid) {
      void updateUserPreferences(user, { darkMode: next }).catch(() => {
        setCloudError('Gagal menyimpan preferensi tampilan.');
      });
    }
  };

  const handleUpdateCountdown = (days: number) => {
    const clamped = clampCountdownDays(days);
    setCountdownDays(clamped);
    if (user && cloudHydratedUidRef.current === user.uid) {
      void updateUserPreferences(user, { countdownDays: clamped }).catch(() => {
        setCloudError('Gagal menyimpan hitung mundur UAS.');
      });
    }
  };

  const openTopic = (topic: StudyTopicData, sectionLabel = 'Ringkasan & Hitungan') => {
    navigate({ section: 'rangkum', topicId: topic.id });
    setGenerateError(null);
    const matchingCourse = courseForTopic(topic);
    const nextCheckpoint = buildUpdatedCheckpoint(checkpoint, {
      courseId: matchingCourse?.id ?? checkpoint.courseId,
      topicId: topic.id,
      courseTitle: matchingCourse?.title ?? topic.courseName.split('·')[0].trim(),
      topicTitle: topic.title,
      sectionLabel,
      progressPercent: computeTopicProgress(topic, masteredCardIds, quizResults[topic.id]),
    });
    setCheckpoint(nextCheckpoint);
    persistProgress(nextCheckpoint, masteredCardIds);
  };

  const handleOpenSeedTopic = (topicId: string) => {
    const found = allTopics[topicId];
    if (found) {
      openTopic(found);
    }
  };

  const handleStartTopicQuery = async (query: string, attachmentText?: string) => {
    if (isGenerating) return;
    // If no custom attachment is provided and the query clearly matches a curated topic, open it directly
    if (!attachmentText) {
      const matched = findSeedTopicByQuery(query);
      if (matched) {
        openTopic(matched);
        return;
      }
    }

    setIsGenerating(true);
    setGenerateError(null);
    try {
      const modeLabel =
        modeFilter === 'konsep'
          ? 'Penjelasan Konsep & Analogi'
          : modeFilter === 'hitungan_kode'
          ? 'Hitungan Langkah demi Langkah & Code Tracing'
          : modeFilter === 'prediksi_uas'
          ? 'Kisi-Kisi & Soal Prediksi UAS'
          : undefined;

      const generated = await postApiJson<StudyTopicData>(
        '/api/study/generate',
        {
          topicQuery: query,
          modeFocus: modeLabel,
          attachmentContext: attachmentText,
        },
        { timeoutMs: 50000, retries: 1 }
      );
      setCustomTopics((prev) => ({ ...prev, [generated.id]: generated }));
      openTopic(generated);
    } catch (err) {
      setGenerateError(
        err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses topik.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleResumeCheckpoint = () => {
    const target = allTopics[checkpoint.topicId] ?? SEED_TOPICS['sistem-digital-gerbang-logika'];
    openTopic(target, checkpoint.sectionLabel);
  };

  const handleMarkCardStatus = (cardId: string, mastered: boolean) => {
    const exists = masteredCardIds.includes(cardId);
    const nextMastered =
      mastered && !exists
        ? [...masteredCardIds, cardId]
        : !mastered && exists
        ? masteredCardIds.filter((id) => id !== cardId)
        : masteredCardIds;
    setMasteredCardIds(nextMastered);

    if (!activeTopic) return;
    const matchingCourse = courseForTopic(activeTopic);
    const nextCheckpoint = buildUpdatedCheckpoint(checkpoint, {
      courseId: matchingCourse?.id ?? checkpoint.courseId,
      topicId: activeTopic.id,
      courseTitle: matchingCourse?.title ?? checkpoint.courseTitle,
      topicTitle: activeTopic.title,
      sectionLabel: 'Latihan & Hafalan',
      progressPercent: computeTopicProgress(
        activeTopic,
        nextMastered,
        quizResults[activeTopic.id]
      ),
    });
    setCheckpoint(nextCheckpoint);
    persistProgress(nextCheckpoint, nextMastered);
  };

  const handleUpdateCheckpointSection = (sectionLabel: string) => {
    if (!activeTopic) return;
    const matchingCourse = courseForTopic(activeTopic);
    const nextCheckpoint = buildUpdatedCheckpoint(checkpoint, {
      courseId: matchingCourse?.id ?? checkpoint.courseId,
      topicId: activeTopic.id,
      courseTitle: matchingCourse?.title ?? checkpoint.courseTitle,
      topicTitle: activeTopic.title,
      sectionLabel,
      progressPercent: computeTopicProgress(
        activeTopic,
        masteredCardIds,
        quizResults[activeTopic.id]
      ),
    });
    if (
      nextCheckpoint.sectionLabel === checkpoint.sectionLabel &&
      nextCheckpoint.progressPercent === checkpoint.progressPercent
    ) {
      return;
    }
    setCheckpoint(nextCheckpoint);
    persistProgress(nextCheckpoint, masteredCardIds);
  };

  const handleQuizProgress = (correct: number, total: number) => {
    if (!activeTopic) return;
    const result: QuizResult = { correct, total, updatedAt: new Date().toISOString() };
    setQuizResults((prev) => ({ ...prev, [activeTopic.id]: result }));
    const matchingCourse = courseForTopic(activeTopic);
    const nextCheckpoint = buildUpdatedCheckpoint(checkpoint, {
      courseId: matchingCourse?.id ?? checkpoint.courseId,
      topicId: activeTopic.id,
      courseTitle: matchingCourse?.title ?? checkpoint.courseTitle,
      topicTitle: activeTopic.title,
      sectionLabel: `Kuis (${correct}/${total} Benar)`,
      progressPercent: computeTopicProgress(activeTopic, masteredCardIds, result),
    });
    setCheckpoint(nextCheckpoint);
    persistProgress(nextCheckpoint, masteredCardIds);
  };

  const handleAddNote = async (newNote: Omit<SemesterNote, 'id' | 'updatedAt'>) => {
    setCloudError(null);
    if (user) {
      try {
        const created = await createSemesterNoteInDb(user.uid, newNote);
        setNotes((prev) => [created, ...prev]);
        return;
      } catch {
        setCloudError('Gagal menyimpan catatan baru ke akun Google.');
        return;
      }
    }
    setNotes((prev) => [
      {
        ...newNote,
        id: `note_${Date.now()}`,
        updatedAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const handleTogglePinNote = async (id: string) => {
    const target = notes.find((n) => n.id === id);
    if (!target) return;
    const nextPinned = !target.pinned;
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, pinned: nextPinned } : n)));
    if (user) {
      try {
        await togglePinSemesterNoteInDb(user.uid, id, nextPinned);
      } catch {
        setCloudError('Gagal memperbarui status sematan catatan.');
      }
    }
  };

  const handleDeleteNote = async (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (user) {
      try {
        await deleteSemesterNoteInDb(user.uid, id);
      } catch {
        setCloudError('Gagal menghapus catatan dari cloud.');
      }
    }
  };

  const handleSignOut = async () => {
    focusAudio.stop();
    setMusicPlaying(false);
    setPomodoroRunning(false);
    navigate({ section: 'rangkum' });
    await signOut(auth);
  };

  const handleToggleMusic = () => {
    if (musicPlaying) {
      focusAudio.stop();
      setMusicPlaying(false);
    } else {
      focusAudio.setVolume(musicVolume);
      const started = focusAudio.start(activeTrackId);
      setMusicPlaying(started);
    }
  };

  const handleNextTrack = () => {
    const idx = FOCUS_TRACKS.findIndex((t) => t.id === activeTrackId);
    const nextTrack = FOCUS_TRACKS[(idx + 1) % FOCUS_TRACKS.length];
    setActiveTrackId(nextTrack.id);
    if (musicPlaying) {
      focusAudio.setVolume(musicVolume);
      focusAudio.start(nextTrack.id);
    }
  };

  const handleVolumeChange = (val: number) => {
    setMusicVolume(val);
    focusAudio.setVolume(val);
  };

  const handleSelectNav = (nav: NavSection) => {
    navigate({ section: nav });
  };

  const renderMainContent = () => {
    if (activeNav === 'lensa') {
      return (
        <motion.div
          key="view-lensa"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={ROUTE_TRANSITION}
        >
          <LensaSoalView />
        </motion.div>
      );
    }

    if (activeNav === 'chat') {
      return (
        <motion.div
          key="view-chat"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={ROUTE_TRANSITION}
        >
          <ChatAiView userName={user?.displayName} />
        </motion.div>
      );
    }

    if (activeNav === 'catatan') {
      return (
        <motion.div
          key="view-catatan"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={ROUTE_TRANSITION}
        >
          <CatatanView
            notes={notes}
            onAddNote={handleAddNote}
            onTogglePin={handleTogglePinNote}
            onDeleteNote={handleDeleteNote}
            syncError={cloudError}
          />
        </motion.div>
      );
    }

    if (activeTopic) {
      const isCustomTopic = Boolean(customTopics[activeTopic.id] && !SEED_TOPICS[activeTopic.id]);
      return (
        <motion.div
          key={`view-study-${activeTopic.id}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={ROUTE_TRANSITION}
        >
          <StudyWorkspace
            topic={activeTopic}
            modeFilter={modeFilter}
            masteredCardIds={masteredCardIds}
            onBackHome={() => navigate({ section: 'rangkum' })}
            onUpdateCheckpointSection={handleUpdateCheckpointSection}
            onQuizProgress={handleQuizProgress}
            onMarkCardStatus={handleMarkCardStatus}
            onRegenerateTopic={
              isCustomTopic
                ? () => {
                    void handleStartTopicQuery(activeTopic.title);
                  }
                : undefined
            }
            isRegenerating={isGenerating}
          />
        </motion.div>
      );
    }

    return (
      <motion.div
        key="view-home"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={ROUTE_TRANSITION}
      >
        <HomeHub
          courses={CORE_COURSES}
          courseProgress={courseProgress}
          checkpoint={checkpointDisplay}
          isGenerating={isGenerating}
          errorMessage={generateError}
          onStartTopicQuery={handleStartTopicQuery}
          onOpenSeedTopic={handleOpenSeedTopic}
          onResumeCheckpoint={handleResumeCheckpoint}
        />
      </motion.div>
    );
  };

  if (!authReady) {
    return (
      <MotionConfig reducedMotion="user">
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-canvas text-ink p-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface px-3 py-1 text-[11px] font-semibold tracking-[0.08em] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            INFORMATIKA · UMSURA
          </div>
          <Loader2 className="h-5 w-5 animate-spin text-accent" />
          <p className="text-sm font-medium text-muted">Memeriksa sesi akun Google…</p>
        </div>
      </MotionConfig>
    );
  }

  if (!user) {
    return (
      <MotionConfig reducedMotion="user">
        <GoogleLoginGate darkMode={darkMode} onToggleDarkMode={handleToggleDarkMode} />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex bg-canvas text-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent focus:shadow-pop"
        >
          Lewati ke konten utama
        </a>
        <Sidebar
          activeNav={activeNav}
          onSelectNav={handleSelectNav}
          countdownDays={countdownDays}
          onUpdateCountdown={handleUpdateCountdown}
          semesterProgress={semesterProgress}
          musicPlaying={musicPlaying}
          activeTrackId={activeTrackId}
          musicVolume={musicVolume}
          onToggleMusic={handleToggleMusic}
          onNextTrack={handleNextTrack}
          onVolumeChange={handleVolumeChange}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <TopBar
            modeFilter={modeFilter}
            onSelectModeFilter={setModeFilter}
            pomodoroSeconds={pomodoroSeconds}
            pomodoroRunning={pomodoroRunning}
            onTogglePomodoro={() => setPomodoroRunning((r) => !r)}
            onResetPomodoro={() => {
              setPomodoroRunning(false);
              setPomodoroSeconds(POMODORO_SESSION_SECONDS);
            }}
            darkMode={darkMode}
            onToggleDarkMode={handleToggleDarkMode}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            userDisplayName={user.displayName}
            userPhotoUrl={user.photoURL}
            onSignOut={handleSignOut}
          />

          <main id="main-content" className="flex-1 min-w-0">
            {cloudError && activeNav !== 'catatan' && (
              <div className="mx-auto max-w-5xl px-4 pt-4 lg:px-8">
                <div
                  role="alert"
                  className="rounded-xl border border-gold/30 bg-gold-tint px-4 py-2 text-xs font-medium text-gold"
                >
                  {cloudError}
                </div>
              </div>
            )}
            <AnimatePresence mode="wait">{renderMainContent()}</AnimatePresence>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}
