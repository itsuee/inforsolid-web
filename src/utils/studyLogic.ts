import type {
  CheckpointData,
  ConceptNode,
  CourseCardData,
  TraceStep,
} from '../types/study';

export interface PositionedConceptNode {
  id: string;
  title: string;
  summary: string;
  tag?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  depth: number;
  hasChildren: boolean;
  isCollapsed: boolean;
  parentId?: string;
}

export interface OrthogonalEdge {
  id: string;
  fromId: string;
  toId: string;
  path: string;
}

export interface ConceptTreeLayout {
  nodes: PositionedConceptNode[];
  edges: OrthogonalEdge[];
  width: number;
  height: number;
}

/**
 * Formats seconds into MM:SS with zero-padding for Pomodoro timer display.
 */
export function formatTimerMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Clamps and formats the UAS countdown value (e.g., H-14 Menuju UAS).
 */
export function clampCountdownDays(days: number): number {
  if (!Number.isFinite(days)) return 14;
  return Math.max(0, Math.min(365, Math.round(days)));
}

export function formatCountdownLabel(days: number): string {
  const d = clampCountdownDays(days);
  if (d === 0) return 'Hari H UAS';
  return `H-${d} Menuju UAS`;
}

/**
 * Computes overall Semester 1 target progress & projected GPA score from course completion and mastered flashcards.
 */
export function calculateSemesterProgress(
  courses: CourseCardData[],
  masteredCardIds: string[],
  totalAvailableCards: number
): {
  completedTopics: number;
  totalTopics: number;
  overallPercent: number;
  projectedGpa: string;
} {
  const totalTopics = courses.reduce((acc, c) => acc + c.topicCount, 0);
  const completedTopics = courses.reduce((acc, c) => acc + c.completedTopics, 0);
  const topicRatio = totalTopics > 0 ? completedTopics / totalTopics : 0;
  const cardRatio =
    totalAvailableCards > 0
      ? Math.min(1, masteredCardIds.length / totalAvailableCards)
      : 0;

  const overallPercent = Math.round((topicRatio * 0.75 + cardRatio * 0.25) * 100);
  const gpaVal = Math.min(4.0, 3.25 + (overallPercent / 100) * 0.68);
  return {
    completedTopics,
    totalTopics,
    overallPercent,
    projectedGpa: gpaVal.toFixed(2),
  };
}

/**
 * Updates checkpoint state cleanly while keeping progress between 0 and 100.
 */
export function buildUpdatedCheckpoint(
  prev: CheckpointData,
  patch: Partial<CheckpointData>
): CheckpointData {
  const nextProgress =
    patch.progressPercent !== undefined
      ? Math.max(0, Math.min(100, Math.round(patch.progressPercent)))
      : prev.progressPercent;

  return {
    ...prev,
    ...patch,
    progressPercent: nextProgress,
    updatedAt: patch.updatedAt ?? new Date().toISOString(),
  };
}

/**
 * Computes a clean Top-to-Bottom hierarchical orthogonal tree layout with 90-degree rounded elbow connectors.
 * Guarantees zero overlapping sibling nodes and respects collapsed branches.
 */
