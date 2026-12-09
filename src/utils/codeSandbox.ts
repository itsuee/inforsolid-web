export interface SandboxResult {
  ok: boolean;
  outputLines: string[];
  error?: string;
  durationMs: number;
}

export interface CodeToken {
  text: string;
  kind: 'comment' | 'string' | 'keyword' | 'plain';
}

const KEYWORD_SET = new Set([
  'int',
  'double',
  'float',
  'bool',
  'char',
  'void',
  'return',
  'using',
  'namespace',
  'std',
  'include',
  'for',
  'while',
  'if',
  'else',
  'def',
  'print',
  'const',
  'let',
  'var',
  'function',
  'console',
  'nullptr',
  'true',
  'false',
  'ALGORITMA',
  'DEKLARASI',
  'MULAI',
  'SELESAI',
  'UNTUK',
  'SAMPAI',
  'LAKUKAN',
  'TULIS',
  'AND',
  'OR',
  'NOT',
]);

/**
 * Tokenizes a single line of C++/Python/JS/Pseudocode without stateful regex bugs
 * and without breaking keywords inside comments or string literals.
 */
export function tokenizeCodeLine(line: string): CodeToken[] {
  if (!line) return [];

  const tokens: CodeToken[] = [];
  let i = 0;
  let plainBuffer = '';

  const flushPlain = () => {
    if (!plainBuffer) return;
    const parts = plainBuffer.split(/\b([A-Za-z_][A-Za-z0-9_]*)\b/);
    for (const part of parts) {
      if (!part) continue;
      tokens.push({
        text: part,
        kind: KEYWORD_SET.has(part) ? 'keyword' : 'plain',
      });
    }
    plainBuffer = '';
  };

  while (i < line.length) {
    const ch = line[i];
    const next = line[i + 1];

    // C++ / JS line comment
    if (ch === '/' && next === '/') {
      flushPlain();
      tokens.push({ text: line.slice(i), kind: 'comment' });
      break;
    }

    // Python comment (avoid matching C++ #include / #define preprocessor lines)
    if (ch === '#' && !/^#(include|define|ifndef|ifdef|endif|pragma)\b/.test(line.slice(i))) {
      flushPlain();
      tokens.push({ text: line.slice(i), kind: 'comment' });
      break;
    }

    // String literal ('...', "...", `...`)
    if (ch === '"' || ch === "'" || ch === '`') {
      flushPlain();
      const quote = ch;
      let end = i + 1;
      while (end < line.length) {
        if (line[end] === '\\') {
          end += 2;
          continue;
        }
        if (line[end] === quote) {
          end += 1;
          break;
        }
        end += 1;
      }
      tokens.push({ text: line.slice(i, end), kind: 'string' });
      i = end;
      continue;
    }

    plainBuffer += ch;
    i += 1;
  }

  flushPlain();
  return tokens;
}

/**
 * Normalizes expected vs user output for Coding Practice modes (Tebak Output / Cari Bug).
 */
export function normalizeCodeOutput(raw: string): string {
  return raw
    .trim()
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join('\n');
}

function normalizeCodeSpacing(raw: string): string {
  return normalizeCodeOutput(raw)
    .toLowerCase()
    .replace(/\s*([=+\-*/<>!,;()[\]{}:])\s*/g, '$1')
    .replace(/;+$/g, '');
}

export function checkChallengeAnswer(userAnswer: string, expected: string): boolean {
  const normUser = normalizeCodeOutput(userAnswer).toLowerCase();
  const normExp = normalizeCodeOutput(expected).toLowerCase();
  if (!normUser) return false;
  if (normUser === normExp) return true;

  // Tolerate minor spacing/semicolon differences in code or array syntax (e.g., "*p=10" vs "*p = 10;")
  if (/[=+\-*/<>!,;()[\]{}:]/.test(normExp)) {
    return normalizeCodeSpacing(userAnswer) === normalizeCodeSpacing(expected);
  }
  return false;
}

