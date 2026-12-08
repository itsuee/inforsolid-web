import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Terjadi kesalahan pada aplikasi.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0E1116] p-6">
          <div className="max-w-md w-full surface-card rounded-2xl p-6 space-y-4 text-center">
            <AlertTriangle className="w-8 h-8 text-[#C6922C] mx-auto" />
            <h2 className="text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9]">
              Koneksi atau Sesi Terganggu
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F6B4E] hover:bg-[#0B533C] px-4 py-2 text-sm font-semibold text-white"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Muat Ulang Halaman</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