export function layoutConceptTree(
  root: ConceptNode,
  collapsedIds: Set<string>
): ConceptTreeLayout {
  const NODE_WIDTH = 188;
  const NODE_HEIGHT = 72;
  const H_GAP = 22;
  const V_GAP = 56;
  const PADDING = 24;

  interface MeasureNode {
    node: ConceptNode;
    depth: number;
    parentId?: string;
    children: MeasureNode[];
    subtreeWidth: number;
    x: number;
    y: number;
    isCollapsed: boolean;
    hasRawChildren: boolean;
  }

  function buildMeasure(
    node: ConceptNode,
    depth: number,
    parentId?: string
  ): MeasureNode {
    const rawChildren = (node.children ?? []).slice(0, 4);
    const isCollapsed = collapsedIds.has(node.id);
    const visibleChildren = isCollapsed ? [] : rawChildren;
    const measuredChildren = visibleChildren.map((child) =>
      buildMeasure(child, depth + 1, node.id)
    );

    const childrenWidth =
      measuredChildren.length > 0
        ? measuredChildren.reduce((sum, c) => sum + c.subtreeWidth, 0) +
          H_GAP * (measuredChildren.length - 1)
        : 0;

    const subtreeWidth = Math.max(NODE_WIDTH, childrenWidth);

    return {
      node,
      depth,
      parentId,
      children: measuredChildren,
      subtreeWidth,
      x: 0,
      y: PADDING + depth * (NODE_HEIGHT + V_GAP),
      isCollapsed,
      hasRawChildren: rawChildren.length > 0,
    };
  }

  const measuredRoot = buildMeasure(root, 0);

  function assignPositions(m: MeasureNode, leftOffset: number): void {
    m.x = leftOffset + (m.subtreeWidth - NODE_WIDTH) / 2;
    if (m.children.length === 0) return;

    const totalChildrenWidth =
      m.children.reduce((sum, c) => sum + c.subtreeWidth, 0) +
      H_GAP * (m.children.length - 1);

    let cursor = leftOffset + (m.subtreeWidth - totalChildrenWidth) / 2;
    for (const child of m.children) {
      assignPositions(child, cursor);
      cursor += child.subtreeWidth + H_GAP;
    }
  }

  assignPositions(measuredRoot, PADDING);

  const positionedNodes: PositionedConceptNode[] = [];
  const edges: OrthogonalEdge[] = [];
  let maxRight = 0;
  let maxBottom = 0;

  function collect(m: MeasureNode): void {
    maxRight = Math.max(maxRight, m.x + NODE_WIDTH);
    maxBottom = Math.max(maxBottom, m.y + NODE_HEIGHT);

    positionedNodes.push({
      id: m.node.id,
      title: m.node.title,
      summary: m.node.summary,
      tag: m.node.tag,
      x: m.x,
      y: m.y,
      width: NODE_WIDTH,
      height: NODE_HEIGHT,
      depth: m.depth,
      hasChildren: m.hasRawChildren,
      isCollapsed: m.isCollapsed,
      parentId: m.parentId,
    });

    for (const child of m.children) {
      const startX = m.x + NODE_WIDTH / 2;
      const startY = m.y + NODE_HEIGHT;
      const endX = child.x + NODE_WIDTH / 2;
      const endY = child.y;
      const midY = startY + (endY - startY) / 2;
      const r = 10;

      let path: string;
      if (Math.abs(startX - endX) < 1) {
        path = `M ${startX} ${startY} L ${endX} ${endY}`;
      } else {
        const dir = endX > startX ? 1 : -1;
        const radius = Math.min(r, Math.abs(endX - startX) / 2, (endY - startY) / 4);
        path = [
          `M ${startX} ${startY}`,
          `L ${startX} ${midY - radius}`,
          `Q ${startX} ${midY} ${startX + dir * radius} ${midY}`,
          `L ${endX - dir * radius} ${midY}`,
          `Q ${endX} ${midY} ${endX} ${midY + radius}`,
          `L ${endX} ${endY}`,
        ].join(' ');
      }

      edges.push({
        id: `${m.node.id}->${child.node.id}`,
        fromId: m.node.id,
        toId: child.node.id,
        path,
      });

      collect(child);
    }
  }

  collect(measuredRoot);

  return {
    nodes: positionedNodes,
    edges,
    width: Math.max(480, maxRight + PADDING),
    height: Math.max(260, maxBottom + PADDING),
  };
}

/**
 * Safely clamps an execution trace step index.
 */
export function clampTraceStep(steps: TraceStep[], targetIndex: number): number {
  if (steps.length === 0) return 0;
  return Math.max(0, Math.min(steps.length - 1, targetIndex));
}
