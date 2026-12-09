import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

export const PRIMARY_MODEL = 'gemini-4-hydrogen';
export const FALLBACK_MODEL = 'gemini-3.1-flash-lite';

let cachedClientKey: string | null = null;
let cachedClient: GoogleGenAI | null = null;

// Coalesces identical concurrent requests to avoid duplicate queue pressure.
const inFlightRequests = new Map<string, Promise<unknown>>();

export function coalesceInFlight<T>(key: string, task: () => Promise<T>): Promise<T> {
  const existing = inFlightRequests.get(key) as Promise<T> | undefined;
  if (existing) {
    return existing;
  }
  const promise = task().finally(() => {
    inFlightRequests.delete(key);
  });
  inFlightRequests.set(key, promise);
  return promise;
}

export function extractJsonPayload(rawText: string | undefined, fallbackLiteral: string): string {
  const raw = (rawText ?? '').trim();
  if (!raw) return fallbackLiteral;

  const withoutFence = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  if (
    (withoutFence.startsWith('{') && withoutFence.endsWith('}')) ||
    (withoutFence.startsWith('[') && withoutFence.endsWith(']'))
  ) {
    return withoutFence;
  }

  // Try to locate outermost JSON object or array if the model included stray prose
  const firstObj = withoutFence.indexOf('{');
  const firstArr = withoutFence.indexOf('[');
  const startChar =
    firstArr !== -1 && (firstObj === -1 || firstArr < firstObj) ? '[' : '{';
  const endChar = startChar === '[' ? ']' : '}';
  const startIdx = startChar === '[' ? firstArr : firstObj;
  const endIdx = withoutFence.lastIndexOf(endChar);

  if (startIdx !== -1 && endIdx > startIdx) {
    return withoutFence.slice(startIdx, endIdx + 1);
  }

  return withoutFence || fallbackLiteral;
}

export function parseModelJson<T>(rawText: string | undefined, fallbackLiteral: string): T {
  const payload = extractJsonPayload(rawText, fallbackLiteral);
  return JSON.parse(payload) as T;
}

export function isTransientGeminiError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as {
    status?: number;
    statusCode?: number;
    code?: number | string;
    name?: string;
    message?: string;
    error?: { code?: number; status?: string; message?: string };
  };

  if (e.name === 'AbortError') return true;
  if (e instanceof SyntaxError) return true;

  const status = e.status ?? e.statusCode ?? e.error?.code;
  if (status === 408 || status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }

  // Never retry bad API keys or invalid arguments
  if (status === 400 || status === 401 || status === 403 || status === 404) {
    return false;
  }

  const msg = `${e.message ?? ''} ${e.error?.message ?? ''} ${e.error?.status ?? ''} ${String(e.code ?? '')}`.toLowerCase();
  if (msg.includes('api_key_invalid') || msg.includes('permission_denied')) {
    return false;
  }

  return (
    msg.includes('unavailable') ||
    msg.includes('resource_exhausted') ||
    msg.includes('deadline_exceeded') ||
    msg.includes('high demand') ||
    msg.includes('overloaded') ||
    msg.includes('rate limit') ||
    msg.includes('429') ||
    msg.includes('503') ||
    msg.includes('502') ||
    msg.includes('504') ||
    msg.includes('timeout') ||
    msg.includes('econnreset') ||
    msg.includes('etimedout') ||
    msg.includes('fetch failed') ||
    msg.includes('network')
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => {
          const err = new Error(`Waktu tunggu ${label} habis (${timeoutMs}ms).`) as Error & {
            status?: number;
            name?: string;
          };
          err.status = 504;
          err.name = 'AbortError';
          reject(err);
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export interface ResilientAttempt {
  model: string;
  useThinking: boolean;
  timeoutMs: number;
  delayBeforeMs: number;
}

export const DEFAULT_ATTEMPT_PLAN: ResilientAttempt[] = [
  { model: PRIMARY_MODEL, useThinking: true, timeoutMs: 22000, delayBeforeMs: 0 },
  { model: FALLBACK_MODEL, useThinking: false, timeoutMs: 18000, delayBeforeMs: 250 },
  { model: PRIMARY_MODEL, useThinking: true, timeoutMs: 22000, delayBeforeMs: 650 },
];

export async function callWithRetryAndFallback<T>(
  runner: (attempt: ResilientAttempt, attemptIndex: number) => Promise<T>,
  plan: ResilientAttempt[] = DEFAULT_ATTEMPT_PLAN,
  sleepFn: (ms: number) => Promise<void> = sleep
): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < plan.length; i++) {
    const attempt = plan[i];
    if (attempt.delayBeforeMs > 0) {
      const jitter = Math.floor(Math.random() * 120);
      await sleepFn(attempt.delayBeforeMs + jitter);
    }
    try {
      return await withTimeout(
        runner(attempt, i),
        attempt.timeoutMs,
        `respons model ${attempt.model}`
      );
    } catch (err) {
      lastError = err;
      const isLast = i === plan.length - 1;
      if (isLast || !isTransientGeminiError(err)) {
        throw err;
      }
    }
  }
  throw lastError;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY belum dikonfigurasi pada server. Atur GEMINI_API_KEY di AI Studio Secrets atau Environment Variables hosting (mis. Vercel).'
    ) as Error & { status?: number };
    err.status = 503;
    throw err;
  }
  if (cachedClient && cachedClientKey === apiKey) {
    return cachedClient;
  }
  cachedClientKey = apiKey;
  cachedClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
  return cachedClient;
}

