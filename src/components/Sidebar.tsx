import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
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
import type { NavSection } from '../types/study';
import { formatCountdownLabel } from '../utils/studyLogic';
import { FOCUS_TRACKS, type FocusTrackId } from '../utils/focusAudio';

interface SidebarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  countdownDays: number;
  onUpdateCountdown: (days: number) => void;
  semesterProgress: {
    completedTopics: number;
    totalTopics: number;
    overallPercent: number;
    projectedGpa: string;
  };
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

const SMOOTH_TRANSITION = {
  type: 'tween' as const,
  duration: 1.0,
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

  const handleSaveDays = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(draftDays, 10);
    if (!Number.isNaN(parsed)) {
      onUpdateCountdown(parsed);
    }
    setEditingCountdown(false);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#FFFFFF] dark:bg-[#161B22] border-r border-[#E2E8F0] dark:border-[#262F3D] px-4 py-5 select-none">
      <div>
        {/* Academic Identity Header */}
        <div className="flex items-start justify-between gap-2 mb-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#0F172A] dark:text-[#E2E8F0] whitespace-nowrap">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0F6B4E] dark:bg-[#10B981]" aria-hidden="true" />
            INFORMATIKA · UMSURA
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-[#475569] dark:text-[#94A3B8] hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Tutup menu navigasi"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h1 className="text-[18px] font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] leading-snug mb-3">
          Ruang Belajar Kuliah
        </h1>

        {/* Editable UAS Countdown Badge */}
        {!editingCountdown ? (
          <button
            type="button"
            onClick={() => {
              setDraftDays(String(countdownDays));
              setEditingCountdown(true);
            }}
            className="group w-full flex items-center justify-between gap-2 rounded-lg border border-[#C6922C]/30 bg-[#FEF9EC] dark:bg-[#C6922C]/15 px-3 py-2 text-left transition-colors hover:border-[#C6922C]/60"
            title="Klik untuk ubah hitungan hari UAS"
          >
            <span className="font-mono text-xs font-semibold text-[#9A6E18] dark:text-[#E3B341] tabular-nums whitespace-nowrap">
              {formatCountdownLabel(countdownDays)}
            </span>
            <Edit3 className="w-3.5 h-3.5 text-[#C6922C] opacity-70 group-hover:opacity-100 shrink-0" />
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
              className="w-full rounded-lg border border-[#0F6B4E] bg-white dark:bg-[#0E1116] px-2.5 py-1.5 font-mono text-xs text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="rounded-lg bg-[#0F6B4E] p-1.5 text-white hover:bg-[#0B533C]"
              aria-label="Simpan hitung mundur UAS"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
          </form>
        )}

        {/* Primary Vertical Navigation */}
        <nav aria-label="Navigasi utama" className="mt-6 space-y-1">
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
                className={`relative w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'text-[#0F6B4E] dark:text-[#6EE7B7]'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="sidebarActivePill"
                    transition={SMOOTH_TRANSITION}
                    className="absolute inset-0 rounded-lg bg-[#0F6B4E]/8 dark:bg-[#10B981]/14 border border-[#0F6B4E]/20 dark:border-[#10B981]/25"
                    aria-hidden="true"
                  />
                )}
                <Icon className="relative z-10 w-4 h-4 shrink-0" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Utilities: Musik Fokus + Target Semester 1 */}
      <div className="space-y-3 pt-4 border-t border-[#E2E8F0] dark:border-[#262F3D]">
        {/* Musik Fokus Compact Widget */}
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] p-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Headphones className="w-3.5 h-3.5 text-[#0F6B4E] dark:text-[#10B981] shrink-0" />
              <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                Musik Fokus
              </span>
            </div>
            <span className="font-mono text-[11px] text-[#475569] dark:text-[#94A3B8] shrink-0">
              {currentTrack.bpmLabel}
            </span>
          </div>
          <p className="text-xs text-[#475569] dark:text-[#94A3B8] truncate mb-2.5">
            {currentTrack.title}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={musicPlaying ? 'Jeda musik fokus' : 'Putar musik fokus'}
              className={`inline-flex items-center justify-center rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                musicPlaying
                  ? 'bg-[#0F6B4E] text-white hover:bg-[#0B533C]'
                  : 'bg-white dark:bg-[#161B22] border border-[#E2E8F0] dark:border-[#262F3D] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#0F6B4E]'
              }`}
            >
              {musicPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5 mr-1" /> Jeda
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 mr-1" /> Putar
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onNextTrack}
              aria-label="Ganti trek musik fokus"
              className="rounded-md border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] p-1.5 text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] shrink-0"
              title="Ganti suasana audio"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
            <div className="flex items-center gap-1 flex-1 min-w-0">
              <Volume2 className="w-3.5 h-3.5 text-[#475569] dark:text-[#94A3B8] shrink-0" />
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(musicVolume * 100)}
                onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
                aria-label="Volume musik fokus"
                className="w-full accent-[#0F6B4E] h-1 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Target Semester 1 Progress Card */}
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#0E1116] p-3">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-[#0F6B4E] dark:text-[#10B981]" />
              <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                Target Semester 1
              </span>
            </div>
            <span className="font-mono text-xs font-semibold text-[#0F6B4E] dark:text-[#6EE7B7] tabular-nums">
              {semesterProgress.overallPercent}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-2">
            <div
              className="h-full rounded-full bg-[#0F6B4E] dark:bg-[#10B981] transition-all duration-700"
              style={{ width: `${semesterProgress.overallPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-[#475569] dark:text-[#94A3B8] font-mono tabular-nums">
            <span>
              {semesterProgress.completedTopics}/{semesterProgress.totalTopics} Topik
            </span>
            <span>Est. IPK {semesterProgress.projectedGpa}</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop 240px Fixed Sidebar */}
      <aside className="hidden lg:block w-[240px] shrink-0 h-screen sticky top-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Collapsible Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-[260px] max-w-[85vw] h-full z-10 shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
