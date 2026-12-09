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
    wajibUas: true,
    defaultTopicId: 'dasar-pemrograman-pointer',
    iconKey: 'code',
  },
  {
    id: 'kalkulus',
    code: 'IF-102',
    title: 'Kalkulus & Aljabar',
    shortDesc: 'Limit, Turunan, Integral & Matriks Linear',
    wajibUas: true,
    defaultTopicId: 'kalkulus-turunan',
    iconKey: 'calculus',
  },
  {
    id: 'sisdig',
    code: 'IF-103',
    title: 'Sistem Digital',
    shortDesc: 'Aljabar Boolean, Gerbang Logika & K-Map',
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
  topicTitle: 'Gerbang Logika & Aljabar Boolean',
  sectionLabel: 'Ringkasan & Hitungan',
  progressPercent: 0,
  updatedAt: '',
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
      'Bayangkan gerbang logika seperti sistem saklar pengaman pada pintu ruang server kampus. Pada gerbang AND, lampu indikator hanya mau menyala jika dua kunci sekaligus diputar bersama (kunci dosen DAN kunci asisten keduanya aktif). Jika salah satu saja masih mati, rangkaian tetap terputus.\n\nSebaliknya, pada gerbang OR, lampu cukup mendapat sinyal aktif dari salah satu pintu saja untuk menyala—misalnya tombol di meja depan ATAU tombol di pintu belakang. Sementara itu, gerbang NOT bekerja seperti saklar pembalik otomatis: saat kondisi input aktif ($1$), keluarannya justru dipadamkan ($0$), dan sebaliknya.',
    simplerExplanation:
      'Di tingkat paling dasar, prosesor komputer tidak mengerti kata-kata atau angka desimal; ia hanya membaca ada atau tidaknya tegangan listrik, yang dilambangkan dengan angka $1$ (Benar / Nyala) dan $0$ (Salah / Mati).\n\nGerbang logika hanyalah aturan kecil berbentuk rangkaian elektronik untuk menggabungkan sinyal $0$ dan $1$ itu menjadi keputusan baru—mirip seperti aturan "lulus jika tugas dikerjakan DAN nilai UAS mencukupi".',
    formalDefinition:
      'Gerbang logika adalah blok penyusun dasar rangkaian digital yang mengimplementasikan fungsi Aljabar Boolean $f: \\{0,1\\}^n \\to \\{0,1\\}$ menggunakan operasi dasar konjungsi ($\\text{AND}$), disjungsi ($\\text{OR}$), dan negasi ($\\text{NOT}$), beserta turunannya ($\\text{NAND}$, $\\text{NOR}$, $\\text{XOR}$, $\\text{XNOR}$).\n\nNotasi $\\{0,1\\}^n \\to \\{0,1\\}$ berarti rangkaian menerima $n$ buah jalur input biner (masing-masing hanya bernilai $0$ atau $1$) lalu memetakannya secara deterministik menjadi satu sinyal output biner tunggal.\n\nMemahami Aljabar Boolean membantu insinyur Informatika menyederhanakan rangkaian jutaan transistor agar lebih cepat, hemat daya listrik, dan bebas dari kondisi logika yang boros.',
    keyTakeaways: [
      'Gerbang $\\text{AND}$ ($A \\cdot B$) menghasilkan $1$ hanya jika seluruh input bernilai $1$; gerbang $\\text{OR}$ ($A + B$) menghasilkan $1$ jika minimal satu input bernilai $1$.',
      'Gerbang $\\text{NAND}$ dan $\\text{NOR}$ disebut Universal Gate karena satu jenis gerbang saja bisa dirangkai ulang untuk membentuk $\\text{NOT}$, $\\text{AND}$, maupun $\\text{OR}$.',
      'Hukum De Morgan memecah garis komplemen panjang dan membalik operatornya: $\\overline{A \\cdot B} = \\overline{A} + \\overline{B}$ serta $\\overline{A + B} = \\overline{A} \\cdot \\overline{B}$.',
      'Gerbang $\\text{XOR}$ ($A \\oplus B$) bernilai $1$ hanya ketika kedua input saling berbeda ($A \\neq B$), menjadikannya komponen utama rangkaian penjumlah (Half Adder).',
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
          notes: 'Biasanya berbentuk soal uraian: kamu diminta menyederhanakan fungsi $3$–$4$ variabel terlebih dahulu lalu menggambar rangkaian gerbang logika hasilnya.',
          coreMaterial: [
            'Prioritas evaluasi ekspresi Boolean selalu berurutan dari kurung $()$, lalu komplemen $\\overline{A}$ ($\\text{NOT}$), perkalian logika $A \\cdot B$ ($\\text{AND}$), dan terakhir penjumlahan $A + B$ ($\\text{OR}$).',
            'Gunakan Hukum Absorpsi $A + A \\cdot B = A$ dan $A + \\overline{A} \\cdot B = A + B$ untuk memangkas suku berlebih tanpa mengubah tabel kebenaran.',
            'Negasi ganda saling meniadakan ($\\overline{\\overline{A}} = A$), sementara identitas komplemen menjamin $X + \\overline{X} = 1$ dan $X \\cdot \\overline{X} = 0$.',
          ],
          keyFormula: "\\overline{A \\cdot B} = \\overline{A} + \\overline{B}   |   \\overline{A + B} = \\overline{A} \\cdot \\overline{B}   |   A + \\overline{A} \\cdot B = A + B",
          memoryHook: 'De Morgan: Pecah garis atasnya, lalu balik tanda operatornya ($+$ menjadi $\\cdot$, $\\cdot$ menjadi $+$).',
        },
        {
          id: 'k2',
          subtopic: 'Tabel Kebenaran & Gerbang Universal NAND/NOR',
          priority: 'Wajib Keluar',
          weightPercent: 30,
          notes: 'Sering diujikan untuk membuktikan kesetaraan dua rangkaian berbeda lewat tabel kebenaran lengkap atau mengganti semua gerbang menjadi $\\text{NAND}$ saja.',
          coreMaterial: [
            'Untuk $n$ buah variabel input, tabel kebenaran wajib memuat tepat $2^n$ baris kombinasi (misalnya $3$ variabel $= 8$ baris, $4$ variabel $= 16$ baris).',
            'Gerbang $\\text{NAND}$ dapat meniru semua gerbang dasar: $1$ gerbang $\\text{NAND}(A,A)$ menjadi $\\text{NOT}$, $2$ gerbang menjadi $\\text{AND}$, dan $3$ gerbang menjadi $\\text{OR}$.',
            'Gerbang $\\text{XOR}$ ($A \\oplus B$) bernilai $1$ hanya jika jumlah input bernilai $1$ berjumlah ganjil (untuk $2$ input: kedua input berbeda).',
          ],
          keyFormula: '\\text{NOT} = \\text{NAND}(A,A)   |   \\text{AND} = 2 \\times \\text{NAND}   |   \\text{OR} = 3 \\times \\text{NAND}',
          memoryHook: 'Ingat pola 1-2-3 gerbang $\\text{NAND}$: $1$ jadi $\\text{NOT}$, $2$ jadi $\\text{AND}$, $3$ jadi $\\text{OR}$.',
        },
        {
          id: 'k3',
          subtopic: 'Konversi Sistem Bilangan (Biner, Oktal, Heksa)',
          priority: 'Konsep Kunci',
          weightPercent: 20,
          notes: 'Menguji kecepatan konversi antar basis bilangan komputer sebelum melakukan penjumlahan biner bertanda (Two\'s Complement).',
          coreMaterial: [
            'Dari biner ke Oktal ($2^3 = 8$), kelompokkan bit per $3$ digit dari kanan; ke Heksadesimal ($2^4 = 16$), kelompokkan per $4$ digit dari kanan.',
            'Digit Heksadesimal untuk nilai $10$–$15$ diwakili huruf berurutan: $A=10, B=11, C=12, D=13, E=14, F=15$.',
            'Representasi bilangan negatif biner (Two\'s Complement) diperoleh dengan membalik seluruh bit ($0 \\leftrightarrow 1$) lalu menambahkan $1$ pada bit paling kanan.',
          ],
          keyFormula: '1\\text{ digit Oktal} = 3\\text{ bit}   |   1\\text{ digit Heksa} = 4\\text{ bit}   |   -X = (\\sim X) + 1',
          memoryHook: 'Oktal $= 3$ bit, Heksa $= 4$ bit; jika kelompok paling kiri kurang bit, cukup tambahkan angka $0$ di depan.',
        },
        {
          id: 'k4',
          subtopic: 'Analisis Rangkaian Kombinasional (Half/Full Adder)',
          priority: 'Sering Jadi Jebakan',
          weightPercent: 15,
          notes: 'Jebakan paling sering muncul saat menanyakan keluaran $\\text{Sum}$ dan $\\text{Carry}$ ketika seluruh input bernilai $1$.',
          coreMaterial: [
            'Half Adder menjumlahkan $2$ bit ($A$ dan $B$) tanpa bawaan sebelumnya, sehingga cukup memakai $1$ gerbang $\\text{XOR}$ untuk $\\text{Sum}$ dan $1$ gerbang $\\text{AND}$ untuk $\\text{Carry}$.',
            'Full Adder menjumlahkan $3$ bit ($A, B, C_{\\text{in}}$) dan dibangun dari $2$ Half Adder yang keluarannya digabung dengan $1$ gerbang $\\text{OR}$ untuk menghasilkan $C_{\\text{out}}$.',
            'Saat $A = 1$ dan $B = 1$ pada Half Adder, nilai $\\text{Sum} = 0$ dan $\\text{Carry} = 1$ karena hasil penjumlahannya adalah $10_2 = 2_{10}$.',
          ],
          keyFormula: '\\text{Sum} = A \\oplus B   |   \\text{Carry} = A \\cdot B   |   \\text{Full Sum} = A \\oplus B \\oplus C_{\\text{in}}',
          memoryHook: '$\\text{SUM}$ pakai $\\text{XOR}$ (beda baru $1$), sedangkan $\\text{CARRY}$ pakai $\\text{AND}$ (penuh semua $1$ baru lempar ke kiri).',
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
      'Bayangkan variabel biasa seperti sebuah loker di gedung fakultas yang menyimpan buku langsung di dalamnya. Jika kamu ingin meminjamkan buku itu ke teman untuk diedit, kamu harus memfotokopi seluruh isi loker atau membawa bukunya secara fisik.\n\nPointer bukanlah bukunya, melainkan secarik catatan kecil berisi NOMOR LOKER (alamat memori RAM, misalnya 0x7ff0). Selama temanmu memegang nomor lokernya (&x), ia bisa langsung membuka loker aslinya (*p) dan mengubah buku di dalam tanpa perlu menyalin data besar berulang kali.',
    simplerExplanation:
      'Variabel biasa menyimpan nilai langsung (seperti angka $10$). Pointer adalah variabel khusus yang tidak menyimpan angkanya, melainkan menyimpan "alamat rumah" tempat angka itu tinggal di RAM komputer.\n\nSimbol & berarti "tolong ambilkan alamatnya", sedangkan simbol * saat dipakai di ekspresi berarti "buka pintu di alamat itu dan lihat atau ubah isinya".',
    formalDefinition:
      'Pointer adalah tipe variabel yang menyimpan alamat memori (memory address) dari objek atau variabel lain di dalam RAM, dengan ukuran alamat yang bergantung pada arsitektur sistem (umumnya $64$-bit atau $8$ byte).\n\nDi bahasa C++, nama sebuah array statis seperti arr secara otomatis bertransformasi (decay) menjadi pointer konstan yang menunjuk tepat ke elemen pertamanya (&arr[0]). Karena elemen array tersusun bersebelahan di RAM, menggeser pointer sejauh $i$ langkah (ptr + i) otomatis melompat sejauh $i \\times \\text{sizeof}(T)$ byte.\n\nPenguasaan pointer penting untuk efisiensi pemrosesan data besar, manipulasi string/array tingkat rendah, serta memahami mengapa fungsi bisa mengubah nilai variabel di luar lingkupnya (pass-by-pointer).',
    keyTakeaways: [
      'Operator & (Address-of) membaca alamat RAM sebuah variabel, sedangkan operator * (Dereference) mengakses atau menimpa nilai di alamat tujuan.',
      'Menambah pointer integer (ptr + 1) tidak bergeser $1$ byte, melainkan melompat otomatis sejauh $\\text{sizeof}(\\text{int}) = 4$ byte.',
      'Selalu inisialisasi pointer baru dengan alamat sah atau nullptr sebelum dipakai agar program bebas dari Segmentation Fault.',
      'Pass-by-pointer swap(&a, &b) mengirim alamat asli sehingga perubahan di dalam fungsi langsung mengubah isi variabel di main().',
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
          coreMaterial: [
            'Operator & mengambil alamat RAM variabel, sedangkan * (dereference) membaca/mengubah isi di alamat tujuan.',
            'Nama array (arr) otomatis menunjuk ke elemen pertama (&arr[0]), sehingga *(arr + i) identik dengan arr[i].',
            'Hati-hati prioritas: (*p)++ menambah NILAI di alamat p, sedangkan *p++ menggeser ALAMAT p ke elemen berikutnya.',
          ],
          keyFormula: 'int *p = &x;   *p = 20; (ubah x)   |   *(arr + i) == arr[i]',
          memoryHook: '& = "Alamatnya mana?", * = "Buka isinya!"; pakai kurung (*p)++ ubah nilai, tanpa kurung *p++ geser alamat.',
        },
        {
          id: 'pk2',
          subtopic: 'Pass-by-Value vs Pass-by-Pointer pada Fungsi',
          priority: 'Wajib Keluar',
          weightPercent: 30,
          notes: 'Fungsi swap(int *a, int *b) selalu muncul di soal essay atau pilihan ganda.',
          coreMaterial: [
            'Pass-by-Value hanya mengirim salinan angka: perubahan parameter di dalam fungsi TIDAK mengubah variabel asli di main().',
            'Pass-by-Pointer mengirim alamat (&a, &b) sehingga fungsi bisa menulis langsung ke RAM variabel pemanggil lewat *a dan *b.',
            'Mengubah pointer lokal (b = &temp) di dalam swap tidak menukar isi variabel luar; harus ubah nilainya (*b = temp).',
          ],
          keyFormula: 'void swap(int *a, int *b) { int t=*a; *a=*b; *b=t; }  // panggil: swap(&x, &y)',
          memoryHook: 'Pass-by-value itu cuma edit fotokopian; pakai & dan * artinya langsung edit dokumen aslinya di RAM.',
        },
        {
          id: 'pk3',
          subtopic: 'Perhitungan Alamat Memori Array (Offset Byte)',
          priority: 'Konsep Kunci',
          weightPercent: 15,
          notes: 'Menghitung alamat arr[k] jika alamat awal dan sizeof tipe data diketahui.',
          coreMaterial: [
            'Pointer tidak melompat 1 byte, melainkan melompat sesuai ukuran tipe datanya: char = 1B, int = 4B, double = 8B.',
            'Indeks array dimulai dari 0, jadi jarak arr[i] dari alamat awal adalah i × sizeof(tipe).',
            'Ubah hasil perkalian offset desimal ke heksadesimal (basis 16: 10=A ... 15=F) sebelum menjumlahkan ke alamat dasar.',
          ],
          keyFormula: 'Alamat(arr[i]) = Base + i × sizeof(T)   // contoh: 0x7ff0 + 2×4 = 0x7ff8',
          memoryHook: 'Jangan langsung ditambah i! Selalu kalikan i dengan ukuran tipe (int=4, double=8), baru ubah ke Hex.',
        },
        {
          id: 'pk4',
          subtopic: 'Deteksi Error Null/Dangling Pointer',
          priority: 'Sering Jadi Jebakan',
          weightPercent: 15,
          notes: 'Membedakan deklarasi int *p = nullptr dengan akses *p yang menyebabkan crash.',
          coreMaterial: [
            'Wild pointer adalah pointer yang dideklarasikan tanpa nilai awal (int *p;) sehingga menunjuk alamat acak berbahaya.',
            'Selalu beri nilai nullptr saat inisialisasi dan cek (if (p != nullptr)) sebelum mengakses *p agar bebas Segmentation Fault.',
            'Dangling pointer terjadi jika memori sudah dihapus (delete p) tapi pointer masih dipakai tanpa di-set ulang ke nullptr.',
          ],
          keyFormula: 'int *p = nullptr;   if (p != nullptr) { *p = 10; }',
          memoryHook: 'Pointer baru lahir wajib diisi nullptr; sebelum buka pintu (*p), cek dulu pintunya ada atau null.',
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
      'Bayangkan kamu sedang menyetir mobil di jalan tol Surabaya–Malang. Total jarak yang sudah kamu tempuh sejak gerbang tol adalah fungsi posisi $f(x)$, sedangkan angka yang ditunjukkan jarum speedometer tepat pada satu detik tertentu adalah turunan $f\'(x)$—yaitu seberapa cepat posisimu berubah pada momen itu juga.\n\nKalau speedometer menunjukkan angka $80\\text{ km/jam}$, artinya kurva jarakmu sedang menanjak tajam. Kalau mobil berhenti di lampu merah sehingga jarum menunjuk $0$, artinya kurva posisimu sedang datar (titik stasioner, di mana kemiringannya $m = 0$).',
    simplerExplanation:
      'Turunan mengukur seberapa curam atau seberapa cepat suatu grafik naik atau turun pada satu titik tertentu, bukan rata-rata sepanjang perjalanan.\n\nUntuk rumus pangkat sederhana seperti $x^n$, cara cepatnya hanya dua langkah: turunkan pangkatnya ke depan sebagai pengali, lalu kurangi pangkat lamanya dengan $1$ sehingga menjadi $n x^{n-1}$.',
    formalDefinition:
      'Turunan pertama fungsi $f(x)$ terhadap variabel $x$ didefinisikan melalui limit laju perubahan sesaat: $$f\'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}$$ selama nilai limit tersebut ada dan berhingga.\n\nDalam rumus tersebut, $h$ adalah jarak geser kecil di sumbu-$x$, pembilang $f(x+h) - f(x)$ adalah perubahan tinggi kurva ($\\Delta y$), dan pembagian dengan $h$ adalah kemiringan garis penghubung dua titik. Ketika $h$ menyusut mendekati $0$, dua titik itu menyatu menjadi satu titik singgung.\n\nDi Teknik Informatika, konsep turunan dan gradien $f\'(x) = 0$ menjadi tulang punggung algoritma optimasi seperti Gradient Descent saat melatih model kecerdasan buatan untuk mencari galat (error) terendah.',
    keyTakeaways: [
      'Aturan Pangkat: turunan dari $a \\cdot x^n$ adalah $a \\cdot n \\cdot x^{n-1}$, dan turunan setiap konstanta selalu $0$ karena nilainya tidak berubah.',
      'Aturan Rantai (Chain Rule): untuk fungsi bersarang $f(u(x))$, turunkan kulit luarnya terlebih dahulu lalu wajib kalikan dengan turunan bagian dalam $u\'(x)$.',
      'Saat $f\'(x) = 0$, garis singgung kurva mendatar sempurna (titik stasioner) yang menandai kandidat nilai puncak maksimum atau lembah minimum.',
      'Gradien kemiringan garis singgung kurva tepat di titik $(x_1, y_1)$ sama persis dengan nilai turunan pertamanya: $m = f\'(x_1)$.',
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
          subtopic: 'Turunan Fungsi Komposisi (Chain Rule) & Hasil Bagi ($u/v$)',
          priority: 'Wajib Keluar',
          weightPercent: 35,
          notes: 'Sering digabungkan dengan bentuk akar kuadrat atau fungsi pangkat tinggi dalam soal uraian UAS.',
          coreMaterial: [
            'Selalu ubah bentuk akar $\\sqrt{u}$ menjadi pangkat pecahan $u^{1/2}$ sebelum menurunkan agar aturan pangkat bisa langsung diterapkan.',
            'Aturan Rantai: turunkan fungsi luar dengan menjaga isi kurung tetap utuh, lalu wajib dikalikan dengan turunan fungsi di dalam kurung $u\'(x)$.',
            'Aturan Hasil Bagi $\\left(\\frac{u}{v}\\right)\'$: pembilang selalu berbentuk $u\'v - uv\'$ (ingat tanda kurang, bukan tambah) lalu dibagi $v^2$.',
          ],
          keyFormula: "[u(x)^n]' = n \\cdot u^{n-1} \\cdot u'   |   \\left(\\frac{u}{v}\\right)' = \\frac{u'v - uv'}{v^2}",
          memoryHook: 'Chain Rule = kupas bawang dari luar ke dalam; Pembagian = "$u\'v$ MINUS $uv\'$" dibagi $v^2$.',
        },
        {
          id: 'kk2',
          subtopic: 'Limit Bentuk Tak Tentu ($0/0$) dengan Pemfaktoran / L\'Hôpital',
          priority: 'Wajib Keluar',
          weightPercent: 25,
          notes: 'Langkah wajib di UAS adalah menguji substitusi langsung terlebih dahulu; baru pakai pemfaktoran, sekawan, atau L\'Hôpital jika muncul $0/0$.',
          coreMaterial: [
            'Uji substitusi langsung $x \\to a$ terlebih dahulu; jika hasilnya sudah berupa bilangan nyata (bukan $0/0$ atau $\\infty/\\infty$), langsung selesai tanpa manipulasi.',
            'Jika menghasilkan $0/0$ pada polinomial, faktorkan pembilang dan penyebut untuk mencoret faktor pembuat nol $(x - a)$.',
            'Aturan L\'Hôpital memperbolehkan kita menurunkan pembilang dan penyebut secara terpisah: $\\lim \\frac{f(x)}{g(x)} = \\lim \\frac{f\'(x)}{g\'(x)}$ (bukan rumus hasil bagi $u/v$!).',
          ],
          keyFormula: "\\lim_{x \\to a} \\frac{f(x)}{g(x)} = \\lim_{x \\to a} \\frac{f'(x)}{g'(x)} \\quad (\\text{untuk bentuk } \\frac{0}{0} \\text{ atau } \\frac{\\infty}{\\infty})",
          memoryHook: 'Substitusi dulu! Kalau mentok $\\frac{0}{0}$: Faktorkan, kali Sekawan (jika ada akar), atau pakai L\'Hôpital.',
        },
        {
          id: 'kk3',
          subtopic: 'Persamaan Garis Singgung & Nilai Ekstrim',
          priority: 'Konsep Kunci',
          weightPercent: 25,
          notes: 'Menguji kemampuan mencari gradien di satu titik $x_1$ serta menentukan puncak/lembah kurva.',
          coreMaterial: [
            'Nilai turunan pertama $f\'(x_1)$ tepat merupakan gradien kemiringan $m$ dari garis singgung kurva di titik $(x_1, y_1)$.',
            'Titik stasioner (puncak bukit atau dasar lembah) terjadi tepat ketika kurva datar, yaitu saat $f\'(x) = 0$.',
            'Uji turunan kedua: jika $f\'\'(x) > 0$ kurva terbuka ke atas (minimum lokal), sedangkan jika $f\'\'(x) < 0$ kurva terbuka ke bawah (maksimum lokal).',
          ],
          keyFormula: "y - y_1 = m(x - x_1), \\; m = f'(x_1)   |   \\text{Stasioner: } f'(x) = 0",
          memoryHook: '$f\'(x)$ adalah kemiringan. Jika $m = 0$ berarti datar; $f\'\' > 0$ kurva tersenyum (minimum).',
        },
        {
          id: 'kk4',
          subtopic: 'Determinan & Invers Matriks $2 \\times 2$ / $3 \\times 3$',
          priority: 'Sering Jadi Jebakan',
          weightPercent: 15,
          notes: 'Jebakan paling umum saat menghitung determinan $3 \\times 3$ adalah lupa tanda selang-seling ($+, -, +$) pada ekspansi kofaktor.',
          coreMaterial: [
            'Suatu matriks persegi $A$ hanya memiliki invers $A^{-1}$ apabila determinannya tidak nol ($\\det(A) \\neq 0$, bukan matriks singular).',
            'Untuk matriks $2 \\times 2$, hitung $\\det(A) = ad - bc$; untuk inversnya, tukar elemen diagonal utama ($a \\leftrightarrow d$) dan beri tanda minus pada $b$ dan $c$.',
            'Pada ekspansi kofaktor baris pertama matriks $3 \\times 3$, pola tanda pengalinya wajib bergantian $+$, $-$, $+$.',
          ],
          keyFormula: "\\det\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} = ad - bc   |   A^{-1} = \\frac{1}{ad - bc}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}",
          memoryHook: 'Invers $2 \\times 2$: Tukar posisi $a$-$d$, kasih minus ke $b$-$c$, lalu bagi dengan determinan $ad - bc$.',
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
      'Jika menyederhanakan Aljabar Boolean secara manual terasa seperti merapikan tumpukan kabel kusut memakai banyak rumus aljabar, maka Karnaugh Map (K-Map) adalah peta visual berpetak yang langsung menampakkan polanya di depan mata.\n\nCukup letakkan angka $1$ pada petak-petak tabel sesuai nomor baris tabel kebenarannya, lalu lingkari kelompok angka $1$ yang bertetangga dalam ukuran $2, 4,$ atau $8$ petak. Variabel yang nilainya berubah di dalam lingkaran otomatis lenyap, menyisakan rumus paling singkat tanpa tebak-tebakan aljabar.',
    simplerExplanation:
      'K-Map mengubah tabel kebenaran yang panjang ke bawah menjadi papan kotak $2\\text{D}$ agar mata kita mudah melihat pola yang saling berdekatan.\n\nAturan mainnya sederhana: lingkari angka $1$ yang berdempetan dalam ukuran kelipatan pangkat dua ($1, 2, 4, 8$) sebesar mungkin—semakin besar lingkarannya, semakin pendek rumus logikanya.',
    formalDefinition:
      'Peta Karnaugh (K-Map) adalah metode grafis untuk meminimalkan fungsi Aljabar Boolean hingga $4$ atau $5$ variabel dengan menyusun setiap minterm menurut kode Gray (Gray Code: $00, 01, 11, 10$).\n\nMengapa urutannya meloncat dari $01$ ke $11$ lalu $10$? Karena aturan Gray Code memastikan dua petak yang bertetangga (termasuk ujung kiri dengan kanan, dan atas dengan bawah) hanya berbeda tepat $1$ bit saja. Secara aljabar, sifat ini mengeliminasi variabel yang berlawanan ($X + \\overline{X} = 1$) secara otomatis.\n\nHasil akhir K-Map berupa ekspresi minimal Sum of Products ($\\text{SOP}$, dari pengelompokan angka $1$) atau Product of Sums ($\\text{POS}$, dari pengelompokan angka $0$) yang langsung hemat jumlah gerbang logika saat dirangkai.',
    keyTakeaways: [
      'Urutan label baris dan kolom WAJIB memakai Gray Code ($00, 01, 11, 10$), bukan urutan biner biasa ($00, 01, 10, 11$).',
      'Ukuran setiap kelompok (looping) wajib bernilai $2^k$ ($1, 2, 4, 8,$ atau $16$ sel) dan langsung mengeliminasi tepat $k$ buah variabel.',
      'Peta K-Map bersifat melingkar (wrap-around): tepi paling kiri bertetangga langsung dengan tepi kanan, begitu pula tepi atas dengan tepi bawah.',
      'Sel Don\'t Care ($X$) boleh dimasukkan ke dalam lingkaran HANYA jika membuat ukuran grup membesar (misalnya dari $2$ menjadi $4$).',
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
          subtopic: 'K-Map $4$ Variabel dengan Kondisi Don\'t Care ($X$)',
          priority: 'Wajib Keluar',
          weightPercent: 50,
          notes: 'Hampir selalu muncul di soal nomor terakhir UAS Sistem Digital sebagai penentu nilai maksimal.',
          coreMaterial: [
            'Header baris dan kolom K-Map wajib memakai urutan Gray Code $00, 01, 11, 10$ (ingat kolom ke-$3$ adalah $11$, bukan $10$!).',
            'Setiap kelompok berukuran $2^k$ ($1, 2, 4, 8, 16$) otomatis menghapus tepat $k$ variabel dan boleh membungkus tepi kiri-kanan maupun atas-bawah.',
            'Sel Don\'t Care ($X$) boleh ikut dilingkari HANYA jika berhasil memperbesar ukuran grup; sel $X$ yang tidak membantu boleh dibiarkan kosong.',
          ],
          keyFormula: '\\text{Gray Code: } 00, 01, 11, 10   |   \\text{Grup } 2^k \\implies \\text{hapus } k \\text{ variabel}',
          memoryHook: 'Urutan sakti $00$-$01$-$11$-$10$! Lingkari sebesar mungkin, dan ajak $X$ numpang hanya jika grupnya jadi naik kelas.',
        },
        {
          id: 'kmk2',
          subtopic: 'Pemilihan Prime Implicant Esensial (EPI)',
          priority: 'Sering Jadi Jebakan',
          weightPercent: 30,
          notes: 'Dosen sering mengurangi poin bila mahasiswa menyisakan kelompok redundant yang semua anggotanya sudah tertutup kelompok lain.',
          coreMaterial: [
            'Essential Prime Implicant ($\\text{EPI}$) adalah kelompok yang mencakup minimal satu angka $1$ "terisolasi" yang tidak punya pilihan kelompok lain.',
            'Mulailah melingkari dari angka $1$ yang paling sedikit tetangganya terlebih dahulu agar pemilihan grup tidak mubazir.',
            'Sebelum menulis hasil akhir, periksa apakah ada kelompok tambahan yang seluruh sel $1$-nya sudah tercover kelompok lain—jika ada, hapus kelompok itu.',
          ],
          keyFormula: '\\text{Kunci EPI (angka } 1 \\text{ tunggal)} \\to \\text{Tutup sisa } 1 \\to \\text{Hapus grup } \\textit{redundant}',
          memoryHook: 'Cari angka $1$ yang "jomblo" (cuma punya $1$ jalan grup), kunci grupnya duluan, baru bereskan sisanya.',
        },
        {
          id: 'kmk3',
          subtopic: 'Bentuk $\\text{POS}$ (Product of Sums) dari Angka $0$',
          priority: 'Konsep Kunci',
          weightPercent: 20,
          notes: 'Sesekali dosen meminta hasil penyederhanaan dalam bentuk $\\text{POS}$ alih-alih $\\text{SOP}$ dengan mengelompokkan sel bernilai $0$.',
          coreMaterial: [
            'Bentuk $\\text{SOP}$ mengelompokkan sel angka $1$ (penjumlahan suku perkalian), sedangkan $\\text{POS}$ mengelompokkan sel angka $0$ (perkalian suku penjumlahan).',
            'Aturan baca literal pada $\\text{POS}$ kebalikan dari $\\text{SOP}$: bit bernilai $0$ ditulis normal ($A$), sedangkan bit bernilai $1$ ditulis komplemen ($\\overline{A}$).',
            'Variabel di dalam satu kurung dihubungkan dengan operator $\\text{OR}$ ($+$), lalu antarkurung dikalikan dengan operator $\\text{AND}$ ($\\cdot$).',
          ],
          keyFormula: "\\text{POS grup } 0: \\; (A + \\overline{B} + C) \\quad [0 \\to A, \\; 1 \\to \\overline{A}]",
          memoryHook: '$\\text{POS}$ kebalikan $\\text{SOP}$: lingkari angka $0$, isi kurung pakai $+$, dan justru angka $1$ yang diberi tanda komplemen.',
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
