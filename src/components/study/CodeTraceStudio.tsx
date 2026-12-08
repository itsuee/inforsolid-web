import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bug,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { CodeLanguage, StudyTopicData } from '../../types/study';
import { clampTraceStep } from '../../utils/studyLogic';
import { checkChallengeAnswer, runJsInSandbox, type SandboxResult } from '../../utils/codeSandbox';

interface CodeTraceStudioProps {
  topicTitle: string;
  codeStudio: StudyTopicData['codeStudio'];
}

const LANGUAGES: Array<{ id: CodeLanguage; label: string }> = [
  { id: 'cpp', label: 'C++' },
  { id: 'python', label: 'Python' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'pseudocode', label: 'Pseudocode' },
];

const SMOOTH_1S = {
  duration: 1.0,
  ease: [0.16, 1, 0.3, 1] as const,
};

function highlightTokens(line: string): React.ReactNode {
  const keywords =
    /\b(int|double|void|return|using|namespace|std|include|for|while|if|else|def|print|const|let|function|console|ALGORITMA|DEKLARASI|MULAI|SELESAI|UNTUK|SAMPAI|LAKUKAN|TULIS|AND|OR|NOT)\b/g;
  const parts = line.split(keywords);
  return parts.map((part, idx) => {
    if (keywords.test(part)) {
      keywords.lastIndex = 0;
      return (
        <span key={idx} className="text-emerald-400 font-medium">
          {part}
        </span>
      );
    }
    if (/^\s*(\/\/|#)/.test(part)) {
      return (
        <span key={idx} className="text-slate-400 italic">
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export const CodeTraceStudio: React.FC<CodeTraceStudioProps> = ({
  topicTitle,
  codeStudio,
}) => {
  const [activeLang, setActiveLang] = useState<CodeLanguage>(codeStudio.primaryLanguage || 'cpp');
  const [copied, setCopied] = useState(false);

  // Execution Trace state
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlayingTrace, setIsPlayingTrace] = useState(false);

  // Live Scratchpad state
  const [scratchpadOpen, setScratchpadOpen] = useState(false);
  const [scratchCode, setScratchCode] = useState(codeStudio.scratchpadStarterJs);
  const [sandboxRunning, setSandboxRunning] = useState(false);
  const [sandboxResult, setSandboxResult] = useState<SandboxResult | null>(null);

  // Coding Practice Mode state
  const [selectedChallengeIdx, setSelectedChallengeIdx] = useState(0);
  const [challengeInput, setChallengeInput] = useState('');
  const [challengeStatus, setChallengeStatus] = useState<'idle' | 'correct' | 'retry'>('idle');
  const [aiReviewLoading, setAiReviewLoading] = useState(false);
  const [aiReviewText, setAiReviewText] = useState<string | null>(null);

  useEffect(() => {
    setStepIndex(0);
    setIsPlayingTrace(false);
    setScratchCode(codeStudio.scratchpadStarterJs);
    setSandboxResult(null);
    setSelectedChallengeIdx(0);
    setChallengeInput('');
    setChallengeStatus('idle');
    setAiReviewText(null);
  }, [topicTitle, codeStudio]);

  const traceSteps = codeStudio.traceSteps;
  const safeStepIdx = clampTraceStep(traceSteps, stepIndex);
  const currentTrace = traceSteps[safeStepIdx];

  useEffect(() => {
    if (!isPlayingTrace || traceSteps.length <= 1) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= traceSteps.length - 1) {
          setIsPlayingTrace(false);
          return prev;
        }
        return prev + 1;
      });
    }, 2200);
    return () => window.clearInterval(timer);
  }, [isPlayingTrace, traceSteps.length]);

  const activeVariant = codeStudio.variants[activeLang] ?? codeStudio.variants.cpp;
  const codeLines = useMemo(() => activeVariant.code.split('\n'), [activeVariant.code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeVariant.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleRunScratchpad = async () => {
    setSandboxRunning(true);
    const result = await runJsInSandbox(scratchCode);
    setSandboxResult(result);
    setSandboxRunning(false);
  };

  const challenges = codeStudio.challenges;
  const activeChallenge = challenges[selectedChallengeIdx];

  const handleVerifyChallenge = () => {
    if (!activeChallenge) return;
    const ok = checkChallengeAnswer(challengeInput, activeChallenge.expectedAnswer);
    setChallengeStatus(ok ? 'correct' : 'retry');
  };

  const handleAskAiReview = async () => {
    if (!activeChallenge || !challengeInput.trim()) return;
    setAiReviewLoading(true);
    setAiReviewText(null);
    try {
      const res = await fetch('/api/study/code-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicTitle,
          challengePrompt: `${activeChallenge.prompt}\nKode:\n${activeChallenge.code}`,
          studentCodeOrAnswer: challengeInput,
          language: activeChallenge.language,
          expectedAnswer: activeChallenge.expectedAnswer,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal meminta review AI.');
      setAiReviewText(`${data.feedback} Petunjuk: ${data.hint}`);
    } catch (err) {
      setAiReviewText(
        err instanceof Error ? err.message : 'Gagal menghubungi asisten review kode.'
      );
    } finally {
      setAiReviewLoading(false);
    }
  };

  const getChallengeLabel = (mode: string) => {
    if (mode === 'tebak_output') return 'Tebak Output';
    if (mode === 'cari_bug') return 'Cari Bug';
    return 'Lengkapi Logika';
  };

  return (
    <div className="space-y-4">
      {/* Low-glare code viewer */}
      <div className="rounded-2xl bg-code border border-white/10 overflow-hidden text-slate-100">
        {/* Top Bar: Language Switcher + Complexity + Copy */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3.5 py-2.5 bg-black/30">
          <div className="flex items-center gap-1 flex-wrap">
            {LANGUAGES.map((lang) => {
              const isSelected = activeLang === lang.id;
              return (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => setActiveLang(lang.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-accent-solid text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-[11px] text-emerald-300 bg-emerald-950/60 border border-emerald-800/50 rounded-md px-2 py-0.5 tabular-nums whitespace-nowrap">
              Time: {codeStudio.complexityTime} · Space: {codeStudio.complexitySpace}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Salin kode"
              className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800/80 px-2 py-1 text-[11px] text-slate-200 hover:border-emerald-500 transition-colors"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Tersalin' : 'Salin'}</span>
            </button>
          </div>
        </div>

        {/* Code Lines */}
        <div className="p-3 overflow-x-auto font-mono text-[13.5px] leading-[1.65]">
          {codeLines.map((line, i) => {
            const lineNum = i + 1;
            const isActiveTraceLine =
              activeLang === 'cpp' && currentTrace && currentTrace.activeLine === lineNum;
            return (
              <div
                key={lineNum}
                className={`flex items-start gap-3 px-2 py-0.5 rounded transition-colors duration-300 ${
                  isActiveTraceLine ? 'bg-emerald-500/25 ring-1 ring-inset ring-emerald-400/50' : ''
                }`}
              >
                <span className="w-6 text-right select-none text-slate-500 tabular-nums shrink-0">
                  {lineNum}
                </span>
                <pre className="whitespace-pre text-slate-100">{highlightTokens(line) || ' '}</pre>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Line-by-Line Execution Trace ("Lacak Jalannya Kode") */}
      {traceSteps.length > 0 && currentTrace && (
        <div className="rounded-xl border border-hairline bg-subtle p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-bold text-ink">
                Lacak Jalannya Kode
              </h4>
              <p className="font-mono text-[11px] text-accent-emphasis tabular-nums">
                Langkah {safeStepIdx + 1}/{traceSteps.length} · Baris #{currentTrace.activeLine}
              </p>
            </div>

            <div className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-surface p-1">
              <button
                type="button"
                onClick={() => {
                  setIsPlayingTrace(false);
                  setStepIndex(0);
                }}
                aria-label="Reset pelacakan kode"
                className="rounded-md p-1.5 text-muted hover:text-ink"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlayingTrace(false);
                  setStepIndex((s) => Math.max(0, s - 1));
                }}
                disabled={safeStepIdx === 0}
                aria-label="Langkah sebelumnya"
                className="rounded-md p-1.5 text-muted hover:text-ink disabled:opacity-40"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsPlayingTrace((p) => !p)}
                aria-label={isPlayingTrace ? 'Jeda pelacakan otomatis' : 'Putar pelacakan otomatis'}
                className="rounded-md bg-accent-solid px-2.5 py-1 text-xs font-semibold text-white hover:bg-accent-solid-hover inline-flex items-center gap-1"
              >
                {isPlayingTrace ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{isPlayingTrace ? 'Jeda' : 'Putar'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsPlayingTrace(false);
                  setStepIndex((s) => Math.min(traceSteps.length - 1, s + 1));
                }}
                disabled={safeStepIdx === traceSteps.length - 1}
                aria-label="Langkah berikutnya"
                className="rounded-md p-1.5 text-muted hover:text-ink disabled:opacity-40"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Step Explanation */}
          <AnimatePresence mode="wait">
            <motion.p
              key={safeStepIdx}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={SMOOTH_1S}
              className="text-xs text-ink bg-surface rounded-lg border border-hairline p-3 leading-relaxed"
            >
              {currentTrace.explanation}
            </motion.p>
          </AnimatePresence>

          {/* Variable Watch Table */}
          <div className="overflow-x-auto rounded-lg border border-hairline bg-surface">
            <table className="w-full text-left font-mono text-xs tabular-nums">
              <thead>
                <tr className="border-b border-hairline text-[11px] text-muted">
                  <th className="px-3 py-1.5 font-semibold">Variabel</th>
                  <th className="px-3 py-1.5 font-semibold">Tipe</th>
                  <th className="px-3 py-1.5 font-semibold text-right">Nilai</th>
                </tr>
              </thead>
              <tbody>
                {currentTrace.variables.map((v) => (
                  <tr
                    key={v.name}
                    className={`border-b last:border-b-0 border-hairline ${
                      v.changed ? 'bg-accent-soft' : ''
                    }`}
                  >
                    <td className="px-3 py-1.5 font-semibold text-ink">
                      {v.name}
                    </td>
                    <td className="px-3 py-1.5 text-muted">{v.type}</td>
                    <td className="px-3 py-1.5 text-right font-semibold text-accent-emphasis">
                      {v.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Visual Array / Pointer Memory Diagram */}
          {currentTrace.memoryCells.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-muted">
                Diagram Memori RAM
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {currentTrace.memoryCells.map((cell) => (
                  <div
                    key={cell.label + cell.address}
                    className={`rounded-lg border p-2 font-mono text-xs transition-colors ${
                      cell.highlighted
                        ? 'border-accent bg-accent/10'
                        : 'border-hairline bg-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-muted">
                      <span>{cell.label}</span>
                      <span>{cell.address}</span>
                    </div>
                    <div className="mt-1 font-bold text-ink">
                      {cell.value}
                    </div>
                    {cell.pointsTo && (
                      <div className="text-[10px] text-accent-emphasis">
                        → {cell.pointsTo}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentTrace.outputSoFar && (
            <div className="rounded-lg bg-code px-3 py-2 font-mono text-xs text-emerald-300 border border-white/10">
              Output: {currentTrace.outputSoFar}
            </div>
          )}
        </div>
      )}

      {/* Expandable Mini Live Code Scratchpad */}
      <div className="rounded-xl border border-hairline bg-surface overflow-hidden">
        <button
          type="button"
          onClick={() => setScratchpadOpen((o) => !o)}
          aria-expanded={scratchpadOpen}
          className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-subtle transition-colors"
        >
          <span className="inline-flex items-center gap-2 text-xs font-bold text-ink">
            <Terminal className="w-4 h-4 text-accent" />
            <span>Coba Modifikasi & Jalankan (Live Scratchpad)</span>
          </span>
          {scratchpadOpen ? (
            <ChevronUp className="w-4 h-4 text-muted" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted" />
          )}
        </button>

        <AnimatePresence>
          {scratchpadOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={SMOOTH_1S}
              className="border-t border-hairline p-3.5 space-y-3"
            >
              <textarea
                rows={6}
                value={scratchCode}
                onChange={(e) => setScratchCode(e.target.value)}
                aria-label="Editor kode scratchpad JavaScript"
                className="w-full rounded-lg bg-code border border-white/10 p-3 font-mono text-xs leading-relaxed text-slate-100 focus:border-emerald-400 focus:outline-none"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-muted">
                  Berjalan aman di browser sandbox (JavaScript)
                </span>
                <button
                  type="button"
                  onClick={handleRunScratchpad}
                  disabled={sandboxRunning}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-accent-solid hover:bg-accent-solid-hover px-3.5 py-1.5 text-xs font-semibold text-white transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{sandboxRunning ? 'Menjalankan...' : 'Jalankan Kode'}</span>
                </button>
              </div>
              {sandboxResult && (
                <div
                  className={`rounded-lg p-3 font-mono text-xs border ${
                    sandboxResult.ok
                      ? 'bg-code border-white/10 text-emerald-300'
                      : 'bg-red-950/90 border-red-800 text-red-200'
                  }`}
                >
                  {sandboxResult.error ? (
                    <p>{sandboxResult.error}</p>
                  ) : sandboxResult.outputLines.length > 0 ? (
                    sandboxResult.outputLines.map((line, i) => <div key={i}>{line}</div>)
                  ) : (
                    <span className="text-slate-400">(Selesai tanpa output console.log)</span>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Coding Practice Modes */}
      {challenges.length > 0 && activeChallenge && (
        <div className="rounded-xl border border-hairline bg-surface p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-ink">
              <Bug className="w-4 h-4 text-accent" />
              <span>Latihan Ngoding</span>
            </span>
            <div className="flex flex-wrap gap-1">
              {challenges.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setSelectedChallengeIdx(idx);
                    setChallengeInput('');
                    setChallengeStatus('idle');
                    setAiReviewText(null);
                  }}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    selectedChallengeIdx === idx
                      ? 'bg-accent-solid text-white'
                      : 'bg-subtle text-muted border border-hairline'
                  }`}
                >
                  {getChallengeLabel(ch.mode)}
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs font-medium text-ink">
            {activeChallenge.prompt}
          </p>

          <pre className="overflow-x-auto rounded-lg bg-code p-3 font-mono text-xs text-slate-100 border border-white/10">
            <code>{activeChallenge.code}</code>
          </pre>

          <div className="flex flex-col sm:flex-row gap-2">
            <label htmlFor="challenge-answer-input" className="sr-only">
              Jawaban tantangan kode
            </label>
            <input
              id="challenge-answer-input"
              type="text"
              value={challengeInput}
              onChange={(e) => {
                setChallengeInput(e.target.value);
                setChallengeStatus('idle');
              }}
              placeholder="Tulis output atau perbaikan kode..."
              className="flex-1 rounded-lg border border-hairline bg-subtle px-3 py-1.5 font-mono text-xs text-ink focus:border-accent focus:outline-none"
            />
            <button
              type="button"
              onClick={handleVerifyChallenge}
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-accent-solid hover:bg-accent-solid-hover px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Cek Jawaban</span>
            </button>
            <button
              type="button"
              onClick={handleAskAiReview}
              disabled={aiReviewLoading || !challengeInput.trim()}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-hairline bg-subtle px-3 py-1.5 text-xs font-medium text-ink hover:border-accent disabled:opacity-50 whitespace-nowrap"
            >
              {aiReviewLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-accent" />
              )}
              <span>Review AI</span>
            </button>
          </div>

          {challengeStatus === 'correct' && (
            <p className="text-xs font-semibold text-accent-emphasis">
              Tepat sekali! Logikamu sesuai dengan eksekusi program.
            </p>
          )}
          {challengeStatus === 'retry' && (
            <p className="text-xs text-gold">
              Belum tepat. Petunjuk: {activeChallenge.hint}
            </p>
          )}
          {aiReviewText && (
            <div className="rounded-lg border border-accent/30 bg-accent-soft p-3 text-xs text-ink">
              {aiReviewText}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
