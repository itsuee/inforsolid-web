import React, { useState } from 'react';
import { motion } from 'motion/react';
import { signInWithPopup } from 'firebase/auth';
import { Binary, BookOpen, Code2, Loader2, Moon, Sigma, Sun } from 'lucide-react';
import { auth, googleProvider } from '../firebase';

interface GoogleLoginGateProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const ENTRY_TRANSITION = {
  duration: 0.5,
  ease: [0.16, 1, 0.3, 1] as const,
};

const FEATURES = [
  {
    icon: Code2,
    title: 'Code & Trace Studio',
    desc: 'Lacak pointer & memori RAM baris demi baris.',
  },
  {
    icon: Sigma,
    title: 'Hitungan KaTeX',
    desc: 'Langkah hitung Kalkulus & Boolean terstruktur.',
  },
  {
    icon: Binary,
    title: 'Prediksi & Kisi UAS',
    desc: 'Simulasi soal dan daftar jebakan dosen.',
  },
  {
    icon: BookOpen,
    title: 'Lensa Soal & Chat AI',
    desc: 'Bedah foto soal tugas & diskusi kapan saja.',
  },
];

export const GoogleLoginGate: React.FC<GoogleLoginGateProps> = ({
  darkMode,
  onToggleDarkMode,
}) => {
  const [signingIn, setSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    setErrorMessage(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (code === 'auth/popup-closed-by-user') {
        setErrorMessage('Jendela login Google ditutup sebelum selesai. Silakan coba lagi.');
      } else if (code === 'auth/popup-blocked') {
        setErrorMessage(
          'Popup login diblokir oleh browser. Izinkan popup untuk situs ini lalu klik masuk kembali.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        const currentHost =
          typeof window !== 'undefined' ? window.location.hostname : 'domain ini';
        setErrorMessage(
          `Domain "${currentHost}" belum diizinkan di Firebase Authentication. Tambahkan "${currentHost}" di Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Gagal masuk dengan akun Google. Silakan coba kembali.'
        );
      }
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-accent-solid text-[13px] font-bold tracking-tight text-white shadow-xs">
            RB
          </span>
          <div>
            <p className="text-sm font-bold leading-tight tracking-tight">Ruang Belajar</p>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-faint">
              Informatika · UMSURA
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap Rendah Silau'}
          className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-surface px-3 py-2 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-ink"
        >
          {darkMode ? <Sun className="h-4 w-4 text-gold" /> : <Moon className="h-4 w-4" />}
          <span className="hidden sm:inline">{darkMode ? 'Mode Terang' : 'Mode Gelap'}</span>
        </button>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 py-8 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={ENTRY_TRANSITION}
          className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12"
        >
          <div className="space-y-6 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent-soft px-3 py-1 text-[11px] font-semibold text-accent-emphasis">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              Universitas Muhammadiyah Surabaya · Semester 1
            </span>

            <h1 className="max-w-xl text-balance text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl">
              Ruang belajar yang tertata untuk mahasiswa Teknik Informatika.
            </h1>

            <p className="max-w-lg text-[15px] leading-relaxed text-muted">
              Materi terstruktur, contoh hitungan langkah demi langkah, pelacakan eksekusi
              kode, dan prediksi UAS dalam satu workspace yang rapi.
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="flex items-start gap-2.5 rounded-xl border border-hairline bg-surface p-3"
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-semibold text-ink">{feature.title}</p>
                      <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">
                        {feature.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="surface-pop space-y-5 rounded-2xl p-6 sm:p-7">
              <div className="space-y-1">
                <span className="inline-block rounded-md border border-gold/30 bg-gold-tint px-2.5 py-0.5 font-mono text-[11px] font-semibold text-gold">
                  Akses Mahasiswa
                </span>
                <h2 className="pt-1 text-lg font-bold tracking-tight text-ink">
                  Masuk ke Workspace
                </h2>
                <p className="text-xs leading-relaxed text-muted">
                  Gunakan akun Google aktifmu untuk membuka Ruang Belajar Kuliah dan
                  menyimpan riwayat sesi.
                </p>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-lg border border-danger/30 bg-danger-tint px-3 py-2 text-xs leading-relaxed text-danger"
                >
                  {errorMessage}
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={signingIn}
                aria-busy={signingIn}
                className="inline-flex w-full items-center justify-center gap-3 rounded-xl bg-accent-solid px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-solid-hover disabled:opacity-60"
              >
                {signingIn ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Menghubungkan Akun Google…</span>
                  </>
                ) : (
                  <>
                    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#FFFFFF"
                        d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.2-1 2.3-2 3v2.5h3.2c1.9-1.7 3.1-4.3 3.1-7.3z"
                      />
                      <path
                        fill="#E2E8F0"
                        d="M12 22c2.7 0 5-.9 6.7-2.5l-3.2-2.5c-.9.6-2.1 1-3.5 1-2.7 0-5-1.8-5.8-4.3H2.9v2.6C4.6 19.7 8 22 12 22z"
                      />
                      <path
                        fill="#CBD5E1"
                        d="M6.2 13.7c-.2-.6-.3-1.1-.3-1.7s.1-1.2.3-1.7V7.7H2.9C2.3 9 2 10.5 2 12s.3 3 .9 4.3l3.3-2.6z"
                      />
                      <path
                        fill="#FFFFFF"
                        d="M12 6c1.5 0 2.8.5 3.9 1.5l2.9-2.9C17 2.9 14.7 2 12 2 8 2 4.6 4.3 2.9 7.7l3.3 2.6C7 7.8 9.3 6 12 6z"
                      />
                    </svg>
                    <span>Masuk dengan Akun Google</span>
                  </>
                )}
              </button>

              <p className="text-center text-[11px] leading-relaxed text-faint">
                Progres belajar dan catatan hanya dapat diakses oleh akun Google milikmu
                sendiri.
              </p>
            </div>
          </div>
        </motion.div>
      </main>

      <footer className="mx-auto w-full max-w-5xl px-4 py-5 text-center text-xs text-faint lg:px-8">
        Ruang Belajar Kuliah · Program Studi Teknik Informatika UMSURA
      </footer>
    </div>
  );
};
