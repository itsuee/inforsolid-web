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
import type {
  CheckpointData,
  CourseCardData,
  CourseProgressStats,
} from '../types/study';
import { QUICK_TOPIC_CHIPS } from '../data/seedCourses';

interface HomeHubProps {
  courses: CourseCardData[];
  courseProgress: Record<string, CourseProgressStats>;
  checkpoint: CheckpointData;
  isGenerating: boolean;
  errorMessage: string | null;
  onStartTopicQuery: (query: string, attachmentText?: string) => void;
  onOpenSeedTopic: (topicId: string) => void;
  onResumeCheckpoint: () => void;
}

export const HomeHub: React.FC<HomeHubProps> = ({
  courses,
  courseProgress,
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

  const hasCheckpointProgress = checkpoint.progressPercent > 0;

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
    if (iconKey === 'code') return <Code2 className="h-5 w-5 text-accent" />;
    if (iconKey === 'calculus') return <Sigma className="h-5 w-5 text-accent" />;
    return <Binary className="h-5 w-5 text-accent" />;
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 lg:px-8 lg:py-10">
      {/* Command search */}
      <section className="surface-card rounded-2xl p-6 lg:p-8">
        <div className="mb-5 max-w-2xl">
          <p className="eyebrow">Universitas Muhammadiyah Surabaya · Teknik Informatika</p>
          <h2 className="mt-2 text-2xl font-bold leading-tight tracking-tight text-ink lg:text-[28px]">
            Mau pelajari mata kuliah apa hari ini?
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Ketik bab, algoritma, atau rumus. Materi akan disusun dengan penjelasan bertahap,
            contoh hitungan, dan prediksi UAS.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col items-stretch gap-2.5 rounded-xl border border-hairline bg-subtle p-2 transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/15 sm:flex-row sm:items-center">
            <div className="flex flex-1 items-center gap-2.5 px-2">
              <Search className="h-4 w-4 shrink-0 text-faint" aria-hidden="true" />
              <label htmlFor="topic-command-input" className="sr-only">
                Ketik bab materi, algoritma, bahasa pemrograman, atau rumus
              </label>
              <input
                id="topic-command-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Contoh: Pointer C++, Turunan Berantai, Gerbang NAND…"
                className="w-full bg-transparent py-2 text-[15px] text-ink placeholder:text-faint focus:outline-none"
              />
            </div>

            <div className="flex w-full shrink-0 flex-wrap items-center justify-end gap-2 sm:w-auto">
              <button
                type="button"
                onClick={() => setShowAttachment((s) => !s)}
                aria-expanded={showAttachment}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium transition-colors sm:flex-initial ${
                  showAttachment || attachedFileName
                    ? 'border-accent bg-accent-soft text-accent'
                    : 'border-hairline bg-surface text-muted hover:text-ink'
                }`}
              >
                <Paperclip className="h-3.5 w-3.5 shrink-0" />
                <span className="max-w-[140px] truncate">
                  {attachedFileName ? attachedFileName : 'PDF / Code / YouTube'}
                </span>
              </button>

              <button
                type="submit"
                disabled={isGenerating || query.trim().length < 2}
                className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-accent-solid px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-solid-hover disabled:opacity-50 sm:flex-initial sm:text-sm"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Menyiapkan…</span>
                  </>
                ) : (
                  <>
                    <span>Mulai Belajar</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </div>

          {showAttachment && (
            <div className="space-y-3 rounded-xl border border-hairline bg-subtle p-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <FileCode2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  Lampirkan Kode, Ringkasan PDF, atau Tautan YouTube (Opsional)
                </span>
                <button
                  type="button"
                  onClick={() => setShowAttachment(false)}
                  className="text-muted transition-colors hover:text-ink"
                  aria-label="Tutup panel lampiran"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <textarea
                rows={3}
                value={attachmentText}
                onChange={(e) => setAttachmentText(e.target.value)}
                placeholder="Tempelkan potongan kode C++/Python, catatan slide dosen, atau tautan YouTube kuliah di sini…"
                className="w-full rounded-lg border border-hairline bg-surface px-3 py-2 font-mono text-xs text-ink transition-colors focus:border-accent focus:outline-none"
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
                  className="rounded-lg border border-hairline bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent"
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
                    className="text-xs text-muted transition-colors hover:text-danger"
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
              className="rounded-lg border border-danger/30 bg-danger-tint px-4 py-2.5 text-sm text-danger"
            >
              {errorMessage}
            </div>
          )}
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs text-faint">Topik cepat:</span>
          {QUICK_TOPIC_CHIPS.map((chip) => (
            <button
              key={chip.topicId}
              type="button"
              onClick={() => onOpenSeedTopic(chip.topicId)}
              className="whitespace-nowrap rounded-lg border border-hairline bg-surface px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-accent"
            >
              {chip.label}
            </button>
          ))}
        </div>
      </section>

      {/* Courses */}
      <section aria-labelledby="core-courses-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h3 id="core-courses-heading" className="text-base font-bold text-ink">
            Mata Kuliah Inti Semester 1
          </h3>
          <span className="text-xs text-faint">
            {courses.length} Mata Kuliah · Kurikulum Teknik Informatika
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const stats = courseProgress[course.id];
            const pct = stats?.percent ?? 0;
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => onOpenSeedTopic(course.defaultTopicId)}
                className="surface-card group flex flex-col justify-between rounded-xl p-5 text-left transition-colors hover:border-accent"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-hairline bg-subtle">
                      {renderCourseIcon(course.iconKey)}
                    </div>
                    {course.wajibUas && (
                      <span className="whitespace-nowrap rounded-md border border-gold/30 bg-gold-tint px-2 py-0.5 text-[11px] font-semibold text-gold">
                        Wajib UAS
                      </span>
                    )}
                  </div>

                  <p className="mb-1 font-mono text-[11px] text-faint">{course.code}</p>
                  <h4 className="mb-1.5 text-base font-bold text-ink transition-colors group-hover:text-accent">
                    {course.title}
                  </h4>
                  <p className="mb-5 text-sm leading-relaxed text-muted">{course.shortDesc}</p>
                </div>

                <div className="space-y-2 border-t border-hairline pt-3">
                  <div className="flex items-center justify-between font-mono text-xs tabular-nums text-muted">
                    <span>
                      {stats ? `${stats.masteredCards}/${stats.totalCards} Kartu` : 'Belum ada kartu'}
                    </span>
                    <span className="font-semibold text-ink">{pct}%</span>
                  </div>
                  <div
                    className="h-1.5 w-full overflow-hidden rounded-full bg-inset"
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Progres ${course.title}`}
                  >
                    <div
                      className="h-full rounded-full bg-accent transition-[width] duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="font-mono text-[10.5px] tabular-nums text-faint">
                    {stats?.topicCount ?? 0} topik tersedia
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Continue learning */}
      <section aria-label="Lanjutkan belajar terakhir" className="surface-card rounded-xl p-5">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
              <span className="font-semibold text-accent">
                {hasCheckpointProgress ? 'Lanjutkan Belajar' : 'Belum Ada Progres Tersimpan'}
              </span>
              <span aria-hidden="true">·</span>
              <span>Progres tersimpan otomatis</span>
            </div>
            <p className="text-sm font-semibold text-ink sm:text-base">
              {checkpoint.courseTitle}: {checkpoint.topicTitle}
              {hasCheckpointProgress ? (
                <>
                  {' '}— Sampai: {checkpoint.sectionLabel}{' '}
                  <span className="font-mono tabular-nums text-accent">
                    · {checkpoint.progressPercent}%
                  </span>
                </>
              ) : (
                <span className="font-normal text-muted"> · mulai dari ringkasan materi</span>
              )}
            </p>
            <div
              className="h-2 max-w-md overflow-hidden rounded-full bg-inset"
              role="progressbar"
              aria-valuenow={checkpoint.progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progres checkpoint belajar terakhir"
            >
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-500"
                style={{ width: `${checkpoint.progressPercent}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onResumeCheckpoint}
            className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-accent bg-accent-soft px-4 py-2.5 text-sm font-semibold text-accent transition-colors hover:bg-accent hover:text-white"
          >
            <span>{hasCheckpointProgress ? 'Lanjutkan Sesi' : 'Mulai Belajar'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
};
