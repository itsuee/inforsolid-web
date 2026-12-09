export type NavSection = 'rangkum' | 'lensa' | 'chat' | 'catatan';

export type ModeFilter = 'semua' | 'konsep' | 'hitungan_kode' | 'prediksi_uas';

export type StudyLeftTab = 'ringkasan' | 'peta_konsep' | 'prediksi_uas' | 'latihan';

export type StudioRightTab = 'code_trace' | 'diagram';

export type CodeLanguage = 'cpp' | 'python' | 'javascript' | 'pseudocode';

export interface ConceptNode {
  id: string;
  title: string;
  summary: string;
  tag?: string;
  children?: ConceptNode[];
}

export interface CalculationStep {
  stepNumber: number;
  title: string;
  formulaLatex?: string;
  explanation: string;
}

export interface CalculationExample {
  id: string;
  level: 'Level Dasar' | 'Level UAS';
  title: string;
  soal: string;
  soalLatex?: string;
  diketahui: string[];
  ditanya: string;
  rumusDipakai: string;
  rumusLatex?: string;
  langkah: CalculationStep[];
  jawabanAkhir: string;
  jawabanLatex?: string;
}

export interface KisiKisiItem {
  id: string;
  subtopic: string;
  priority: 'Wajib Keluar' | 'Sering Jadi Jebakan' | 'Konsep Kunci';
  weightPercent: number;
  notes: string;
  coreMaterial?: string[];
  keyFormula?: string;
  memoryHook?: string;
}

export interface LecturerTrap {
  id: string;
  title: string;
  wrongHabit: string;
  correctApproach: string;
}

export interface ExamSimQuestion {
  id: string;
  category: 'Konsep' | 'Hitungan' | 'Code Tracing';
  question: string;
  questionLatex?: string;
  codeSnippet?: string;
  options?: string[];
  correctAnswer: string;
  solutionSteps: string[];
  solutionLatex?: string;
}

export interface FlashcardItem {
  id: string;
  front: string;
  frontLatex?: string;
  back: string;
  backLatex?: string;
  hint?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TraceVariable {
  name: string;
  value: string;
  type: string;
  changed?: boolean;
  address?: string;
}

export interface MemoryCell {
  label: string;
  address: string;
  value: string;
  pointsTo?: string;
  highlighted?: boolean;
}

export interface TraceStep {
  stepIndex: number;
  activeLine: number;
  explanation: string;
  variables: TraceVariable[];
  memoryCells: MemoryCell[];
  outputSoFar?: string;
}

export interface CodingChallenge {
  id: string;
  mode: 'tebak_output' | 'cari_bug' | 'lengkapi_logika';
  title: string;
  prompt: string;
  code: string;
  language: CodeLanguage;
  expectedAnswer: string;
  hint: string;
}

export interface DiagramStep {
  id: string;
  title: string;
  caption: string;
  visualType: 'logic_gate' | 'pointer_memory' | 'calculus_slope' | 'kmap_grid' | 'array_algo';
  stateData: Record<string, string | number | boolean | string[]>;
}

export interface CodeVariant {
  language: CodeLanguage;
  label: string;
  code: string;
  traceSteps?: TraceStep[];
}

export interface StudyTopicData {
  id: string;
  courseName: string;
  title: string;
  subtitle: string;
  isQuantitativeOrLogic: boolean;
  everydayAnalogy: string;
  simplerExplanation: string;
  formalDefinition: string;
  keyTakeaways: string[];
  calculationExamples: CalculationExample[];
  conceptMap: ConceptNode;
  prediksiUas: {
    kisiKisi: KisiKisiItem[];
    lecturerTraps: LecturerTrap[];
    simulationQuestions: ExamSimQuestion[];
  };
  flashcards: FlashcardItem[];
  quiz: QuizQuestion[];
  codeStudio: {
    complexityTime: string;
    complexitySpace: string;
    primaryLanguage: CodeLanguage;
    variants: Record<CodeLanguage, CodeVariant>;
    traceSteps: TraceStep[];
    scratchpadStarterJs: string;
    challenges: CodingChallenge[];
  };
  diagramStudio: {
    visualType: 'logic_gate' | 'pointer_memory' | 'calculus_slope' | 'kmap_grid' | 'array_algo';
    youtubeQuery: string;
    steps: DiagramStep[];
  };
}

export interface CourseCardData {
  id: string;
  code: string;
  title: string;
  shortDesc: string;
  wajibUas: boolean;
  defaultTopicId: string;
  iconKey: 'code' | 'calculus' | 'digital';
}

/** Per-course progress derived from real activity (mastered cards), never stored statically. */
export interface CourseProgressStats {
  courseId: string;
  topicCount: number;
  totalCards: number;
  masteredCards: number;
  percent: number;
}

/** Semester-wide progress derived from real activity across every available topic. */
export interface SemesterProgress {
  masteredCards: number;
  totalCards: number;
  overallPercent: number;
}

/** Latest quiz score for a topic, tracked so percentages reflect real performance. */
export interface QuizResult {
  correct: number;
  total: number;
  updatedAt: string;
}

export interface CheckpointData {
  courseId: string;
  topicId: string;
  courseTitle: string;
  topicTitle: string;
  sectionLabel: string;
  progressPercent: number;
  updatedAt: string;
}

export interface SemesterNote {
  id: string;
  title: string;
  course: string;
  content: string;
  pinned: boolean;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}
