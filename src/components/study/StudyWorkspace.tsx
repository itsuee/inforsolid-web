import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Calculator,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type {
  CalculationExample,
  ModeFilter,
  StudyLeftTab,
  StudyTopicData,
  StudioRightTab,
} from '../../types/study';
import { MathRenderer } from '../MathRenderer';
import { ConceptMapTree } from './ConceptMapTree';
import { PrediksiUasTab } from './PrediksiUasTab';
import { LatihanHafalanTab } from './LatihanHafalanTab';
import { CodeTraceStudio } from './CodeTraceStudio';
import { DiagramAnimasiPanel } from './DiagramAnimasiPanel';

interface StudyWorkspaceProps {
  topic: StudyTopicData;
  modeFilter: ModeFilter;
  masteredCardIds: string[];
  onBackHome: () => void;
  onUpdateCheckpointSection: (sectionLabel: string) => void;
  onQuizProgress: (correct: number, total: number) => void;
  onMarkCardStatus: (cardId: string, mastered: boolean) => void;
}

const LEFT_TABS: Array<{ id: StudyLeftTab; label: string }> = [
  { id: 'ringkasan', label: 'Ringkasan & Hitungan' },
  { id: 'peta_konsep', label: 'Peta Konsep' },
  { id: 'prediksi_uas', label: 'Prediksi UAS' },
  { id: 'latihan', label: 'Latihan & Hafalan' },
];

const RIGHT_TABS: Array<{ id: StudioRightTab; label: string }> = [
  { id: 'code_trace', label: 'Code & Trace Studio' },
  { id: 'diagram', label: 'Diagram & Animasi' },
];

const GLIDE_1S = {
  type: 'tween' as const,
  duration: 0.28,
  ease: [0.16, 1, 0.3, 1] as const,
};

const VIEW_1S = {
  duration: 0.35,
  ease: [0.16, 1, 0.3, 1] as const,
};

