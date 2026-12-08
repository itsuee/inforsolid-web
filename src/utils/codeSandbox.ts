export interface SandboxResult {
  ok: boolean;
  outputLines: string[];
  error?: string;
  durationMs: number;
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

export function checkChallengeAnswer(userAnswer: string, expected: string): boolean {
  const normUser = normalizeCodeOutput(userAnswer).toLowerCase();
  const normExp = normalizeCodeOutput(expected).toLowerCase();
  if (!normUser) return false;
  return normUser === normExp;
}

/**
 * Executes JavaScript snippet safely inside a dedicated Web Worker with a strict timeout.
 * Falls back gracefully in non-browser environments.
 */
export function runJsInSandbox(code: string, timeoutMs = 1500): Promise<SandboxResult> {
  const start = performance.now();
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
      const logs = [];
      const customConsole = {
        log: function(...args) {
          logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' '));
        },
        error: function(...args) {
          logs.push('[ERR] ' + args.map(a => String(a)).join(' '));
        }
      };
      try {
        const fn = new Function('console', e.data.code);
        fn(customConsole);
        self.postMessage({ ok: true, outputLines: logs });
      } catch (err) {
        self.postMessage({ ok: false, outputLines: logs, error: err && err.message ? err.message : String(err) });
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

    worker.onmessage = (event: MessageEvent<{ ok: boolean; outputLines: string[]; error?: string }>) => {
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

    worker.postMessage({ code });
  });
}
