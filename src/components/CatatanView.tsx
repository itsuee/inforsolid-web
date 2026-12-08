import React, { useState } from 'react';
import { Pin, Plus, Search, Trash2 } from 'lucide-react';
import type { SemesterNote } from '../types/study';

interface CatatanViewProps {
  notes: SemesterNote[];
  onAddNote: (note: Omit<SemesterNote, 'id' | 'updatedAt'>) => Promise<void> | void;
  onTogglePin: (id: string) => Promise<void> | void;
  onDeleteNote: (id: string) => Promise<void> | void;
  syncError?: string | null;
}

const COURSE_OPTIONS = ['Semua', 'Dasar Pemrograman', 'Kalkulus & Aljabar', 'Sistem Digital'];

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
  const [course, setCourse] = useState('Dasar Pemrograman');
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
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 lg:px-8 space-y-6">
      {syncError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 px-4 py-2.5 text-xs text-red-700 dark:text-red-300"
        >
          {syncError}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#475569] dark:text-[#94A3B8] mb-1">
            Catatan Semester 1 · Tersinkron di Akun Google
          </p>
          <h2 className="text-2xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            Catatan Kuliah & Rumus Penting
          </h2>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] px-3 py-1.5">
          <Search className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
          <label htmlFor="notes-search" className="sr-only">
            Cari catatan
          </label>
          <input
            id="notes-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari catatan..."
            className="bg-transparent text-sm text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none w-44"
          />
        </div>
      </div>

      {/* Course Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        {COURSE_OPTIONS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setFilterCourse(c)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              filterCourse === c
                ? 'bg-[#0F6B4E] text-white'
                : 'border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* New Note Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-4 surface-card rounded-2xl p-5 space-y-3.5">
          <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            Tambah Catatan Baru
          </h3>
          <div>
            <label htmlFor="note-title" className="text-xs font-medium text-[#475569] dark:text-[#94A3B8] block mb-1">
              Judul Catatan
            </label>
            <input
              id="note-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Rumus Turunan Trigonometri"
              className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F1F5F9] focus:border-[#0F6B4E] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="note-course" className="text-xs font-medium text-[#475569] dark:text-[#94A3B8] block mb-1">
              Mata Kuliah
            </label>
            <select
              id="note-course"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F1F5F9] focus:border-[#0F6B4E] focus:outline-none"
            >
              {COURSE_OPTIONS.filter((c) => c !== 'Semua').map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="note-content" className="text-xs font-medium text-[#475569] dark:text-[#94A3B8] block mb-1">
              Isi Ringkasan
            </label>
            <textarea
              id="note-content"
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tulis inti materi, jebakan dosen, atau rumus..."
              className="w-full rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] px-3 py-2 text-sm text-[#0F172A] dark:text-[#F1F5F9] focus:border-[#0F6B4E] focus:outline-none"
            />
          </div>
          {formError && (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              {formError}
            </p>
          )}
          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F6B4E] hover:bg-[#0B533C] disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Catatan'}</span>
          </button>
        </form>

        {/* Notes Grid */}
        <div className="lg:col-span-8 space-y-3">
          {filtered.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center text-sm text-[#475569] dark:text-[#94A3B8]">
              Belum ada catatan yang sesuai filter. Tambahkan catatan baru di panel kiri.
            </div>
          ) : (
            filtered.map((note) => (
              <article
                key={note.id}
                className="surface-card rounded-xl p-5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#0F6B4E] dark:text-[#6EE7B7] mb-0.5">
                      {note.course}
                      {note.pinned ? ' · Disematkan' : ''}
                    </p>
                    <h4 className="text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                      {note.title}
                    </h4>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onTogglePin(note.id)}
                      aria-label={`Sematkan catatan '${note.title}'`}
                      className={`rounded-md p-1.5 border transition-colors ${
                        note.pinned
                          ? 'border-[#C6922C]/40 bg-[#FEF9EC] dark:bg-[#C6922C]/15 text-[#C6922C]'
                          : 'border-transparent text-[#475569] dark:text-[#94A3B8] hover:border-[#E2E8F0] dark:hover:border-[#262F3D]'
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(note.id)}
                      aria-label={`Hapus catatan '${note.title}'`}
                      className="rounded-md p-1.5 text-[#475569] dark:text-[#94A3B8] hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed whitespace-pre-wrap">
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