export const StudyWorkspace: React.FC<StudyWorkspaceProps> = ({
  topic,
  modeFilter,
  masteredCardIds,
  onBackHome,
  onUpdateCheckpointSection,
  onQuizProgress,
  onMarkCardStatus,
}) => {
  const [leftTab, setLeftTab] = useState<StudyLeftTab>('ringkasan');
  const [rightTab, setRightTab] = useState<StudioRightTab>('code_trace');
  const [simplerMode, setSimplerMode] = useState(false);
  const [examples, setExamples] = useState<CalculationExample[]>(topic.calculationExamples);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreError, setMoreError] = useState<string | null>(null);

  useEffect(() => {
    setExamples(topic.calculationExamples);
    setSimplerMode(false);
    setMoreError(null);
  }, [topic]);

  // Sync top modeFilter pill selection with matching workspace tab
  useEffect(() => {
    if (modeFilter === 'prediksi_uas') {
      setLeftTab('prediksi_uas');
    } else if (modeFilter === 'konsep' || modeFilter === 'hitungan_kode') {
      setLeftTab('ringkasan');
    }
  }, [modeFilter]);

  const handleSelectLeftTab = (tab: StudyLeftTab) => {
    setLeftTab(tab);
    const meta = LEFT_TABS.find((item) => item.id === tab);
    if (meta) onUpdateCheckpointSection(meta.label);
  };

  const handleLoadMoreExamples = async () => {
    setLoadingMore(true);
    setMoreError(null);
    try {
      const res = await fetch('/api/study/more-examples', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicTitle: topic.title,
          existingTitles: examples.map((e) => e.title),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal membuat contoh soal tambahan.');
      }
      if (Array.isArray(data.examples) && data.examples.length > 0) {
        setExamples((prev) => [...prev, ...data.examples]);
      }
    } catch (err) {
      setMoreError(err instanceof Error ? err.message : 'Gagal memuat contoh hitungan lain.');
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-6 lg:px-8 space-y-6">
      {/* Workspace Header & Breadcrumb */}
      <div className="flex flex-col gap-3 border-b border-hairline pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <button
            type="button"
            onClick={onBackHome}
            className="group mb-1 inline-flex items-center gap-1.5 text-xs font-semibold text-accent-emphasis transition-colors hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span>Kembali ke Beranda</span>
          </button>
          <p className="font-mono text-[11px] uppercase tracking-wide text-faint">
            {topic.courseName}
          </p>
          <h2 className="text-xl font-bold tracking-tight text-ink lg:text-2xl">
            {topic.title}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-muted">{topic.subtitle}</p>
        </div>
      </div>

      {/* 2-Column Split Workspace: 60% Left (7 cols) / 40% Right (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (60%) */}
        <section className="lg:col-span-7 surface-card rounded-2xl p-5 lg:p-6 space-y-6">
          {/* 4 Clean Pill Tabs */}
          <div
            role="tablist"
            aria-label="Bagian materi belajar"
            className="flex items-center gap-1 overflow-x-auto rounded-xl bg-subtle p-1 border border-hairline"
          >
            {LEFT_TABS.map((tab) => {
              const active = leftTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectLeftTab(tab.id)}
                  className={`relative rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-ink'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="studyLeftTabPill"
                      transition={GLIDE_1S}
                      className="absolute inset-0 rounded-lg bg-surface border border-hairline dark:border-strong shadow-xs"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {leftTab === 'ringkasan' && (
              <motion.div
                key="tab-ringkasan"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={VIEW_1S}
                className="space-y-6"
              >
                {/* Everyday Analogy */}
                <div className="rounded-xl border border-hairline bg-subtle p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-ink">
                      Analogi Sehari-hari
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSimplerMode((s) => !s)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-accent/30 bg-surface px-3 py-1 text-xs font-semibold text-accent-emphasis hover:border-accent transition-colors whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>
                        {simplerMode ? 'Tampilkan Analogi Lengkap' : 'Jelaskan Lebih Sederhana Lagi'}
                      </span>
                    </button>
                  </div>
                  <p className="text-[15.5px] text-ink leading-[1.68]">
                    {simplerMode ? topic.simplerExplanation : topic.everydayAnalogy}
                  </p>
                </div>

                {/* Formal Definition & Key Takeaways */}
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-ink">
                    Definisi Formal & Poin Inti
                  </h3>
                  <p className="text-[15.5px] text-muted leading-[1.68]">
                    {topic.formalDefinition}
                  </p>
                  <ul className="space-y-2 pt-1">
                    {topic.keyTakeaways.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-ink"
                      >
                        <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-1" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Tiered Step-by-Step STEM Calculation Guide */}
                {examples.length > 0 && (
                  <div className="space-y-4 pt-4 border-t border-hairline">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Calculator className="w-4 h-4 text-accent" />
                        <h3 className="text-base font-bold text-ink">
                          Contoh Soal & Cara Hitung
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={handleLoadMoreExamples}
                        disabled={loadingMore}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-subtle px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent disabled:opacity-50 whitespace-nowrap"
                      >
                        {loadingMore ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <RefreshCw className="w-3.5 h-3.5 text-accent" />
                        )}
                        <span>Beri Contoh Soal Hitungan Lain</span>
                      </button>
                    </div>

                    {moreError && (
                      <p role="alert" className="text-xs text-danger">
                        {moreError}
                      </p>
                    )}

                    <div className="space-y-5">
                      {examples.map((ex) => (
                        <article
                          key={ex.id}
                          className="rounded-xl border border-hairline bg-surface p-5 space-y-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="text-sm font-bold text-ink">
                              {ex.title}
                            </h4>
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
                                ex.level === 'Level UAS'
                                  ? 'border-gold/40 bg-gold-tint text-gold'
                                  : 'border-accent/30 bg-accent-soft text-accent-emphasis'
                              }`}
                            >
                              {ex.level}
                            </span>
                          </div>

                          {/* Soal */}
                          <div className="space-y-2">
                            <p className="text-xs font-semibold text-muted">
                              Soal
                            </p>
                            <p className="text-sm text-ink">{ex.soal}</p>
                            {ex.soalLatex && (
                              <div className="rounded-lg bg-subtle px-3 py-2 border border-hairline">
                                <MathRenderer latex={ex.soalLatex} displayMode />
                              </div>
                            )}
                          </div>

                          {/* Diketahui & Ditanya */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div className="rounded-lg bg-subtle border border-hairline p-3">
                              <span className="font-semibold text-muted block mb-1">
                                Diketahui
                              </span>
                              <ul className="space-y-0.5 text-ink">
                                {ex.diketahui.map((d, i) => (
                                  <li key={i}>• {d}</li>
                                ))}
                              </ul>
                            </div>
                            <div className="rounded-lg bg-subtle border border-hairline p-3">
                              <span className="font-semibold text-muted block mb-1">
                                Ditanya
                              </span>
                              <p className="text-ink">{ex.ditanya}</p>
                            </div>
                          </div>

                          {/* Rumus / Hukum yang Dipakai */}
                          <div className="rounded-lg bg-subtle border border-hairline p-3 space-y-1.5">
                            <span className="text-xs font-semibold text-muted block">
                              Rumus / Hukum yang Dipakai
                            </span>
                            <p className="text-xs font-medium text-ink">
                              {ex.rumusDipakai}
                            </p>
                            {ex.rumusLatex && (
                              <MathRenderer latex={ex.rumusLatex} displayMode />
                            )}
                          </div>

                          {/* Cara Hitung Langkah demi Langkah */}
                          <div className="space-y-2.5">
                            <span className="text-xs font-semibold text-muted block">
                              Cara Hitung Langkah demi Langkah
                            </span>
                            {ex.langkah.map((step) => (
                              <div
                                key={step.stepNumber}
                                className="rounded-lg border border-hairline p-3 space-y-1.5"
                              >
                                <div className="flex items-center gap-2">
                                  <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-accent/10 font-mono text-[11px] font-bold text-accent-emphasis">
                                    {step.stepNumber}
                                  </span>
                                  <span className="text-xs font-bold text-ink">
                                    {step.title}
                                  </span>
                                </div>
                                {step.formulaLatex && (
                                  <div className="rounded bg-subtle px-2.5 py-1.5">
                                    <MathRenderer latex={step.formulaLatex} displayMode />
                                  </div>
                                )}
                                <p className="text-xs text-muted leading-relaxed">
                                  {step.explanation}
                                </p>
                              </div>
                            ))}
                          </div>

                          {/* Boxed Final Answer */}
                          <div className="rounded-xl border border-accent bg-accent-soft p-3.5 space-y-1">
                            <span className="text-[11px] font-bold text-accent-emphasis">
                              Jawaban Akhir
                            </span>
                            <p className="text-sm font-bold text-ink">
                              {ex.jawabanAkhir}
                            </p>
                            {ex.jawabanLatex && (
                              <MathRenderer latex={ex.jawabanLatex} displayMode />
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {leftTab === 'peta_konsep' && (
              <motion.div
                key="tab-peta"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={VIEW_1S}
              >
                <ConceptMapTree
                  root={topic.conceptMap}
                  onSelectNodeCheckpoint={(nodeTitle) =>
                    onUpdateCheckpointSection(`Peta Konsep: ${nodeTitle}`)
                  }
                />
              </motion.div>
            )}

            {leftTab === 'prediksi_uas' && (
              <motion.div
                key="tab-prediksi"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={VIEW_1S}
              >
                <PrediksiUasTab prediksi={topic.prediksiUas} />
              </motion.div>
            )}

            {leftTab === 'latihan' && (
              <motion.div
                key="tab-latihan"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={VIEW_1S}
              >
                <LatihanHafalanTab
                  flashcards={topic.flashcards}
                  quiz={topic.quiz}
                  masteredCardIds={masteredCardIds}
                  onMarkCardStatus={onMarkCardStatus}
                  onQuizProgress={onQuizProgress}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* RIGHT COLUMN (40%): Code & Trace Studio / Diagram & Animasi */}
        <aside className="lg:col-span-5 surface-card rounded-2xl p-5 space-y-5 lg:sticky lg:top-20">
          <div
            role="tablist"
            aria-label="Studio ngoding dan visualisasi"
            className="grid grid-cols-2 gap-1 rounded-xl bg-subtle p-1 border border-hairline"
          >
            {RIGHT_TABS.map((tab) => {
              const active = rightTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setRightTab(tab.id)}
                  className={`relative rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'text-ink'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="studioRightTabPill"
                      transition={GLIDE_1S}
                      className="absolute inset-0 rounded-lg bg-surface border border-hairline dark:border-strong shadow-xs"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {rightTab === 'code_trace' ? (
              <motion.div
                key="right-code"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={VIEW_1S}
              >
                <CodeTraceStudio topicTitle={topic.title} codeStudio={topic.codeStudio} />
              </motion.div>
            ) : (
              <motion.div
                key="right-diagram"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={VIEW_1S}
              >
                <DiagramAnimasiPanel diagramStudio={topic.diagramStudio} />
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>
    </div>
  );
};
