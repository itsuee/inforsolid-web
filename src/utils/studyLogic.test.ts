import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildUpdatedCheckpoint,
  calculateSemesterProgress,
  clampCountdownDays,
  clampTraceStep,
  computeCourseProgress,
  computeTopicProgress,
  formatCountdownLabel,
  formatTimerMMSS,
  layoutConceptTree,
} from './studyLogic';
import type {
  CheckpointData,
  ConceptNode,
  CourseCardData,
  StudyTopicData,
  TraceStep,
} from '../types/study';

function makeTopic(id: string, courseName: string, cardIds: string[]): StudyTopicData {
  return {
    id,
    courseName,
    title: id,
    subtitle: '',
    isQuantitativeOrLogic: false,
    everydayAnalogy: '',
    simplerExplanation: '',
    formalDefinition: '',
    keyTakeaways: [],
    calculationExamples: [],
    conceptMap: { id: `${id}-root`, title: id, summary: '' },
    prediksiUas: { kisiKisi: [], lecturerTraps: [], simulationQuestions: [] },
    flashcards: cardIds.map((cardId) => ({ id: cardId, front: cardId, back: cardId })),
    quiz: [],
    codeStudio: {
      complexityTime: '',
      complexitySpace: '',
      primaryLanguage: 'cpp',
      variants: {} as StudyTopicData['codeStudio']['variants'],
      traceSteps: [],
      scratchpadStarterJs: '',
      challenges: [],
    },
    diagramStudio: { visualType: 'logic_gate', youtubeQuery: '', steps: [] },
  };
}

function makeCourse(id: string, title: string): CourseCardData {
  return {
    id,
    code: id.toUpperCase(),
    title,
    shortDesc: '',
    wajibUas: true,
    defaultTopicId: `${id}-topic`,
    iconKey: 'code',
  };
}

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

test('calculateSemesterProgress derives percentages from existing cards only', () => {
  const topics: Record<string, StudyTopicData> = {
    t1: makeTopic('t1', 'Sistem Digital · IF-103', ['a', 'b']),
    t2: makeTopic('t2', 'Kalkulus & Aljabar · IF-102', ['c']),
  };

  const stats = calculateSemesterProgress(topics, ['a', 'c', 'stale-id']);
  assert.equal(stats.masteredCards, 2);
  assert.equal(stats.totalCards, 3);
  assert.equal(stats.overallPercent, 67);

  assert.deepEqual(calculateSemesterProgress({}, ['a']), {
    masteredCards: 0,
    totalCards: 0,
    overallPercent: 0,
  });
});

test('computeCourseProgress attributes topics to their course', () => {
  const courses = [makeCourse('sisdig', 'Sistem Digital'), makeCourse('kalkulus', 'Kalkulus & Aljabar')];
  const topics: Record<string, StudyTopicData> = {
    t1: makeTopic('t1', 'Sistem Digital · IF-103', ['a', 'b']),
    t2: makeTopic('t2', 'Sistem Digital · IF-103', ['c']),
    t3: makeTopic('t3', 'Kalkulus & Aljabar · IF-102', ['d']),
  };

  const stats = computeCourseProgress(courses, topics, ['a', 'c', 'd']);
  assert.deepEqual(stats.sisdig, {
    courseId: 'sisdig',
    topicCount: 2,
    totalCards: 3,
    masteredCards: 2,
    percent: 67,
  });
  assert.deepEqual(stats.kalkulus, {
    courseId: 'kalkulus',
    topicCount: 1,
    totalCards: 1,
    masteredCards: 1,
    percent: 100,
  });
});

test('computeTopicProgress blends card mastery and quiz performance', () => {
  const topic = makeTopic('t', 'Sistem Digital · IF-103', ['a', 'b']);

  // 1/2 cards mastered (50%) + 1/2 quiz correct (50%) → 50%
  assert.equal(
    computeTopicProgress(topic, ['a'], { correct: 1, total: 2, updatedAt: '' }),
    50
  );
  // No quiz → card mastery only
  assert.equal(computeTopicProgress(topic, ['a', 'b']), 100);
  // Quiz only when a topic has no flashcards
  const quizOnly = makeTopic('q', 'Sistem Digital · IF-103', []);
  assert.equal(
    computeTopicProgress(quizOnly, [], { correct: 3, total: 4, updatedAt: '' }),
    75
  );
  // Nothing mastered → 0, never a hardcoded floor
  assert.equal(computeTopicProgress(topic, []), 0);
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
