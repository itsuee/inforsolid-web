import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Maximize2, Minus, Plus, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { ConceptNode } from '../../types/study';
import { layoutConceptTree, type PositionedConceptNode } from '../../utils/studyLogic';

interface ConceptMapTreeProps {
  root: ConceptNode;
  onSelectNodeCheckpoint?: (nodeTitle: string) => void;
}

const SMOOTH_1S = {
  duration: 1.0,
  ease: [0.16, 1, 0.3, 1] as const,
};

export const ConceptMapTree: React.FC<ConceptMapTreeProps> = ({
  root,
  onSelectNodeCheckpoint,
}) => {
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set());
  const [selectedNode, setSelectedNode] = useState<PositionedConceptNode | null>(null);
  const [zoom, setZoom] = useState(0.84);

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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            Peta Konsep Hierarkis
          </h3>
          <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
            Klik simpul mana saja untuk melihat ringkasan, atau tekan +/- untuk membuka cabang.
          </p>
        </div>
        <div className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] p-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.1).toFixed(2))))}
            aria-label="Perkecil peta konsep"
            className="rounded-md p-1.5 text-[#475569] dark:text-[#94A3B8] hover:bg-white dark:hover:bg-[#161B22]"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-[11px] px-1.5 text-[#0F172A] dark:text-[#F1F5F9] tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
            aria-label="Perbesar peta konsep"
            className="rounded-md p-1.5 text-[#475569] dark:text-[#94A3B8] hover:bg-white dark:hover:bg-[#161B22]"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(0.84)}
            aria-label="Sesuaikan ukuran peta konsep"
            className="rounded-md p-1.5 text-[#475569] dark:text-[#94A3B8] hover:bg-white dark:hover:bg-[#161B22]"
            title="Fit View"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Orthogonal Layered Tree Canvas */}
      <div className="relative rounded-xl border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] overflow-auto min-h-[320px] max-h-[480px] p-3">
        <div
          className="relative origin-top-left transition-transform duration-500"
          style={{
            width: layout.width,
            height: layout.height,
            transform: `scale(${zoom})`,
          }}
        >
          {/* Orthogonal 90-degree Rounded Elbow SVG Connectors */}
          <svg
            width={layout.width}
            height={layout.height}
            className="absolute inset-0 pointer-events-none"
            aria-hidden="true"
          >
            {layout.edges.map((edge) => (
              <motion.path
                key={edge.id}
                d={edge.path}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                className="text-slate-300 dark:text-slate-700"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={SMOOTH_1S}
              />
            ))}
          </svg>

          {/* Nodes */}
          {layout.nodes.map((node) => {
            const isSelected = selectedNode?.id === node.id;
            const isRoot = node.depth === 0;
            return (
              <motion.div
                key={node.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={SMOOTH_1S}
                style={{
                  left: node.x,
                  top: node.y,
                  width: node.width,
                  height: node.height,
                }}
                className="absolute"
              >
                <div
                  className={`relative w-full h-full rounded-xl border transition-colors ${
                    isSelected
                      ? 'border-[#0F6B4E] bg-[#0F6B4E]/10 dark:bg-[#10B981]/15 dark:border-[#10B981]'
                      : isRoot
                      ? 'border-[#0F6B4E]/45 bg-white dark:bg-[#161B22]'
                      : 'border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] hover:border-[#0F6B4E]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedNode(node);
                      onSelectNodeCheckpoint?.(node.title);
                    }}
                    className={`w-full h-full rounded-xl px-3 py-2 text-left flex flex-col justify-center ${
                      node.hasChildren ? 'pr-9' : ''
                    }`}
                  >
                    <span className="text-xs font-bold text-[#0F172A] dark:text-[#F1F5F9] line-clamp-2 leading-snug">
                      {node.title}
                    </span>
                    {node.tag && (
                      <span className="mt-0.5 font-mono text-[10px] text-[#0F6B4E] dark:text-[#6EE7B7]">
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
                      className="absolute top-2 right-2 inline-flex h-5 w-5 items-center justify-center rounded-md border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] text-[#475569] dark:text-[#94A3B8] hover:border-[#0F6B4E] hover:text-[#0F6B4E]"
                    >
                      {node.isCollapsed ? (
                        <Plus className="w-3 h-3" />
                      ) : (
                        <Minus className="w-3 h-3" />
                      )}
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Slide-Up Node Detail Panel */}
      <AnimatePresence mode="wait">
        {selectedNode && (
          <motion.div
            key={selectedNode.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={SMOOTH_1S}
            className="rounded-xl border border-[#0F6B4E]/35 bg-white dark:bg-[#161B22] p-4 flex items-start justify-between gap-4"
          >
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#0F6B4E] dark:text-[#6EE7B7]">
                Detail Simpul{selectedNode.tag ? ` · ${selectedNode.tag}` : ''}
              </p>
              <h4 className="text-sm font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                {selectedNode.title}
              </h4>
              <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                {selectedNode.summary}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedNode(null)}
              aria-label="Tutup panel detail simpul"
              className="rounded-md p-1 text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
