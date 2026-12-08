import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildUpdatedCheckpoint,
  calculateSemesterProgress,
  clampCountdownDays,
  clampTraceStep,
  formatCountdownLabel,
  formatTimerMMSS,
  layoutConceptTree,
} from './studyLogic';
import type { CheckpointData, ConceptNode, CourseCardData, TraceStep } from '../types/study';

test('formatTimerMMSS formats minutes and seconds with zero padding', () => {
  assert.equal(formatTimerMMSS(1500), '25:00');
  assert.equal(formatTimerMMSS(65), '01:05');
  assert.equal(formatTimerMMSS(0), '00:00');
  assert.equal(formatTimerMMSS(-12), '00:00');
});

test('UAS countdown clamping and formatting', () => {
  assert.equal(clampCountdownDays(14), 14);
  assert.equal(clampCountdownDays(-5), 0);
  assert.equal(clampCountdownDays(500), 365);
  assert.equal(formatCountdownLabel(14), 'H-14 Menuju UAS');
  assert.equal(formatCountdownLabel(0), 'Hari H UAS');
});

test('calculateSemesterProgress aggregates course progress and mastered cards', () => {
  const courses: CourseCardData[] = [
    {
      id: 'c1',
      code: 'IF101',
      title: 'Dasar Pemrograman',
      shortDesc: 'C++',
      topicCount: 10,
      completedTopics: 5,
      wajibUas: true,
      defaultTopicId: 't1',
      iconKey: 'code',
    },
    {
      id: 'c2',
      code: 'IF102',
      title: 'Sistem Digital',
      shortDesc: 'Boolean',
      topicCount: 10,
      completedTopics: 5,
      wajibUas: true,
      defaultTopicId: 't2',
      iconKey: 'digital',
    },
  ];

  const stats = calculateSemesterProgress(courses, ['f1', 'f2'], 4);
  assert.equal(stats.completedTopics, 10);
  assert.equal(stats.totalTopics, 20);
  assert.equal(stats.overallPercent, 50);
  assert.equal(stats.projectedGpa, '3.59');
});

test('buildUpdatedCheckpoint clamps progress between 0 and 100', () => {
  const base: CheckpointData = {
    courseId: 'sisdig',
    topicId: 'gerbang-logika',
    courseTitle: 'Sistem Digital',
    topicTitle: 'Gerbang Logika',
    sectionLabel: 'Tabel Kebenaran',
    progressPercent: 65,
    updatedAt: '2026-12-01T00:00:00.000Z',
  };

  const next = buildUpdatedCheckpoint(base, {
    sectionLabel: 'Karnaugh Map',
    progressPercent: 120,
    updatedAt: '2026-12-02T00:00:00.000Z',
  });

  assert.equal(next.sectionLabel, 'Karnaugh Map');
  assert.equal(next.progressPercent, 100);
});

test('layoutConceptTree lays out non-overlapping sibling nodes and supports collapsing', () => {
  const tree: ConceptNode = {
    id: 'root',
    title: 'Sistem Digital',
    summary: 'Fondasi logika biner komputer.',
    children: [
      {
        id: 'n1',
        title: 'Gerbang Dasar',
        summary: 'AND, OR, NOT.',
        children: [
          { id: 'n1a', title: 'NAND & NOR', summary: 'Gerbang universal.' },
        ],
      },
      {
        id: 'n2',
        title: 'Aljabar Boolean',
        summary: 'Hukum De Morgan.',
      },
      {
        id: 'n3',
        title: 'Karnaugh Map',
        summary: 'Penyederhanaan ekspresi.',
      },
    ],
  };

  const expanded = layoutConceptTree(tree, new Set());
  assert.equal(expanded.nodes.length, 5);
  assert.equal(expanded.edges.length, 4);

  const depth1Nodes = expanded.nodes
    .filter((n) => n.depth === 1)
    .sort((a, b) => a.x - b.x);
  assert.equal(depth1Nodes.length, 3);
  assert.ok(depth1Nodes[0].x + depth1Nodes[0].width < depth1Nodes[1].x);
  assert.ok(depth1Nodes[1].x + depth1Nodes[1].width < depth1Nodes[2].x);

  for (const edge of expanded.edges) {
    assert.ok(edge.path.startsWith('M '));
  }

  const collapsed = layoutConceptTree(tree, new Set(['n1']));
  assert.equal(collapsed.nodes.length, 4);
  assert.equal(collapsed.edges.length, 3);
  assert.equal(collapsed.nodes.find((n) => n.id === 'n1')?.isCollapsed, true);
});

test('clampTraceStep stays within bounds', () => {
  const steps: TraceStep[] = [
    { stepIndex: 0, activeLine: 1, explanation: 'a', variables: [], memoryCells: [] },
    { stepIndex: 1, activeLine: 2, explanation: 'b', variables: [], memoryCells: [] },
  ];
  assert.equal(clampTraceStep(steps, -1), 0);
  assert.equal(clampTraceStep(steps, 1), 1);
  assert.equal(clampTraceStep(steps, 99), 1);
  assert.equal(clampTraceStep([], 2), 0);
});
