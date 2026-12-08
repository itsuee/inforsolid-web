import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Binary,
  Code2,
  FileCode2,
  Loader2,
  Paperclip,
  Search,
  Sigma,
  X,
} from 'lucide-react';
import type { CheckpointData, CourseCardData } from '../types/study';
import { QUICK_TOPIC_CHIPS } from '../data/seedCourses';

interface HomeHubProps {
  courses: CourseCardData[];
  checkpoint: CheckpointData;
  isGenerating: boolean;
  errorMessage: string | null;
  onStartTopicQuery: (query: string, attachmentText?: string) => void;
  onOpenSeedTopic: (topicId: string) => void;
  onResumeCheckpoint: () => void;
}

export const HomeHub: React.FC<HomeHubProps> = ({
  courses,
  checkpoint,
  isGenerating,
  errorMessage,
  onStartTopicQuery,
  onOpenSeedTopic,
  onResumeCheckpoint,
}) => {
  const [query, setQuery] = useState('');
  const [showAttachment, setShowAttachment] = useState(false);
  const [attachmentText, setAttachmentText] = useState('');
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isGenerating) return;
    onStartTopicQuery(query.trim(), attachmentText.trim() || undefined);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachedFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      setAttachmentText((prev) =>
        [prev, `[Lampiran: ${file.name}]\n${content.slice(0, 6000)}`].filter(Boolean).join('\n\n')
      );
    };
    reader.readAsText(file);
  };

  const renderCourseIcon = (iconKey: CourseCardData['iconKey']) => {
    if (iconKey === 'code') return <Code2 className="w-5 h-5 text-[#0F6B4E] dark:text-[#10B981]" />;
    if (iconKey === 'calculus') return <Sigma className="w-5 h-5 text-[#0F6B4E] dark:text-[#10B981]" />;
    return <Binary className="w-5 h-5 text-[#0F6B4E] dark:text-[#10B981]" />;
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 lg:px-8 lg:py-10 space-y-8">
      {/* Command Search Card */}
      <section className="surface-card rounded-2xl p-6 lg:p-8">
        <div className="max-w-2xl mb-5">
          <p className="text-xs font-medium text-[#475569] dark:text-[#94A3B8] mb-1.5">
            Universitas Muhammadiyah Surabaya · Teknik Informatika
          </p>
          <h2 className="text-2xl lg:text-[28px] font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] leading-tight text-balance">
            Mau pelajari mata kuliah apa hari ini?
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 rounded-xl border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] p-2 focus-within:border-[#0F6B4E] dark:focus-within:border-[#10B981] transition-colors">
            <div className="flex items-center gap-2.5 flex-1 px-2">
              <Search className="w-4 h-4 text-[#475569] dark:text-[#94A3B8] shrink-0" />
              <label htmlFor="topic-command-input" className="sr-only">
                Ketik bab materi, algoritma, bahasa pemrograman, atau rumus
              </label>
              <input
                id="topic-command-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Contoh: Pointer C++, Turunan Berantai, Gerbang NAND, atau Bubble Sort..."
                className="w-full bg-transparent py-2 text-[15px] text-[#0F172A] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-[#64748B] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0 justify-end w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setShowAttachment((s) => !s)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap flex-1 sm:flex-initial ${
                  showAttachment || attachedFileName
                    ? 'border-[#0F6B4E] bg-[#0F6B4E]/10 text-[#0F6B4E] dark:text-[#6EE7B7]'
                    : 'border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                <Paperclip className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate max-w-[140px]">
                  {attachedFileName ? attachedFileName : 'PDF / Code / YouTube'}
                </span>
              </button>

              <button
                type="submit"
                disabled={isGenerating || query.trim().length < 2}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F6B4E] hover:bg-[#0B533C] disabled:opacity-50 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors whitespace-nowrap flex-1 sm:flex-initial"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menyiapkan...</span>
                  </>
                ) : (
                  <>
                    <span>Mulai Belajar</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Optional Attachment / YouTube Context Strip */}
          {showAttachment && (
            <div className="rounded-xl border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F1F5F9] flex items-center gap-1.5">
                  <FileCode2 className="w-3.5 h-3.5 text-[#0F6B4E] dark:text-[#10B981]" />
                  Lampirkan Kode, Ringkasan PDF, atau Tautan YouTube (Opsional)
                </span>
                <button
                  type="button"
                  onClick={() => setShowAttachment(false)}
                  className="text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
                  aria-label="Tutup panel lampiran"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={3}
                value={attachmentText}
                onChange={(e) => setAttachmentText(e.target.value)}
                placeholder="Tempelkan potongan kode C++/Python, catatan slide dosen, atau tautan YouTube kuliah di sini..."
                className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] px-3 py-2 text-xs font-mono text-[#0F172A] dark:text-[#F1F5F9] focus:border-[#0F6B4E] focus:outline-none"
              />
              <div className="flex items-center justify-between gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md,.cpp,.c,.h,.py,.js,.ts,.json,.csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] px-3 py-1.5 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#0F6B4E]"
                >
                  Pilih Berkas (.cpp, .py, .txt, .md)
                </button>
                {attachmentText && (
                  <button
                    type="button"
                    onClick={() => {
                      setAttachmentText('');
                      setAttachedFileName(null);
                    }}
                    className="text-xs text-[#475569] hover:text-red-600"
                  >
                    Bersihkan lampiran
                  </button>
                )}
              </div>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 px-4 py-2.5 text-sm text-red-700 dark:text-red-300"
            >
              {errorMessage}
            </div>
          )}
        </form>

        {/* Quick Topic Chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#475569] dark:text-[#94A3B8] mr-1">Topik cepat:</span>
          {QUICK_TOPIC_CHIPS.map((chip) => (
            <button
              key={chip.topicId}
              type="button"
              onClick={() => onOpenSeedTopic(chip.topicId)}
              className="rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#0E1116] px-3 py-1.5 text-xs font-medium text-[#0F172A] dark:text-[#E2E8F0] hover:border-[#0F6B4E] hover:text-[#0F6B4E] dark:hover:border-[#10B981] dark:hover:text-[#6EE7B7] transition-colors whitespace-nowrap"
            >
              {chip.label}
            </button>
          ))}
        </div>
      </section>

      {/* Core Semester Course Cards (3-Column Grid) */}
      <section aria-labelledby="core-courses-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h3
            id="core-courses-heading"
            className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]"
          >
            Mata Kuliah Inti Semester 1
          </h3>
          <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
            3 Mata Kuliah · Kurikulum Teknik Informatika
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {courses.map((course) => {
            const pct = Math.round((course.completedTopics / course.topicCount) * 100);
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => onOpenSeedTopic(course.defaultTopicId)}
                className="surface-card group rounded-xl p-5 text-left transition-all hover:border-[#0F6B4E] dark:hover:border-[#10B981] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116]">
                      {renderCourseIcon(course.iconKey)}
                    </div>
                    {course.wajibUas && (
                      <span className="rounded-md border border-[#C6922C]/30 bg-[#FEF9EC] dark:bg-[#C6922C]/15 px-2 py-0.5 text-[11px] font-semibold text-[#9A6E18] dark:text-[#E3B341] whitespace-nowrap">
                        Wajib UAS
                      </span>
                    )}
                  </div>

                  <p className="font-mono text-[11px] text-[#475569] dark:text-[#94A3B8] mb-1">
                    {course.code}
                  </p>
                  <h4 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9] group-hover:text-[#0F6B4E] dark:group-hover:text-[#6EE7B7] transition-colors mb-1.5">
                    {course.title}
                  </h4>
                  <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed mb-5">
                    {course.shortDesc}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E2E8F0] dark:border-[#262F3D] space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#475569] dark:text-[#94A3B8] font-mono tabular-nums">
                    <span>
                      {course.completedTopics}/{course.topicCount} Topik
                    </span>
                    <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0F6B4E] dark:bg-[#10B981]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Lanjutkan Belajar Checkpoint Strip */}
      <section aria-label="Lanjutkan belajar terakhir" className="surface-card rounded-xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
              <span className="font-semibold text-[#0F6B4E] dark:text-[#6EE7B7]">
                Lanjutkan Belajar
              </span>
              <span aria-hidden="true">·</span>
              <span>Progres tersimpan otomatis</span>
            </div>
            <p className="text-sm sm:text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              {checkpoint.courseTitle}: {checkpoint.topicTitle} — Sampai: {checkpoint.sectionLabel}{' '}
              <span className="font-mono text-[#0F6B4E] dark:text-[#6EE7B7] tabular-nums">
                · {checkpoint.progressPercent}%
              </span>
            </p>
            <div className="h-2 max-w-md rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0F6B4E] dark:bg-[#10B981] transition-all duration-700"
                style={{ width: `${checkpoint.progressPercent}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onResumeCheckpoint}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#0F6B4E] bg-[#0F6B4E]/8 dark:bg-[#10B981]/14 px-4 py-2.5 text-sm font-semibold text-[#0F6B4E] dark:text-[#6EE7B7] hover:bg-[#0F6B4E] hover:text-white dark:hover:bg-[#10B981] dark:hover:text-[#0E1116] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Lanjutkan Sesi →</span>
          </button>
        </div>
      </section>
    </div>
  );
};