const STUDY_TOPIC_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    id: { type: Type.STRING },
    courseName: { type: Type.STRING },
    title: { type: Type.STRING },
    subtitle: { type: Type.STRING },
    isQuantitativeOrLogic: { type: Type.BOOLEAN },
    everydayAnalogy: { type: Type.STRING },
    simplerExplanation: { type: Type.STRING },
    formalDefinition: { type: Type.STRING },
    keyTakeaways: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    calculationExamples: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          level: { type: Type.STRING },
          title: { type: Type.STRING },
          soal: { type: Type.STRING },
          soalLatex: { type: Type.STRING },
          diketahui: { type: Type.ARRAY, items: { type: Type.STRING } },
          ditanya: { type: Type.STRING },
          rumusDipakai: { type: Type.STRING },
          rumusLatex: { type: Type.STRING },
          langkah: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                stepNumber: { type: Type.INTEGER },
                title: { type: Type.STRING },
                formulaLatex: { type: Type.STRING },
                explanation: { type: Type.STRING },
              },
              required: ['stepNumber', 'title', 'explanation'],
            },
          },
          jawabanAkhir: { type: Type.STRING },
          jawabanLatex: { type: Type.STRING },
        },
        required: [
          'id',
          'level',
          'title',
          'soal',
          'diketahui',
          'ditanya',
          'rumusDipakai',
          'langkah',
          'jawabanAkhir',
        ],
      },
    },
    conceptMap: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.STRING },
        title: { type: Type.STRING },
        summary: { type: Type.STRING },
        tag: { type: Type.STRING },
        children: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              tag: { type: Type.STRING },
              children: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    tag: { type: Type.STRING },
                  },
                  required: ['id', 'title', 'summary'],
                },
              },
            },
            required: ['id', 'title', 'summary'],
          },
        },
      },
      required: ['id', 'title', 'summary'],
    },
    prediksiUas: {
      type: Type.OBJECT,
      properties: {
        kisiKisi: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              subtopic: { type: Type.STRING },
              priority: { type: Type.STRING },
              weightPercent: { type: Type.INTEGER },
              notes: { type: Type.STRING },
              coreMaterial: { type: Type.ARRAY, items: { type: Type.STRING } },
              keyFormula: { type: Type.STRING },
              memoryHook: { type: Type.STRING },
            },
            required: [
              'id',
              'subtopic',
              'priority',
              'weightPercent',
              'notes',
              'coreMaterial',
              'keyFormula',
              'memoryHook',
            ],
          },
        },
        lecturerTraps: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              wrongHabit: { type: Type.STRING },
              correctApproach: { type: Type.STRING },
            },
            required: ['id', 'title', 'wrongHabit', 'correctApproach'],
          },
        },
        simulationQuestions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              category: { type: Type.STRING },
              question: { type: Type.STRING },
              questionLatex: { type: Type.STRING },
              codeSnippet: { type: Type.STRING },
              correctAnswer: { type: Type.STRING },
              solutionSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
              solutionLatex: { type: Type.STRING },
            },
            required: ['id', 'category', 'question', 'correctAnswer', 'solutionSteps'],
          },
        },
      },
      required: ['kisiKisi', 'lecturerTraps', 'simulationQuestions'],
    },
    flashcards: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          front: { type: Type.STRING },
          frontLatex: { type: Type.STRING },
          back: { type: Type.STRING },
          backLatex: { type: Type.STRING },
          hint: { type: Type.STRING },
        },
        required: ['id', 'front', 'back'],
      },
    },
    quiz: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctIndex: { type: Type.INTEGER },
          explanation: { type: Type.STRING },
        },
        required: ['id', 'question', 'options', 'correctIndex', 'explanation'],
      },
    },
    codeStudio: {
      type: Type.OBJECT,
      properties: {
        complexityTime: { type: Type.STRING },
        complexitySpace: { type: Type.STRING },
        primaryLanguage: { type: Type.STRING },
        cppCode: { type: Type.STRING },
        pythonCode: { type: Type.STRING },
        javascriptCode: { type: Type.STRING },
        pseudocodeCode: { type: Type.STRING },
        scratchpadStarterJs: { type: Type.STRING },
        traceSteps: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              stepIndex: { type: Type.INTEGER },
              activeLine: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
              outputSoFar: { type: Type.STRING },
              variables: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    value: { type: Type.STRING },
                    type: { type: Type.STRING },
                    changed: { type: Type.BOOLEAN },
                    address: { type: Type.STRING },
                  },
                  required: ['name', 'value', 'type'],
                },
              },
              memoryCells: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    address: { type: Type.STRING },
                    value: { type: Type.STRING },
                    pointsTo: { type: Type.STRING },
                    highlighted: { type: Type.BOOLEAN },
                  },
                  required: ['label', 'address', 'value'],
                },
              },
            },
            required: ['stepIndex', 'activeLine', 'explanation', 'variables', 'memoryCells'],
          },
        },
        challenges: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              mode: { type: Type.STRING },
              title: { type: Type.STRING },
              prompt: { type: Type.STRING },
              code: { type: Type.STRING },
              language: { type: Type.STRING },
              expectedAnswer: { type: Type.STRING },
              hint: { type: Type.STRING },
            },
            required: ['id', 'mode', 'title', 'prompt', 'code', 'language', 'expectedAnswer', 'hint'],
          },
        },
      },
      required: [
        'complexityTime',
        'complexitySpace',
        'primaryLanguage',
        'cppCode',
        'pythonCode',
        'javascriptCode',
        'pseudocodeCode',
        'scratchpadStarterJs',
        'traceSteps',
        'challenges',
      ],
    },
    youtubeQuery: { type: Type.STRING },
  },
  required: [
    'id',
    'courseName',
    'title',
    'subtitle',
    'isQuantitativeOrLogic',
    'everydayAnalogy',
    'simplerExplanation',
    'formalDefinition',
    'keyTakeaways',
    'calculationExamples',
    'conceptMap',
    'prediksiUas',
    'flashcards',
    'quiz',
    'codeStudio',
    'youtubeQuery',
  ],
};