/**
 * Executes JavaScript snippet safely inside a dedicated Web Worker with a strict timeout.
 * Falls back gracefully in non-browser environments.
 */
export function runJsInSandbox(code: string, timeoutMs = 1500): Promise<SandboxResult> {
  const start = performance.now();
  if (!code.trim()) {
    return Promise.resolve({
      ok: false,
      outputLines: [],
      error: 'Editor kosong. Tulis kode JavaScript terlebih dahulu sebelum dijalankan.',
      durationMs: 0,
    });
  }

  if (typeof window === 'undefined' || typeof Worker === 'undefined') {
    return Promise.resolve({
      ok: false,
      outputLines: [],
      error: 'Sandbox browser tidak tersedia di lingkungan ini.',
      durationMs: 0,
    });
  }

  const workerSource = `
    self.onmessage = function(e) {
      const MAX_LOGS = 200;
      const logs = [];
      let truncated = false;

      function safeFormat(val) {
        if (val === undefined) return 'undefined';
        if (val === null) return 'null';
        if (typeof val === 'bigint') return val.toString() + 'n';
        if (typeof val === 'function') return '[Function: ' + (val.name || 'anonymous') + ']';
        if (val instanceof Error) return val.name + ': ' + val.message;
        if (typeof val === 'object') {
          try {
            const seen = new WeakSet();
            return JSON.stringify(val, function(_k, v) {
              if (typeof v === 'bigint') return v.toString() + 'n';
              if (typeof v === 'object' && v !== null) {
                if (seen.has(v)) return '[Circular]';
                seen.add(v);
              }
              return v;
            });
          } catch (_err) {
            return String(val);
          }
        }
        return String(val);
      }

      function pushLine(prefix, args) {
        if (logs.length >= MAX_LOGS) {
          if (!truncated) {
            truncated = true;
            logs.push('[Output dibatasi maksimal ' + MAX_LOGS + ' baris]');
          }
          return;
        }
        logs.push(prefix + args.map(safeFormat).join(' '));
      }

      const customConsole = {
        log: function(...args) { pushLine('', args); },
        info: function(...args) { pushLine('', args); },
        warn: function(...args) { pushLine('[WARN] ', args); },
        error: function(...args) { pushLine('[ERR] ', args); }
      };

      try {
        const fn = new Function('console', e.data.code);
        fn(customConsole);
        self.postMessage({ ok: true, outputLines: logs });
      } catch (err) {
        self.postMessage({
          ok: false,
          outputLines: logs,
          error: err && err.message ? err.message : String(err)
        });
      }
    };
  `;

  const blob = new Blob([workerSource], { type: 'application/javascript' });
  const blobUrl = URL.createObjectURL(blob);

  return new Promise((resolve) => {
    const worker = new Worker(blobUrl);
    let settled = false;

    const cleanup = () => {
      worker.terminate();
      URL.revokeObjectURL(blobUrl);
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        ok: false,
        outputLines: [],
        error: `Eksekusi dihentikan otomatis (melebihi batas ${timeoutMs}ms — periksa potensi infinite loop).`,
        durationMs: Math.round(performance.now() - start),
      });
    }, timeoutMs);

    worker.onmessage = (
      event: MessageEvent<{ ok: boolean; outputLines: string[]; error?: string }>
    ) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve({
        ok: event.data.ok,
        outputLines: event.data.outputLines ?? [],
        error: event.data.error,
        durationMs: Math.round(performance.now() - start),
      });
    };

    worker.onerror = (err) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve({
        ok: false,
        outputLines: [],
        error: err.message || 'Kesalahan sintaks JavaScript.',
        durationMs: Math.round(performance.now() - start),
      });
    };

    worker.onmessageerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve({
        ok: false,
        outputLines: [],
        error: 'Gagal membaca output dari sandbox.',
        durationMs: Math.round(performance.now() - start),
      });
    };

    worker.postMessage({ code });
  });
}
