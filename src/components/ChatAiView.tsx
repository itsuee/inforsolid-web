import React, { useEffect, useRef, useState } from 'react';
import { Loader2, Send, Trash2 } from 'lucide-react';
import type { ChatMessage } from '../types/study';
import { RichMathText } from './MathRenderer';
import { postApiJson } from '../utils/apiClient';

const STARTER_PROMPTS = [
  'Jelaskan bedanya pass-by-value dan pass-by-pointer di C++ dengan contoh singkat.',
  'Bagaimana cara cepat mengecek hasil penyederhanaan K-Map 4 variabel?',
  "Mengapa aturan rantai pada turunan fungsi komposisi harus dikalikan u'(x)?",
];

function renderMessageBody(text: string) {
  const blocks = text.split(/(```[\s\S]*?```)/g);
  return blocks.map((part, idx) => {
    if (part.startsWith('```') && part.endsWith('```')) {
      const inner = part.slice(3, -3).replace(/^[a-zA-Z0-9+#]+\n/, '');
      return (
        <pre
          key={idx}
          className="code-window my-2.5 overflow-x-auto rounded-lg p-3.5 font-mono text-[13px] leading-relaxed"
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

interface ChatAiViewProps {
  userName?: string | null;
}

function firstName(name?: string | null): string {
  return (name || 'Kamu').trim().split(/\s+/)[0] || 'Kamu';
}

export const ChatAiView: React.FC<ChatAiViewProps> = ({ userName }) => {
  const name = firstName(userName);
  const buildWelcome = (): ChatMessage[] => [
    {
      id: 'welcome',
      role: 'assistant',
      text: `Halo ${name}! Ada materi Dasar Pemrograman C++, Kalkulus, atau Sistem Digital yang ingin kita bedah pelan-pelan hari ini?`,
      timestamp: new Date().toISOString(),
    },
  ];

  const [messages, setMessages] = useState<ChatMessage[]>(buildWelcome);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const feedEndRef = useRef<HTMLDivElement | null>(null);
  const chatAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, loading]);

  useEffect(() => {
    return () => {
      chatAbortRef.current?.abort();
    };
  }, []);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    chatAbortRef.current?.abort();
    const controller = new AbortController();
    chatAbortRef.current = controller;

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
      const data = await postApiJson<{ reply: string }>(
        '/api/chat',
        {
          history: messages.map((m) => ({ role: m.role, text: m.text })),
          message: trimmed,
        },
        { signal: controller.signal, timeoutMs: 30000, retries: 1 }
      );
      if (controller.signal.aborted) return;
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
      if (controller.signal.aborted) return;
      setError(err instanceof Error ? err.message : 'Gagal menghubungi server.');
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-3.5rem)] max-w-4xl flex-col px-4 py-6 lg:px-8">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <p className="eyebrow">Asisten Diskusi Kuliah · Informatika UMSURA</p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-ink">
            Chat AI Tutor Semester 1
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            chatAbortRef.current?.abort();
            setLoading(false);
            setMessages(buildWelcome());
            setError(null);
          }}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-hairline bg-surface px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-danger/40 hover:text-danger"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Chat</span>
        </button>
      </div>

      {messages.length <= 1 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {STARTER_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => sendMessage(p)}
              className="max-w-full rounded-lg border border-hairline bg-surface px-3 py-1.5 text-left text-xs text-muted transition-colors hover:border-accent hover:text-accent"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      <div
        className="surface-card mb-4 flex-1 space-y-4 overflow-y-auto rounded-2xl p-4 lg:p-6"
        role="log"
        aria-live="polite"
        aria-label="Riwayat percakapan dengan tutor"
      >
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-[15px] ${
                  isUser
                    ? 'rounded-br-md bg-accent-solid text-white'
                    : 'rounded-bl-md border border-hairline bg-subtle text-ink'
                }`}
              >
                <p
                  className={`mb-1 text-[11px] font-semibold ${
                    isUser ? 'text-emerald-100' : 'text-accent-emphasis'
                  }`}
                >
                  {isUser ? name : 'Tutor Informatika'}
                </p>
                {renderMessageBody(msg.text)}
              </div>
            </div>
          );
        })}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-muted" role="status">
            <Loader2 className="h-4 w-4 animate-spin text-accent" aria-hidden="true" />
            <span>Menyusun penjelasan…</span>
          </div>
        )}
        <div ref={feedEndRef} />
      </div>

      {error && (
        <div
          role="alert"
          className="mb-3 rounded-lg border border-danger/30 bg-danger-tint px-3 py-2 text-xs text-danger"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="flex items-center gap-2 rounded-xl border border-hairline bg-surface p-2 transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/15"
      >
        <label htmlFor="chat-ai-input" className="sr-only">
          Tulis pertanyaan kuliah
        </label>
        <input
          id="chat-ai-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tanyakan konsep, error kode C++, atau langkah hitung…"
          className="flex-1 bg-transparent px-3 py-2 text-sm text-ink placeholder:text-faint focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-accent-solid px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-solid-hover disabled:opacity-50"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>Kirim</span>
        </button>
      </form>
    </div>
  );
};
