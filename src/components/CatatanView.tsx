import React, { useState } from 'react';
import { NotebookPen, Pin, Plus, Search, Trash2, X } from 'lucide-react';
import type { SemesterNote } from '../types/study';
import { CORE_COURSES } from '../data/seedCourses';

interface CatatanViewProps {
  notes: SemesterNote[];
  onAddNote: (note: Omit<SemesterNote, 'id' | 'updatedAt'>) => Promise<void> | void;
  onTogglePin: (id: string) => Promise<void> | void;
  onDeleteNote: (id: string) => Promise<void> | void;
  syncError?: string | null;
}

const CONTENT_LIMIT = 4000;
const COURSE_OPTIONS = ['Semua', ...CORE_COURSES.map((course) => course.title)];

export const CatatanView: React.FC<CatatanViewProps> = ({
  notes,
  onAddNote,
  onTogglePin,
  onDeleteNote,
  syncError,
}) => {
  const [filterCourse, setFilterCourse] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState(CORE_COURSES[0]?.title ?? '');
  const [content, setContent] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setFormError('Judul dan isi catatan wajib diisi.');
      return;
    }
    setFormError(null);
    setSaving(true);
    try {
      await onAddNote({
        title: title.trim(),
        course,
        content: content.trim(),
        pinned: false,
      });
      setTitle('');
      setContent('');
    } finally {
      setSaving(false);
    }
  };

  const filtered = notes
    .filter((n) => (filterCourse === 'Semua' ? true : n.course === filterCourse))
    .filter((n) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.course.toLowerCase().includes(q)
      );
    })
    .sort(
      (a, b) =>
        Number(b.pinned) - Number(a.pinned) ||
        Date.parse(b.updatedAt || '') - Date.parse(a.updatedAt || '') ||
        0
    );

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 lg:px-8">
      {syncError && (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger-tint px-4 py-2.5 text-xs text-danger"
        >
          {syncError}
        </div>
      )}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Catatan Semester 1 · Tersinkron di Akun Google</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            Catatan Kuliah & Rumus Penting
          </h2>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-hairline bg-surface px-3 py-1.5 transition-colors focus-within:border-accent">
          <Search className="h-4 w-4 text-faint" aria-hidden="true" />
          <label htmlFor="notes-search" className="sr-only">
            Cari catatan
          </label>
          <input
            id="notes-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari catatan…"
            className="w-44 bg-transparent text-sm text-ink placeholder:text-faint focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Bersihkan pencarian catatan"
              className="text-faint transition-colors hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Course filter */}
      <div className="flex flex-wrap items-center gap-1.5">
        {COURSE_OPTIONS.map((c) => {
          const active = filterCourse === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => setFilterCourse(c)}
              aria-pressed={active}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'bg-accent-solid text-white'
                  : 'border border-hairline bg-surface text-muted hover:text-ink'
              }`}
            >
              {c}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* New note */}
        <form
          onSubmit={handleSubmit}
          className="surface-card space-y-3.5 rounded-2xl p-5 lg:col-span-4"
        >
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
            <NotebookPen className="h-4 w-4 text-accent" aria-hidden="true" />
            Tambah Catatan Baru
          </h3>
          <div>
            <label
              htmlFor="note-title"
              className="mb-1 block text-xs font-medium text-muted"
            >
              Judul Catatan
            </label>
            <input
              id="note-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Rumus Turunan Trigonometri"
              className="w-full rounded-lg border border-hairline bg-subtle px-3 py-2 text-sm text-ink transition-colors focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="note-course"
              className="mb-1 block text-xs font-medium text-muted"
            >
              Mata Kuliah
            </label>
            <select
              id="note-course"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className="w-full rounded-lg border border-hairline bg-subtle px-3 py-2 text-sm text-ink transition-colors focus:border-accent focus:outline-none"
            >
              {COURSE_OPTIONS.filter((c) => c !== 'Semua').map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label htmlFor="note-content" className="text-xs font-medium text-muted">
                Isi Ringkasan
              </label>
              <span className="font-mono text-[10.5px] tabular-nums text-faint">
                {content.length}/{CONTENT_LIMIT}
              </span>
            </div>
            <textarea
              id="note-content"
              rows={4}
              maxLength={CONTENT_LIMIT}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tulis inti materi, jebakan dosen, atau rumus…"
              className="w-full rounded-lg border border-hairline bg-subtle px-3 py-2 text-sm text-ink transition-colors focus:border-accent focus:outline-none"
            />
          </div>
          {formError && (
            <p role="alert" className="text-xs text-danger">
              {formError}
            </p>
          )}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-accent-solid px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-solid-hover disabled:opacity-60"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? 'Menyimpan…' : 'Simpan Catatan'}</span>
          </button>
        </form>

        {/* Notes */}
        <div className="space-y-3 lg:col-span-8">
          {filtered.length === 0 ? (
            <div className="surface-card flex flex-col items-center gap-2 rounded-2xl p-10 text-center">
              <NotebookPen className="h-7 w-7 text-faint" aria-hidden="true" />
              <p className="text-sm font-semibold text-ink">Belum ada catatan yang cocok</p>
              <p className="max-w-xs text-xs leading-relaxed text-muted">
                Ubah filter atau kata kunci pencarian, atau tambahkan catatan baru di panel
                kiri.
              </p>
            </div>
          ) : (
            filtered.map((note) => (
              <article key={note.id} className="surface-card space-y-2.5 rounded-xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="mb-0.5 flex items-center gap-1 text-xs font-medium text-accent-emphasis">
                      {note.pinned && <Pin className="h-3 w-3" aria-hidden="true" />}
                      {note.course}
                      {note.pinned ? ' · Disematkan' : ''}
                    </p>
                    <h4 className="text-base font-bold text-ink">{note.title}</h4>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onTogglePin(note.id)}
                      aria-label={`${note.pinned ? 'Lepas sematan' : 'Sematkan'} catatan '${note.title}'`}
                      aria-pressed={note.pinned}
                      className={`rounded-md border p-1.5 transition-colors ${
                        note.pinned
                          ? 'border-gold/40 bg-gold-tint text-gold'
                          : 'border-transparent text-muted hover:border-hairline'
                      }`}
                    >
                      <Pin className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(note.id)}
                      aria-label={`Hapus catatan '${note.title}'`}
                      className="rounded-md p-1.5 text-muted transition-colors hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted">
                  {note.content}
                </p>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
