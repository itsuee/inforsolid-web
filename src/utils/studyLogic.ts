import type {
  CheckpointData,
  ConceptNode,
  CourseCardData,
  CourseProgressStats,
  QuizResult,
  SemesterProgress,
  StudyTopicData,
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

/** One standard Pomodoro focus session (25 minutes). */
export const POMODORO_SESSION_SECONDS = 25 * 60;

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
 * A topic belongs to a course when its display name contains the course title
 * (e.g. "Sistem Digital · IF-103" belongs to "Sistem Digital").
 */
export function topicBelongsToCourse(topic: StudyTopicData, course: CourseCardData): boolean {
  return topic.courseName.toLowerCase().includes(course.title.toLowerCase());
}

function countTopicCards(
  topic: StudyTopicData,
  mastered: Set<string>
): { totalCards: number; masteredCards: number } {
  let totalCards = 0;
  let masteredCards = 0;
  for (const card of topic.flashcards) {
    totalCards += 1;
    if (mastered.has(card.id)) masteredCards += 1;
  }
  return { totalCards, masteredCards };
}

/**
 * Real topic progress: weighted mastery of flashcards and (when answered) quiz results.
 * No fixed section percentages — the number only moves when the student actually masters something.
 */
export function computeTopicProgress(
  topic: StudyTopicData,
  masteredCardIds: string[],
  quiz?: QuizResult
): number {
  const { totalCards, masteredCards } = countTopicCards(topic, new Set(masteredCardIds));
  const cardRatio = totalCards > 0 ? masteredCards / totalCards : 0;
  const quizCorrect = quiz?.correct ?? 0;
  const quizTotal = quiz?.total ?? 0;
  const hasQuiz = quizTotal > 0;
  const quizRatio = hasQuiz ? Math.min(1, Math.max(0, quizCorrect / quizTotal)) : 0;

  if (hasQuiz && totalCards > 0) {
    return Math.round((cardRatio * 0.6 + quizRatio * 0.4) * 100);
  }
  if (hasQuiz) {
    return Math.round(quizRatio * 100);
  }
  return Math.round(cardRatio * 100);
}

/**
 * Semester-wide progress derived only from real activity: mastered flashcards
 * across every available topic. Replaces the old static course counters.
 */
export function calculateSemesterProgress(
  topics: Record<string, StudyTopicData>,
  masteredCardIds: string[]
): SemesterProgress {
  const mastered = new Set(masteredCardIds);
  let totalCards = 0;
  let masteredCards = 0;

  for (const topic of Object.values(topics)) {
    const stats = countTopicCards(topic, mastered);
    totalCards += stats.totalCards;
    masteredCards += stats.masteredCards;
  }

  return {
    masteredCards,
    totalCards,
    overallPercent: totalCards > 0 ? Math.round((masteredCards / totalCards) * 100) : 0,
  };
}

/** Per-course progress derived from the topics that actually exist for that course. */
export function computeCourseProgress(
  courses: CourseCardData[],
  topics: Record<string, StudyTopicData>,
  masteredCardIds: string[]
): Record<string, CourseProgressStats> {
  const mastered = new Set(masteredCardIds);
  const result: Record<string, CourseProgressStats> = {};

  for (const course of courses) {
    const courseTopics = Object.values(topics).filter((topic) =>
      topicBelongsToCourse(topic, course)
    );
    let totalCards = 0;
    let masteredCards = 0;
    for (const topic of courseTopics) {
      const stats = countTopicCards(topic, mastered);
      totalCards += stats.totalCards;
      masteredCards += stats.masteredCards;
    }
    result[course.id] = {
      courseId: course.id,
      topicCount: courseTopics.length,
      totalCards,
      masteredCards,
      percent: totalCards > 0 ? Math.round((masteredCards / totalCards) * 100) : 0,
    };
  }

  return result;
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
