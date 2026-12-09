import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Maximize2, Minus, Plus, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { ConceptNode } from '../../types/study';
import { layoutConceptTree, type PositionedConceptNode } from '../../utils/studyLogic';
import { RichMathText } from '../MathRenderer';

interface ConceptMapTreeProps {
  root: ConceptNode;
  onSelectNodeCheckpoint?: (nodeTitle: string) => void;
}

const SMOOTH = {
  duration: 0.35,
  ease: [0.16, 1, 0.3, 1] as const,
};

const MIN_ZOOM = 0.55;
const MAX_ZOOM = 1.25;
const DEFAULT_ZOOM = 0.84;

export const ConceptMapTree: React.FC<ConceptMapTreeProps> = ({
  root,
  onSelectNodeCheckpoint,
}) => {
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set());
  const [selectedNode, setSelectedNode] = useState<PositionedConceptNode | null>(null);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);

  const layout = useMemo(() => layoutConceptTree(root, collapsedIds), [root, collapsedIds]);

  const toggleCollapse = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  };

  const zoomButtonClass =
    'rounded-md p-1.5 text-muted transition-colors hover:bg-surface hover:text-ink';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-ink">Peta Konsep Hierarkis</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-muted">
            Klik simpul mana saja untuk melihat ringkasan, atau tekan +/− untuk membuka cabang.
          </p>
        </div>
        <div className="inline-flex items-center gap-0.5 rounded-lg border border-hairline bg-subtle p-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(MIN_ZOOM, Number((z - 0.1).toFixed(2))))}
            aria-label="Perkecil peta konsep"
            className={zoomButtonClass}
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="px-1.5 font-mono text-[11px] tabular-nums text-ink">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(MAX_ZOOM, Number((z + 0.1).toFixed(2))))}
            aria-label="Perbesar peta konsep"
            className={zoomButtonClass}
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(DEFAULT_ZOOM)}
            aria-label="Sesuaikan ukuran peta konsep"
            className={zoomButtonClass}
            title="Fit View"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Orthogonal layered tree canvas */}
      <div className="relative max-h-[480px] min-h-[320px] overflow-auto rounded-xl border border-hairline bg-subtle p-3">
        <div
          className="relative origin-top-left transition-transform duration-500"
          style={{
            width: layout.width,
            height: layout.height,
            transform: `scale(${zoom})`,
          }}
        >
          <svg
            width={layout.width}
            height={layout.height}
            className="pointer-events-none absolute inset-0 text-strong"
            aria-hidden="true"
          >
            {layout.edges.map((edge) => (
              <motion.path
                key={edge.id}
                d={edge.path}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={SMOOTH}
              />
            ))}
          </svg>

          {layout.nodes.map((node) => {
            const isSelected = selectedNode?.id === node.id;
            const isRoot = node.depth === 0;
            return (
              <motion.div
                key={node.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={SMOOTH}
                style={{
                  left: node.x,
                  top: node.y,
                  width: node.width,
                  height: node.height,
                }}
                className="absolute"
              >
                <div
                  className={`relative h-full w-full rounded-xl border transition-colors ${
                    isSelected
                      ? 'border-accent bg-accent/10'
                      : isRoot
                        ? 'border-accent/40 bg-surface'
                        : 'border-hairline bg-surface hover:border-accent/60'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedNode(node);
                      onSelectNodeCheckpoint?.(node.title);
                    }}
                    className={`flex h-full w-full flex-col justify-center rounded-xl px-3 py-2 text-left ${
                      node.hasChildren ? 'pr-9' : ''
                    }`}
                  >
                    <span className="line-clamp-2 text-xs font-bold leading-snug text-ink">
                      <RichMathText text={node.title} />
                    </span>
                    {node.tag && (
                      <span className="mt-0.5 font-mono text-[10px] text-accent-emphasis">
                        {node.tag}
                      </span>
                    )}
                  </button>

                  {node.hasChildren && (
                    <button
                      type="button"
                      aria-label={
                        node.isCollapsed
                          ? `Buka cabang ${node.title}`
                          : `Tutup cabang ${node.title}`
                      }
                      onClick={(e) => toggleCollapse(node.id, e)}
                      className="absolute right-2 top-2 inline-flex h-5 w-5 items-center justify-center rounded-md border border-hairline bg-subtle text-muted transition-colors hover:border-accent hover:text-accent"
                    >
                      {node.isCollapsed ? (
                        <Plus className="h-3 w-3" />
                      ) : (
                        <Minus className="h-3 w-3" />
                      )}
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Node detail */}
      <AnimatePresence mode="wait">
        {selectedNode && (
          <motion.div
            key={selectedNode.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={SMOOTH}
            className="flex items-start justify-between gap-4 rounded-xl border border-accent/30 bg-accent-soft p-4"
          >
            <div className="space-y-1">
              <p className="text-xs font-semibold text-accent-emphasis">
                Detail Simpul{selectedNode.tag ? ` · ${selectedNode.tag}` : ''}
              </p>
              <h4 className="text-sm font-bold text-ink">
                <RichMathText text={selectedNode.title} />
              </h4>
              <p className="text-sm leading-relaxed text-muted">
                <RichMathText text={selectedNode.summary} />
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedNode(null)}
              aria-label="Tutup panel detail simpul"
              className="rounded-md p-1 text-muted transition-colors hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
