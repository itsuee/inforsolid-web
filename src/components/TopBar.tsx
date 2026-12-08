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

const GLIDE_TRANSITION = {
  type: 'tween' as const,
  duration: 1.0,
  ease: [0.16, 1, 0.3, 1] as const,
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'IZ';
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
  const displayName = (userDisplayName || 'Izzam').trim();
  const firstWord = displayName.split(/\s+/)[0] || 'Izzam';
  const initials = getInitials(displayName);

  return (
    <header className="sticky top-0 z-20 h-14 border-b border-[#E2E8F0] dark:border-[#262F3D] bg-[#FFFFFF]/95 dark:bg-[#161B22]/95 backdrop-blur-sm px-4 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Buka menu samping"
          className="lg:hidden rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] p-2 text-[#0F172A] dark:text-[#F1F5F9] hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
        >
          <Menu className="w-4 h-4" />
        </button>

        {/* Quick Mode Filter Pills */}
        <div
          role="group"
          aria-label="Filter fokus belajar"
          className="hidden sm:flex items-center gap-1 rounded-lg bg-[#F8FAFC] dark:bg-[#0E1116] p-1 border border-[#E2E8F0] dark:border-[#262F3D]"
        >
          {FILTER_OPTIONS.map((opt) => {
            const active = modeFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSelectModeFilter(active ? 'semua' : opt.id)}
                className={`relative rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[#0F172A] dark:text-[#F1F5F9]'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="topFilterPill"
                    transition={GLIDE_TRANSITION}
                    className="absolute inset-0 rounded-md bg-white dark:bg-[#1E2633] shadow-xs border border-[#E2E8F0] dark:border-[#334155]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Utilities: Pomodoro Pill + Dark Mode Toggle + User Identity */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Interactive Fokus 25:00 Pomodoro Pill */}
        <div className="inline-flex items-center rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] p-0.5">
          <button
            type="button"
            onClick={onTogglePomodoro}
            aria-label={pomodoroRunning ? 'Jeda timer Pomodoro' : 'Mulai timer Pomodoro'}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] hover:bg-white dark:hover:bg-[#161B22] transition-colors whitespace-nowrap shrink-0"
          >
            <Timer className="w-3.5 h-3.5 text-[#0F6B4E] dark:text-[#10B981]" />
            <span>Fokus</span>
            <span className="font-mono font-semibold tabular-nums text-[#0F6B4E] dark:text-[#6EE7B7]">
              {formatTimerMMSS(pomodoroSeconds)}
            </span>
            {pomodoroRunning ? (
              <Pause className="w-3 h-3 text-[#475569] dark:text-[#94A3B8]" />
            ) : (
              <Play className="w-3 h-3 text-[#475569] dark:text-[#94A3B8]" />
            )}
          </button>
          <button
            type="button"
            onClick={onResetPomodoro}
            aria-label="Reset timer Pomodoro ke 25 menit"
            className="rounded-md p-1.5 text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-white dark:hover:bg-[#161B22] transition-colors"
            title="Reset 25:00"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>

        {/* Low-Glare Dark Mode Toggle */}
        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap Rendah Silau'}
          title={darkMode ? 'Mode Terang' : 'Mode Gelap Rendah Silau'}
          className="inline-flex items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#0E1116] p-2 text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:border-[#0F6B4E] transition-colors shrink-0"
        >
          {darkMode ? <Sun className="w-4 h-4 text-[#E3B341]" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Google User Badge & Sign Out */}
        <div className="flex items-center gap-2 pl-2 border-l border-[#E2E8F0] dark:border-[#262F3D] shrink-0">
          <div
            className="hidden md:flex items-center gap-2 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap"
            title={displayName}
          >
            {userPhotoUrl && !avatarFailed ? (
              <img
                src={userPhotoUrl}
                alt={displayName}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="h-6 w-6 rounded-md object-cover border border-[#E2E8F0] dark:border-[#262F3D]"
              />
            ) : (
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#0F6B4E] text-[11px] font-bold text-white">
                {initials}
              </span>
            )}
            <span className="max-w-[140px] truncate">{firstWord} · Semester 1</span>
          </div>

          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Keluar dari akun Google"
              title="Keluar"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#0E1116] px-2.5 py-1.5 text-xs font-medium text-[#475569] dark:text-[#94A3B8] hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-900/50 transition-colors shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
