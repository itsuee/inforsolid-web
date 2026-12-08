import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  CalendarClock,
  Camera,
  Check,
  Edit3,
  Headphones,
  MessageSquare,
  NotebookPen,
  Pause,
  Play,
  SkipForward,
  Target,
  Volume2,
  X,
} from 'lucide-react';
import type { NavSection, SemesterProgress } from '../types/study';
import { formatCountdownLabel } from '../utils/studyLogic';
import { FOCUS_TRACKS, type FocusTrackId } from '../utils/focusAudio';

interface SidebarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  countdownDays: number;
  onUpdateCountdown: (days: number) => void;
  semesterProgress: SemesterProgress;
  musicPlaying: boolean;
  activeTrackId: FocusTrackId;
  musicVolume: number;
  onToggleMusic: () => void;
  onNextTrack: () => void;
  onVolumeChange: (val: number) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{ id: NavSection; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'rangkum', label: 'Rangkum Materi', icon: BookOpen },
  { id: 'lensa', label: 'Lensa Soal', icon: Camera },
  { id: 'chat', label: 'Chat AI', icon: MessageSquare },
  { id: 'catatan', label: 'Catatan Semester', icon: NotebookPen },
];

const PILL_TRANSITION = {
  type: 'tween' as const,
  duration: 0.3,
  ease: [0.16, 1, 0.3, 1] as const,
};

export const Sidebar: React.FC<SidebarProps> = ({
  activeNav,
  onSelectNav,
  countdownDays,
  onUpdateCountdown,
  semesterProgress,
  musicPlaying,
  activeTrackId,
  musicVolume,
  onToggleMusic,
  onNextTrack,
  onVolumeChange,
  mobileOpen,
  onCloseMobile,
}) => {
  const [editingCountdown, setEditingCountdown] = useState(false);
  const [draftDays, setDraftDays] = useState(String(countdownDays));

  const currentTrack = FOCUS_TRACKS.find((t) => t.id === activeTrackId) ?? FOCUS_TRACKS[0];

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  const handleSaveDays = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(draftDays, 10);
    if (!Number.isNaN(parsed)) {
      onUpdateCountdown(parsed);
    }
    setEditingCountdown(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between gap-6 border-r border-hairline bg-surface px-5 py-6 select-none">
      <div className="min-h-0 space-y-5 overflow-y-auto">
        {/* Brand */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-solid text-[13px] font-bold tracking-tight text-white shadow-xs">
              RB
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-[15px] font-bold leading-tight tracking-tight text-ink">
                Ruang Belajar
              </h1>
              <p className="mt-0.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-faint">
                Informatika · UMSURA
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-muted transition-colors hover:bg-subtle hover:text-ink lg:hidden"
            aria-label="Tutup menu navigasi"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* UAS countdown */}
        {!editingCountdown ? (
          <button
            type="button"
            onClick={() => {
              setDraftDays(String(countdownDays));
              setEditingCountdown(true);
            }}
            className="group flex w-full items-center justify-between gap-2 rounded-xl border border-gold/25 bg-gold-tint px-3 py-2.5 text-left transition-colors hover:border-gold/50"
            title="Klik untuk ubah hitungan hari UAS"
          >
            <span className="flex min-w-0 items-center gap-2">
              <CalendarClock className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span className="truncate font-mono text-xs font-semibold tabular-nums text-gold">
                {formatCountdownLabel(countdownDays)}
              </span>
            </span>
            <Edit3 className="h-3.5 w-3.5 shrink-0 text-gold opacity-60 transition-opacity group-hover:opacity-100" />
          </button>
        ) : (
          <form onSubmit={handleSaveDays} className="flex items-center gap-1.5">
            <label htmlFor="uas-days-input" className="sr-only">
              Jumlah hari menuju UAS
            </label>
            <input
              id="uas-days-input"
              type="number"
              min={0}
              max={365}
              value={draftDays}
              onChange={(e) => setDraftDays(e.target.value)}
              className="w-full rounded-lg border border-accent bg-surface px-2.5 py-1.5 font-mono text-xs text-ink focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="rounded-lg bg-accent-solid p-1.5 text-white transition-colors hover:bg-accent-solid-hover"
              aria-label="Simpan hitung mundur UAS"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
          </form>
        )}

        {/* Navigation */}
        <nav aria-label="Navigasi utama" className="space-y-1">
          <p className="eyebrow px-3 pb-1">Menu Belajar</p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectNav(item.id);
                  onCloseMobile();
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors ${
                  isActive ? 'text-accent' : 'text-muted hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="sidebarActivePill"
                    transition={PILL_TRANSITION}
                    className="absolute inset-0 rounded-xl bg-accent-soft ring-1 ring-inset ring-accent/15"
                    aria-hidden="true"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 shrink-0" />
                <span className="relative z-10 truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom utilities */}
      <div className="space-y-3 border-t border-hairline pt-4">
        {/* Focus music */}
        <div className="rounded-xl border border-hairline bg-subtle p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <Headphones className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
              <span className="truncate text-xs font-semibold text-ink">Musik Fokus</span>
            </div>
            <span className="shrink-0 font-mono text-[10.5px] text-faint">
              {currentTrack.bpmLabel}
            </span>
          </div>
          <p className="mb-2.5 truncate text-[11.5px] text-muted">{currentTrack.title}</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={musicPlaying ? 'Jeda musik fokus' : 'Putar musik fokus'}
              className={`inline-flex shrink-0 items-center justify-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                musicPlaying
                  ? 'bg-accent-solid text-white hover:bg-accent-solid-hover'
                  : 'border border-hairline bg-surface text-ink hover:border-accent'
              }`}
            >
              {musicPlaying ? (
                <>
                  <Pause className="h-3 w-3" /> Jeda
                </>
              ) : (
                <>
                  <Play className="h-3 w-3" /> Putar
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onNextTrack}
              aria-label="Ganti trek musik fokus"
              title="Ganti suasana audio"
              className="shrink-0 rounded-md border border-hairline bg-surface p-1.5 text-muted transition-colors hover:text-ink"
            >
              <SkipForward className="h-3 w-3" />
            </button>
            <div className="flex min-w-0 flex-1 items-center gap-1">
              <Volume2 className="h-3 w-3 shrink-0 text-faint" aria-hidden="true" />
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(musicVolume * 100)}
                onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
                aria-label="Volume musik fokus"
                className="h-1 w-full cursor-pointer accent-accent"
              />
            </div>
          </div>
        </div>

        {/* Real semester progress */}
        <div className="rounded-xl border border-hairline bg-surface p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted">
              <Target className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              Progres Semester
            </span>
            <span className="font-mono text-sm font-bold tabular-nums text-accent">
              {semesterProgress.overallPercent}%
            </span>
          </div>
          <div
            className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-inset"
            role="progressbar"
            aria-valuenow={semesterProgress.overallPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progres penguasaan materi semester"
          >
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-500"
              style={{ width: `${semesterProgress.overallPercent}%` }}
            />
          </div>
          <p className="mt-2 font-mono text-[10.5px] tabular-nums text-faint">
            {semesterProgress.masteredCards}/{semesterProgress.totalCards} kartu dikuasai
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="sticky top-0 z-30 hidden h-screen w-[248px] shrink-0 lg:block">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full w-[268px] max-w-[85vw] shadow-pop">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
