import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

function parseModelJson<T>(rawText: string | undefined, fallbackLiteral: string): T {
  const cleaned = (rawText ?? fallbackLiteral)
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned || fallbackLiteral) as T;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY belum dikonfigurasi pada server. Atur GEMINI_API_KEY di AI Studio Secrets atau Environment Variables hosting (mis. Vercel).'
    ) as Error & { status?: number };
    err.status = 503;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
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
            },
            required: ['id', 'subtopic', 'priority', 'weightPercent', 'notes'],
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

export async function generateStudyTopic(params: {
  topicQuery: string;
  modeFocus?: string;
  attachmentContext?: string;
}) {
  const ai = getGeminiClient();
  const prompt = [
    `Kamu adalah dosen pembimbing & asisten akademik Teknik Informatika Semester 1 di Universitas Muhammadiyah Surabaya (UMSURA).`,
    `Buatkan paket materi belajar lengkap dan terstruktur untuk topik: "${params.topicQuery}".`,
    params.modeFocus ? `Fokus mode belajar saat ini: ${params.modeFocus}.` : '',
    params.attachmentContext
      ? `Konteks materi/kode/catatan mahasiswa yang dilampirkan:\n${params.attachmentContext.slice(0, 8000)}`
      : '',
    `Ketentuan ketat:`,
    `1. Bahasa Indonesia yang natural, hangat, jelas, dan mudah dipahami mahasiswa baru Informatika.`,
    `2. everydayAnalogy harus memakai analogi kehidupan sehari-hari sebelum definisi formal.`,
    `3. simplerExplanation harus lebih sederhana lagi untuk tombol "Jelaskan Lebih Sederhana Lagi".`,
    `4. calculationExamples: berikan 2 contoh soal terstruktur ("Level Dasar" dan "Level UAS") dengan formula LaTeX valid (tanpa tanda $ pembungkus, misalnya "\\frac{d}{dx}(x^3) = 3x^2"), diketahui, ditanya, rumusDipakai, langkah demi langkah bernomor, dan jawabanAkhir.`,
    `5. conceptMap: pohon hierarkis bersih maksimal 3-4 anak per level dan maksimal kedalaman 3 level, setiap ringkasan maksimal 2 kalimat padat.`,
    `6. prediksiUas: 4 kisiKisi (priority harus salah satu dari "Wajib Keluar", "Sering Jadi Jebakan", atau "Konsep Kunci"), 3 lecturerTraps (kesalahan umum mahasiswa saat UAS), dan 5 simulationQuestions (category: "Konsep", "Hitungan", atau "Code Tracing") lengkap dengan solutionSteps.`,
    `7. flashcards: 4 kartu hafalan, quiz: 3 soal pilihan ganda (4 opsi tiap soal).`,
    `8. codeStudio: berikan implementasi relevan topik dalam C++ (cppCode), Python (pythonCode), JavaScript (javascriptCode), dan Pseudocode (pseudocodeCode). Berikan 5 traceSteps untuk cppCode (activeLine 1-indexed sesuai baris pada cppCode!) dengan variabel dan memoryCells. Berikan scratchpadStarterJs yang bisa langsung dieksekusi dengan console.log di JavaScript. Berikan 3 challenges dengan mode "tebak_output", "cari_bug", dan "lengkapi_logika".`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: STUDY_TOPIC_SCHEMA,
      thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
    },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const raw = parseModelJson<any>(response.text, '{}');

  const slug = params.topicQuery
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  return {
    id: raw.id || slug || `topic-${Date.now()}`,
    courseName: raw.courseName || 'Teknik Informatika UMSURA',
    title: raw.title || params.topicQuery,
    subtitle: raw.subtitle || 'Materi Terstruktur Semester 1',
    isQuantitativeOrLogic: Boolean(raw.isQuantitativeOrLogic ?? true),
    everydayAnalogy: raw.everydayAnalogy,
    simplerExplanation: raw.simplerExplanation,
    formalDefinition: raw.formalDefinition,
    keyTakeaways: raw.keyTakeaways ?? [],
    calculationExamples: raw.calculationExamples ?? [],
    conceptMap: raw.conceptMap,
    prediksiUas: raw.prediksiUas,
    flashcards: raw.flashcards ?? [],
    quiz: raw.quiz ?? [],
    codeStudio: {
      complexityTime: raw.codeStudio?.complexityTime || 'O(n)',
      complexitySpace: raw.codeStudio?.complexitySpace || 'O(1)',
      primaryLanguage: 'cpp' as const,
      variants: {
        cpp: { language: 'cpp' as const, label: 'C++', code: raw.codeStudio?.cppCode || '' },
        python: { language: 'python' as const, label: 'Python', code: raw.codeStudio?.pythonCode || '' },
        javascript: { language: 'javascript' as const, label: 'JavaScript / Node.js', code: raw.codeStudio?.javascriptCode || '' },
        pseudocode: { language: 'pseudocode' as const, label: 'Pseudocode', code: raw.codeStudio?.pseudocodeCode || '' },
      },
      traceSteps: raw.codeStudio?.traceSteps ?? [],
      scratchpadStarterJs: raw.codeStudio?.scratchpadStarterJs || 'console.log("Siap diuji");',
      challenges: raw.codeStudio?.challenges ?? [],
    },
    diagramStudio: {
      visualType: 'array_algo' as const,
      youtubeQuery: raw.youtubeQuery || `${params.topicQuery} teknik informatika`,
      steps: [
        {
          id: 'd1',
          title: 'Tahap 1: Inisialisasi & Input',
          caption: `Memetakan struktur awal untuk ${raw.title || params.topicQuery}.`,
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

export async function generateMoreCalculationExamples(topicTitle: string, existingTitles: string[]) {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Buatkan 2 contoh soal hitungan baru (1 Level Dasar, 1 Level UAS) untuk topik "${topicTitle}" Informatika Semester 1 UMSURA. Hindari soal yang sama dengan: ${existingTitles.join(', ')}. Gunakan LaTeX murni tanpa tanda $ pada field *Latex.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: STUDY_TOPIC_SCHEMA.properties.calculationExamples.items,
      },
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  return parseModelJson<unknown[]>(response.text, '[]');
}

export async function reviewStudentCode(params: {
  topicTitle: string;
  challengePrompt: string;
  studentCodeOrAnswer: string;
  language: string;
  expectedAnswer?: string;
}) {
  const ai = getGeminiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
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
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  return parseModelJson<{
    isCorrect: boolean;
    feedback: string;
    hint: string;
    simulatedOutput?: string;
  }>(response.text, '{}');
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
Analisa soal dari gambar atau teks berikut dan berikan penyelesaian langkah demi langkah yang sangat jelas bagi mahasiswa Semester 1.
${params.questionText ? `Teks / Catatan tambahan soal: ${params.questionText}` : ''}
Gunakan format LaTeX murni (tanpa tanda $ pembungkus) pada field *Latex.`,
  });

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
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
      thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
    },
  });

  return parseModelJson<Record<string, unknown>>(response.text, '{}');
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

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `${formattedHistory ? `Riwayat percakapan:\n${formattedHistory}\n\n` : ''}Pertanyaan terbaru Izzam: ${params.message}`,
    config: {
      systemInstruction:
        'Kamu adalah asisten belajar pribadi untuk Izzam (mahasiswa Semester 1 Teknik Informatika Universitas Muhammadiyah Surabaya / UMSURA). Jawab dengan Bahasa Indonesia yang jelas, terstruktur, ramah, tanpa jargon berbelit. Jika ada rumus matematika/logika, bungkus formula inline dengan $...$ atau blok $$...$$. Jika ada kode, gunakan blok kode ```cpp / ```python.',
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
  });

  return {
    reply: response.text ?? 'Maaf, tidak ada respons yang dihasilkan.',
  };
}
