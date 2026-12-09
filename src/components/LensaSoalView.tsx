import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import { MathRenderer, RichMathText } from './MathRenderer';
import { postApiJson } from '../utils/apiClient';

interface LensaSolution {
  detectedTopic: string;
  problemSummary: string;
  diketahui: string[];
  ditanya: string;
  rumusDipakai: string;
  rumusLatex?: string;
  langkah: Array<{
    stepNumber: number;
    title: string;
    formulaLatex?: string;
    explanation: string;
  }>;
  jawabanAkhir: string;
  jawabanLatex?: string;
  commonMistakeWarning: string;
}

const SAMPLE_QUESTIONS = [
  {
    label: 'Turunan Aturan Rantai',
    text: 'Tentukan turunan pertama dari f(x) = (4x^2 - 3x + 5)^4 dan hitung nilainya pada x = 1.',
  },
  {
    label: 'Aljabar Boolean De Morgan',
    text: 'Sederhanakan fungsi logika F(A,B,C) = ((A . B)\' + C)\' + A . C\' memakai hukum De Morgan.',
  },
  {
    label: 'Tracing Pointer C++',
    text: 'int a = 5, b = 8; int *p = &a; *p = b + 2; b = *p - 3; Berapa nilai akhir a dan b?',
  },
];

export const LensaSoalView: React.FC = () => {
  const [questionText, setQuestionText] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [solution, setSolution] = useState<LensaSolution | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const solveAbortRef = useRef<AbortController | null>(null);

  React.useEffect(() => {
    return () => {
      solveAbortRef.current?.abort();
    };
  }, []);

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      setImagePreview(dataUrl);
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx !== -1) {
        setImageBase64(dataUrl.slice(commaIdx + 1));
        setMimeType(file.type || 'image/png');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSolve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (!questionText.trim() && !imageBase64) {
      setError('Unggah foto soal atau tulis teks soal terlebih dahulu.');
      return;
    }
    solveAbortRef.current?.abort();
    const controller = new AbortController();
    solveAbortRef.current = controller;

    setLoading(true);
    setError(null);
    try {
      const data = await postApiJson<LensaSolution>(
        '/api/lensa/solve',
        {
          questionText: questionText.trim() || undefined,
          imageBase64: imageBase64 || undefined,
          mimeType: mimeType || undefined,
        },
        { signal: controller.signal, timeoutMs: 45000, retries: 1 }
      );
      if (controller.signal.aborted) return;
      setSolution(data);
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat menganalisa soal.');
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 lg:px-8 space-y-6">
      <div>
        <p className="text-xs font-medium text-muted mb-1">
          Lensa Soal · Pemecah Soal Foto & Teks
        </p>
        <h2 className="text-2xl font-bold text-ink">
          Analisa Soal Matematika, Logika & Kode
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Form */}
        <form onSubmit={handleSolve} className="lg:col-span-5 surface-card rounded-2xl p-5 space-y-4">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-ink block">
              1. Foto / Tangkapan Layar Soal (Opsional)
            </span>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImagePick}
              className="hidden"
            />
            {!imagePreview ? (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full rounded-xl border border-dashed border-strong bg-subtle px-4 py-7 flex flex-col items-center justify-center gap-2 text-center hover:border-accent transition-colors"
              >
                <Upload className="w-5 h-5 text-accent" />
                <span className="text-sm font-medium text-ink">
                  Pilih gambar soal (PNG, JPG, WEBP)
                </span>
                <span className="text-xs text-muted">
                  Cocok untuk foto papan tulis, PDF tugas, atau K-Map
                </span>
              </button>
            ) : (
              <div className="relative rounded-xl border border-hairline overflow-hidden bg-slate-900">
                <img
                  src={imagePreview}
                  alt="Pratinjau foto soal yang diunggah"
                  className="max-h-56 w-full object-contain"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImagePreview(null);
                    setImageBase64(null);
                    setMimeType(null);
                  }}
                  aria-label="Hapus foto soal"
                  className="absolute top-2 right-2 rounded-lg bg-slate-950/80 p-1.5 text-white hover:bg-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="lensa-text-input"
              className="text-xs font-semibold text-ink block"
            >
              2. Atau Ketik / Tempel Teks Soal
            </label>
            <textarea
              id="lensa-text-input"
              rows={4}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Contoh: Hitung turunan dari f(x) = (3x^2 - 1)^4 atau tempel potongan kode C++..."
              className="w-full rounded-xl border border-hairline bg-subtle p-3 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_QUESTIONS.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => setQuestionText(sample.text)}
                className="rounded-md border border-hairline bg-subtle px-2.5 py-1 text-[11px] font-medium text-muted hover:text-accent hover:border-accent"
              >
                {sample.label}
              </button>
            ))}
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs text-red-700 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-accent-solid hover:bg-accent-solid-hover disabled:opacity-50 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menganalisa Langkah Penyelesaian...</span>
              </>
            ) : (
              <>
                <Camera className="w-4 h-4" />
                <span>Analisa & Pecahkan Soal</span>
              </>
            )}
          </button>
        </form>

        {/* Solution Panel */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {solution ? (
              <motion.div
                key={solution.detectedTopic + solution.jawabanAkhir}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
                className="surface-card rounded-2xl p-6 space-y-5"
              >
                <div className="border-b border-hairline pb-4">
                  <p className="text-xs font-semibold text-accent-emphasis mb-1">
                    {solution.detectedTopic}
                  </p>
                  <p className="text-base font-bold text-ink">
                    <RichMathText text={solution.problemSummary} />
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="rounded-xl border border-hairline bg-subtle p-3.5">
                    <p className="text-xs font-semibold text-muted mb-1.5">
                      Diketahui
                    </p>
                    <ul className="space-y-1 text-ink">
                      {(solution.diketahui ?? []).map((d, idx) => (
                        <li key={idx}>
                          • <RichMathText text={d} />
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-hairline bg-subtle p-3.5">
                    <p className="text-xs font-semibold text-muted mb-1.5">
                      Ditanya
                    </p>
                    <p className="text-ink">
                      <RichMathText text={solution.ditanya} />
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-hairline bg-subtle p-4 space-y-2">
                  <p className="text-xs font-semibold text-muted">
                    Rumus / Hukum yang Dipakai
                  </p>
                  <p className="text-sm font-medium text-ink">
                    <RichMathText text={solution.rumusDipakai} />
                  </p>
                  {solution.rumusLatex && (
                    <div className="pt-1">
                      <MathRenderer latex={solution.rumusLatex} displayMode />
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-ink">
                    Cara Hitung Langkah demi Langkah
                  </h3>
                  {(solution.langkah ?? []).map((step) => (
                    <div
                      key={step.stepNumber}
                      className="rounded-xl border border-hairline p-4 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-accent/10 font-mono text-xs font-bold text-accent-emphasis">
                          {step.stepNumber}
                        </span>
                        <span className="text-sm font-semibold text-ink">
                          <RichMathText text={step.title} />
                        </span>
                      </div>
                      {step.formulaLatex && (
                        <div className="rounded-lg bg-subtle px-3 py-2">
                          <MathRenderer latex={step.formulaLatex} displayMode />
                        </div>
                      )}
                      <p className="text-sm leading-relaxed text-muted">
                        <RichMathText text={step.explanation} />
                      </p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-accent bg-accent-soft p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-accent-emphasis">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Jawaban Akhir</span>
                  </div>
                  <p className="text-base font-bold text-ink">
                    <RichMathText text={solution.jawabanAkhir} />
                  </p>
                  {solution.jawabanLatex && (
                    <MathRenderer latex={solution.jawabanLatex} displayMode />
                  )}
                </div>

                <div className="rounded-xl border border-gold/35 bg-gold-tint p-3.5 flex items-start gap-2.5 text-xs text-gold">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-gold" />
                  <div>
                    <span className="font-semibold block mb-0.5">Jebakan yang Perlu Dihindari</span>
                    <span>
                      <RichMathText text={solution.commonMistakeWarning} />
                    </span>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="surface-card rounded-2xl p-8 text-center space-y-2">
                <Camera className="w-8 h-8 mx-auto text-accent opacity-80" />
                <h3 className="text-base font-bold text-ink">
                  Siap Membedah Soal Langkah demi Langkah
                </h3>
                <p className="text-sm text-muted max-w-md mx-auto">
                  Unggah foto soal kuliah atau pilih contoh cepat di sebelah kiri untuk melihat rumus KaTeX dan penjelasan langkah per langkah.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
