import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import type { StudyTopicData } from '../../types/study';
import { MathRenderer } from '../MathRenderer';

interface PrediksiUasTabProps {
  prediksi: StudyTopicData['prediksiUas'];
}

const SMOOTH_1S = {
  duration: 1.0,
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
      return 'border-[#C6922C]/40 bg-[#FEF9EC] dark:bg-[#C6922C]/15 text-[#9A6E18] dark:text-[#E3B341]';
    }
    if (priority === 'Sering Jadi Jebakan') {
      return 'border-red-300 dark:border-red-800/60 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300';
    }
    return 'border-[#0F6B4E]/30 bg-[#0F6B4E]/8 dark:bg-[#10B981]/14 text-[#0F6B4E] dark:text-[#6EE7B7]';
  };

  return (
    <div className="space-y-6">
      {/* Kisi-Kisi Prioritas UAS */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
          Kisi-Kisi Prioritas UAS
        </h3>
        <div className="space-y-2.5">
          {prediksi.kisiKisi.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-xl border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] p-4 space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#475569] dark:text-[#94A3B8]">
                    0{idx + 1}.
                  </span>
                  <span className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                    {item.subtopic}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-xs text-[#475569] dark:text-[#94A3B8] tabular-nums">
                    Bobot ~{item.weightPercent}%
                  </span>
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${getPriorityClass(
                      item.priority
                    )}`}
                  >
                    {item.priority}
                  </span>
                </div>
              </div>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                {item.notes}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Jebakan Umum Dosen */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[#C6922C]" />
          <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            Jebakan Umum Dosen Saat Ujian
          </h3>
        </div>
        <div className="space-y-2.5">
          {prediksi.lecturerTraps.map((trap) => (
            <div
              key={trap.id}
              className="rounded-xl border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] p-4 space-y-2"
            >
              <p className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {trap.title}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg bg-red-50/70 dark:bg-red-950/25 border border-red-200/70 dark:border-red-900/40 p-2.5">
                  <span className="font-semibold text-red-700 dark:text-red-300 block mb-0.5">
                    Kesalahan Umum
                  </span>
                  <span className="text-[#475569] dark:text-[#CBD5E1]">{trap.wrongHabit}</span>
                </div>
                <div className="rounded-lg bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/70 dark:border-emerald-900/40 p-2.5">
                  <span className="font-semibold text-[#0F6B4E] dark:text-[#6EE7B7] block mb-0.5">
                    Cara Benar
                  </span>
                  <span className="text-[#0F172A] dark:text-[#F1F5F9]">{trap.correctApproach}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Simulasi Soal Prediksi UAS */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
          Simulasi Soal Prediksi UAS ({prediksi.simulationQuestions.length} Soal)
        </h3>
        <div className="space-y-3">
          {prediksi.simulationQuestions.map((q, idx) => {
            const isOpen = openQuestionIds.has(q.id);
            return (
              <div
                key={q.id}
                className="rounded-xl border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0F6B4E] dark:text-[#6EE7B7]">
                    Soal Prediksi {idx + 1} · {q.category}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleQuestion(q.id)}
                    aria-expanded={isOpen}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] px-2.5 py-1 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#0F6B4E] whitespace-nowrap"
                  >
                    <span>{isOpen ? 'Tutup Pembahasan' : 'Lihat Pembahasan'}</span>
                    {isOpen ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] leading-relaxed">
                  {q.question}
                </p>

                {q.questionLatex && (
                  <div className="rounded-lg bg-[#F8FAFC] dark:bg-[#0E1116] px-3 py-2 border border-[#E2E8F0] dark:border-[#262F3D]">
                    <MathRenderer latex={q.questionLatex} displayMode />
                  </div>
                )}

                {q.codeSnippet && (
                  <pre className="overflow-x-auto rounded-lg bg-[#111827] p-3 font-mono text-[13px] text-slate-100 border border-slate-800">
                    <code>{q.codeSnippet}</code>
                  </pre>
                )}

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={SMOOTH_1S}
                      className="rounded-xl border border-[#0F6B4E]/30 bg-[#0F6B4E]/5 dark:bg-[#10B981]/10 p-3.5 space-y-2"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F6B4E] dark:text-[#6EE7B7]">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Jawaban: {q.correctAnswer}</span>
                      </div>
                      {q.solutionLatex && (
                        <MathRenderer latex={q.solutionLatex} displayMode />
                      )}
                      <ol className="list-decimal list-inside space-y-1 text-xs text-[#475569] dark:text-[#CBD5E1]">
                        {q.solutionSteps.map((step, sIdx) => (
                          <li key={sIdx}>{step}</li>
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
