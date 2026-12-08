import type {
  CheckpointData,
  CourseCardData,
  SemesterNote,
  StudyTopicData,
} from '../types/study';

export const CORE_COURSES: CourseCardData[] = [
  {
    id: 'daspro',
    code: 'IF-101',
    title: 'Dasar Pemrograman',
    shortDesc: 'C++, Array, Pointer & Algoritma Terstruktur',
    topicCount: 12,
    completedTopics: 8,
    wajibUas: true,
    defaultTopicId: 'dasar-pemrograman-pointer',
    iconKey: 'code',
  },
  {
    id: 'kalkulus',
    code: 'IF-102',
    title: 'Kalkulus & Aljabar',
    shortDesc: 'Limit, Turunan, Integral & Matriks Linear',
    topicCount: 10,
    completedTopics: 6,
    wajibUas: true,
    defaultTopicId: 'kalkulus-turunan',
    iconKey: 'calculus',
  },
  {
    id: 'sisdig',
    code: 'IF-103',
    title: 'Sistem Digital',
    shortDesc: 'Aljabar Boolean, Gerbang Logika & K-Map',
    topicCount: 10,
    completedTopics: 7,
    wajibUas: true,
    defaultTopicId: 'sistem-digital-gerbang-logika',
    iconKey: 'digital',
  },
];

export const QUICK_TOPIC_CHIPS = [
  { label: 'Gerbang Logika', topicId: 'sistem-digital-gerbang-logika', query: 'Sistem Digital: Gerbang Logika' },
  { label: 'Kalkulus: Turunan', topicId: 'kalkulus-turunan', query: 'Kalkulus: Turunan dan Aturan Rantai' },
  { label: 'Dasar Pemrograman: Pointer', topicId: 'dasar-pemrograman-pointer', query: 'Dasar Pemrograman: Pointer & Array C++' },
  { label: 'Karnaugh Map', topicId: 'karnaugh-map', query: 'Karnaugh Map (K-Map) 4 Variabel' },
];

export const DEFAULT_CHECKPOINT: CheckpointData = {
  courseId: 'sisdig',
  topicId: 'sistem-digital-gerbang-logika',
  courseTitle: 'Sistem Digital',
  topicTitle: 'Gerbang Logika',
  sectionLabel: 'Tabel Kebenaran',
  progressPercent: 65,
  updatedAt: '2026-12-07T10:30:00.000Z',
};

export const INITIAL_SEMESTER_NOTES: SemesterNote[] = [
  {
    id: 'note-1',
    title: 'Ringkasan Operator Pointer * dan & di C++',
    course: 'Dasar Pemrograman',
    content:
      'Simbol & mengambil alamat memori (address-of), sedangkan * saat deklarasi menandakan variabel pointer dan saat ekspresi mengambil nilai di alamat tersebut (dereference). Jangan pernah dereference pointer yang belum diinisialisasi.',
    pinned: true,
    updatedAt: '2026-12-06T19:15:00.000Z',
  },
  {
    id: 'note-2',
    title: 'Hukum De Morgan untuk Soal Penyederhanaan UAS',
    course: 'Sistem Digital',
    content:
      'Ingat dua hukum utama: (A . B)\' = A\' + B\' dan (A + B)\' = A\' . B\'. Pecah garis komplemen dan ubah tanda AND menjadi OR (atau sebaliknya).',
    pinned: false,
    updatedAt: '2026-12-05T14:20:00.000Z',
  },
  {
    id: 'note-3',
    title: 'Aturan Rantai (Chain Rule) Turunan Fungsi Komposisi',
    course: 'Kalkulus & Aljabar',
    content:
      'Jika y = (u(x))^n, turunkan pangkat luar dulu menjadi n*(u(x))^(n-1), lalu JANGAN lupa kalikan dengan u\'(x). Jebakan UAS paling sering lupa mengalikan turunan bagian dalam.',
    pinned: false,
    updatedAt: '2026-12-04T09:45:00.000Z',
  },
];

