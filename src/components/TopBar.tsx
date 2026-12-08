import React, { useState } from 'react';
import { motion } from 'motion/react';
import { LogOut, Menu, Moon, Pause, Play, RotateCcw, Sun, Timer } from 'lucide-react';
import type { ModeFilter } from '../types/study';
import { formatTimerMMSS } from '../utils/studyLogic';

interface TopBarProps {
  modeFilter: ModeFilter;
  onSelectModeFilter: (mode: ModeFilter) => void;
  pomodoroSeconds: number;
  pomodoroRunning: boolean;
  onTogglePomodoro: () => void;
  onResetPomodoro: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenMobileMenu: () => void;
  userDisplayName?: string | null;
  userPhotoUrl?: string | null;
  onSignOut?: () => void;
}

const FILTER_OPTIONS: Array<{ id: ModeFilter; label: string }> = [
  { id: 'konsep', label: 'Konsep' },
  { id: 'hitungan_kode', label: 'Hitungan & Kode' },
  { id: 'prediksi_uas', label: 'Prediksi UAS' },
];

const POMODORO_TOTAL_SECONDS = 1500;

const PILL_TRANSITION = {
  type: 'tween' as const,
  duration: 0.28,
  ease: [0.16, 1, 0.3, 1] as const,
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MI';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export const TopBar: React.FC<TopBarProps> = ({
  modeFilter,
  onSelectModeFilter,
  pomodoroSeconds,
  pomodoroRunning,
  onTogglePomodoro,
  onResetPomodoro,
  darkMode,
  onToggleDarkMode,
  onOpenMobileMenu,
  userDisplayName,
  userPhotoUrl,
  onSignOut,
}) => {
  const [avatarFailed, setAvatarFailed] = useState(false);
  const displayName = (userDisplayName || 'Mahasiswa').trim();
  const firstWord = displayName.split(/\s+/)[0] || 'Mahasiswa';
  const initials = getInitials(displayName);
  const pomodoroRatio = Math.min(
    1,
    Math.max(0, pomodoroSeconds / POMODORO_TOTAL_SECONDS)
  );

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-hairline bg-surface/90 px-4 backdrop-blur-md lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Buka menu samping"
          className="shrink-0 rounded-lg border border-hairline p-2 text-ink transition-colors hover:bg-subtle lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        {/* Quick mode filter */}
        <div
          role="group"
          aria-label="Filter fokus belajar"
          className="hidden items-center gap-1 rounded-xl border border-hairline bg-subtle p-1 sm:flex"
        >
          {FILTER_OPTIONS.map((opt) => {
            const active = modeFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectModeFilter(active ? 'semua' : opt.id)}
                aria-pressed={active}
                className={`relative shrink-0 whitespace-nowrap rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                  active ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="topFilterPill"
                    transition={PILL_TRANSITION}
                    className="absolute inset-0 rounded-lg border border-hairline bg-surface shadow-xs"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        {/* Pomodoro */}
        <div className="relative inline-flex items-center overflow-hidden rounded-xl border border-hairline bg-subtle p-0.5">
          <button
            type="button"
            onClick={onTogglePomodoro}
            aria-label={pomodoroRunning ? 'Jeda timer Pomodoro' : 'Mulai timer Pomodoro'}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:bg-surface"
          >
            <Timer className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span className="hidden sm:inline">Fokus</span>
            <span className="font-mono font-semibold tabular-nums text-accent">
              {formatTimerMMSS(pomodoroSeconds)}
            </span>
            {pomodoroRunning ? (
              <Pause className="h-3 w-3 text-muted" aria-hidden="true" />
            ) : (
              <Play className="h-3 w-3 text-muted" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onResetPomodoro}
            aria-label="Reset timer Pomodoro ke 25 menit"
            title="Reset 25:00"
            className="rounded-lg p-1.5 text-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
          <span
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-inset"
            aria-hidden="true"
          >
            <span
              className="block h-full bg-accent transition-[width] duration-500"
              style={{ width: `${pomodoroRatio * 100}%` }}
            />
          </span>
        </div>

        {/* Theme */}
        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap Rendah Silau'}
          title={darkMode ? 'Mode Terang' : 'Mode Gelap Rendah Silau'}
          className="inline-flex shrink-0 items-center justify-center rounded-xl border border-hairline bg-surface p-2 text-muted transition-colors hover:border-accent hover:text-ink"
        >
          {darkMode ? <Sun className="h-4 w-4 text-gold" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* Identity */}
        <div className="flex shrink-0 items-center gap-2 border-l border-hairline pl-2">
          <div
            className="hidden items-center gap-2 whitespace-nowrap text-xs font-medium text-ink md:flex"
            title={displayName}
          >
            {userPhotoUrl && !avatarFailed ? (
              <img
                src={userPhotoUrl}
                alt={displayName}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-6 w-6 rounded-md border border-hairline object-cover"
              />
            ) : (
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-accent-solid text-[11px] font-bold text-white">
                {initials}
              </span>
            )}
            <span className="max-w-[140px] truncate">{firstWord}</span>
          </div>

          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Keluar dari akun Google"
              title="Keluar"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-hairline bg-surface px-2.5 py-1.5 text-xs font-medium text-muted transition-colors hover:border-danger/40 hover:text-danger"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
