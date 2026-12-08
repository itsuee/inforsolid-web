import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ExternalLink, Play, SkipBack, SkipForward } from 'lucide-react';
import type { DiagramStep, StudyTopicData } from '../../types/study';

interface DiagramAnimasiPanelProps {
  diagramStudio: StudyTopicData['diagramStudio'];
}

const SMOOTH_1S = {
  duration: 1.0,
  ease: [0.16, 1, 0.3, 1] as const,
};

export const DiagramAnimasiPanel: React.FC<DiagramAnimasiPanelProps> = ({ diagramStudio }) => {
  const [stepIdx, setStepIdx] = useState(0);
  const steps = diagramStudio.steps;
  const safeIdx = steps.length > 0 ? Math.min(stepIdx, steps.length - 1) : 0;
  const current: DiagramStep | undefined = steps[safeIdx];

  const youtubeUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    diagramStudio.youtubeQuery
  )}`;

  const renderSvgVisual = () => {
    if (!current) return null;

    if (current.visualType === 'logic_gate') {
      const stage = Number(current.stateData.stage ?? 1);
      return (
        <svg viewBox="0 0 360 180" className="w-full h-44" role="img" aria-label="Diagram alir gerbang logika">
          {/* Wires */}
          <motion.path
            d="M 35 45 L 140 45"
            stroke="#0F6B4E"
            strokeWidth={2.5}
            fill="none"
            animate={{ opacity: stage >= 1 ? 1 : 0.3 }}
            transition={SMOOTH_1S}
          />
          <motion.path
            d="M 35 80 L 90 80"
            stroke="#64748B"
            strokeWidth={2.5}
            fill="none"
          />
          <motion.path
            d="M 115 80 L 140 120"
            stroke="#0F6B4E"
            strokeWidth={2.5}
            fill="none"
            animate={{ opacity: stage >= 1 ? 1 : 0.3 }}
            transition={SMOOTH_1S}
          />
          <motion.path
            d="M 35 135 L 140 135"
            stroke="#0F6B4E"
            strokeWidth={2.5}
            fill="none"
          />

          {/* Input Nodes */}
          <circle cx="28" cy="45" r="14" fill="#0F6B4E" />
          <text x="28" y="49" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">A=1</text>

          <circle cx="28" cy="80" r="14" fill="#475569" />
          <text x="28" y="84" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">B=0</text>

          <circle cx="28" cy="135" r="14" fill="#0F6B4E" />
          <text x="28" y="139" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">C=1</text>

          {/* NOT Gate */}
          <polygon points="90,68 115,80 90,92" fill="#1E293B" stroke="#10B981" strokeWidth="1.5" />
          <circle cx="118" cy="80" r="3.5" fill="#10B981" />

          {/* AND Gate 1 */}
          <rect x="140" y="30" width="52" height="36" rx="8" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
          <text x="166" y="52" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="600">AND = 0</text>

          {/* AND Gate 2 */}
          <rect x="140" y="110" width="52" height="36" rx="8" fill="#1E293B" stroke="#10B981" strokeWidth="1.5" />
          <text x="166" y="132" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="600">AND = 1</text>

          {/* Connecting to OR */}
          <motion.path
            d="M 192 48 L 235 80 M 192 128 L 235 95"
            stroke="#10B981"
            strokeWidth={2.5}
            fill="none"
            animate={{ opacity: stage >= 2 ? 1 : 0.25 }}
            transition={SMOOTH_1S}
          />

          {/* OR Gate */}
          <rect x="235" y="68" width="52" height="38" rx="14" fill="#0F6B4E" />
          <text x="261" y="91" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">OR</text>

          {/* Output */}
          <motion.path
            d="M 287 87 L 320 87"
            stroke="#10B981"
            strokeWidth={3}
            animate={{ opacity: stage >= 3 ? 1 : 0.2 }}
            transition={SMOOTH_1S}
          />
          <motion.circle
            cx="334"
            cy="87"
            r="16"
            fill={stage >= 3 ? '#0F6B4E' : '#334155'}
            animate={{ scale: stage >= 3 ? 1.08 : 0.96 }}
            transition={SMOOTH_1S}
          />
          <text x="334" y="91" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">Y=1</text>
        </svg>
      );
    }

    if (current.visualType === 'pointer_memory') {
      const pIdx = Number(current.stateData.pointerIndex ?? 0);
      const values = Array.isArray(current.stateData.values)
        ? (current.stateData.values as string[])
        : ['10', '20', '30'];
      const targetX = 72 + pIdx * 96;
      return (
        <svg viewBox="0 0 360 175" className="w-full h-44" role="img" aria-label="Diagram animasi pointer dan memori RAM">
          {/* Pointer Box */}
          <rect x="130" y="14" width="100" height="36" rx="8" fill="#0F6B4E" />
          <text x="180" y="36" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">
            ptr (0x7ff{pIdx * 4})
          </text>

          {/* Animated Arrow */}
          <motion.path
            d={`M 180 50 L ${targetX} 88`}
            stroke="#10B981"
            strokeWidth={2.5}
            fill="none"
            animate={{ d: `M 180 50 L ${targetX} 88` }}
            transition={SMOOTH_1S}
          />

          {/* Array RAM Cells */}
          {values.map((val, idx) => {
            const bx = 32 + idx * 96;
            const active = idx === pIdx;
            return (
              <g key={idx}>
                <rect
                  x={bx}
                  y="90"
                  width="80"
                  height="56"
                  rx="8"
                  fill={active ? '#0F6B4E' : '#1E293B'}
                  stroke={active ? '#6EE7B7' : '#475569'}
                  strokeWidth={active ? 2 : 1}
                />
                <text x={bx + 40} y="108" textAnchor="middle" fill="#94A3B8" fontSize="10">
                  arr[{idx}] · 0x7ff{idx * 4}
                </text>
                <text x={bx + 40} y="132" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="700">
                  {val}
                </text>
              </g>
            );
          })}
        </svg>
      );
    }

    if (current.visualType === 'calculus_slope') {
      const h = Number(current.stateData.h ?? 1.0);
      const x2 = 170 + h * 70;
      const y2 = 135 - Math.pow((x2 - 90) / 55, 2) * 28;
      return (
        <svg viewBox="0 0 360 175" className="w-full h-44" role="img" aria-label="Diagram animasi garis singgung kalkulus">
          <line x1="35" y1="145" x2="335" y2="145" stroke="#475569" strokeWidth="1.5" />
          <line x1="55" y1="20" x2="55" y2="155" stroke="#475569" strokeWidth="1.5" />
          <path d="M 60 140 Q 175 110 295 28" fill="none" stroke="#10B981" strokeWidth="2.5" />
          <motion.line
            x1="120"
            y1="138"
            x2={x2}
            y2={y2}
            stroke="#E3B341"
            strokeWidth="2.5"
            animate={{ x2, y2 }}
            transition={SMOOTH_1S}
          />
          <circle cx="170" cy="108" r="5" fill="#0F6B4E" stroke="#FFFFFF" strokeWidth="1.5" />
          <motion.circle
            cx={x2}
            cy={y2}
            r="5"
            fill="#E3B341"
            animate={{ cx: x2, cy: y2 }}
            transition={SMOOTH_1S}
          />
          <text x="170" y="164" textAnchor="middle" fill="#94A3B8" fontSize="11">
            {String(current.stateData.slopeLabel ?? 'Gradien Garis Singgung')}
          </text>
        </svg>
      );
    }

    if (current.visualType === 'kmap_grid') {
      const group = String(current.stateData.highlightGroup ?? 'none');
      const cells = [
        [1, 1, 0, 1],
        [1, 0, 0, 1],
      ];
      return (
        <svg viewBox="0 0 360 175" className="w-full h-44" role="img" aria-label="Diagram animasi Karnaugh Map">
          {cells.map((row, r) =>
            row.map((val, c) => (
              <g key={`${r}-${c}`}>
                <rect
                  x={78 + c * 52}
                  y={36 + r * 48}
                  width="48"
                  height="44"
                  rx="6"
                  fill="#1E293B"
                  stroke="#475569"
                />
                <text
                  x={102 + c * 52}
                  y={63 + r * 48}
                  textAnchor="middle"
                  fill={val === 1 ? '#6EE7B7' : '#64748B'}
                  fontSize="15"
                  fontWeight="700"
                >
                  {val}
                </text>
              </g>
            ))
          )}
          {(group === 'quad' || group === 'both') && (
            <motion.rect
              x="76"
              y="34"
              width="52"
              height="94"
              rx="10"
              fill="none"
              stroke="#10B981"
              strokeWidth="2.5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={SMOOTH_1S}
            />
          )}
          {group === 'both' && (
            <motion.rect
              x="76"
              y="34"
              width="104"
              height="46"
              rx="10"
              fill="none"
              stroke="#E3B341"
              strokeWidth="2.5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={SMOOTH_1S}
            />
          )}
        </svg>
      );
    }

    // Generic step-flow visual for dynamically generated topics
    const items = Array.isArray(current.stateData.items)
      ? (current.stateData.items as string[])
      : ['Input', 'Proses', 'Output'];
    const activeIndex = Number(current.stateData.activeIndex ?? 0);
    return (
      <svg viewBox="0 0 360 140" className="w-full h-36" role="img" aria-label="Diagram alur konsep">
        {items.map((label, idx) => {
          const x = 22 + idx * 84;
          const active = idx === activeIndex;
          return (
            <g key={label + idx}>
              <rect
                x={x}
                y="45"
                width="70"
                height="46"
                rx="8"
                fill={active ? '#0F6B4E' : '#1E293B'}
                stroke={active ? '#6EE7B7' : '#475569'}
              />
              <text x={x + 35} y="72" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="600">
                {label}
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  return (
    <div className="space-y-4">
      <div className="code-window space-y-3 rounded-2xl p-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-semibold tabular-nums text-emerald-300">
            Visualisasi Langkah {steps.length > 0 ? safeIdx + 1 : 0}/{steps.length}
          </span>
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              disabled={safeIdx === 0}
              aria-label="Tahap diagram sebelumnya"
              className="rounded-md border border-slate-700 p-1.5 text-slate-300 transition-colors hover:text-white disabled:opacity-40"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setStepIdx((i) => (i + 1) % Math.max(1, steps.length))}
              aria-label="Tahap diagram berikutnya"
              className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-emerald-500"
            >
              <Play className="w-3 h-3" />
              <span>Lanjut</span>
            </button>
            <button
              type="button"
              onClick={() => setStepIdx((i) => Math.min(steps.length - 1, i + 1))}
              disabled={safeIdx === steps.length - 1}
              aria-label="Langkah terakhir diagram"
              className="rounded-md border border-slate-700 p-1.5 text-slate-300 transition-colors hover:text-white disabled:opacity-40"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-black/25 p-2">
          {renderSvgVisual() ?? (
            <p className="py-12 text-center text-xs text-slate-400">
              Belum ada langkah visualisasi untuk topik ini.
            </p>
          )}
        </div>

        {/* Step rail */}
        {steps.length > 1 && (
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {steps.map((step, idx) => (
              <span
                key={step.id}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  idx <= safeIdx ? 'bg-emerald-400/80' : 'bg-slate-700'
                }`}
              />
            ))}
          </div>
        )}

        <AnimatePresence mode="wait">
          {current && (
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={SMOOTH_1S}
              className="space-y-1"
            >
              <p className="text-sm font-bold text-white">{current.title}</p>
              <p className="text-xs text-slate-300 leading-relaxed">{current.caption}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <a
        href={youtubeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-hairline bg-surface px-4 py-3 text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
      >
        <ExternalLink className="w-4 h-4" />
        <span>Tonton Video Penjelasan Terkait</span>
      </a>
    </div>
  );
};