export const SEED_TOPICS: Record<string, StudyTopicData> = {
  'sistem-digital-gerbang-logika': {
    id: 'sistem-digital-gerbang-logika',
    courseName: 'Sistem Digital · IF-103',
    title: 'Gerbang Logika & Aljabar Boolean',
    subtitle: 'Tabel Kebenaran, Gerbang Universal NAND/NOR, dan Penyederhanaan Hukum Boolean',
    isQuantitativeOrLogic: true,
    everydayAnalogy:
      'Bayangkan gerbang logika seperti saklar lampu pintar di ruang lab UMSURA. Gerbang AND berarti lampu hanya menyala jika saklar pintu DAN saklar meja keduanya ON. Gerbang OR berarti lampu menyala jika salah satu saklar saja ON, sedangkan NOT membalikkan kondisi saklar.',
    simplerExplanation:
      'Komputer hanya mengenal angka 1 (ada listrik / Benar) dan 0 (mati / Salah). Gerbang logika adalah aturan sederhana untuk menggabungkan sinyal 0 dan 1 itu menjadi keputusan baru.',
    formalDefinition:
      'Gerbang logika adalah blok penyusun dasar rangkaian digital yang mengimplementasikan fungsi Aljabar Boolean f: {0,1}^n -> {0,1} menggunakan operasi dasar konjungsi (AND), disjungsi (OR), dan negasi (NOT), serta kombinasinya (NAND, NOR, XOR, XNOR).',
    keyTakeaways: [
      'Gerbang AND menghasilkan 1 hanya jika seluruh input bernilai 1; gerbang OR menghasilkan 1 jika minimal satu input bernilai 1.',
      'NAND dan NOR disebut Universal Gate karena dapat membentuk seluruh fungsi logika lainnya.',
      'Hukum De Morgan mengubah komplemen perkalian menjadi penjumlahan komplemen dan sebaliknya.',
      'Gerbang XOR bernilai 1 apabila kedua input berbeda (A != B), sangat krusial pada rangkaian penjumlah (Half Adder).',
    ],
    calculationExamples: [
      {
        id: 'sisdig-ex-1',
        level: 'Level Dasar',
        title: 'Evaluasi Ekspresi Logika & Konversi Biner-Desimal',
        soal: 'Diketahui input biner A = 1, B = 0, dan C = 1. Hitung nilai output Y serta nyatakan hasilnya bersama nilai desimal dari bilangan biner 3-bit ABC.',
        soalLatex: 'Y = (A \\cdot B) + (\\overline{B} \\cdot C), \\quad \\text{untuk } A=1, B=0, C=1',
        diketahui: ['A = 1', 'B = 0', 'C = 1', 'Susunan bit 3-bit = (101)_2'],
        ditanya: 'Nilai output Y dan nilai desimal dari (101)_2',
        rumusDipakai: 'Prioritas Boolean: Komplemen (NOT) -> AND -> OR, dan bobot biner 2^n',
        rumusLatex: '(b_2 b_1 b_0)_2 = b_2 \\cdot 2^2 + b_1 \\cdot 2^1 + b_0 \\cdot 2^0',
        langkah: [
          {
            stepNumber: 1,
            title: 'Hitung operasi komplemen terlebih dahulu',
            formulaLatex: '\\overline{B} = \\overline{0} = 1',
            explanation: 'Karena B bernilai 0, negasinya menghasilkan 1.',
          },
          {
            stepNumber: 2,
            title: 'Evaluasi kedua suku AND',
            formulaLatex: 'A \\cdot B = 1 \\cdot 0 = 0, \\qquad \\overline{B} \\cdot C = 1 \\cdot 1 = 1',
            explanation: 'Suku pertama bernilai 0 karena salah satu input nol, sedangkan suku kedua bernilai 1 karena kedua faktor bernilai 1.',
          },
          {
            stepNumber: 3,
            title: 'Gabungkan dengan operasi OR dan konversi biner',
            formulaLatex: 'Y = 0 + 1 = 1, \\qquad (101)_2 = 1\\cdot 4 + 0\\cdot 2 + 1\\cdot 1 = 5_{10}',
            explanation: 'Operasi OR menghasilkan 1 bila ada minimal satu suku bernilai 1. Bilangan biner 101 setara dengan 5 dalam desimal.',
          },
        ],
        jawabanAkhir: 'Y = 1 dan nilai desimal (101)_2 = 5',
        jawabanLatex: 'Y = 1 \\quad \\text{dan} \\quad (101)_2 = 5_{10}',
      },
      {
        id: 'sisdig-ex-2',
        level: 'Level UAS',
        title: 'Penyederhanaan Aljabar Boolean dengan Hukum De Morgan',
        soal: 'Sederhanakan fungsi logika F(A, B, C) berikut hingga bentuk paling minimal.',
        soalLatex: 'F(A,B,C) = \\overline{\\overline{A \\cdot B} + C} + B \\cdot C',
        diketahui: ['Ekspresi Boolean 3 variabel: A, B, C', 'Hukum De Morgan & Distribusi Boolean'],
        ditanya: 'Bentuk paling sederhana dari F(A,B,C)',
        rumusDipakai: 'De Morgan: (X + Y)\' = X\' . Y\' dan Hukum Absorpsi: X + X\'Y = X + Y',
        rumusLatex: '\\overline{X + Y} = \\overline{X} \\cdot \\overline{Y}, \\qquad \\overline{\\overline{X}} = X',
        langkah: [
          {
            stepNumber: 1,
            title: 'Terapkan Hukum De Morgan pada suku pertama',
            formulaLatex: '\\overline{\\overline{A \\cdot B} + C} = \\overline{\\overline{A \\cdot B}} \\cdot \\overline{C} = (A \\cdot B) \\cdot \\overline{C}',
            explanation: 'Garis komplemen terluar dipecah sehingga tanda + berubah menjadi titik (AND), dan negasi ganda pada (A.B) saling menghilangkan.',
          },
          {
            stepNumber: 2,
            title: 'Substitusikan kembali ke persamaan awal',
            formulaLatex: 'F = A \\cdot B \\cdot \\overline{C} + B \\cdot C',
            explanation: 'Sekarang kita memiliki dua suku penjumlahan yang sama-sama mengandung faktor B.',
          },
          {
            stepNumber: 3,
            title: 'Faktorkan variabel B dan gunakan identitas absorpsi',
            formulaLatex: 'F = B \\cdot (A \\cdot \\overline{C} + C) = B \\cdot (A + C) = A \\cdot B + B \\cdot C',
            explanation: 'Ingat identitas Boolean X.C\' + C = X + C. Dengan X = A, ekspresi di dalam kurung menyusut menjadi (A + C).',
          },
        ],
        jawabanAkhir: 'F(A,B,C) = B(A + C) atau AB + BC',
        jawabanLatex: 'F(A,B,C) = B(A + C) = AB + BC',
      },
    ],
    conceptMap: {
      id: 'sd-root',
      title: 'Sistem Digital & Logika',
      summary: 'Fondasi representasi data biner dan pemrosesan sinyal diskrit pada perangkat keras komputer.',
      tag: 'Inti IF-103',
      children: [
        {
          id: 'sd-gates',
          title: 'Gerbang Logika Dasar',
          summary: 'Komponen fundamental AND, OR, dan NOT yang memetakan bit input menjadi bit output.',
          tag: '3 Gerbang Primer',
          children: [
            {
              id: 'sd-univ',
              title: 'Universal Gate (NAND/NOR)',
              summary: 'Satu jenis gerbang NAND atau NOR dapat disusun ulang untuk meniru fungsi logika apa pun.',
            },
            {
              id: 'sd-xor',
              title: 'Gerbang XOR & XNOR',
              summary: 'Mendeteksi perbedaan bit input, menjadi inti dari rangkaian Half Adder dan komparator.',
            },
          ],
        },
        {
          id: 'sd-bool',
          title: 'Aljabar Boolean',
          summary: 'Aturan aljabar untuk memanipulasi dan menyederhanakan ekspresi logika agar hemat gerbang.',
          tag: 'Hukum & Teorema',
          children: [
            {
              id: 'sd-demorgan',
              title: 'Teorema De Morgan',
              summary: 'Mengubah negasi perkalian menjadi penjumlahan negasi serta membalik operator AND/OR.',
            },
          ],
        },
        {
          id: 'sd-truth',
          title: 'Tabel Kebenaran',
          summary: 'Daftar lengkap 2^n kombinasi input biner dan hasil output fungsi logika.',
          tag: 'Verifikasi',
        },
      ],
    },
    prediksiUas: {
      kisiKisi: [
        {
          id: 'k1',
          subtopic: 'Penyederhanaan Ekspresi Boolean (De Morgan & Absorpsi)',
          priority: 'Wajib Keluar',
          weightPercent: 35,
          notes: 'Biasanya berbentuk soal uraian: sederhanakan fungsi 3–4 variabel lalu gambar rangkaiannya.',
        },
        {
          id: 'k2',
          subtopic: 'Tabel Kebenaran & Gerbang Universal NAND/NOR',
          priority: 'Wajib Keluar',
          weightPercent: 30,
          notes: 'Membuktikan ekuivalensi dua rangkaian memakai tabel kebenaran 8 baris.',
        },
        {
          id: 'k3',
          subtopic: 'Konversi Sistem Bilangan (Biner, Oktal, Heksa)',
          priority: 'Konsep Kunci',
          weightPercent: 20,
          notes: 'Konversi cepat antar basis sebelum melakukan operasi komplemen-2.',
        },
        {
          id: 'k4',
          subtopic: 'Analisis Rangkaian Kombinasional (Half/Full Adder)',
          priority: 'Sering Jadi Jebakan',
          weightPercent: 15,
          notes: 'Perhatikan perbedaan output Sum (XOR) dan Carry (AND).',
        },
      ],
      lecturerTraps: [
        {
          id: 't1',
          title: 'Menyamaratakan (A + B)\' menjadi A\' + B\'',
          wrongHabit: 'Hanya membalik masing-masing variabel tanpa mengubah operator + menjadi . saat memutus garis komplemen.',
          correctApproach: 'Saat garis komplemen dipecah menurut De Morgan, operator WAJIB dibalik: (A + B)\' = A\' . B\'.',
        },
        {
          id: 't2',
          title: 'Tertukar urutan prioritas NOT, AND, dan OR',
          wrongHabit: 'Mengevaluasi A + B . C dari kiri ke kanan menjadi (A + B) . C.',
          correctApproach: 'Ikuti hierarki operator: tanda kurung -> NOT -> AND -> OR. Jadi A + B . C berarti A + (B . C).',
        },
        {
          id: 't3',
          title: 'Jumlah baris tabel kebenaran kurang dari 2^n',
          wrongHabit: 'Lupa satu kombinasi biner saat menulis 3 variabel (seharusnya 8 baris dari 000 sampai 111).',
          correctApproach: 'Selalu hitung 2^n baris dan tulis kolom paling kanan bergantian 0,1,0,1 agar sistematis.',
        },
      ],
      simulationQuestions: [
        {
          id: 'sim-1',
          category: 'Hitungan',
          question: 'Sederhanakan ekspresi Boolean berikut menggunakan hukum De Morgan dan identitas dasar:',
          questionLatex: 'F = \\overline{\\overline{A} + B} + A \\cdot \\overline{B}',
          correctAnswer: 'A . B\' (atau A . NOT B)',
          solutionSteps: [
            'Gunakan De Morgan pada suku pertama: (A\' + B)\' = (A\')\' . B\' = A . B\'.',
            'Substitusi ke persamaan: F = A . B\' + A . B\'.',
            'Gunakan hukum idempoten (X + X = X): F = A . B\'.',
          ],
          solutionLatex: 'F = A \\cdot \\overline{B}',
        },
        {
          id: 'sim-2',
          category: 'Konsep',
          question: 'Berapa jumlah minimum gerbang NAND 2-input yang dibutuhkan untuk membentuk 1 buah gerbang OR 2-input?',
          correctAnswer: '3 buah gerbang NAND',
          solutionSteps: [
            'Menurut De Morgan, A + B = ((A + B)\')\' = (A\' . B\')\'.',
            'Buat A\' dengan 1 gerbang NAND (kedua input dihubungkan ke A).',
            'Buat B\' dengan 1 gerbang NAND (kedua input dihubungkan ke B).',
            'Gabungkan A\' dan B\' ke gerbang NAND ke-3 untuk menghasilkan (A\' . B\')\' = A + B.',
          ],
        },
        {
          id: 'sim-3',
          category: 'Code Tracing',
          question: 'Apa output yang dicetak oleh ekspresi bitwise C++ berikut?',
          codeSnippet: 'int a = 1, b = 0, c = 1;\nint y = (a & b) | ((!b) & c);\ncout << y;',
          correctAnswer: '1',
          solutionSteps: [
            'a & b = 1 & 0 = 0.',
            '!b = !0 = 1, lalu (!b) & c = 1 & 1 = 1.',
            '0 | 1 = 1, sehingga output yang tercetak adalah 1.',
          ],
        },
        {
          id: 'sim-4',
          category: 'Hitungan',
          question: 'Konversikan bilangan biner 110101_2 ke dalam sistem bilangan Heksadesimal!',
          questionLatex: '(110101)_2 = (\\dots)_{16}',
          correctAnswer: '35 (Heksadesimal)',
          solutionSteps: [
            'Kelompokkan biner menjadi 4 bit dari kanan: 0011 | 0101.',
            '0011_2 = 3_{10} = 3_{16}.',
            '0101_2 = 5_{10} = 5_{16}.',
            'Gabungkan menjadi 35_{16}.',
          ],
          solutionLatex: '(0011\\,0101)_2 = 35_{16}',
        },
        {
          id: 'sim-5',
          category: 'Konsep',
          question: 'Pada rangkaian Half Adder dengan input A = 1 dan B = 1, berapa nilai Sum (S) dan Carry (C)?',
          correctAnswer: 'Sum = 0, Carry = 1',
          solutionSteps: [
            'Sum = A XOR B = 1 XOR 1 = 0.',
            'Carry = A AND B = 1 AND 1 = 1.',
          ],
        },
      ],
    },
    flashcards: [
      {
        id: 'fc-sd-1',
        front: 'Apa output dari gerbang NAND jika A = 1 dan B = 1?',
        frontLatex: 'Y = \\overline{A \\cdot B}, \\quad A=1, B=1',
        back: 'Output = 0. Gerbang NAND hanya menghasilkan 0 ketika seluruh inputnya bernilai 1.',
        hint: 'NAND adalah kebalikan dari AND.',
      },
      {
        id: 'fc-sd-2',
        front: 'Tuliskan dua bentuk Teorema De Morgan.',
        back: '(A . B)\' = A\' + B\'  dan  (A + B)\' = A\' . B\'',
        backLatex: '\\overline{A \\cdot B} = \\overline{A} + \\overline{B}, \\quad \\overline{A + B} = \\overline{A} \\cdot \\overline{B}',
        hint: 'Pecah garis atas, balik tandanya.',
      },
      {
        id: 'fc-sd-3',
        front: 'Kapan gerbang XOR menghasilkan output 1?',
        back: 'Ketika kedua input memiliki nilai logika yang BERBEDA (0 dan 1, atau 1 dan 0).',
        hint: 'Exclusive OR menolak input kembar.',
      },
      {
        id: 'fc-sd-4',
        front: 'Berapa jumlah baris pada Tabel Kebenaran untuk 4 variabel input?',
        frontLatex: '2^n \\text{ dengan } n = 4',
        back: '16 baris (dari 0000 sampai 1111).',
      },
    ],
    quiz: [
      {
        id: 'q-sd-1',
        question: 'Manakah pasangan gerbang yang termasuk Universal Gate?',
        options: ['AND dan OR', 'NAND dan NOR', 'XOR dan XNOR', 'NOT dan Buffer'],
        correctIndex: 1,
        explanation: 'NAND dan NOR disebut Universal Gate karena setiap fungsi logika dapat dibangun hanya dengan satu jenis gerbang tersebut.',
      },
      {
        id: 'q-sd-2',
        question: 'Hasil penyederhanaan ekspresi Boolean A + A . B adalah...',
        options: ['B', 'A . B', 'A', '1'],
        correctIndex: 2,
        explanation: 'Menurut Hukum Absorpsi: A + A.B = A(1 + B) = A(1) = A.',
      },
      {
        id: 'q-sd-3',
        question: 'Jika A = 1, B = 1, berapa nilai dari (A XOR B) + (A . B)?',
        options: ['0', '1', '2', 'Tidak terdefinisi'],
        correctIndex: 1,
        explanation: '(1 XOR 1) = 0, dan (1 . 1) = 1. Jadi 0 + 1 = 1.',
      },
    ],
    codeStudio: {
      complexityTime: 'O(2^n)',
      complexitySpace: 'O(1)',
      primaryLanguage: 'cpp',
      variants: {
        cpp: {
          language: 'cpp',
          label: 'C++',
          code: `#include <iostream>
using namespace std;

int main() {
  int A = 1, B = 0, C = 1;
  int notB = !B;
  int term1 = A & B;
  int term2 = notB & C;
  int Y = term1 | term2;
  cout << "Y = " << Y << endl;
  return 0;
}`,
        },
        python: {
          language: 'python',
          label: 'Python',
          code: `A, B, C = 1, 0, 1
not_b = int(not B)
term1 = A & B
term2 = not_b & C
Y = term1 | term2
print(f"Y = {Y}")`,
        },
        javascript: {
          language: 'javascript',
          label: 'JavaScript / Node.js',
          code: `const A = 1, B = 0, C = 1;
const notB = B === 0 ? 1 : 0;
const term1 = A & B;
const term2 = notB & C;
const Y = term1 | term2;
console.log("Y =", Y);`,
        },
        pseudocode: {
          language: 'pseudocode',
          label: 'Pseudocode',
          code: `ALGORITMA Evaluasi_Logika
DEKLARASI A, B, C, notB, term1, term2, Y : integer
MULAI
  A <- 1; B <- 0; C <- 1
  notB <- NOT(B)
  term1 <- A AND B
  term2 <- notB AND C
  Y <- term1 OR term2
  TULIS("Y = ", Y)
SELESAI`,
        },
      },
      traceSteps: [
        {
          stepIndex: 0,
          activeLine: 5,
          explanation: 'Inisialisasi bit input A = 1, B = 0, dan C = 1 pada register memori.',
          variables: [
            { name: 'A', value: '1', type: 'int', changed: true, address: '0x100' },
            { name: 'B', value: '0', type: 'int', changed: true, address: '0x104' },
            { name: 'C', value: '1', type: 'int', changed: true, address: '0x108' },
          ],
          memoryCells: [
            { label: 'Pin A', address: '0x100', value: '1 (HIGH)', highlighted: true },
            { label: 'Pin B', address: '0x104', value: '0 (LOW)' },
            { label: 'Pin C', address: '0x108', value: '1 (HIGH)' },
          ],
        },
        {
          stepIndex: 1,
          activeLine: 6,
          explanation: 'Gerbang NOT membalik nilai B (0) menjadi 1 dan menyimpannya ke notB.',
          variables: [
            { name: 'A', value: '1', type: 'int', address: '0x100' },
            { name: 'B', value: '0', type: 'int', address: '0x104' },
            { name: 'C', value: '1', type: 'int', address: '0x108' },
            { name: 'notB', value: '1', type: 'int', changed: true, address: '0x10C' },
          ],
          memoryCells: [
            { label: 'Pin B', address: '0x104', value: '0 (LOW)' },
            { label: 'notB', address: '0x10C', value: '1 (HIGH)', highlighted: true },
          ],
        },
        {
          stepIndex: 2,
          activeLine: 7,
          explanation: 'Evaluasi gerbang AND pertama: A & B = 1 & 0 menghasilkan 0.',
          variables: [
            { name: 'notB', value: '1', type: 'int', address: '0x10C' },
            { name: 'term1', value: '0', type: 'int', changed: true, address: '0x110' },
          ],
          memoryCells: [
            { label: 'term1 (A.B)', address: '0x110', value: '0', highlighted: true },
          ],
        },
        {
          stepIndex: 3,
          activeLine: 8,
          explanation: 'Evaluasi gerbang AND kedua: notB & C = 1 & 1 menghasilkan 1.',
          variables: [
            { name: 'term1', value: '0', type: 'int', address: '0x110' },
            { name: 'term2', value: '1', type: 'int', changed: true, address: '0x114' },
          ],
          memoryCells: [
            { label: 'term1 (A.B)', address: '0x110', value: '0' },
            { label: 'term2 (B\'.C)', address: '0x114', value: '1', highlighted: true },
          ],
        },
        {
          stepIndex: 4,
          activeLine: 9,
          explanation: 'Gerbang OR menggabungkan term1 (0) | term2 (1), menghasilkan Y = 1.',
          variables: [
            { name: 'term1', value: '0', type: 'int', address: '0x110' },
            { name: 'term2', value: '1', type: 'int', address: '0x114' },
            { name: 'Y', value: '1', type: 'int', changed: true, address: '0x118' },
          ],
          memoryCells: [
            { label: 'Output Y', address: '0x118', value: '1 (HIGH)', highlighted: true },
          ],
        },
        {
          stepIndex: 5,
          activeLine: 10,
          explanation: 'Program mencetak hasil akhir "Y = 1" ke konsol.',
          outputSoFar: 'Y = 1',
          variables: [
            { name: 'Y', value: '1', type: 'int', address: '0x118' },
          ],
          memoryCells: [
            { label: 'Output Y', address: '0x118', value: '1 (HIGH)', highlighted: true },
          ],
        },
      ],
      scratchpadStarterJs: `// Coba ubah nilai A, B, C (0 atau 1) untuk melihat tabel kebenaran
function evaluasi(A, B, C) {
  const notB = B === 0 ? 1 : 0;
  return (A & B) | (notB & C);
}

for (const A of [0, 1]) {
  for (const B of [0, 1]) {
    const C = 1;
    console.log(\`A=\${A}, B=\${B}, C=\${C} => Y=\${evaluasi(A, B, C)}\`);
  }
}`,
      challenges: [
        {
          id: 'ch-sd-1',
          mode: 'tebak_output',
          title: 'Tebak Output Rangkaian Bitwise',
          prompt: 'Apa nilai yang dicetak jika A = 1, B = 1, C = 0?',
          code: `int A = 1, B = 1, C = 0;\nint out = (!(A & B)) ^ C;\ncout << out;`,
          language: 'cpp',
          expectedAnswer: '0',
          hint: 'Hitung A & B dulu (1), negasikan menjadi 0, lalu lakukan XOR dengan C (0).',
        },
        {
          id: 'ch-sd-2',
          mode: 'cari_bug',
          title: 'Cari Bug Hukum De Morgan',
          prompt: 'Baris mana yang salah dalam implementasi gerbang NOR (NOT(A OR B)) di bawah ini?',
          code: `int norGate(int A, int B) {\n  int aInv = !A;\n  int bInv = !B;\n  return aInv | bInv; // Bug di sini!\n}`,
          language: 'cpp',
          expectedAnswer: 'aInv & bInv',
          hint: 'Menurut De Morgan, (A + B)\' = A\' . B\' (pakai operator AND &, bukan OR |).',
        },
        {
          id: 'ch-sd-3',
          mode: 'lengkapi_logika',
          title: 'Lengkapi Logika Half Adder',
          prompt: 'Lengkapi ekspresi sum dan carry untuk Half Adder (pakai operator ^ dan &).',
          code: `int sum = A ___ B;\nint carry = A ___ B;`,
          language: 'cpp',
          expectedAnswer: 'sum = A ^ B; carry = A & B',
          hint: 'Sum memakai gerbang XOR (^), sedangkan Carry memakai gerbang AND (&).',
        },
      ],
    },
    diagramStudio: {
      visualType: 'logic_gate',
      youtubeQuery: 'gerbang logika dan aljabar boolean sistem digital',
      steps: [
        {
          id: 'lg-1',
          title: 'Tahap 1: Input A=1, B=0, C=1 Masuk ke Sirkuit',
          caption: 'Sinyal B=0 dilewatkan ke inverter (NOT) sehingga berubah menjadi B\'=1.',
          visualType: 'logic_gate',
          stateData: { A: 1, B: 0, C: 1, notB: 1, and1: 0, and2: 1, output: 1, stage: 1 },
        },
        {
          id: 'lg-2',
          title: 'Tahap 2: Evaluasi Gerbang AND Paralel',
          caption: 'Gerbang AND atas (A . B) menghasilkan 0, sedangkan gerbang AND bawah (B\' . C) menghasilkan 1.',
          visualType: 'logic_gate',
          stateData: { A: 1, B: 0, C: 1, notB: 1, and1: 0, and2: 1, output: 1, stage: 2 },
        },
        {
          id: 'lg-3',
          title: 'Tahap 3: Gerbang OR Akhir Menghasilkan Y = 1',
          caption: 'Karena minimal satu masukan ke gerbang OR bernilai 1, output Y menyala (1).',
          visualType: 'logic_gate',
          stateData: { A: 1, B: 0, C: 1, notB: 1, and1: 0, and2: 1, output: 1, stage: 3 },
        },
      ],
    },
  },

  'dasar-pemrograman-pointer': {
    id: 'dasar-pemrograman-pointer',
    courseName: 'Dasar Pemrograman · IF-101',
    title: 'Pointer, Array & Memori C++',
    subtitle: 'Menguasai Alamat Memori (&), Dereference (*), dan Aritmetika Pointer pada Array',
    isQuantitativeOrLogic: true,
    everydayAnalogy:
      'Variabel biasa seperti loker kampus yang menyimpan buku langsung di dalamnya. Pointer bukan bukunya, melainkan secarik kertas yang berisi NOMOR LOKER (alamat memori). Dengan mengetahui nomor lokernya, kita bisa mendatangi loker itu dan mengubah isinya dari jauh.',
    simplerExplanation:
      'Pointer hanyalah variabel khusus yang isinya bukan angka biasa, melainkan alamat rumah (memori RAM) tempat variabel lain tinggal.',
    formalDefinition:
      'Pointer adalah tipe variabel yang menyimpan alamat memori (memory address) dari objek lain dalam RAM. Nama sebuah array statis di C++ secara implisit bertindak sebagai pointer konstan menuju elemen indeks ke-0 (&arr[0]).',
    keyTakeaways: [
      'Operator & (Address-of) menghasilkan alamat memori sebuah variabel; operator * (Dereference) mengakses isi di alamat tersebut.',
      'Menambah pointer integer (ptr + 1) menggeser alamat sejauh sizeof(int) = 4 byte, bukan 1 byte.',
      'Selalu inisialisasi pointer dengan alamat sah atau nullptr untuk menghindari Segmentation Fault.',
      'Pass-by-pointer memungkinkan fungsi mengubah nilai variabel asli di luar scope fungsi.',
    ],
    calculationExamples: [
      {
        id: 'ptr-ex-1',
        level: 'Level Dasar',
        title: 'Menghitung Alamat Elemen Array via Aritmetika Pointer',
        soal: 'Diketahui array int arr[4] = {10, 20, 30, 40} berada di alamat dasar 0x7ff0 dan ukuran tipe int adalah 4 byte. Berapa alamat memori dari *(ptr + 2) jika ptr = arr?',
        soalLatex: '\\text{Alamat}(arr[i]) = \\text{Base} + i \\times \\text{sizeof}(\\text{int})',
        diketahui: ['Base address arr[0] = 0x7ff0', 'Ukuran int = 4 byte', 'Indeks geser i = 2'],
        ditanya: 'Alamat memori ptr + 2 dan nilainya',
        rumusDipakai: 'Offset alamat memori linear untuk elemen bertipe data seragam',
        rumusLatex: '\\text{Alamat}(ptr + 2) = \\text{0x7ff0} + 2 \\times 4\\text{ byte}',
        langkah: [
          {
            stepNumber: 1,
            title: 'Hitung jumlah perpindahan byte',
            formulaLatex: '\\Delta = 2 \\times 4 = 8\\text{ byte}',
            explanation: 'Setiap langkah indeks pointer int melompati 4 byte dalam RAM.',
          },
          {
            stepNumber: 2,
            title: 'Tambahkan offset 8 ke alamat heksadesimal 0x7ff0',
            formulaLatex: '\\text{0x7ff0} + \\text{0x08} = \\text{0x7ff8}',
            explanation: 'Dalam heksadesimal, 0 + 8 = 8, sehingga alamat menjadi 0x7ff8.',
          },
          {
            stepNumber: 3,
            title: 'Ambil nilai pada indeks ke-2',
            formulaLatex: '*(ptr + 2) = arr[2] = 30',
            explanation: 'Indeks array dimulai dari 0, maka elemen ke-2 adalah 30.',
          },
        ],
        jawabanAkhir: 'Alamat = 0x7ff8 dengan nilai = 30',
        jawabanLatex: '\\text{Alamat} = \\text{0x7ff8}, \\quad *(ptr + 2) = 30',
      },
      {
        id: 'ptr-ex-2',
        level: 'Level UAS',
        title: 'Analisis Perubahan Nilai Melalui Double Reference & Loop',
        soal: 'Hitung nilai akhir arr[0] dan arr[1] setelah pointer berpindah dan memodifikasi elemen.',
        soalLatex: 'arr = [5, 12], \\quad p = arr; \\; (*p) += 3; \\; p++; \\; *p = *p - *(p - 1);',
        diketahui: ['arr[0] = 5', 'arr[1] = 12', 'p menunjuk ke &arr[0]'],
        ditanya: 'Nilai akhir arr[0] dan arr[1]',
        rumusDipakai: 'Prioritas dereference (*p) vs inkremen alamat (p++)',
        rumusLatex: '(*p) \\text{ mengubah nilai}, \\quad p\\text{++ menggeser alamat}',
        langkah: [
          {
            stepNumber: 1,
            title: 'Eksekusi (*p) += 3 saat p di arr[0]',
            formulaLatex: 'arr[0] = 5 + 3 = 8',
            explanation: 'Nilai di alamat arr[0] bertambah 3 menjadi 8.',
          },
          {
            stepNumber: 2,
            title: 'Geser pointer p++ ke elemen berikutnya',
            formulaLatex: 'p \\rightarrow \\&arr[1]',
            explanation: 'Sekarang *p bernilai 12, sedangkan *(p - 1) menunjuk kembali ke arr[0] yang sudah bernilai 8.',
          },
          {
            stepNumber: 3,
            title: 'Hitung *p = *p - *(p - 1)',
            formulaLatex: 'arr[1] = 12 - 8 = 4',
            explanation: 'Nilai arr[1] diperbarui menjadi 4.',
          },
        ],
        jawabanAkhir: 'arr[0] = 8 dan arr[1] = 4',
        jawabanLatex: 'arr = [8, 4]',
      },
    ],
    conceptMap: {
      id: 'ptr-root',
      title: 'Pointer & Manajemen Memori',
      summary: 'Mekanisme pengalamatan langsung RAM pada C++ untuk efisiensi akses array dan fungsi.',
      tag: 'Inti IF-101',
      children: [
        {
          id: 'ptr-ops',
          title: 'Operator Dasar (& dan *)',
          summary: 'Simbol & mengambil alamat variabel, sedangkan * membaca atau menulis nilai di alamat tujuan.',
          tag: 'Sintaks Inti',
        },
        {
          id: 'ptr-arr',
          title: 'Relasi Pointer & Array',
          summary: 'Nama array setara dengan alamat elemen ke-0 sehingga ptr + i mengakses arr[i].',
          children: [
            {
              id: 'ptr-arith',
              title: 'Aritmetika Pointer',
              summary: 'Kenaikan ptr++ bergeser otomatis sebesar sizeof(tipe_data) byte.',
            },
          ],
        },
        {
          id: 'ptr-safe',
          title: 'Keamanan Memori',
          summary: 'Menggunakan nullptr untuk mencegah akses alamat liar (dangling/wild pointer).',
          tag: 'Wajib UAS',
        },
      ],
    },
    prediksiUas: {
      kisiKisi: [
        {
          id: 'pk1',
          subtopic: 'Code Tracing Pointer & Array 1D',
          priority: 'Wajib Keluar',
          weightPercent: 40,
          notes: 'Menebak output program C++ yang memanipulasi *p, p++, dan &x.',
        },
        {
          id: 'pk2',
          subtopic: 'Pass-by-Value vs Pass-by-Pointer pada Fungsi',
          priority: 'Wajib Keluar',
          weightPercent: 30,
          notes: 'Fungsi swap(int *a, int *b) selalu muncul di soal essay atau pilihan ganda.',
        },
        {
          id: 'pk3',
          subtopic: 'Perhitungan Alamat Memori Array (Offset Byte)',
          priority: 'Konsep Kunci',
          weightPercent: 15,
          notes: 'Menghitung alamat arr[k] jika alamat awal dan sizeof tipe data diketahui.',
        },
        {
          id: 'pk4',
          subtopic: 'Deteksi Error Null/Dangling Pointer',
          priority: 'Sering Jadi Jebakan',
          weightPercent: 15,
          notes: 'Membedakan deklarasi int *p = nullptr dengan akses *p yang menyebabkan crash.',
        },
      ],
      lecturerTraps: [
        {
          id: 'pt1',
          title: 'Salah mengira *p++ sama dengan (*p)++',
          wrongHabit: 'Mengira *p++ menambah nilai yang ditunjuk oleh p.',
          correctApproach: 'Operator ++ lebih tinggi prioritasnya: *p++ menggeser alamat p terlebih dahulu, sedangkan (*p)++ menambah NILAI di alamat p.',
        },
        {
          id: 'pt2',
          title: 'Lupa tanda & saat memanggil fungsi pointer',
          wrongHabit: 'Memanggil swap(a, b) padahal parameter fungsi adalah swap(int *x, int *y).',
          correctApproach: 'Kirim alamat variabelnya dengan swap(&a, &b).',
        },
        {
          id: 'pt3',
          title: 'Mengakses indeks arr[n] (Off-by-One)',
          wrongHabit: 'Melakukan loop i <= n pada array berukuran n.',
          correctApproach: 'Batas indeks sah selalu 0 sampai n - 1 (gunakan i < n).',
        },
      ],
      simulationQuestions: [
        {
          id: 'ps1',
          category: 'Code Tracing',
          question: 'Apa output yang dicetak oleh potongan kode C++ berikut?',
          codeSnippet: 'int x = 10;\nint *p = &x;\n*p = 25;\ncout << x << " " << *p;',
          correctAnswer: '25 25',
          solutionSteps: [
            'p menyimpan alamat variabel x.',
            '*p = 25 mengubah isi memori x menjadi 25.',
            'Baik x maupun *p membaca lokasi memori yang sama sehingga tercetak 25 25.',
          ],
        },
        {
          id: 'ps2',
          category: 'Hitungan',
          question: 'Jika double data[5] dimulai di alamat 0x2000 (sizeof(double) = 8 byte), berapa alamat &data[3]?',
          questionLatex: '\\text{Alamat}(\\&data[3]) = \\text{0x2000} + 3 \\times 8',
          correctAnswer: '0x2018',
          solutionSteps: [
            'Offset = 3 * 8 = 24 desimal.',
            '24 dalam heksadesimal = 1 * 16 + 8 = 0x18.',
            '0x2000 + 0x18 = 0x2018.',
          ],
        },
        {
          id: 'ps3',
          category: 'Code Tracing',
          question: 'Berapa nilai akhir dari sum?',
          codeSnippet: 'int a[] = {4, 7, 9};\nint *ptr = a;\nint sum = *ptr + *(ptr + 2);',
          correctAnswer: '13',
          solutionSteps: [
            '*ptr menunjuk ke a[0] = 4.',
            '*(ptr + 2) menunjuk ke a[2] = 9.',
            'sum = 4 + 9 = 13.',
          ],
        },
      ],
    },
    flashcards: [
      {
        id: 'fc-ptr-1',
        front: 'Apa perbedaan operator & dan * pada pointer?',
        back: '& (Address-of) mengambil alamat memori variabel. * (Dereference) mengambil/mengubah nilai yang ada di alamat tersebut.',
      },
      {
        id: 'fc-ptr-2',
        front: 'Jika ptr bertipe int* di alamat 0x1000, kemana ptr + 1 menunjuk?',
        back: 'Ke alamat 0x1004 (bergeser 4 byte karena sizeof(int) = 4).',
      },
      {
        id: 'fc-ptr-3',
        front: 'Mengapa disarankan menginisialisasi pointer dengan nullptr?',
        back: 'Agar pointer tidak menunjuk alamat acak (wild pointer) dan mudah dicek sebelum di-dereference.',
      },
      {
        id: 'fc-ptr-4',
        front: 'Apa nilai dari *(&x) jika x = 42?',
        back: '42. Operator * dan & saling meniadakan.',
      },
    ],
    quiz: [
      {
        id: 'q-ptr-1',
        question: 'Deklarasi pointer ke integer yang benar di C++ adalah...',
        options: ['int p = &x;', 'int *p = &x;', 'int &p = *x;', 'pointer int p = x;'],
        correctIndex: 1,
        explanation: 'Tipe pointer dideklarasikan dengan tanda * dan diisi alamat memori menggunakan operator &.',
      },
      {
        id: 'q-ptr-2',
        question: 'Ekspresi *(arr + 3) pada array C++ sama artinya dengan...',
        options: ['arr[2]', 'arr[3]', '&arr[3]', 'arr[4]'],
        correctIndex: 1,
        explanation: 'Aritmetika pointer *(arr + i) identik dengan notasi indeks arr[i].',
      },
      {
        id: 'q-ptr-3',
        question: 'Jika (*p)++ dijalankan saat p menunjuk x = 10, maka nilai x menjadi...',
        options: ['Tetap 10', '11', 'Alamat x + 4', 'Error kompilasi'],
        correctIndex: 1,
        explanation: 'Tanda kurung memastikan dereference terjadi dulu, lalu nilai di alamat x ditambah 1.',
      },
    ],
    codeStudio: {
      complexityTime: 'O(1)',
      complexitySpace: 'O(n)',
      primaryLanguage: 'cpp',
      variants: {
        cpp: {
          language: 'cpp',
          label: 'C++',
          code: `#include <iostream>
using namespace std;

int main() {
  int arr[3] = {10, 20, 30};
  int *ptr = arr;
  *ptr = 15;
  ptr = ptr + 1;
  *ptr = *ptr + 5;
  cout << arr[0] << " " << arr[1] << endl;
  return 0;
}`,
        },
        python: {
          language: 'python',
          label: 'Python',
          code: `# Simulasi indeks referensi list di Python
arr = [10, 20, 30]
idx = 0
arr[idx] = 15
idx = idx + 1
arr[idx] = arr[idx] + 5
print(arr[0], arr[1])`,
        },
        javascript: {
          language: 'javascript',
          label: 'JavaScript / Node.js',
          code: `const arr = [10, 20, 30];
let ptrIdx = 0;
arr[ptrIdx] = 15;
ptrIdx = ptrIdx + 1;
arr[ptrIdx] = arr[ptrIdx] + 5;
console.log(arr[0], arr[1]);`,
        },
        pseudocode: {
          language: 'pseudocode',
          label: 'Pseudocode',
          code: `ALGORITMA Pointer_Array
DEKLARASI arr[3] = {10, 20, 30}, *ptr
MULAI
  ptr <- &arr[0]
  *ptr <- 15
  ptr <- ptr + 1
  *ptr <- *ptr + 5
  TULIS(arr[0], arr[1])
SELESAI`,
        },
      },
      traceSteps: [
        {
          stepIndex: 0,
          activeLine: 5,
          explanation: 'Alokasi array arr dengan 3 elemen berurutan di alamat 0x7ff0, 0x7ff4, 0x7ff8.',
          variables: [
            { name: 'arr[0]', value: '10', type: 'int', changed: true, address: '0x7ff0' },
            { name: 'arr[1]', value: '20', type: 'int', changed: true, address: '0x7ff4' },
            { name: 'arr[2]', value: '30', type: 'int', changed: true, address: '0x7ff8' },
          ],
          memoryCells: [
            { label: 'arr[0]', address: '0x7ff0', value: '10', highlighted: true },
            { label: 'arr[1]', address: '0x7ff4', value: '20' },
            { label: 'arr[2]', address: '0x7ff8', value: '30' },
          ],
        },
        {
          stepIndex: 1,
          activeLine: 6,
          explanation: 'Pointer ptr diinisialisasi ke alamat awal array (&arr[0] = 0x7ff0).',
          variables: [
            { name: 'ptr', value: '0x7ff0', type: 'int*', changed: true, address: '0x7fe0' },
            { name: '*ptr', value: '10', type: 'int' },
          ],
          memoryCells: [
            { label: 'ptr', address: '0x7fe0', value: '0x7ff0', pointsTo: '0x7ff0', highlighted: true },
            { label: 'arr[0]', address: '0x7ff0', value: '10', highlighted: true },
            { label: 'arr[1]', address: '0x7ff4', value: '20' },
            { label: 'arr[2]', address: '0x7ff8', value: '30' },
          ],
        },
        {
          stepIndex: 2,
          activeLine: 7,
          explanation: 'Dereference *ptr = 15 menulis nilai 15 langsung ke alamat 0x7ff0 (arr[0]).',
          variables: [
            { name: 'ptr', value: '0x7ff0', type: 'int*', address: '0x7fe0' },
            { name: 'arr[0]', value: '15', type: 'int', changed: true, address: '0x7ff0' },
          ],
          memoryCells: [
            { label: 'ptr', address: '0x7fe0', value: '0x7ff0', pointsTo: '0x7ff0' },
            { label: 'arr[0]', address: '0x7ff0', value: '15', highlighted: true },
            { label: 'arr[1]', address: '0x7ff4', value: '20' },
            { label: 'arr[2]', address: '0x7ff8', value: '30' },
          ],
        },
        {
          stepIndex: 3,
          activeLine: 8,
          explanation: 'Aritmetika pointer ptr + 1 menggeser alamat sebesar 4 byte dari 0x7ff0 ke 0x7ff4 (arr[1]).',
          variables: [
            { name: 'ptr', value: '0x7ff4', type: 'int*', changed: true, address: '0x7fe0' },
            { name: '*ptr', value: '20', type: 'int', changed: true },
          ],
          memoryCells: [
            { label: 'ptr', address: '0x7fe0', value: '0x7ff4', pointsTo: '0x7ff4', highlighted: true },
            { label: 'arr[0]', address: '0x7ff0', value: '15' },
            { label: 'arr[1]', address: '0x7ff4', value: '20', highlighted: true },
            { label: 'arr[2]', address: '0x7ff8', value: '30' },
          ],
        },
        {
          stepIndex: 4,
          activeLine: 9,
          explanation: 'Nilai pada 0x7ff4 ditambah 5: arr[1] berubah dari 20 menjadi 25.',
          variables: [
            { name: 'ptr', value: '0x7ff4', type: 'int*', address: '0x7fe0' },
            { name: 'arr[1]', value: '25', type: 'int', changed: true, address: '0x7ff4' },
          ],
          memoryCells: [
            { label: 'ptr', address: '0x7fe0', value: '0x7ff4', pointsTo: '0x7ff4' },
            { label: 'arr[0]', address: '0x7ff0', value: '15' },
            { label: 'arr[1]', address: '0x7ff4', value: '25', highlighted: true },
            { label: 'arr[2]', address: '0x7ff8', value: '30' },
          ],
        },
        {
          stepIndex: 5,
          activeLine: 10,
          explanation: 'Mencetak arr[0] dan arr[1] menghasilkan output "15 25".',
          outputSoFar: '15 25',
          variables: [
            { name: 'arr[0]', value: '15', type: 'int', address: '0x7ff0' },
            { name: 'arr[1]', value: '25', type: 'int', address: '0x7ff4' },
          ],
          memoryCells: [
            { label: 'arr[0]', address: '0x7ff0', value: '15', highlighted: true },
            { label: 'arr[1]', address: '0x7ff4', value: '25', highlighted: true },
            { label: 'arr[2]', address: '0x7ff8', value: '30' },
          ],
        },
      ],
      scratchpadStarterJs: `// Simulasi pointer & offset memori array
const arr = [10, 20, 30, 40];
const baseAddr = 0x7ff0;

for (let i = 0; i < arr.length; i++) {
  const addr = '0x' + (baseAddr + i * 4).toString(16);
  console.log(\`*(ptr + \${i}) di \${addr} => nilai = \${arr[i]}\`);
}`,
      challenges: [
        {
          id: 'ch-ptr-1',
          mode: 'tebak_output',
          title: 'Tebak Output Dereference',
          prompt: 'Apa nilai yang dicetak ke layar?',
          code: `int n = 7;\nint *p = &n;\n*p = *p * 3;\ncout << n;`,
          language: 'cpp',
          expectedAnswer: '21',
          hint: 'p menunjuk ke n, sehingga *p * 3 = 7 * 3 = 21.',
        },
        {
          id: 'ch-ptr-2',
          mode: 'cari_bug',
          title: 'Cari Bug Fungsi Swap Pointer',
          prompt: 'Perbaiki baris yang salah agar fungsi swap benar-benar menukar isi a dan b.',
          code: `void swap(int *a, int *b) {\n  int temp = *a;\n  *a = *b;\n  b = &temp; // Bug!\n}`,
          language: 'cpp',
          expectedAnswer: '*b = temp',
          hint: 'Mengubah pointer lokal b = &temp tidak mengubah variabel asli; tulis ke alamat *b.',
        },
        {
          id: 'ch-ptr-3',
          mode: 'lengkapi_logika',
          title: 'Lengkapi Alamat & Nilai',
          prompt: 'Lengkapi baris pointer p agar menunjuk ke variabel skor.',
          code: `int skor = 90;\nint *p = ___skor;\ncout << ___p;`,
          language: 'cpp',
          expectedAnswer: '&skor dan *p',
          hint: 'Gunakan & saat mengambil alamat dan * saat membaca nilai.',
        },
      ],
    },
    diagramStudio: {
      visualType: 'pointer_memory',
      youtubeQuery: 'pointer dan array c++ bahasa indonesia',
      steps: [
        {
          id: 'pm-1',
          title: 'Tahap 1: ptr Menunjuk Awal Array (0x7ff0)',
          caption: 'Variabel pointer ptr menyimpan alamat blok RAM pertama milik arr[0].',
          visualType: 'pointer_memory',
          stateData: { pointerIndex: 0, values: ['10', '20', '30'] },
        },
        {
          id: 'pm-2',
          title: 'Tahap 2: Modifikasi *ptr = 15',
          caption: 'Dereference menulis 15 langsung ke sel RAM 0x7ff0.',
          visualType: 'pointer_memory',
          stateData: { pointerIndex: 0, values: ['15', '20', '30'] },
        },
        {
          id: 'pm-3',
          title: 'Tahap 3: ptr++ Bergeser +4 Byte ke 0x7ff4',
          caption: 'Pointer melompat ke arr[1] lalu memperbarui nilainya menjadi 25.',
          visualType: 'pointer_memory',
          stateData: { pointerIndex: 1, values: ['15', '25', '30'] },
        },
      ],
    },
  },

  'kalkulus-turunan': {
    id: 'kalkulus-turunan',
    courseName: 'Kalkulus & Aljabar · IF-102',
    title: 'Turunan, Limit & Gradien Garis Singgung',
    subtitle: 'Aturan Pangkat, Aturan Rantai (Chain Rule), dan Optimasi Fungsi',
    isQuantitativeOrLogic: true,
    everydayAnalogy:
      'Bayangkan speedometer mobil di jalan tol. Jarak total yang kamu tempuh adalah fungsi f(x), sedangkan angka yang ditunjukkan jarum speedometer pada detik itu juga adalah TURUNAN f\'(x)—yaitu seberapa cepat posisi berubah pada satu titik waktu.',
    simplerExplanation:
      'Turunan mengukur kemiringan (kecepatan berubah) suatu kurva pada titik tertentu. Untuk pangkat, turunkan pangkatnya ke depan lalu kurangi pangkat lama dengan 1.',
    formalDefinition:
      'Turunan pertama fungsi f(x) terhadap x didefinisikan sebagai limit laju perubahan sesaat: f\'(x) = lim_{h->0} (f(x+h) - f(x))/h, selama nilai limit tersebut ada dan berhingga.',
    keyTakeaways: [
      'Aturan pangkat: turunan dari x^n adalah n * x^(n-1). Turunan konstanta selalu 0.',
      'Aturan rantai (Chain Rule): untuk fungsi komposisi f(g(x)), kalikan turunan fungsi luar dengan turunan fungsi dalam g\'(x).',
      'Nilai f\'(x) = 0 menandakan titik stasioner (kandidat nilai maksimum atau minimum lokal).',
      'Gradien garis singgung kurva di x = a adalah m = f\'(a).',
    ],
    calculationExamples: [
      {
        id: 'kalk-ex-1',
        level: 'Level Dasar',
        title: 'Turunan Fungsi Polinom & Gradien di Satu Titik',
        soal: 'Tentukan turunan pertama f\'(x) dan gradien garis singgung kurva di titik x = 2.',
        soalLatex: 'f(x) = 2x^3 - 5x^2 + 4x - 7, \\quad \\text{hitung } f\'(2)',
        diketahui: ['f(x) = 2x^3 - 5x^2 + 4x - 7', 'Titik evaluasi x = 2'],
        ditanya: 'f\'(x) dan gradien m = f\'(2)',
        rumusDipakai: 'Aturan Pangkat: d/dx (a x^n) = a . n . x^(n-1)',
        rumusLatex: '\\frac{d}{dx}(a x^n) = a \\cdot n \\cdot x^{n-1}',
        langkah: [
          {
            stepNumber: 1,
            title: 'Turunkan setiap suku polinom satu per satu',
            formulaLatex: 'f\'(x) = 2(3x^2) - 5(2x^1) + 4(1) - 0 = 6x^2 - 10x + 4',
            explanation: 'Pangkat setiap suku dikalikan koefisiennya lalu berkurang 1; konstanta -7 turunannya 0.',
          },
          {
            stepNumber: 2,
            title: 'Substitusi nilai x = 2 ke dalam f\'(x)',
            formulaLatex: 'f\'(2) = 6(2)^2 - 10(2) + 4 = 24 - 20 + 4 = 8',
            explanation: 'Masukkan x = 2 untuk memperoleh kemiringan kurva tepat di titik tersebut.',
          },
        ],
        jawabanAkhir: 'f\'(x) = 6x^2 - 10x + 4 dan m = f\'(2) = 8',
        jawabanLatex: 'f\'(x) = 6x^2 - 10x + 4, \\qquad f\'(2) = 8',
      },
      {
        id: 'kalk-ex-2',
        level: 'Level UAS',
        title: 'Aturan Rantai (Chain Rule) pada Fungsi Komposisi',
        soal: 'Carilah turunan pertama g\'(x) dari fungsi berpangkat tinggi berikut.',
        soalLatex: 'g(x) = (3x^2 - 4x + 1)^5',
        diketahui: ['Fungsi luar: u^5', 'Fungsi dalam: u(x) = 3x^2 - 4x + 1'],
        ditanya: 'Turunan pertama g\'(x)',
        rumusDipakai: 'Aturan Rantai (Chain Rule)',
        rumusLatex: '\\frac{d}{dx}[u(x)]^n = n \\cdot [u(x)]^{n-1} \\cdot u\'(x)',
        langkah: [
          {
            stepNumber: 1,
            title: 'Turunkan fungsi luar terhadap u',
            formulaLatex: '\\frac{d}{du}(u^5) = 5(3x^2 - 4x + 1)^4',
            explanation: 'Pangkat 5 turun ke depan, isi dalam kurung tetap utuh dengan pangkat baru 4.',
          },
          {
            stepNumber: 2,
            title: 'Hitung turunan fungsi dalam u\'(x)',
            formulaLatex: 'u\'(x) = \\frac{d}{dx}(3x^2 - 4x + 1) = 6x - 4',
            explanation: 'Turunan dari 3x^2 adalah 6x, turunan -4x adalah -4, dan konstanta 1 menjadi 0.',
          },
          {
            stepNumber: 3,
            title: 'Kalikan hasil luar dan dalam lalu sederhanakan',
            formulaLatex: 'g\'(x) = 5(6x - 4)(3x^2 - 4x + 1)^4 = (30x - 20)(3x^2 - 4x + 1)^4',
            explanation: 'Kalikan koefisien 5 ke faktor linear (6x - 4) agar penulisannya ringkas.',
          },
        ],
        jawabanAkhir: 'g\'(x) = (30x - 20)(3x^2 - 4x + 1)^4',
        jawabanLatex: 'g\'(x) = (30x - 20)(3x^2 - 4x + 1)^4',
      },
    ],
    conceptMap: {
      id: 'kal-root',
      title: 'Kalkulus Diferensial',
      summary: 'Studi mengenai laju perubahan fungsi kontinu dan aplikasi optimasinya di komputasi.',
      tag: 'Inti IF-102',
      children: [
        {
          id: 'kal-limit',
          title: 'Konsep Limit',
          summary: 'Nilai pendekatan f(x) saat x mendekati suatu titik, dasar dari definisi turunan.',
        },
        {
          id: 'kal-rules',
          title: 'Aturan Turunan',
          summary: 'Teknik cepat menghitung turunan tanpa perlu mengulang rumus limit panjang.',
          children: [
            {
              id: 'kal-chain',
              title: 'Aturan Rantai',
              summary: 'Wajib dipakai saat fungsi bersarang di dalam pangkat, akar, atau trigonometri.',
              tag: 'Sering Keluar',
            },
          ],
        },
        {
          id: 'kal-app',
          title: 'Aplikasi: Garis Singgung & Optimasi',
          summary: 'Menentukan nilai minimum/maksimum fungsi (dasar algoritma Gradient Descent).',
        },
      ],
    },
    prediksiUas: {
      kisiKisi: [
        {
          id: 'kk1',
          subtopic: 'Turunan Fungsi Komposisi (Chain Rule) & Hasil Bagi (u/v)',
          priority: 'Wajib Keluar',
          weightPercent: 35,
          notes: 'Sering digabungkan dengan akar kuadrat dan fungsi eksponensial/trigonometri.',
        },
        {
          id: 'kk2',
          subtopic: 'Limit Bentuk Tak Tentu (0/0) dengan Pemfaktoran / L\'Hopital',
          priority: 'Wajib Keluar',
          weightPercent: 25,
          notes: 'Cek substitusi langsung dahulu; jika 0/0, faktorkan atau kalikan sekawan.',
        },
        {
          id: 'kk3',
          subtopic: 'Persamaan Garis Singgung & Nilai Ekstrim',
          priority: 'Konsep Kunci',
          weightPercent: 25,
          notes: 'Gunakan y - y1 = m(x - x1) dengan m = f\'(x1).',
        },
        {
          id: 'kk4',
          subtopic: 'Determinan & Invers Matriks 2x2 / 3x3',
          priority: 'Sering Jadi Jebakan',
          weightPercent: 15,
          notes: 'Perhatikan tanda selang-seling (+, -, +) pada ekspansi kofaktor 3x3.',
        },
      ],
      lecturerTraps: [
        {
          id: 'kt1',
          title: 'Lupa mengalikan turunan bagian dalam (u\'(x)) pada Chain Rule',
          wrongHabit: 'Menulis turunan (2x + 3)^4 langsung menjadi 4(2x + 3)^3.',
          correctApproach: 'Wajib kalikan turunan dalam (2): 4(2x + 3)^3 . 2 = 8(2x + 3)^3.',
        },
        {
          id: 'kt2',
          title: 'Terbalik tanda pembilang pada Aturan Pembagian (u/v)\'',
          wrongHabit: 'Menulis (u\'v + uv\') / v^2.',
          correctApproach: 'Tandanya MINUS: (u\'v - uv\') / v^2, dengan u\'v selalu di depan.',
        },
      ],
      simulationQuestions: [
        {
          id: 'ks1',
          category: 'Hitungan',
          question: 'Hitung nilai limit berikut:',
          questionLatex: '\\lim_{x \\to 3} \\frac{x^2 - 9}{x - 3}',
          correctAnswer: '6',
          solutionSteps: [
            'Substitusi x = 3 menghasilkan 0/0 (bentuk tak tentu).',
            'Faktorkan pembilang: (x - 3)(x + 3) / (x - 3).',
            'Coret (x - 3), tersisa x + 3 = 3 + 3 = 6.',
          ],
          solutionLatex: '\\lim_{x \\to 3} (x + 3) = 6',
        },
        {
          id: 'ks2',
          category: 'Hitungan',
          question: 'Tentukan titik stasioner x dari f(x) = x^2 - 6x + 11.',
          questionLatex: 'f\'(x) = 0 \\implies 2x - 6 = 0',
          correctAnswer: 'x = 3 (nilai minimum = 2)',
          solutionSteps: [
            'Turunkan: f\'(x) = 2x - 6.',
            'Samakan dengan 0: 2x - 6 = 0 => x = 3.',
            'Substitusi ke f(3) = 9 - 18 + 11 = 2.',
          ],
        },
      ],
    },
    flashcards: [
      {
        id: 'fc-kal-1',
        front: 'Apa rumus turunan pembagian u(x) / v(x)?',
        back: '(u\'v - uv\') / v^2',
        backLatex: '\\left(\\frac{u}{v}\\right)\' = \\frac{u\'v - uv\'}{v^2}',
      },
      {
        id: 'fc-kal-2',
        front: 'Apa nilai turunan dari fungsi f(x) = e^(3x)?',
        back: '3 e^(3x)',
        backLatex: '\\frac{d}{dx}(e^{3x}) = 3e^{3x}',
      },
      {
        id: 'fc-kal-3',
        front: 'Kapan suatu fungsi mencapai titik stasioner?',
        back: 'Saat turunan pertamanya bernilai nol: f\'(x) = 0.',
      },
    ],
    quiz: [
      {
        id: 'q-kal-1',
        question: 'Turunan pertama dari f(x) = (2x + 1)^3 adalah...',
        options: ['3(2x + 1)^2', '6(2x + 1)^2', '2(2x + 1)^2', '6x(2x + 1)^2'],
        correctIndex: 1,
        explanation: 'Chain rule: 3(2x + 1)^2 * d/dx(2x + 1) = 3 * 2 * (2x + 1)^2 = 6(2x + 1)^2.',
      },
      {
        id: 'q-kal-2',
        question: 'Gradien garis singgung kurva y = x^2 di titik x = 4 adalah...',
        options: ['4', '8', '16', '2'],
        correctIndex: 1,
        explanation: 'y\' = 2x, maka pada x = 4 nilai m = 2(4) = 8.',
      },
    ],
    codeStudio: {
      complexityTime: 'O(1)',
      complexitySpace: 'O(1)',
      primaryLanguage: 'cpp',
      variants: {
        cpp: {
          language: 'cpp',
          label: 'C++',
          code: `#include <iostream>
using namespace std;

double f(double x) {
  return 2*x*x*x - 5*x*x + 4*x - 7;
}
int main() {
  double x = 2.0, h = 0.0001;
  double slope = (f(x + h) - f(x)) / h;
  cout << "Gradien ~ " << slope << endl;
  return 0;
}`,
        },
        python: {
          language: 'python',
          label: 'Python',
          code: `def f(x):
    return 2*x**3 - 5*x**2 + 4*x - 7

x = 2.0
h = 0.0001
slope = (f(x + h) - f(x)) / h
print(f"Gradien ~ {slope:.4f}")`,
        },
        javascript: {
          language: 'javascript',
          label: 'JavaScript / Node.js',
          code: `function f(x) {
  return 2 * x ** 3 - 5 * x ** 2 + 4 * x - 7;
}
const x = 2.0, h = 0.0001;
const slope = (f(x + h) - f(x)) / h;
console.log("Gradien ~", slope.toFixed(4));`,
        },
        pseudocode: {
          language: 'pseudocode',
          label: 'Pseudocode',
          code: `FUNGSI f(x) -> 2*x^3 - 5*x^2 + 4*x - 7
MULAI
  x <- 2.0; h <- 0.0001
  slope <- (f(x + h) - f(x)) / h
  TULIS("Gradien ~ ", slope)
SELESAI`,
        },
      },
      traceSteps: [
        {
          stepIndex: 0,
          activeLine: 8,
          explanation: 'Menetapkan titik evaluasi x = 2.0 dan selisih kecil h = 0.0001 (pendekatan limit h -> 0).',
          variables: [
            { name: 'x', value: '2.0', type: 'double', changed: true },
            { name: 'h', value: '0.0001', type: 'double', changed: true },
          ],
          memoryCells: [
            { label: 'x', address: '0x300', value: '2.0', highlighted: true },
            { label: 'h', address: '0x308', value: '0.0001', highlighted: true },
          ],
        },
        {
          stepIndex: 1,
          activeLine: 5,
          explanation: 'Menghitung f(2.0) = 16 - 20 + 8 - 7 = -3.0.',
          variables: [
            { name: 'f(x)', value: '-3.0', type: 'double', changed: true },
          ],
          memoryCells: [
            { label: 'f(2.0)', address: '0x310', value: '-3.0', highlighted: true },
          ],
        },
        {
          stepIndex: 2,
          activeLine: 9,
          explanation: 'Menghitung f(2.0001) = -2.99919993 dan membaginya dengan h = 0.0001.',
          variables: [
            { name: 'f(x+h)', value: '-2.9992', type: 'double', changed: true },
            { name: 'slope', value: '8.0007', type: 'double', changed: true },
          ],
          memoryCells: [
            { label: 'slope', address: '0x318', value: '8.0007', highlighted: true },
          ],
        },
        {
          stepIndex: 3,
          activeLine: 10,
          explanation: 'Gradien numerik mendekati nilai eksak analitik f\'(2) = 8.',
          outputSoFar: 'Gradien ~ 8.0007',
          variables: [
            { name: 'slope', value: '8.0007', type: 'double' },
          ],
          memoryCells: [
            { label: 'Output', address: '0x318', value: '8.0007 (~8)', highlighted: true },
          ],
        },
      ],
      scratchpadStarterJs: `// Hitung gradien numerik f(x) = x^2 - 4x + 5 pada titik x tertentu
function f(x) {
  return x * x - 4 * x + 5;
}
for (const x of [0, 1, 2, 3, 4]) {
  const h = 1e-5;
  const grad = (f(x + h) - f(x - h)) / (2 * h);
  console.log(\`x = \${x} => f'(x) ~ \${grad.toFixed(2)}\`);
}`,
      challenges: [
        {
          id: 'ch-kal-1',
          mode: 'tebak_output',
          title: 'Tebak Nilai Gradien',
          prompt: 'Untuk f(x) = 3x^2, berapa nilai aproksimasi f\'(5) yang tercetak (dibulatkan ke bilangan bulat)?',
          code: `double f(double x) { return 3*x*x; }\n// f'(x) = 6x pada x = 5`,
          language: 'cpp',
          expectedAnswer: '30',
          hint: 'Turunan 3x^2 adalah 6x. Pada x = 5, nilainya 6 * 5 = 30.',
        },
        {
          id: 'ch-kal-2',
          mode: 'cari_bug',
          title: 'Cari Bug Rumus Beda Hingga',
          prompt: 'Mengapa hasil gradien berikut selalu bernilai 0?',
          code: `double h = 0.001;\ndouble slope = (f(x + h) - f(x)) / (int)h;`,
          language: 'cpp',
          expectedAnswer: 'Hapus (int) sebelum h',
          hint: 'Casting (int)0.001 mengubah pembagi menjadi 0 (pembagian dengan nol / error).',
        },
        {
          id: 'ch-kal-3',
          mode: 'lengkapi_logika',
          title: 'Lengkapi Rumus Turunan Numerik',
          prompt: 'Lengkapi pembilang untuk definisi turunan selisih maju.',
          code: `double turunan = (f(x + h) - ___) / h;`,
          language: 'cpp',
          expectedAnswer: 'f(x)',
          hint: 'Sesuai definisi limit: (f(x + h) - f(x)) / h.',
        },
      ],
    },
    diagramStudio: {
      visualType: 'calculus_slope',
      youtubeQuery: 'kalkulus turunan aturan rantai bahasa indonesia',
      steps: [
        {
          id: 'cs-1',
          title: 'Tahap 1: Garis Sekan Melalui Dua Titik (h = 1.5)',
          caption: 'Saat h masih besar, garis penghubung memotong kurva di dua titik.',
          visualType: 'calculus_slope',
          stateData: { h: 1.5, slopeLabel: 'Sekan (h = 1.5)' },
        },
        {
          id: 'cs-2',
          title: 'Tahap 2: Memperkecil Selisih h -> 0.5',
          caption: 'Titik kedua bergeser mendekati x = 2 sehingga kemiringan makin akurat.',
          visualType: 'calculus_slope',
          stateData: { h: 0.5, slopeLabel: 'Mendekati Singgung (h = 0.5)' },
        },
        {
          id: 'cs-3',
          title: 'Tahap 3: Limit h -> 0 (Garis Singgung Eksak)',
          caption: 'Garis menyinggung kurva tepat di satu titik dengan gradien m = f\'(2).',
          visualType: 'calculus_slope',
          stateData: { h: 0.05, slopeLabel: 'Garis Singgung Eksak' },
        },
      ],
    },
  },

  'karnaugh-map': {
    id: 'karnaugh-map',
    courseName: 'Sistem Digital · IF-103',
    title: 'Karnaugh Map (K-Map) 4 Variabel',
    subtitle: 'Penyederhanaan Fungsi Logika SOP dengan Pengelompokan Gray Code',
    isQuantitativeOrLogic: true,
    everydayAnalogy:
      'Jika Aljabar Boolean itu seperti merapikan kabel secara manual dengan rumus, Karnaugh Map adalah peta visual berpetak. Cukup lingkari angka 1 yang bertetangga dalam ukuran 2, 4, atau 8 petak—maka variabel yang berubah otomatis menghilang.',
    simplerExplanation:
      'K-Map menyusun tabel kebenaran menjadi kotak 2D. Kita tinggal mengelompokkan angka 1 yang berdekatan (ukuran pangkat 2: 1, 2, 4, 8) untuk mendapatkan rumus logika terpendek.',
    formalDefinition:
      'Peta Karnaugh (K-Map) adalah metode grafis untuk menyederhanakan fungsi Aljabar Boolean dengan menyusun minterm dalam urutan Gray Code sehingga sel bertetangga hanya berbeda tepat 1 bit.',
    keyTakeaways: [
      'Urutan label baris/kolom WAJIB memakai Gray Code: 00, 01, 11, 10 (bukan 10 lalu 11).',
      'Ukuran kelompok (looping) hanya boleh pangkat 2: 1, 2, 4, 8, atau 16 sel.',
      'Tepi kiri terhubung dengan tepi kanan, dan tepi atas terhubung dengan tepi bawah (wrap-around).',
      'Sel Don\'t Care (X) boleh diikutkan dalam kelompok HANYA jika membantu memperbesar ukuran kelompok.',
    ],
    calculationExamples: [
      {
        id: 'kmap-ex-1',
        level: 'Level Dasar',
        title: 'Penyederhanaan K-Map 3 Variabel Bentuk SOP',
        soal: 'Sederhanakan fungsi minterm F(A,B,C) = sum m(0, 2, 4, 5, 6) menggunakan K-Map.',
        soalLatex: 'F(A,B,C) = \\sum m(0, 2, 4, 5, 6)',
        diketahui: ['Variabel: A, B, C', 'Minterm bernilai 1: m0, m2, m4, m5, m6'],
        ditanya: 'Ekspresi Sum of Products (SOP) paling sederhana',
        rumusDipakai: 'Aturan eliminasi bit yang berubah dalam satu kelompok K-Map',
        rumusLatex: 'm_0=\\overline{A}\\overline{B}\\overline{C}, \\; m_2=\\overline{A}B\\overline{C}, \\; m_4=A\\overline{B}\\overline{C}, \\; m_5=A\\overline{B}C, \\; m_6=AB\\overline{C}',
        langkah: [
          {
            stepNumber: 1,
            title: 'Kelompokkan 4 sel di kolom C\' (m0, m2, m4, m6)',
            formulaLatex: '\\text{Quad } (m_0, m_2, m_4, m_6) \\implies \\overline{C}',
            explanation: 'Pada keempat sel tersebut nilai A dan B berganti-ganti (0 dan 1), hanya C yang konsisten bernilai 0.',
          },
          {
            stepNumber: 2,
            title: 'Kelompokkan sisa m5 bersama tetangganya m4 (pair m4, m5)',
            formulaLatex: '\\text{Pair } (m_4, m_5) \\implies A \\cdot \\overline{B}',
            explanation: 'Pada m4 (100) dan m5 (101), A=1 dan B=0 tetap, sedangkan C berubah.',
          },
          {
            stepNumber: 3,
            title: 'Gabungkan seluruh suku hasil kelompok',
            formulaLatex: 'F(A,B,C) = \\overline{C} + A\\overline{B}',
            explanation: 'Semua angka 1 telah tercakup dengan jumlah kelompok sesedikit dan sebesar mungkin.',
          },
        ],
        jawabanAkhir: 'F(A,B,C) = C\' + A . B\'',
        jawabanLatex: 'F(A,B,C) = \\overline{C} + A\\overline{B}',
      },
      {
        id: 'kmap-ex-2',
        level: 'Level UAS',
        title: 'K-Map 4 Variabel dengan Kondisi Don\'t Care (X)',
        soal: 'Sederhanakan F(A,B,C,D) = sum m(1, 3, 7, 11, 15) + d(0, 2, 5).',
        soalLatex: 'F(A,B,C,D) = \\sum m(1,3,7,11,15) + \\sum d(0,2,5)',
        diketahui: ['Minterm wajib = {1, 3, 7, 11, 15}', 'Don\'t care = {0, 2, 5}'],
        ditanya: 'Ekspresi SOP minimal',
        rumusDipakai: 'Optimasi Octet/Quad memanfaatkan Don\'t Care',
        rumusLatex: '\\text{Quad kolom } CD=11: \\{3, 7, 15, 11\\}',
        langkah: [
          {
            stepNumber: 1,
            title: 'Kelompokkan kolom ke-3 (CD = 11) berisi {3, 7, 15, 11}',
            formulaLatex: '\\text{Quad } (3,7,11,15) \\implies C \\cdot D',
            explanation: 'Seluruh variabel A dan B berubah, hanya C=1 dan D=1 yang tetap.',
          },
          {
            stepNumber: 2,
            title: 'Kelompokkan m1 bersama d0, d2, dan m3 (baris AB = 00)',
            formulaLatex: '\\text{Quad } (0,1,2,3) \\implies \\overline{A} \\cdot \\overline{B}',
            explanation: 'Memanfaatkan d0 dan d2 membentuk kelompok 4 lebih hemat daripada pasangan (1,3) yang hanya menghilangkan 1 variabel.',
          },
        ],
        jawabanAkhir: 'F = C.D + A\'.B\'',
        jawabanLatex: 'F(A,B,C,D) = C\\cdot D + \\overline{A}\\cdot\\overline{B}',
      },
    ],
    conceptMap: {
      id: 'km-root',
      title: 'Karnaugh Map (K-Map)',
      summary: 'Teknik penyederhanaan visual rangkaian logika hingga 4 variabel secara sistematis.',
      tag: 'Wajib UAS',
      children: [
        {
          id: 'km-gray',
          title: 'Urutan Gray Code',
          summary: 'Susunan 00, 01, 11, 10 memastikan sel berdampingan hanya berbeda 1 variabel.',
        },
        {
          id: 'km-group',
          title: 'Aturan Pengelompokan',
          summary: 'Bentuk persegi panjang berukuran 2^k (1, 2, 4, 8) sebesar mungkin dan boleh membungkus tepi.',
        },
        {
          id: 'km-dc',
          title: 'Don\'t Care (X)',
          summary: 'Kombinasi input yang tidak mungkin terjadi; dipakai hanya bila memperbesar kelompok.',
        },
      ],
    },
    prediksiUas: {
      kisiKisi: [
        {
          id: 'kmk1',
          subtopic: 'K-Map 4 Variabel dengan Don\'t Care',
          priority: 'Wajib Keluar',
          weightPercent: 50,
          notes: 'Hampir selalu muncul di nomor terakhir UAS Sistem Digital.',
        },
        {
          id: 'kmk2',
          subtopic: 'Pemilihan Prime Implicant Esensial',
          priority: 'Sering Jadi Jebakan',
          weightPercent: 30,
          notes: 'Jangan membuat kelompok redundant jika semua anggotanya sudah tertutup kelompok lain.',
        },
        {
          id: 'kmk3',
          subtopic: 'Bentuk POS (Product of Sums) dari angka 0',
          priority: 'Konsep Kunci',
          weightPercent: 20,
          notes: 'Kelompokkan angka 0 pada peta untuk menyusun bentuk POS.',
        },
      ],
      lecturerTraps: [
        {
          id: 'kmt1',
          title: 'Menulis urutan kolom 00, 01, 10, 11 (bukan Gray Code)',
          wrongHabit: 'Mengurutkan label peta secara biner biasa.',
          correctApproach: 'Wajib 00, 01, 11, 10 agar kolom ke-2 dan ke-3 hanya berbeda 1 bit.',
        },
        {
          id: 'kmt2',
          title: 'Memasukkan Don\'t Care (X) sebagai kelompok wajib tersendiri',
          wrongHabit: 'Melakukan looping khusus untuk X padahal tidak ada angka 1 di dalamnya.',
          correctApproach: 'Semua angka 1 WAJIB masuk kelompok; angka X TIDAK wajib dicakup.',
        },
      ],
      simulationQuestions: [
        {
          id: 'kms1',
          category: 'Hitungan',
          question: 'Berapa banyak variabel yang tereliminasi jika kita berhasil membentuk sebuah Quad (kelompok 4 sel) pada K-Map 4 variabel?',
          correctAnswer: '2 variabel tereliminasi (menyisakan 2 literal)',
          solutionSteps: [
            'Kelompok ukuran 2^k menghilangkan tepat k variabel.',
            'Untuk Quad (4 = 2^2), maka 2 variabel hilang.',
          ],
        },
      ],
    },
    flashcards: [
      {
        id: 'fc-km-1',
        front: 'Bagaimana urutan Gray Code 2-bit pada header K-Map?',
        back: '00, 01, 11, 10.',
      },
      {
        id: 'fc-km-2',
        front: 'Berapa jumlah variabel yang hilang oleh kelompok 8 sel (Octet) pada K-Map 4 variabel?',
        back: '3 variabel hilang, menyisakan 1 variabel saja.',
      },
    ],
    quiz: [
      {
        id: 'q-km-1',
        question: 'Ukuran kelompok K-Map manakah yang TIDAK sah?',
        options: ['2 sel', '4 sel', '6 sel', '8 sel'],
        correctIndex: 2,
        explanation: 'Ukuran kelompok K-Map harus merupakan perpangkatan 2 (1, 2, 4, 8, 16).',
      },
    ],
    codeStudio: {
      complexityTime: 'O(2^n)',
      complexitySpace: 'O(2^n)',
      primaryLanguage: 'cpp',
      variants: {
        cpp: {
          language: 'cpp',
          label: 'C++',
          code: `#include <iostream>
using namespace std;

int main() {
  int kmap[2][4] = {
    {1, 1, 0, 1},
    {1, 0, 0, 1}
  };
  int countOnes = 0;
  for (int r = 0; r < 2; r++)
    for (int c = 0; c < 4; c++)
      countOnes += kmap[r][c];
  cout << "Jumlah minterm = " << countOnes << endl;
  return 0;
}`,
        },
        python: {
          language: 'python',
          label: 'Python',
          code: `kmap = [
  [1, 1, 0, 1],
  [1, 0, 0, 1],
]
count_ones = sum(sum(row) for row in kmap)
print("Jumlah minterm =", count_ones)`,
        },
        javascript: {
          language: 'javascript',
          label: 'JavaScript / Node.js',
          code: `const kmap = [
  [1, 1, 0, 1],
  [1, 0, 0, 1],
];
const countOnes = kmap.flat().reduce((a, b) => a + b, 0);
console.log("Jumlah minterm =", countOnes);`,
        },
        pseudocode: {
          language: 'pseudocode',
          label: 'Pseudocode',
          code: `ALGORITMA Hitung_Minterm_KMap
DEKLARASI kmap[2][4], total <- 0
MULAI
  UNTUK r <- 0 SAMPAI 1 LAKUKAN
    UNTUK c <- 0 SAMPAI 3 LAKUKAN
      total <- total + kmap[r][c]
  TULIS(total)
SELESAI`,
        },
      },
      traceSteps: [
        {
          stepIndex: 0,
          activeLine: 5,
          explanation: 'Inisialisasi matriks K-Map 2x4 dengan kolom urutan Gray Code (00, 01, 11, 10).',
          variables: [{ name: 'countOnes', value: '0', type: 'int', changed: true }],
          memoryCells: [
            { label: 'Baris 0', address: '0x400', value: '[1, 1, 0, 1]', highlighted: true },
            { label: 'Baris 1', address: '0x410', value: '[1, 0, 0, 1]' },
          ],
        },
        {
          stepIndex: 1,
          activeLine: 11,
          explanation: 'Menjumlahkan baris 0 (3 minterm) dan baris 1 (2 minterm).',
          variables: [{ name: 'countOnes', value: '5', type: 'int', changed: true }],
          memoryCells: [
            { label: 'countOnes', address: '0x420', value: '5', highlighted: true },
          ],
        },
        {
          stepIndex: 2,
          activeLine: 13,
          explanation: 'Output akhir: 5 minterm siap dikelompokkan (Quad + Pair).',
          outputSoFar: 'Jumlah minterm = 5',
          variables: [{ name: 'countOnes', value: '5', type: 'int' }],
          memoryCells: [
            { label: 'Output', address: '0x420', value: '5', highlighted: true },
          ],
        },
      ],
      scratchpadStarterJs: `// Cek hasil fungsi sederhana C' + A.B' terhadap daftar minterm {0,2,4,5,6}
for (let m = 0; m < 8; m++) {
  const A = (m >> 2) & 1;
  const B = (m >> 1) & 1;
  const C = m & 1;
  const F = (C === 0 ? 1 : 0) | (A & (B === 0 ? 1 : 0));
  if (F === 1) console.log(\`m\${m} (\${A}\${B}\${C}) => 1\`);
}`,
      challenges: [
        {
          id: 'ch-km-1',
          mode: 'tebak_output',
          title: 'Tebak Urutan Gray Code',
          prompt: 'Apa hasil bit ke-3 pada header K-Map 2-bit setelah 00 dan 01?',
          code: `string gray[4] = {"00", "01", "??", "10"};`,
          language: 'cpp',
          expectedAnswer: '11',
          hint: 'Agar hanya berubah 1 bit dari 01, setelah 01 adalah 11.',
        },
      ],
    },
    diagramStudio: {
      visualType: 'kmap_grid',
      youtubeQuery: 'karnaugh map 4 variabel bahasa indonesia',
      steps: [
        {
          id: 'km-d1',
          title: 'Tahap 1: Isi Sel K-Map dengan Angka 1',
          caption: 'Minterm {0, 2, 4, 5, 6} ditempatkan sesuai kode Gray Code.',
          visualType: 'kmap_grid',
          stateData: { highlightGroup: 'none' },
        },
        {
          id: 'km-d2',
          title: 'Tahap 2: Lingkari Quad (m0, m2, m4, m6) -> C\'',
          caption: 'Kelompok 4 sel di kolom C=0 menghasilkan literal C\'.',
          visualType: 'kmap_grid',
          stateData: { highlightGroup: 'quad' },
        },
        {
          id: 'km-d3',
          title: 'Tahap 3: Lingkari Pair (m4, m5) -> A.B\'',
          caption: 'Minterm m5 yang tersisa dipasangkan dengan m4 menghasilkan A.B\'.',
          visualType: 'kmap_grid',
          stateData: { highlightGroup: 'both' },
        },
      ],
    },
  },
};
