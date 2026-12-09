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
import {
  checkChallengeAnswer,
  runJsInSandbox,
  tokenizeCodeLine,
  type SandboxResult,
} from '../../utils/codeSandbox';
import { postApiJson } from '../../utils/apiClient';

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
  const tokens = tokenizeCodeLine(line);
  if (tokens.length === 0) return ' ';
  return tokens.map((token, idx) => {
    if (token.kind === 'keyword') {
      return (
        <span key={idx} className="font-medium text-emerald-400">
          {token.text}
        </span>
      );
    }
    if (token.kind === 'comment') {
      return (
        <span key={idx} className="italic text-slate-400">
          {token.text}
        </span>
      );
    }
    if (token.kind === 'string') {
      return (
        <span key={idx} className="text-amber-300">
          {token.text}
        </span>
      );
    }
    return <span key={idx}>{token.text}</span>;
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
  const [aiReviewError, setAiReviewError] = useState<string | null>(null);
  const reviewAbortRef = React.useRef<AbortController | null>(null);

  useEffect(() => {
    reviewAbortRef.current?.abort();
    setActiveLang(codeStudio.primaryLanguage || 'cpp');
    setStepIndex(0);
    setIsPlayingTrace(false);
    setScratchCode(codeStudio.scratchpadStarterJs || 'console.log("Siap diuji");');
    setSandboxResult(null);
    setSelectedChallengeIdx(0);
    setChallengeInput('');
    setChallengeStatus('idle');
    setAiReviewLoading(false);
    setAiReviewText(null);
    setAiReviewError(null);
  }, [topicTitle, codeStudio]);

  useEffect(() => {
    return () => {
      reviewAbortRef.current?.abort();
    };
  }, []);

  const primaryLang = codeStudio.primaryLanguage || 'cpp';
  const activeVariant =
    codeStudio.variants?.[activeLang] ??
    codeStudio.variants?.[primaryLang] ??
    codeStudio.variants?.cpp ??
    Object.values(codeStudio.variants ?? {})[0] ?? {
      language: 'cpp' as const,
      label: 'C++',
      code: '',
    };

  const traceSteps = activeVariant.traceSteps ?? codeStudio.traceSteps ?? [];
  const isTraceAlignedWithActiveLang =
    Boolean(activeVariant.traceSteps) || activeLang === primaryLang;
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

  const codeLines = useMemo(() => (activeVariant.code || '').split('\n'), [activeVariant.code]);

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
    if (sandboxRunning) return;
    setSandboxRunning(true);
    try {
      const result = await runJsInSandbox(scratchCode);
      setSandboxResult(result);
    } catch (err) {
      setSandboxResult({
        ok: false,
        outputLines: [],
        error: err instanceof Error ? err.message : 'Gagal menjalankan sandbox kode.',
        durationMs: 0,
      });
    } finally {
      setSandboxRunning(false);
    }
  };

  const challenges = codeStudio.challenges ?? [];
  const activeChallenge = challenges[selectedChallengeIdx];

  const handleVerifyChallenge = () => {
    if (!activeChallenge) return;
    const ok = checkChallengeAnswer(challengeInput, activeChallenge.expectedAnswer);
    setChallengeStatus(ok ? 'correct' : 'retry');
  };

  const handleAskAiReview = async () => {
    if (!activeChallenge || !challengeInput.trim()) return;
    reviewAbortRef.current?.abort();
    const controller = new AbortController();
    reviewAbortRef.current = controller;

    setAiReviewLoading(true);
    setAiReviewText(null);
    setAiReviewError(null);
    try {
      const data = await postApiJson<{
        isCorrect?: boolean;
        feedback?: string;
        hint?: string;
        simulatedOutput?: string;
      }>(
        '/api/study/code-review',
        {
          topicTitle,
          challengePrompt: `${activeChallenge.prompt}\nKode:\n${activeChallenge.code}`,
          studentCodeOrAnswer: challengeInput,
          language: activeChallenge.language,
          expectedAnswer: activeChallenge.expectedAnswer,
        },
        { signal: controller.signal, timeoutMs: 30000, retries: 1 }
      );
      if (controller.signal.aborted) return;
      const feedbackText = data.feedback || 'Evaluasi selesai.';
      const outputText = data.simulatedOutput ? ` Output: ${data.simulatedOutput}.` : '';
      const hintText = data.hint ? ` Petunjuk: ${data.hint}` : '';
      setAiReviewText(`${feedbackText}${outputText}${hintText}`);
    } catch (err) {
      if (controller.signal.aborted) return;
      setAiReviewError(
        err instanceof Error ? err.message : 'Gagal menghubungi asisten review kode.'
      );
    } finally {
      if (!controller.signal.aborted) {
        setAiReviewLoading(false);
      }
    }
  };

  const getChallengeLabel = (mode: string) => {
    if (mode === 'tebak_output') return 'Tebak Output';
    if (mode === 'cari_bug') return 'Cari Bug';
    return 'Lengkapi Logika';
  };

  return (
    <div className="space-y-4">
      {/* Low-Glare #111827 Code Viewer */}
      <div className="rounded-2xl bg-[#111827] border border-slate-800 overflow-hidden text-slate-100">
        {/* Top Bar: Language Switcher + Complexity + Copy */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-3.5 py-2.5 bg-[#0D131F]">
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
                      ? 'bg-[#0F6B4E] text-white'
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
              isTraceAlignedWithActiveLang &&
              currentTrace &&
              currentTrace.activeLine === lineNum;
            return (
              <div
                key={lineNum}
                className={`flex items-start gap-3 px-2 py-0.5 rounded transition-colors duration-300 ${
                  isActiveTraceLine ? 'bg-[#0F6B4E]/35 ring-1 ring-inset ring-emerald-400/50' : ''
                }`}
              >
                <span className="w-6 text-right select-none text-slate-500 tabular-nums shrink-0">
                  {lineNum}
                </span>
                <pre className="whitespace-pre text-slate-100">{highlightTokens(line)}</pre>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Line-by-Line Execution Trace ("Lacak Jalannya Kode") */}
      {traceSteps.length > 0 && currentTrace && (
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                Lacak Jalannya Kode
              </h4>
              <p className="font-mono text-[11px] text-[#0F6B4E] dark:text-[#6EE7B7] tabular-nums">
                Langkah {safeStepIdx + 1}/{traceSteps.length} · Baris #{currentTrace.activeLine}
                {!isTraceAlignedWithActiveLang ? ` (acuan ${primaryLang.toUpperCase()})` : ''}
              </p>
            </div>

            <div className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] p-1">
              <button
                type="button"
                onClick={() => {
                  setIsPlayingTrace(false);
                  setStepIndex(0);
                }}
                aria-label="Reset pelacakan kode"
                className="rounded-md p-1.5 text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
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
                className="rounded-md p-1.5 text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] disabled:opacity-40"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsPlayingTrace((p) => !p)}
                aria-label={isPlayingTrace ? 'Jeda pelacakan otomatis' : 'Putar pelacakan otomatis'}
                className="rounded-md bg-[#0F6B4E] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#0B533C] inline-flex items-center gap-1"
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
                className="rounded-md p-1.5 text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] disabled:opacity-40"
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
              className="text-xs text-[#0F172A] dark:text-[#F1F5F9] bg-white dark:bg-[#161B22] rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] p-3 leading-relaxed"
            >
              {currentTrace.explanation}
            </motion.p>
          </AnimatePresence>

          {/* Variable Watch Table */}
          <div className="overflow-x-auto rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22]">
            <table className="w-full text-left font-mono text-xs tabular-nums">
              <thead>
                <tr className="border-b border-[#E2E8F0] dark:border-[#262F3D] text-[11px] text-[#475569] dark:text-[#94A3B8]">
                  <th className="px-3 py-1.5 font-semibold">Variabel</th>
                  <th className="px-3 py-1.5 font-semibold">Tipe</th>
                  <th className="px-3 py-1.5 font-semibold text-right">Nilai</th>
                </tr>
              </thead>
              <tbody>
                {(currentTrace.variables ?? []).map((v) => (
                  <tr
                    key={v.name}
                    className={`border-b last:border-b-0 border-[#E2E8F0] dark:border-[#262F3D] ${
                      v.changed ? 'bg-[#0F6B4E]/8 dark:bg-[#10B981]/12' : ''
                    }`}
                  >
                    <td className="px-3 py-1.5 font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      {v.name}
                    </td>
                    <td className="px-3 py-1.5 text-[#475569] dark:text-[#94A3B8]">{v.type}</td>
                    <td className="px-3 py-1.5 text-right font-semibold text-[#0F6B4E] dark:text-[#6EE7B7]">
                      {v.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Visual Array / Pointer Memory Diagram */}
          {(currentTrace.memoryCells ?? []).length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                Diagram Memori RAM
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(currentTrace.memoryCells ?? []).map((cell) => (
                  <div
                    key={cell.label + cell.address}
                    className={`rounded-lg border p-2 font-mono text-xs transition-colors ${
                      cell.highlighted
                        ? 'border-[#0F6B4E] bg-[#0F6B4E]/10 dark:bg-[#10B981]/15'
                        : 'border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] text-[#475569] dark:text-[#94A3B8]">
                      <span>{cell.label}</span>
                      <span>{cell.address}</span>
                    </div>
                    <div className="mt-1 font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                      {cell.value}
                    </div>
                    {cell.pointsTo && (
                      <div className="text-[10px] text-[#0F6B4E] dark:text-[#6EE7B7]">
                        → {cell.pointsTo}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {currentTrace.outputSoFar && (
            <div className="rounded-lg bg-[#111827] px-3 py-2 font-mono text-xs text-emerald-300 border border-slate-800">
              Output: {currentTrace.outputSoFar}
            </div>
          )}
        </div>
      )}

      {/* Expandable Mini Live Code Scratchpad */}
      <div className="rounded-xl border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] overflow-hidden">
        <button
          type="button"
          onClick={() => setScratchpadOpen((o) => !o)}
          aria-expanded={scratchpadOpen}
          className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#F8FAFC] dark:hover:bg-[#0E1116] transition-colors"
        >
          <span className="inline-flex items-center gap-2 text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            <Terminal className="w-4 h-4 text-[#0F6B4E] dark:text-[#10B981]" />
            <span>Coba Modifikasi & Jalankan (Live Scratchpad)</span>
          </span>
          {scratchpadOpen ? (
            <ChevronUp className="w-4 h-4 text-[#475569]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#475569]" />
          )}
        </button>

        <AnimatePresence>
          {scratchpadOpen && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={SMOOTH_1S}
              className="border-t border-[#E2E8F0] dark:border-[#262F3D] p-3.5 space-y-3"
            >
              <textarea
                rows={6}
                value={scratchCode}
                onChange={(e) => setScratchCode(e.target.value)}
                aria-label="Editor kode scratchpad JavaScript"
                className="w-full rounded-lg bg-[#111827] border border-slate-800 p-3 font-mono text-xs leading-relaxed text-slate-100 focus:border-[#10B981] focus:outline-none"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#475569] dark:text-[#94A3B8]">
                  Berjalan aman di browser sandbox (JavaScript)
                </span>
                <button
                  type="button"
                  onClick={handleRunScratchpad}
                  disabled={sandboxRunning}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F6B4E] hover:bg-[#0B533C] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{sandboxRunning ? 'Menjalankan...' : 'Jalankan Kode'}</span>
                </button>
              </div>
              {sandboxResult && (
                <div
                  className={`rounded-lg p-3 font-mono text-xs border ${
                    sandboxResult.ok
                      ? 'bg-[#111827] border-slate-800 text-emerald-300'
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
        <div className="rounded-xl border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              <Bug className="w-4 h-4 text-[#0F6B4E] dark:text-[#10B981]" />
              <span>Latihan Ngoding</span>
            </span>
            <div className="flex flex-wrap gap-1">
              {challenges.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    reviewAbortRef.current?.abort();
                    setSelectedChallengeIdx(idx);
                    setChallengeInput('');
                    setChallengeStatus('idle');
                    setAiReviewLoading(false);
                    setAiReviewText(null);
                    setAiReviewError(null);
                  }}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    selectedChallengeIdx === idx
                      ? 'bg-[#0F6B4E] text-white'
                      : 'bg-[#F8FAFC] dark:bg-[#0E1116] text-[#475569] dark:text-[#94A3B8] border border-[#E2E8F0] dark:border-[#262F3D]'
                  }`}
                >
                  {getChallengeLabel(ch.mode)}
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9]">
            {activeChallenge.prompt}
          </p>

          <pre className="overflow-x-auto rounded-lg bg-[#111827] p-3 font-mono text-xs text-slate-100 border border-slate-800">
            <code>{activeChallenge.code}</code>
          </pre>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleVerifyChallenge();
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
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
              className="flex-1 rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] px-3 py-1.5 font-mono text-xs text-[#0F172A] dark:text-[#F1F5F9] focus:border-[#0F6B4E] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#0F6B4E] hover:bg-[#0B533C] px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Cek Jawaban</span>
            </button>
            <button
              type="button"
              onClick={handleAskAiReview}
              disabled={aiReviewLoading || !challengeInput.trim()}
              title={!challengeInput.trim() ? 'Isi jawaban terlebih dahulu untuk Review AI' : 'Minta evaluasi dari AI'}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] px-3 py-1.5 text-xs font-medium text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#0F6B4E] disabled:opacity-50 whitespace-nowrap"
            >
              {aiReviewLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-[#0F6B4E]" />
              )}
              <span>Review AI</span>
            </button>
          </form>

          {challengeStatus === 'correct' && (
            <p className="text-xs font-semibold text-[#0F6B4E] dark:text-[#6EE7B7]">
              Tepat sekali! Logikamu sesuai dengan eksekusi program.
            </p>
          )}
          {challengeStatus === 'retry' && (
            <p className="text-xs text-[#9A6E18] dark:text-[#E3B341]">
              Belum tepat. Petunjuk: {activeChallenge.hint}
            </p>
          )}
          {aiReviewError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-300"
            >
              {aiReviewError}
            </div>
          )}
          {aiReviewText && (
            <div className="rounded-lg border border-[#0F6B4E]/30 bg-[#0F6B4E]/8 dark:bg-[#10B981]/12 p-3 text-xs text-[#0F172A] dark:text-[#F1F5F9]">
              {aiReviewText}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
