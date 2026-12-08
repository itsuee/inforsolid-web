import React, { useState } from 'react';
import { Loader2, Send, Trash2 } from 'lucide-react';
import type { ChatMessage } from '../types/study';
import { RichMathText } from './MathRenderer';

const STARTER_PROMPTS = [
  'Jelaskan bedanya pass-by-value dan pass-by-pointer di C++ dengan contoh singkat.',
  'Bagaimana cara cepat mengecek hasil penyederhanaan K-Map 4 variabel?',
  'Mengapa aturan rantai pada turunan fungsi komposisi harus dikalikan u\'(x)?',
];

function renderMessageBody(text: string) {
  const blocks = text.split(/(```[\s\S]*?```)/g);
  return blocks.map((part, idx) => {
    if (part.startsWith('```') && part.endsWith('```')) {
      const inner = part.slice(3, -3).replace(/^[a-zA-Z0-9+#]+\n/, '');
      return (
        <pre
          key={idx}
          className="my-2.5 overflow-x-auto rounded-lg bg-[#111827] p-3.5 font-mono text-[13px] leading-relaxed text-slate-100 border border-slate-800"
        >
          <code>{inner}</code>
        </pre>
      );
    }
    return (
      <div key={idx} className="whitespace-pre-wrap leading-relaxed">
        <RichMathText text={part} />
      </div>
    );
  });
}

export const ChatAiView: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Halo Izzam! Ada materi Dasar Pemrograman C++, Kalkulus, atau Sistem Digital yang ingin kita bedah pelan-pelan hari ini?',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: messages.map((m) => ({ role: m.role, text: m.text })),
          message: trimmed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal mendapatkan balasan tutor.');
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghubungi server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 lg:px-8 flex flex-col h-[calc(100vh-4rem)]">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div>
          <p className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
            Asisten Diskusi Kuliah · Informatika UMSURA
          </p>
          <h2 className="text-xl font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            Chat AI Tutor Semester 1
          </h2>
        </div>
        <button
          type="button"
          onClick={() =>
            setMessages([
              {
                id: 'welcome-reset',
                role: 'assistant',
                text: 'Sesi obrolan baru dimulai. Topik apa yang ingin Izzam tanyakan?',
                timestamp: new Date().toISOString(),
              },
            ])
          }
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] px-3 py-1.5 text-xs font-medium text-[#475569] dark:text-[#94A3B8] hover:text-red-600 whitespace-nowrap"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Reset Chat</span>
        </button>
      </div>

      {/* Starter Prompt Suggestions */}
      <div className="flex flex-wrap gap-2 mb-4">
        {STARTER_PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => sendMessage(p)}
            className="rounded-lg border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] px-3 py-1.5 text-xs text-[#475569] dark:text-[#94A3B8] hover:border-[#0F6B4E] hover:text-[#0F6B4E] dark:hover:text-[#6EE7B7] text-left transition-colors"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto surface-card rounded-2xl p-4 lg:p-6 space-y-4 mb-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-xl px-4 py-3 text-[15px] ${
                msg.role === 'user'
                  ? 'bg-[#0F6B4E] text-white'
                  : 'bg-[#F8FAFC] dark:bg-[#0E1116] border border-[#E2E8F0] dark:border-[#262F3D] text-[#0F172A] dark:text-[#F1F5F9]'
              }`}
            >
              <p
                className={`text-[11px] font-semibold mb-1 ${
                  msg.role === 'user'
                    ? 'text-emerald-100'
                    : 'text-[#0F6B4E] dark:text-[#6EE7B7]'
                }`}
              >
                {msg.role === 'user' ? 'Izzam' : 'Tutor Informatika'}
              </p>
              {renderMessageBody(msg.text)}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-[#475569] dark:text-[#94A3B8]">
            <Loader2 className="w-4 h-4 animate-spin text-[#0F6B4E]" />
            <span>Menyusun penjelasan...</span>
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-3 rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs text-red-700 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] dark:border-[#262F3D] bg-white dark:bg-[#161B22] p-2"
      >
        <label htmlFor="chat-ai-input" className="sr-only">
          Tulis pertanyaan kuliah
        </label>
        <input
          id="chat-ai-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tanyakan konsep, error kode C++, atau langkah hitung..."
          className="flex-1 bg-transparent px-3 py-2 text-sm text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F6B4E] hover:bg-[#0B533C] disabled:opacity-50 px-4 py-2 text-sm font-semibold text-white transition-colors shrink-0"
        >
          <Send className="w-4 h-4" />
          <span>Kirim</span>
        </button>
      </form>
    </div>
  );
};
