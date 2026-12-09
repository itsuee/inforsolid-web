import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronUp, Lightbulb } from 'lucide-react';
import type { StudyTopicData } from '../../types/study';
import { FormulaDisplay, MathRenderer, RichMathText } from '../MathRenderer';

interface PrediksiUasTabProps {
  prediksi: StudyTopicData['prediksiUas'];
}

const SMOOTH = {
  duration: 0.35,
  ease: [0.16, 1, 0.3, 1] as const,
};

export const PrediksiUasTab: React.FC<PrediksiUasTabProps> = ({ prediksi }) => {
  const [openQuestionIds, setOpenQuestionIds] = useState<Set<string>>(() => new Set());

  const toggleQuestion = (id: string) => {
    setOpenQuestionIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const getPriorityClass = (priority: string) => {
    if (priority === 'Wajib Keluar') {
      return 'border-gold/30 bg-gold-tint text-gold';
    }
    if (priority === 'Sering Jadi Jebakan') {
      return 'border-danger/30 bg-danger-tint text-danger';
    }
    return 'border-accent/25 bg-accent-soft text-accent-emphasis';
  };

  const kisiKisi = prediksi?.kisiKisi ?? [];
  const lecturerTraps = prediksi?.lecturerTraps ?? [];
  const simulationQuestions = prediksi?.simulationQuestions ?? [];

  return (
    <div className="space-y-6">
      {/* Kisi-kisi prioritas */}
      <section className="space-y-3">
        <div className="flex items-end justify-between gap-2">
          <h3 className="text-sm font-bold text-ink">Kisi-Kisi Prioritas UAS</h3>
          <span className="font-mono text-[11px] tabular-nums text-faint">
            {kisiKisi.length} butir
          </span>
        </div>
        <div className="space-y-2.5">
          {kisiKisi.map((item, idx) => (
            <div
              key={item.id}
              className="space-y-2 rounded-xl border border-hairline bg-subtle p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-faint">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm font-bold text-ink">
                    <RichMathText text={item.subtopic} />
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="font-mono text-xs tabular-nums text-muted">
                    Bobot ~{item.weightPercent}%
                  </span>
                  <span
                    className={`whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-semibold ${getPriorityClass(
                      item.priority
                    )}`}
                  >
                    {item.priority}
                  </span>
                </div>
              </div>
              <div
                className="h-1 w-full overflow-hidden rounded-full bg-inset"
                role="img"
                aria-label={`Bobot estimasi ${item.weightPercent} persen`}
              >
                <div
                  className="h-full rounded-full bg-accent/60"
                  style={{ width: `${Math.max(0, Math.min(100, item.weightPercent))}%` }}
                />
              </div>
              <p className="text-xs leading-relaxed text-muted">
                <RichMathText text={item.notes} />
              </p>

              {(item.coreMaterial?.length || item.keyFormula || item.memoryHook) && (
                <div className="space-y-2.5 border-t border-hairline pt-2.5">
                  {item.coreMaterial && item.coreMaterial.length > 0 && (
                    <ul className="space-y-1.5 text-xs leading-relaxed text-ink">
                      {item.coreMaterial.map((point, pIdx) => (
                        <li key={pIdx} className="flex items-start gap-2">
                          <span
                            className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                            aria-hidden="true"
                          />
                          <span>
                            <RichMathText text={point} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {item.keyFormula && <FormulaDisplay formula={item.keyFormula} />}

                  {item.memoryHook && (
                    <div className="flex items-start gap-2 rounded-lg border border-gold/25 bg-gold-tint px-3 py-2 text-xs leading-relaxed text-ink">
                      <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
                      <span>
                        <strong className="font-semibold text-gold">Ingat cepat:</strong>{' '}
                        <RichMathText text={item.memoryHook} />
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Jebakan dosen */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-gold" aria-hidden="true" />
          <h3 className="text-sm font-bold text-ink">Jebakan Umum Dosen Saat Ujian</h3>
        </div>
        <div className="space-y-2.5">
          {lecturerTraps.map((trap) => (
            <div
              key={trap.id}
              className="space-y-2 rounded-xl border border-hairline bg-surface p-4"
            >
              <p className="text-sm font-bold text-ink">
                <RichMathText text={trap.title} />
              </p>
              <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                <div className="rounded-lg border border-danger/25 bg-danger-tint p-2.5">
                  <span className="mb-0.5 block font-semibold text-danger">
                    Kesalahan Umum
                  </span>
                  <span className="leading-relaxed text-muted">
                    <RichMathText text={trap.wrongHabit} />
                  </span>
                </div>
                <div className="rounded-lg border border-accent/25 bg-accent-soft p-2.5">
                  <span className="mb-0.5 block font-semibold text-accent-emphasis">
                    Cara Benar
                  </span>
                  <span className="leading-relaxed text-ink">
                    <RichMathText text={trap.correctApproach} />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Simulasi soal */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-ink">
          Simulasi Soal Prediksi UAS ({simulationQuestions.length} Soal)
        </h3>
        <div className="space-y-3">
          {simulationQuestions.map((q, idx) => {
            const isOpen = openQuestionIds.has(q.id);
            return (
              <div
                key={q.id}
                className="space-y-3 rounded-xl border border-hairline bg-surface p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-accent-emphasis">
                    Soal Prediksi {idx + 1} · {q.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleQuestion(q.id)}
                    aria-expanded={isOpen}
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-hairline bg-subtle px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:border-accent"
                  >
                    <span>{isOpen ? 'Tutup Pembahasan' : 'Lihat Pembahasan'}</span>
                    {isOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                <p className="text-sm font-medium leading-relaxed text-ink">
                  <RichMathText text={q.question} />
                </p>

                {q.questionLatex && (
                  <div className="rounded-lg border border-hairline bg-subtle px-3 py-2">
                    <MathRenderer latex={q.questionLatex} displayMode />
                  </div>
                )}

                {q.codeSnippet && (
                  <pre className="code-window overflow-x-auto rounded-lg p-3 font-mono text-[13px] leading-relaxed">
                    <code>{q.codeSnippet}</code>
                  </pre>
                )}

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={SMOOTH}
                      className="space-y-2 rounded-xl border border-accent/25 bg-accent-soft p-3.5"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold text-accent-emphasis">
                        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>
                          Jawaban: <RichMathText text={q.correctAnswer} />
                        </span>
                      </div>
                      {q.solutionLatex && <MathRenderer latex={q.solutionLatex} displayMode />}
                      <ol className="list-inside list-decimal space-y-1 text-xs leading-relaxed text-muted">
                        {(q.solutionSteps ?? []).map((step, sIdx) => (
                          <li key={sIdx}>
                            <RichMathText text={step} />
                          </li>
                        ))}
                      </ol>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
