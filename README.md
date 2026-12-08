# Ruang Belajar Kuliah · Informatika UMSURA

Aplikasi belajar terstruktur untuk mahasiswa Teknik Informatika Universitas Muhammadiyah Surabaya (UMSURA). Satu workspace untuk merangkum materi, membedah contoh hitungan langkah demi langkah, melacak eksekusi kode, memetakan konsep, memprediksi soal UAS, memecahkan soal dari foto/teks, berdialog dengan tutor AI, dan menyimpan catatan semester.

Antarmuka berupa **Single Page Application (SPA)** React yang disajikan oleh server **Express**, dengan backend tipis yang memanggil **Google Gemini** untuk menghasilkan materi. Autentikasi memakai **Google Sign-In** melalui Firebase Auth, dan progres belajar disinkronkan ke **Cloud Firestore**.

---

## Daftar Isi

1. [Ringkasan Fitur](#ringkasan-fitur)
2. [Arsitektur](#arsitektur)
3. [Stack Teknologi](#stack-teknologi)
4. [Struktur Proyek](#struktur-proyek)
5. [Menjalankan Proyek](#menjalankan-proyek)
6. [Environment Variables](#environment-variables)
7. [Rute Halaman](#rute-halaman)
8. [API Server](#api-server)
9. [Autentikasi & Model Data](#autentikasi--model-data)
10. [Pelacakan Progres (Data Nyata)](#pelacakan-progres-data-nyata)
11. [Design System & Aksesibilitas](#design-system--aksesibilitas)
12. [Testing & Verifikasi](#testing--verifikasi)
13. [Build & Deployment](#build--deployment)
14. [Keamanan](#keamanan)
15. [Konvensi Pengembangan](#konvensi-pengembangan)
16. [Batasan yang Diketahui](#batasan-yang-diketahui)
17. [Troubleshooting](#troubleshooting)

---

## Ringkasan Fitur

- **Rangkum Materi** - ringkasan topik kuliah dengan analogi sehari-hari, definisi formal, poin inti, contoh soal hitungan bertingkat (Level Dasar / Level UAS), dan pembahasan langkah demi langkah yang dirender dengan KaTeX.
- **Peta Konsep** - pohon konsep hierarkis interaktif dengan tata letak ortogonal, zoom, collapse cabang, dan panel detail simpul.
- **Prediksi UAS** - kisi-kisi prioritas, daftar jebakan umum dosen, dan simulasi soal beserta pembahasan.
- **Latihan & Hafalan** - flashcard 3D flip yang menandai penguasaan kartu, plus kuis pilihan ganda dengan penjelasan.
- **Code & Trace Studio** - viewer kode multi-bahasa (C++, Python, JavaScript, pseudocode), pelacakan eksekusi baris demi baris dengan tabel variabel dan diagram memori RAM, live scratchpad JavaScript (Web Worker + timeout), dan latihan ngoding dengan review AI.
- **Diagram & Animasi** - visualisasi SVG per langkah untuk gerbang logika, pointer/memori, garis singgung kalkulus, K-Map, atau alur konsep generik.
- **Lensa Soal** - unggah foto soal atau tempel teks; AI mengurai diketahui/ditanya, rumus, langkah, jawaban akhir, dan jebakan umum.
- **Chat AI Tutor** - diskusi tanya-jawab dengan riwayat percakapan, render kode, dan rumus inline.
- **Catatan Semester** - CRUD catatan per mata kuliah, pencarian, filter, pin, dan sinkronisasi akun Google.
- **Hitungan Mundur UAS** - dapat diedit langsung dari sidebar.
- **Fokus & Pomodoro** - timer 25 menit di top bar dan musik fokus lo-fi yang disintesis murni dengan Web Audio API (tanpa aset MP3).
- **Mode Gelap** - tema terang/gelap dengan token desain yang sama.

---

## Arsitektur

```
┌──────────────────────────── Browser ────────────────────────────┐
│  React 19 SPA (Vite)                                             │
│  ├─ App.tsx ................ state global, routing, sinkronisasi  │
│  ├─ components/ ............ tampilan & studi workspace           │
│  ├─ utils/ ................. logika murni, sandbox, audio, route  │
│  ├─ services/userSync.ts ... baca/tulis Firestore                 │
│  └─ firebase.ts ............ inisialisasi Auth + Firestore        │
└───────────────┬───────────────────────────────┬──────────────────┘
                │ HTTPS (JSON)                  │ Firebase SDK
┌───────────────▼────────────────┐   ┌──────────▼──────────────────┐
│  Express server (server.ts)     │   │  Firebase / Google Cloud     │
│  ├─ /api/study/*               │   │  ├─ Firebase Auth (Google)   │
│  ├─ /api/lensa/solve           │   │  └─ Cloud Firestore          │
│  ├─ /api/chat                  │   │     (rules ketat, per-uid)    │
│  └─ SPA static / Vite dev      │   └─────────────────────────────┘
└───────────────┬────────────────┘
                │ @google/genai
┌───────────────▼────────────────┐
│  Google Gemini API             │
└────────────────────────────────┘
```

- Pada **mode dev**, Express memakai Vite dalam `middlewareMode` sehingga HMR dan transformasi modul berjalan di server yang sama (`server.ts`).
- Pada **mode produksi**, Express menyajikan hasil build `dist/` dan melakukan fallback SPA ke `index.html` untuk semua rute non-API.
- Semua pemanggilan Gemini terjadi di server; API key tidak pernah dikirim ke browser.

---

## Stack Teknologi

| Kategori | Teknologi |
| --- | --- |
| Bahasa | TypeScript, JSX (`react-jsx`), target ES2022 |
| Frontend | React 19, React DOM 19 |
| Bundler / Dev server | Vite 8 + `@vitejs/plugin-react` |
| Styling | Tailwind CSS 4 (CSS-first, via `@tailwindcss/vite`) + design token CSS custom properties |
| Animasi | `motion` (Framer Motion) 12 |
| Ikon | `lucide-react` |
| Matematika | KaTeX |
| Backend | Express 4, dijalankan dengan `tsx` |
| AI | `@google/genai` (Google Gen AI SDK) |
| Auth & Database | Firebase 13 (Google Auth + Cloud Firestore) |
| Test | `node:test` + `node:assert/strict` via `tsx` |
| Typecheck | `tsc --noEmit` |
| Package manager | Bun (`bun.lock`); npm/pnpm juga dapat dipakai |

---

## Struktur Proyek

```
inforsolid-web/
├── index.html                      # Entry HTML SPA (#root, font Google, meta SEO)
├── package.json                    # Script dan dependency
├── bun.lock                        # Lockfile Bun
├── tsconfig.json                   # ES2022, bundler resolution, alias "@/*" -> "./*"
├── vite.config.ts                  # Plugin React + Tailwind, opsi HMR (DISABLE_HMR)
├── eslint.config.mjs               # ESLint hanya untuk security rules Firebase
├── .env.example                    # Contoh environment variable
├── metadata.json                   # Metadata applet AI Studio
├── firebase-applet-config.json     # Konfigurasi Firebase web (projectId, apiKey, dll.)
├── firebase-blueprint.json         # Blueprint entitas/path Firestore
├── firestore.rules                 # Security rules Firestore
├── security_spec.md                # Invariant keamanan + vektor uji adversarial
├── server.ts                       # Entry Express: semua route API + serving SPA
├── server/
│   └── geminiService.ts            # Integrasi Gemini: JSON schema, prompt, normalisasi
└── src/
    ├── main.tsx                    # createRoot: ErrorBoundary > App
    ├── App.tsx                     # State global, routing URL, auth, sinkronisasi cloud
    ├── firebase.ts                 # Inisialisasi Firebase app/auth/firestore + error helper
    ├── index.css                   # Import Tailwind, design token, base style, helper 3D flip
    ├── components/
    │   ├── ErrorBoundary.tsx
    │   ├── GoogleLoginGate.tsx
    │   ├── Sidebar.tsx
    │   ├── TopBar.tsx
    │   ├── HomeHub.tsx
    │   ├── LensaSoalView.tsx
    │   ├── ChatAiView.tsx
    │   ├── CatatanView.tsx
    │   ├── MathRenderer.tsx        # KaTeX aman + RichMathText ($...$ / $$...$$)
    │   └── study/
    │       ├── StudyWorkspace.tsx
    │       ├── ConceptMapTree.tsx
    │       ├── PrediksiUasTab.tsx
    │       ├── LatihanHafalanTab.tsx
    │       ├── CodeTraceStudio.tsx
    │       └── DiagramAnimasiPanel.tsx
    ├── data/
    │   └── seedCourses.ts          # Mata kuliah inti, topik seed, catatan awal, checkpoint default
    ├── services/
    │   └── userSync.ts             # CRUD Firestore: profil, progres, catatan
    ├── types/
    │   └── study.ts                # Seluruh tipe domain
    └── utils/
        ├── studyLogic.ts           # Fungsi murni: progres, timer, layout pohon konsep
        ├── studyLogic.test.ts
        ├── codeSandbox.ts          # Eksekusi JS di Web Worker + timeout
        ├── codeSandbox.test.ts
        ├── focusAudio.ts           # Synthesizer ambient Web Audio
        └── routing.ts              # Parse/serialize rute URL SPA
```

---

## Menjalankan Proyek

### Prasyarat

- Node.js LTS terbaru (disarankan 22+), atau Bun 1.x
- Akun Google untuk login aplikasi
- Gemini API key untuk fitur AI

### Langkah cepat

```bash
git clone https://github.com/itsuee/inforsolid-web.git
cd inforsolid-web
bun install            # atau: npm install
cp .env.example .env   # lalu isi GEMINI_API_KEY
bun run dev            # buka http://localhost:3000
```

### Script yang tersedia

| Perintah | Fungsi |
| --- | --- |
| `bun run dev` | Menjalankan `tsx server.ts` (Express + Vite middleware + HMR) |
| `bun run build` | Build produksi SPA ke `dist/` |
| `bun run start` | Menjalankan `node server.ts` |
| `bun run preview` | Preview hasil build Vite |
| `bun run lint` | Typecheck dengan `tsc --noEmit` |
| `bun run clean` | Menghapus `dist/` dan `server.js` |

Catatan: `npm start` menjalankan `node server.ts` sehingga memerlukan Node.js yang mendukung TypeScript type stripping (Node 23.6+). Pada Node yang lebih lama, gunakan `npx tsx server.ts`. Selain itu, `start` tidak menetapkan `NODE_ENV`, jadi jalankan produksi secara eksplisit:

```bash
bun run build
NODE_ENV=production node server.ts
```

---

## Environment Variables

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `GEMINI_API_KEY` | Ya (untuk fitur AI) | API key Google Gemini. Dibaca di `server/geminiService.ts`. Jangan pernah di-commit. |
| `APP_URL` | Opsional | URL tempat aplikasi di-deploy. Diisi otomatis oleh lingkungan AI Studio/Cloud Run. |
| `PORT` | Opsional | Port server Express. Default `3000`. |
| `NODE_ENV` | Opsional | `production` untuk menyajikan `dist/`; selain itu mode dev Vite. |
| `DISABLE_HMR` | Opsional | `true` mematikan HMR Vite (berguna di lingkungan tanpa WebSocket). |

Cek status server dan ada/tidaknya Gemini key:

```bash
curl http://localhost:3000/api/health
# {"ok":true,"hasGeminiKey":true}
```

---

## Rute Halaman

Routing memakai History API (tanpa library tambahan), didefinisikan di `src/utils/routing.ts` dan disinkronkan di `src/App.tsx` (`pushState`, `popstate`, deep link).

| URL | Halaman |
| --- | --- |
| `/` | Beranda / Rangkum Materi |
| `/topik/:topicId` | Workspace belajar untuk topik tertentu |
| `/lensa` | Lensa Soal |
| `/chat` | Chat AI Tutor |
| `/catatan` | Catatan Semester |

Perilaku: tombol back/forward browser berfungsi, URL dapat dibagikan, rute topik yang tidak dikenal otomatis kembali ke `/`, dan judul tab mengikuti halaman aktif.

---

## API Server

Semua endpoint berada di `server.ts` dan memanggil `server/geminiService.ts`.

| Method & Path | Fungsi | Validasi utama |
| --- | --- | --- |
| `GET /api/health` | Status server & ketersediaan Gemini key | - |
| `POST /api/study/generate` | Menghasilkan paket topik belajar lengkap | `topicQuery` 2–300 karakter; `modeFocus`, `attachmentContext` opsional |
| `POST /api/study/more-examples` | Menambah 2 contoh soal hitungan | `topicTitle` wajib; `existingTitles` maks 10 |
| `POST /api/study/code-review` | Review AI atas jawaban/kode mahasiswa | field wajib berupa string, dipotong sesuai batas |
| `POST /api/lensa/solve` | Memecahkan soal dari teks dan/atau gambar | wajib teks atau gambar; MIME hanya PNG/JPEG/WEBP |
| `POST /api/chat` | Chat tutor dengan riwayat percakapan | pesan 1–3000 karakter; riwayat maks 10 |

Contoh:

```bash
curl -X POST http://localhost:3000/api/study/generate \
  -H "Content-Type: application/json" \
  -d '{"topicQuery":"Pointer C++"}'
```

Respons AI dinormalisasi ke tipe `StudyTopicData` (`src/types/study.ts`) sebelum dikirim ke klien.

---

## Autentikasi & Model Data

Login memakai **Google Sign-In popup** (`signInWithPopup`) melalui Firebase Auth. Seluruh halaman utama berada di balik login gate. Jika user belum masuk, aplikasi menampilkan layar masuk; setelah masuk, data akun dihidrasi dari Firestore.

### Struktur Firestore

| Path | Dokumen | Field utama |
| --- | --- | --- |
| `users/{userId}` | Profil & preferensi | `uid`, `displayName`, `email`, `photoURL?`, `countdownDays` (0–365), `darkMode`, `createdAt`, `updatedAt` |
| `users/{userId}/progress/state` | Checkpoint & kartu dikuasai | `uid`, `courseId`, `topicId`, `courseTitle`, `topicTitle`, `sectionLabel`, `progressPercent` (0–100), `masteredCardIds` (maks 200), `updatedAt` |
| `users/{userId}/notes/{noteId}` | Catatan semester | `uid`, `title`, `course`, `content` (maks 4000), `pinned`, `createdAt`, `updatedAt` |

Invariant keamanan ditegakkan oleh `firestore.rules` dan didokumentasikan di `security_spec.md`:

- Default deny untuk semua path lain.
- Hanya pemilik data (`request.auth.uid == userId`) dengan email terverifikasi.
- Validasi tipe, ukuran, allowlist field (`hasOnly`), format ID, dan timestamp server.
- Field immutable (`uid`, `createdAt`) tidak dapat diubah saat update.

Data sesi yang bersifat lokal (bukan skema cloud) disimpan di `localStorage`:

| Key | Isi |
| --- | --- |
| `umsura_dark_mode` | Preferensi tema |
| `umsura_countdown_days` | Hitungan hari UAS |
| `umsura_checkpoint` | Checkpoint terakhir |
| `umsura_notes` | Cache catatan |
| `umsura_mastered_cards` | ID kartu hafalan yang dikuasai |
| `umsura_quiz_results` | Skor kuis terakhir per topik |
| `umsura_custom_topics` | Topik hasil generate AI |

---

## Pelacakan Progres (Data Nyata)

Tidak ada persentase statis di UI. Semua angka progres diturunkan dari aktivitas nyata di `src/utils/studyLogic.ts`:

- **Progres topik** (`computeTopicProgress`)
  - Dengan kuis: `60% × rasio kartu dikuasai + 40% × rasio jawaban kuis benar`
  - Tanpa kuis: `100% × rasio kartu dikuasai`
- **Progres mata kuliah** (`computeCourseProgress`) - kartu dikuasai dibagi total kartu pada topik-topik mata kuliah tersebut.
- **Progres semester** (`calculateSemesterProgress`) - total kartu dikuasai dibagi total kartu yang tersedia di seluruh topik (seed + hasil generate).

Checkpoint yang tersimpan di cloud selalu ditampilkan ulang dari hasil hitung ini (`checkpointDisplay` di `App.tsx`), sehingga angka lama yang tidak valid tidak pernah dipercaya. Skor kuis per topik disimpan di `localStorage`; kartu yang dikuasai dan checkpoint disinkronkan ke Firestore.

---

## Design System & Aksesibilitas

- **Token desain** di `src/index.css` (CSS custom properties) dipetakan ke utility Tailwind via `@theme inline`: `bg-canvas`, `bg-surface`, `text-ink`, `text-muted`, `border-hairline`, `text-accent`, `bg-gold-tint`, dan seterusnya.
- **Palet identitas**: hijau UMSURA, emas akademik, dan netral ink. Tidak ada warna UI hardcoded di komponen; dark mode otomatis lewat kelas `.dark`.
- **Tipografi**: Plus Jakarta Sans untuk teks, JetBrains Mono untuk kode dan angka (`tabular-nums` untuk metrik).
- **Motion**: transisi singkat (0.28–0.45 detik) dengan easing yang konsisten, dibungkus `MotionConfig reducedMotion="user"`.
- **Aksesibilitas**: focus-visible ring global, skip-link ke konten utama, label form, `aria-current`/`aria-pressed`/`aria-expanded`, role `tablist`/`progressbar`/`log`, kontras teks AA, dan navigasi keyboard untuk kontrol interaktif.

---

## Testing & Verifikasi

Saat ini belum ada script `test` di `package.json`. Test memakai runner bawaan Node dan dijalankan melalui `tsx`:

```bash
# Semua unit test
bunx tsx --test src/utils/studyLogic.test.ts src/utils/codeSandbox.test.ts

# Atau dengan glob
bunx tsx --test "src/utils/*.test.ts"
```

Cakupan test saat ini:

- `studyLogic.test.ts` - perhitungan progres nyata, clamp countdown/trace/checkpoint, format timer, layout pohon konsep.
- `codeSandbox.test.ts` - normalisasi output dan penilaian jawaban tantangan.

Verifikasi tambahan:

```bash
bun run lint    # typecheck TypeScript
bun run build   # build produksi
```

---

## Build & Deployment

1. Build SPA:

   ```bash
   bun run build
   ```

   Output ada di `dist/`.

2. Jalankan server produksi:

   ```bash
   NODE_ENV=production PORT=3000 node server.ts
   ```

   Express menyajikan `dist/` statis dan fallback SPA ke `index.html`, sehingga deep link seperti `/chat` atau `/topik/:id` tetap berfungsi.

3. Deploy security rules Firestore melalui Firebase CLI (repositori ini tidak menyertakan `firebase.json`):

   ```bash
   firebase deploy --only firestore:rules
   ```

4. Pastikan `GEMINI_API_KEY` tersedia sebagai secret di lingkungan deployment. Jangan menaruh key di file yang di-commit.

---

## Keamanan

- **Firestore rules** adalah garis pertahanan utama data pengguna: akses per-UID, email terverifikasi, validasi ketat, default deny.
- **Konfigurasi Firebase web** (`firebase-applet-config.json`) memang bersifat publik menurut desainnya; keamanan bergantung pada rules. Jangan pernah menambahkan service account atau private key ke repositori.
- **Endpoint API** di `server.ts` belum memiliki autentikasi maupun rate limit. Untuk deployment publik, tambahkan proteksi (mis. verifikasi token Firebase, rate limit, kuota) agar kuota Gemini tidak disalahgunakan.
- **Sandbox JavaScript** (`src/utils/codeSandbox.ts`) berjalan di Web Worker dengan timeout 1500 ms. Ini mencegah infinite loop, tetapi bukan batas keamanan penuh untuk kode tak tepercaya.
- Validasi dilakukan berlapis: klien (clamp/truncate di `userSync.ts`), server (payload API), dan Firestore rules.

---

## Konvensi Pengembangan

- Salinan UI dan komentar berbahasa Indonesia; identifier kode berbahasa Inggris.
- Komponen fungsional dengan `React.FC` dan named export (hanya `App` yang default export).
- State terpusat di `App.tsx`, diteruskan lewat props; state UI lokal tetap di komponen masing-masing.
- Logika murni diletakkan di `src/utils/` dan diuji dengan `node:test`.
- URL adalah sumber kebenaran navigasi; jangan menambah state navigasi duplikat.
- Gunakan token desain (`text-ink`, `bg-surface`, dst.) alih-alih warna literal.
- `bun run lint` hanya melakukan typecheck; ESLint di repositori ini dikonfigurasi untuk security rules Firebase, bukan untuk TS/React.

---

## Batasan yang Diketahui

| Area | Catatan |
| --- | --- |
| API AI | Belum ada autentikasi/rate limit di endpoint server. |
| Model AI | Nama model Gemini saat ini ditentukan di `server/geminiService.ts`. |
| Persistensi kuis | Skor kuis tersimpan lokal (`localStorage`), belum masuk skema Firestore. |
| Topik generate | Topik hasil AI hanya di `localStorage`, belum disinkronkan antar perangkat. |
| Sandbox | Web Worker membatasi waktu, bukan seluruh akses browser. |
| CI/CD | Belum ada konfigurasi CI di repositori. |
| Bundle | Bundle JS produksi cukup besar; code splitting adalah optimasi lanjutan yang disarankan. |
| Lisensi | Belum ada berkas lisensi di repositori ini. |

---

## Troubleshooting

| Gejala | Penyebab & solusi |
| --- | --- |
| `hasGeminiKey: false` | `GEMINI_API_KEY` kosong/tidak valid. Isi `.env` atau secret lingkungan. |
| Login popup gagal | Popup diblokir browser. Izinkan popup untuk situs ini, lalu coba lagi. |
| `Missing or insufficient permissions` | Firestore rules belum di-deploy, atau email akun belum terverifikasi. |
| Data tidak tersinkron | Koneksi bermasalah atau akun belum terverifikasi; aplikasi menampilkan banner `cloudError`. |
| `EADDRINUSE` saat dev | Port 3000 sudah dipakai. Jalankan `PORT=3100 bun run dev`. |
| WebSocket/HMR error | Port HMR bentrok. Jalankan `DISABLE_HMR=true bun run dev`. |
| Halaman rute kosong setelah deploy | Pastikan server produksi menyajikan fallback SPA (`NODE_ENV=production`). |
| Error tipe saat `bun run lint` | Perbaiki tipe di file yang ditunjuk `tsc`; proyek tidak memakai lint TS terpisah. |

---

Dikembangkan untuk Program Studi Teknik Informatika, Universitas Muhammadiyah Surabaya.