function normalizePriority(raw: unknown): 'Wajib Keluar' | 'Sering Jadi Jebakan' | 'Konsep Kunci' {
  if (raw === 'Wajib Keluar' || raw === 'Sering Jadi Jebakan' || raw === 'Konsep Kunci') {
    return raw;
  }
  const text = typeof raw === 'string' ? raw.toLowerCase() : '';
  if (text.includes('jebakan')) return 'Sering Jadi Jebakan';
  if (text.includes('wajib')) return 'Wajib Keluar';
  return 'Konsep Kunci';
}

function asStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val.map((item) => String(item ?? '').trim()).filter(Boolean);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeCalculationExamples(rawList: unknown): any[] {
  if (!Array.isArray(rawList)) return [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return rawList.map((ex: any, idx: number) => ({
    id: String(ex?.id || `ex-${Date.now()}-${idx}`),
    level: ex?.level === 'Level UAS' ? 'Level UAS' : 'Level Dasar',
    title: String(ex?.title || `Contoh Hitungan ${idx + 1}`),
    soal: String(ex?.soal || ''),
    soalLatex: ex?.soalLatex ? String(ex.soalLatex) : undefined,
    diketahui: asStringArray(ex?.diketahui),
    ditanya: String(ex?.ditanya || '-'),
    rumusDipakai: String(ex?.rumusDipakai || '-'),
    rumusLatex: ex?.rumusLatex ? String(ex.rumusLatex) : undefined,
    langkah: Array.isArray(ex?.langkah)
      ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ex.langkah.map((step: any, sIdx: number) => ({
          stepNumber: typeof step?.stepNumber === 'number' ? step.stepNumber : sIdx + 1,
          title: String(step?.title || `Langkah ${sIdx + 1}`),
          formulaLatex: step?.formulaLatex ? String(step.formulaLatex) : undefined,
          explanation: String(step?.explanation || ''),
        }))
      : [],
    jawabanAkhir: String(ex?.jawabanAkhir || '-'),
    jawabanLatex: ex?.jawabanLatex ? String(ex.jawabanLatex) : undefined,
  }));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeStudyTopic(raw: any, topicQuery: string) {
  const slug = topicQuery
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const topicTitle = String(raw?.title || topicQuery);
  const cppCode = String(raw?.codeStudio?.cppCode || '// Kode contoh C++ belum tersedia');
  const cppLineCount = Math.max(1, cppCode.split('\n').length);

  const rawKisi = Array.isArray(raw?.prediksiUas?.kisiKisi) ? raw.prediksiUas.kisiKisi : [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const kisiKisi = rawKisi.map((item: any, idx: number) => ({
    id: String(item?.id || `kisi-${idx + 1}`),
    subtopic: String(item?.subtopic || `Subtopik Prioritas ${idx + 1}`),
    priority: normalizePriority(item?.priority),
    weightPercent:
      typeof item?.weightPercent === 'number' && Number.isFinite(item.weightPercent)
        ? Math.max(5, Math.min(100, Math.round(item.weightPercent)))
        : 25,
    notes: String(item?.notes || ''),
    coreMaterial: asStringArray(item?.coreMaterial),
    keyFormula: item?.keyFormula ? String(item.keyFormula) : undefined,
    memoryHook: item?.memoryHook ? String(item.memoryHook) : undefined,
  }));

  const rawTraps = Array.isArray(raw?.prediksiUas?.lecturerTraps)
    ? raw.prediksiUas.lecturerTraps
    : [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const lecturerTraps = rawTraps.map((trap: any, idx: number) => ({
    id: String(trap?.id || `trap-${idx + 1}`),
    title: String(trap?.title || `Jebakan Umum ${idx + 1}`),
    wrongHabit: String(trap?.wrongHabit || ''),
    correctApproach: String(trap?.correctApproach || ''),
  }));

  const rawSim = Array.isArray(raw?.prediksiUas?.simulationQuestions)
    ? raw.prediksiUas.simulationQuestions
    : [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const simulationQuestions = rawSim.map((q: any, idx: number) => ({
    id: String(q?.id || `sim-${idx + 1}`),
    category:
      q?.category === 'Konsep' || q?.category === 'Hitungan' || q?.category === 'Code Tracing'
        ? q.category
        : 'Hitungan',
    question: String(q?.question || ''),
    questionLatex: q?.questionLatex ? String(q.questionLatex) : undefined,
    codeSnippet: q?.codeSnippet ? String(q.codeSnippet) : undefined,
    correctAnswer: String(q?.correctAnswer || '-'),
    solutionSteps: asStringArray(q?.solutionSteps),
    solutionLatex: q?.solutionLatex ? String(q.solutionLatex) : undefined,
  }));

  const rawTraces = Array.isArray(raw?.codeStudio?.traceSteps) ? raw.codeStudio.traceSteps : [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const traceSteps = rawTraces.map((step: any, idx: number) => ({
    stepIndex: typeof step?.stepIndex === 'number' ? step.stepIndex : idx,
    activeLine:
      typeof step?.activeLine === 'number' && Number.isFinite(step.activeLine)
        ? Math.max(1, Math.min(cppLineCount, Math.round(step.activeLine)))
        : 1,
    explanation: String(step?.explanation || ''),
    outputSoFar: step?.outputSoFar ? String(step.outputSoFar) : undefined,
    variables: Array.isArray(step?.variables)
      ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
        step.variables.map((v: any) => ({
          name: String(v?.name || 'var'),
          value: String(v?.value ?? ''),
          type: String(v?.type || 'auto'),
          changed: Boolean(v?.changed),
          address: v?.address ? String(v.address) : undefined,
        }))
      : [],
    memoryCells: Array.isArray(step?.memoryCells)
      ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
        step.memoryCells.map((c: any, cIdx: number) => ({
          label: String(c?.label || `cell${cIdx}`),
          address: String(c?.address || `0x7f0${cIdx}`),
          value: String(c?.value ?? ''),
          pointsTo: c?.pointsTo ? String(c.pointsTo) : undefined,
          highlighted: Boolean(c?.highlighted),
        }))
      : [],
  }));

  const rawChallenges = Array.isArray(raw?.codeStudio?.challenges) ? raw.codeStudio.challenges : [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const challenges = rawChallenges.map((ch: any, idx: number) => ({
    id: String(ch?.id || `ch-${idx + 1}`),
    mode:
      ch?.mode === 'tebak_output' || ch?.mode === 'cari_bug' || ch?.mode === 'lengkapi_logika'
        ? ch.mode
        : 'tebak_output',
    title: String(ch?.title || `Tantangan ${idx + 1}`),
    prompt: String(ch?.prompt || ''),
    code: String(ch?.code || cppCode),
    language:
      ch?.language === 'python' || ch?.language === 'javascript' || ch?.language === 'pseudocode'
        ? ch.language
        : ('cpp' as const),
    expectedAnswer: String(ch?.expectedAnswer || ''),
    hint: String(ch?.hint || 'Periksa alur eksekusi baris demi baris.'),
  }));

  const conceptMap =
    raw?.conceptMap && typeof raw.conceptMap === 'object' && raw.conceptMap.title
      ? raw.conceptMap
      : {
          id: 'root',
          title: topicTitle,
          summary: String(raw?.subtitle || 'Peta konsep inti materi kuliah.'),
          children: [],
        };

  return {
    id: String(raw?.id || slug || `topic-${Date.now()}`),
    courseName: String(raw?.courseName || 'Teknik Informatika UMSURA'),
    title: topicTitle,
    subtitle: String(raw?.subtitle || 'Materi Terstruktur Semester 1'),
    isQuantitativeOrLogic: Boolean(raw?.isQuantitativeOrLogic ?? true),
    everydayAnalogy: String(raw?.everydayAnalogy || raw?.formalDefinition || ''),
    simplerExplanation: String(raw?.simplerExplanation || raw?.everydayAnalogy || ''),
    formalDefinition: String(raw?.formalDefinition || ''),
    keyTakeaways: asStringArray(raw?.keyTakeaways),
    calculationExamples: normalizeCalculationExamples(raw?.calculationExamples),
    conceptMap,
    prediksiUas: {
      kisiKisi,
      lecturerTraps,
      simulationQuestions,
    },
    flashcards: Array.isArray(raw?.flashcards)
      ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
        raw.flashcards.map((fc: any, idx: number) => ({
          id: String(fc?.id || `fc-${slug}-${idx + 1}`),
          front: String(fc?.front || ''),
          frontLatex: fc?.frontLatex ? String(fc.frontLatex) : undefined,
          back: String(fc?.back || ''),
          backLatex: fc?.backLatex ? String(fc.backLatex) : undefined,
          hint: fc?.hint ? String(fc.hint) : undefined,
        }))
      : [],
    quiz: Array.isArray(raw?.quiz)
      ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
        raw.quiz.map((q: any, idx: number) => {
          const opts = asStringArray(q?.options);
          const safeIdx =
            typeof q?.correctIndex === 'number' && q.correctIndex >= 0 && q.correctIndex < opts.length
              ? q.correctIndex
              : 0;
          return {
            id: String(q?.id || `qz-${slug}-${idx + 1}`),
            question: String(q?.question || ''),
            options: opts,
            correctIndex: safeIdx,
            explanation: String(q?.explanation || ''),
          };
        })
      : [],
    codeStudio: {
      complexityTime: String(raw?.codeStudio?.complexityTime || 'O(n)'),
      complexitySpace: String(raw?.codeStudio?.complexitySpace || 'O(1)'),
      primaryLanguage: 'cpp' as const,
      variants: {
        cpp: { language: 'cpp' as const, label: 'C++', code: cppCode },
        python: {
          language: 'python' as const,
          label: 'Python',
          code: String(raw?.codeStudio?.pythonCode || '# Implementasi Python'),
        },
        javascript: {
          language: 'javascript' as const,
          label: 'JavaScript / Node.js',
          code: String(raw?.codeStudio?.javascriptCode || '// Implementasi JavaScript'),
        },
        pseudocode: {
          language: 'pseudocode' as const,
          label: 'Pseudocode',
          code: String(raw?.codeStudio?.pseudocodeCode || 'ALGORITMA Contoh'),
        },
      },
      traceSteps,
      scratchpadStarterJs: String(
        raw?.codeStudio?.scratchpadStarterJs || 'console.log("Siap diuji");'
      ),
      challenges,
    },
    diagramStudio: {
      visualType: 'array_algo' as const,
      youtubeQuery: String(raw?.youtubeQuery || `${topicQuery} teknik informatika`),
      steps: [
        {
          id: 'd1',
          title: 'Tahap 1: Inisialisasi & Input',
          caption: `Memetakan struktur awal untuk ${topicTitle}.`,
          visualType: 'array_algo' as const,
          stateData: { items: ['Input A', 'Proses', 'Memori', 'Output'], activeIndex: 0 },
        },
        {
          id: 'd2',
          title: 'Tahap 2: Transformasi Inti',
          caption: 'Evaluasi aturan logika atau iterasi utama berlangsung.',
          visualType: 'array_algo' as const,
          stateData: { items: ['Input A', 'Proses', 'Memori', 'Output'], activeIndex: 1 },
        },
        {
          id: 'd3',
          title: 'Tahap 3: Hasil Akhir Terverifikasi',
          caption: 'Nilai akhir dikembalikan dan siap diuji pada soal UAS.',
          visualType: 'array_algo' as const,
          stateData: { items: ['Input A', 'Proses', 'Memori', 'Output'], activeIndex: 3 },
        },
      ],
    },
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function normalizeLensaSolution(raw: any) {
  return {
    detectedTopic: String(raw?.detectedTopic || 'Topik Teknik Informatika'),
    problemSummary: String(raw?.problemSummary || 'Analisa soal'),
    diketahui: asStringArray(raw?.diketahui),
    ditanya: String(raw?.ditanya || '-'),
    rumusDipakai: String(raw?.rumusDipakai || '-'),
    rumusLatex: raw?.rumusLatex ? String(raw.rumusLatex) : undefined,
    langkah: Array.isArray(raw?.langkah)
      ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
        raw.langkah.map((step: any, idx: number) => ({
          stepNumber: typeof step?.stepNumber === 'number' ? step.stepNumber : idx + 1,
          title: String(step?.title || `Langkah ${idx + 1}`),
          formulaLatex: step?.formulaLatex ? String(step.formulaLatex) : undefined,
          explanation: String(step?.explanation || ''),
        }))
      : [],
    jawabanAkhir: String(raw?.jawabanAkhir || '-'),
    jawabanLatex: raw?.jawabanLatex ? String(raw.jawabanLatex) : undefined,
    commonMistakeWarning: String(
      raw?.commonMistakeWarning || 'Periksa kembali tanda operator dan urutan prioritas eksekusi.'
    ),
  };
}

export async function generateStudyTopic(params: {
  topicQuery: string;
  modeFocus?: string;
  attachmentContext?: string;
}) {
  const ai = getGeminiClient();
  const dedupeKey = `study:${params.topicQuery}:${params.modeFocus ?? ''}:${(params.attachmentContext ?? '').slice(0, 200)}`;

  return coalesceInFlight(dedupeKey, async () => {
    const prompt = [
      `Kamu adalah dosen pembimbing & asisten akademik Teknik Informatika Semester 1 di Universitas Muhammadiyah Surabaya (UMSURA).`,
      `Buatkan paket materi belajar lengkap dan terstruktur untuk topik: "${params.topicQuery}".`,
      params.modeFocus ? `Fokus mode belajar saat ini: ${params.modeFocus}.` : '',
      params.attachmentContext
        ? `Konteks materi/kode/catatan mahasiswa yang dilampirkan:\n${params.attachmentContext.slice(0, 8000)}`
        : '',
      `Ketentuan ketat:`,
      `1. Bahasa Indonesia yang natural, hangat, mengalir, dan mudah dicerna pikiran manusia—hindari kalimat pendek yang kaku, jangan gunakan tanda markdown seperti **tebal**, *miring*, atau backtick di dalam teks prosa, dan jelaskan setiap istilah teknis dengan akrab.`,
      `2. NOTASI MATEMATIKA WAJIB RAPI: Di seluruh teks prosa (everydayAnalogy, simplerExplanation, formalDefinition, keyTakeaways, kisiKisi.notes, coreMaterial, memoryHook, lecturerTraps, simulationQuestions, dan explanation langkah hitung), SELALU bungkus simbol atau rumus matematika dengan tanda $...$ (misalnya $\\mathbb{R}^3$, $\\mathbf{A} \\times \\mathbf{B} = -(\\mathbf{B} \\times \\mathbf{A})$, $\\|\\mathbf{C}\\| = \\|\\mathbf{A}\\|\\|\\mathbf{B}\\|\\sin\\theta$, $\\frac{df}{dx}$, $\\overline{A \\cdot B} = \\overline{A} + \\overline{B}$, $A \\oplus B$). JANGAN menulis teks mentah seperti "R3", "A x B", "sin(theta)", atau perintah LaTeX telanjang seperti "\\times" tanpa pembungkus $...$!`,
      `3. everydayAnalogy: Tulis 2–3 paragraf yang mengalir (pisahkan tiap paragraf dengan baris kosong \\n\\n, total ~120–170 kata). Bangun gambaran dunia nyata langkah demi langkah dan hubungkan langsung ke intuisi konsepnya sebelum masuk definisi formal.`,
      `4. simplerExplanation: Tulis 2 paragraf hangat dan ramah (~80–120 kata, dipisahkan \\n\\n) seperti kakak tingkat yang menjelaskan inti materi dari nol tanpa bahasa buku teks yang berat.`,
      `5. formalDefinition & keyTakeaways: Pada formalDefinition, tulis 2–3 paragraf utuh (pisahkan \\n\\n): Paragraf 1 menjelaskan definisi formal beserta notasi $...$; Paragraf 2 mengartikan SETIAP simbol di rumus itu dengan bahasa manusia biasa agar tidak membingungkan; Paragraf 3 menjelaskan mengapa konsep ini penting di Teknik Informatika. Pada keyTakeaways, tulis 4–5 poin kalimat utuh (masing-masing 1–2 kalimat lengkap yang menjelaskan aturan sekaligus alasannya).`,
      `6. calculationExamples: berikan 2 contoh soal terstruktur ("Level Dasar" dan "Level UAS") dengan formula LaTeX murni yang valid pada field *Latex (tanpa tanda $ pembungkus, misalnya "\\frac{d}{dx}(x^3) = 3x^2"). Pada setiap langkah (langkah[].explanation), jelaskan 2 kalimat lengkap tentang MENGAPA langkah itu dilakukan, bukan sekadar mengulang angkanya.`,
      `7. conceptMap: pohon hierarkis bersih maksimal 3-4 anak per level dan maksimal kedalaman 3 level, setiap ringkasan maksimal 2 kalimat padat.`,
      `8. prediksiUas: 4 kisiKisi (priority harus salah satu dari "Wajib Keluar", "Sering Jadi Jebakan", atau "Konsep Kunci"). Setiap butir kisiKisi WAJIB berbobot & mudah diingat:`,
      `   - notes: 1–2 kalimat utuh tentang bagaimana soal ini biasa diuji dosen di UAS.`,
      `   - coreMaterial: 3–4 poin kalimat lengkap (masing-masing 1–2 kalimat utuh, DILARANG keras menulis potongan 2–3 kata seperti "Gunakan determinan" atau "Komponen i, j, k"!). Jelaskan aturan mainnya sekaligus simbol matematikanya dalam $...$.`,
      `   - keyFormula: Untuk topik matematika/logika/aljabar, tulis rumus LaTeX valid yang dibungkus $...$ (atau blok matriks seperti "$\\det \\begin{vmatrix} \\mathbf{i} & \\mathbf{j} & \\mathbf{k} \\\\ a_1 & a_2 & a_3 \\\\ b_1 & b_2 & b_3 \\end{vmatrix}$"); untuk topik pemrograman, tulis sintaks kode C++/Python yang bersih.`,
      `   - memoryHook: 1 kalimat trik ingat cepat / jembatan keledai yang langsung menghubungkan intuisi ke rumus.`,
      `   Sertakan juga 3 lecturerTraps dan 5 simulationQuestions dengan pembahasan langkah demi langkah yang jelas.`,
      `9. flashcards: 4 kartu hafalan, quiz: 3 soal pilihan ganda (4 opsi tiap soal) dengan pembahasan yang memakai simbol $...$ rapi.`,
      `10. codeStudio: berikan implementasi relevan topik dalam C++ (cppCode), Python (pythonCode), JavaScript (javascriptCode), dan Pseudocode (pseudocodeCode). Berikan 5 traceSteps untuk cppCode (activeLine 1-indexed sesuai baris pada cppCode!) dengan variabel dan memoryCells. Berikan scratchpadStarterJs yang bisa langsung dieksekusi dengan console.log di JavaScript. Berikan 3 challenges dengan mode "tebak_output", "cari_bug", dan "lengkapi_logika".`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const raw = await callWithRetryAndFallback(async ({ model, useThinking }) => {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: STUDY_TOPIC_SCHEMA,
          ...(useThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
        },
      });
      return parseModelJson<Record<string, unknown>>(response.text, '{}');
    });

    return normalizeStudyTopic(raw, params.topicQuery);
  });
}

export async function generateMoreCalculationExamples(topicTitle: string, existingTitles: string[]) {
  const ai = getGeminiClient();
  const dedupeKey = `more:${topicTitle}:${existingTitles.join('|')}`;

  return coalesceInFlight(dedupeKey, async () => {
    const rawList = await callWithRetryAndFallback(async ({ model, useThinking }) => {
      const response = await ai.models.generateContent({
        model,
        contents: `Buatkan 2 contoh soal hitungan baru (1 Level Dasar, 1 Level UAS) untuk topik "${topicTitle}" Informatika Semester 1 UMSURA. Hindari soal yang sama dengan: ${existingTitles.join(', ')}. Gunakan LaTeX murni tanpa tanda $ pada field *Latex, dan bungkus simbol matematika di dalam teks prosa/penjelasan dengan $...$. Jelaskan tiap langkah secara runtut dan mudah dipahami manusia.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: STUDY_TOPIC_SCHEMA.properties.calculationExamples.items,
          },
          ...(useThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
        },
      });
      return parseModelJson<unknown[]>(response.text, '[]');
    });

    return normalizeCalculationExamples(rawList);
  });
}

export async function reviewStudentCode(params: {
  topicTitle: string;
  challengePrompt: string;
  studentCodeOrAnswer: string;
  language: string;
  expectedAnswer?: string;
}) {
  const ai = getGeminiClient();
  const dedupeKey = `review:${params.topicTitle}:${params.language}:${params.studentCodeOrAnswer.slice(0, 200)}`;

  return coalesceInFlight(dedupeKey, async () => {
    const raw = await callWithRetryAndFallback(async ({ model, useThinking }) => {
      const response = await ai.models.generateContent({
        model,
        contents: `Kamu adalah asisten praktikum pemrograman UMSURA.
Topik: ${params.topicTitle}
Bahasa: ${params.language}
Instruksi soal: ${params.challengePrompt}
${params.expectedAnswer ? `Acuan jawaban: ${params.expectedAnswer}` : ''}
Jawaban / Kode Mahasiswa:
${params.studentCodeOrAnswer}

Berikan evaluasi konstruktif dalam Bahasa Indonesia: apakah logikanya sudah tepat, potensi bug (seperti off-by-one, pointer liar, atau tipe data), dan petunjuk perbaikan singkat.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isCorrect: { type: Type.BOOLEAN },
              feedback: { type: Type.STRING },
              hint: { type: Type.STRING },
              simulatedOutput: { type: Type.STRING },
            },
            required: ['isCorrect', 'feedback', 'hint'],
          },
          ...(useThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
        },
      });

      return parseModelJson<{
        isCorrect?: boolean;
        feedback?: string;
        hint?: string;
        simulatedOutput?: string;
      }>(response.text, '{}');
    });

    return {
      isCorrect: Boolean(raw?.isCorrect),
      feedback: String(raw?.feedback || 'Evaluasi selesai.'),
      hint: String(raw?.hint || ''),
      simulatedOutput: raw?.simulatedOutput ? String(raw.simulatedOutput) : undefined,
    };
  });
}

export async function solveLensaProblem(params: {
  questionText?: string;
  imageBase64?: string;
  mimeType?: string;
}) {
  const ai = getGeminiClient();
  const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];

  if (params.imageBase64 && params.mimeType) {
    parts.push({
      inlineData: {
        mimeType: params.mimeType,
        data: params.imageBase64,
      },
    });
  }

  parts.push({
    text: `Kamu adalah tutor ahli Teknik Informatika (Dasar Pemrograman C++, Kalkulus, Aljabar Linear, Sistem Digital, Matematika Diskrit) di UMSURA.
Analisa soal dari gambar atau teks berikut dan berikan penyelesaian langkah demi langkah yang sangat jelas, runtut, dan mudah dicerna mahasiswa Semester 1.
${params.questionText ? `Teks / Catatan tambahan soal: ${params.questionText}` : ''}
Gunakan format LaTeX murni (tanpa tanda $ pembungkus) pada field *Latex, dan bungkus simbol matematika di dalam teks penjelasan dengan $...$ agar rapi.`,
  });

  const dedupeKey = `lensa:${(params.questionText ?? '').slice(0, 150)}:${(params.imageBase64 ?? '').slice(0, 64)}`;

  return coalesceInFlight(dedupeKey, async () => {
    const raw = await callWithRetryAndFallback(async ({ model, useThinking }) => {
      const response = await ai.models.generateContent({
        model,
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedTopic: { type: Type.STRING },
              problemSummary: { type: Type.STRING },
              diketahui: { type: Type.ARRAY, items: { type: Type.STRING } },
              ditanya: { type: Type.STRING },
              rumusDipakai: { type: Type.STRING },
              rumusLatex: { type: Type.STRING },
              langkah: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stepNumber: { type: Type.INTEGER },
                    title: { type: Type.STRING },
                    formulaLatex: { type: Type.STRING },
                    explanation: { type: Type.STRING },
                  },
                  required: ['stepNumber', 'title', 'explanation'],
                },
              },
              jawabanAkhir: { type: Type.STRING },
              jawabanLatex: { type: Type.STRING },
              commonMistakeWarning: { type: Type.STRING },
            },
            required: [
              'detectedTopic',
              'problemSummary',
              'diketahui',
              'ditanya',
              'rumusDipakai',
              'langkah',
              'jawabanAkhir',
              'commonMistakeWarning',
            ],
          },
          ...(useThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM } } : {}),
        },
      });

      return parseModelJson<Record<string, unknown>>(response.text, '{}');
    });

    return normalizeLensaSolution(raw);
  });
}

export async function chatWithTutor(params: {
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
  message: string;
}) {
  const ai = getGeminiClient();
  const formattedHistory = params.history
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'Izzam' : 'Asisten'}: ${m.text}`)
    .join('\n');

  return callWithRetryAndFallback(async ({ model, useThinking }) => {
    const response = await ai.models.generateContent({
      model,
      contents: `${formattedHistory ? `Riwayat percakapan:\n${formattedHistory}\n\n` : ''}Pertanyaan terbaru Izzam: ${params.message}`,
      config: {
        systemInstruction:
          'Kamu adalah asisten belajar pribadi untuk Izzam (mahasiswa Semester 1 Teknik Informatika Universitas Muhammadiyah Surabaya / UMSURA). Jawab dengan Bahasa Indonesia yang jelas, terstruktur, ramah, tanpa jargon berbelit. Jika ada rumus matematika/logika, bungkus formula inline dengan $...$ atau blok $$...$$. Jika ada kode, gunakan blok kode ```cpp / ```python.',
        ...(useThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
      },
    });

    return {
      reply: response.text?.trim() || 'Maaf, tidak ada respons yang dihasilkan.',
    };
  });
}
