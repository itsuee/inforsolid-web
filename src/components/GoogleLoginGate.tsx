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
  duration: 1.1,
  ease: [0.16, 1, 0.3, 1] as const,
};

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
    <div className="min-h-screen flex flex-col justify-between bg-[#F8FAFC] dark:bg-[#0E1116] text-[#0F172A] dark:text-[#F1F5F9] px-4 py-6 lg:px-10">
      {/* Minimalist Top Bar */}
      <header className="mx-auto w-full max-w-5xl flex items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] px-3 py-1 text-xs font-semibold tracking-wide">
          <span
            className="h-1.5 w-1.5 rounded-full bg-[#0F6B4E] dark:bg-[#10B981]"
            aria-hidden="true"
          />
          <span>INFORMATIKA · UMSURA</span>
        </div>

        <button
          type="button"
          onClick={onToggleDarkMode}
          aria-label={darkMode ? 'Aktifkan Mode Terang' : 'Aktifkan Mode Gelap Rendah Silau'}
          className="inline-flex items-center gap-2 rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] px-3 py-2 text-xs font-medium text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:border-[#0F6B4E] transition-colors"
        >
          {darkMode ? <Sun className="w-4 h-4 text-[#E3B341]" /> : <Moon className="w-4 h-4" />}
          <span className="hidden sm:inline">{darkMode ? 'Mode Terang' : 'Mode Gelap'}</span>
        </button>
      </header>

      {/* Center Sign-In Card */}
      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={ENTRY_TRANSITION}
        className="mx-auto w-full max-w-4xl my-8"
      >
        <div className="surface-card rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Academic Context */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#0F6B4E] dark:text-[#6EE7B7]">
                Universitas Muhammadiyah Surabaya · Semester 1
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] leading-tight text-balance">
                Ruang Belajar Kuliah Teknik Informatika
              </h1>
              <p className="text-[15px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                Masuk dengan akun Google untuk menyinkronkan progres sesi belajar, target UAS, catatan semester, dan latihan kodingmu di semua perangkat.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] p-3 flex items-start gap-2.5">
                <Code2 className="w-4 h-4 text-[#0F6B4E] dark:text-[#10B981] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Code & Trace Studio</p>
                  <p className="text-[#475569] dark:text-[#94A3B8]">Lacak pointer & memori RAM baris demi baris</p>
                </div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] p-3 flex items-start gap-2.5">
                <Sigma className="w-4 h-4 text-[#0F6B4E] dark:text-[#10B981] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Hitungan KaTeX</p>
                  <p className="text-[#475569] dark:text-[#94A3B8]">Langkah hitung Kalkulus & Boolean terstruktur</p>
                </div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] p-3 flex items-start gap-2.5">
                <Binary className="w-4 h-4 text-[#0F6B4E] dark:text-[#10B981] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Prediksi & Kisi UAS</p>
                  <p className="text-[#475569] dark:text-[#94A3B8]">Simulasi soal dan daftar jebakan dosen</p>
                </div>
              </div>
              <div className="rounded-xl border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] p-3 flex items-start gap-2.5">
                <BookOpen className="w-4 h-4 text-[#0F6B4E] dark:text-[#10B981] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">Lensa Soal & Chat AI</p>
                  <p className="text-[#475569] dark:text-[#94A3B8]">Bedah foto soal tugas & diskusi kapan saja</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Google Sign-In Box */}
          <div className="lg:col-span-5 rounded-xl border border-[#E2E8F0] dark:border-[#262F3D] bg-[#F8FAFC] dark:bg-[#0E1116] p-6 space-y-5">
            <div className="space-y-1">
              <span className="inline-block rounded-md border border-[#C6922C]/35 bg-[#FEF9EC] dark:bg-[#C6922C]/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#9A6E18] dark:text-[#E3B341]">
                Akses Mahasiswa
              </span>
              <h2 className="text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9] pt-1">
                Masuk ke Workspace
              </h2>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                Gunakan akun Google aktifmu untuk membuka Ruang Belajar Kuliah dan menyimpan riwayat sesi.
              </p>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs text-red-700 dark:text-red-300"
              >
                {errorMessage}
              </div>
            )}

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={signingIn}
              className="w-full inline-flex items-center justify-center gap-3 rounded-xl bg-[#0F6B4E] hover:bg-[#0B533C] disabled:opacity-60 px-5 py-3 text-sm font-semibold text-white transition-colors shadow-xs"
            >
              {signingIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menghubungkan Akun Google...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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

            <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] text-center leading-relaxed">
              Progres belajar dan catatan hanya dapat diakses oleh akun Google milikmu sendiri.
            </p>
          </div>
        </div>
      </motion.main>

      <footer className="mx-auto w-full max-w-5xl text-center text-xs text-[#475569] dark:text-[#94A3B8]">
        Ruang Belajar Kuliah · Program Studi Teknik Informatika UMSURA
      </footer>
    </div>
  );
};
