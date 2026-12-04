import type { EngineExecutionResult, LevelItem, SimulationStep } from '../types';

const MAX_LOOP_ITERATIONS = 2000;
const TIMEOUT_MS = 1000;

/**
 * Instruments `for` and `while` loops with an iteration guard so infinite loops
 * terminate cleanly without hanging the worker or browser.
 */
function instrumentLoops(code: string): string {
  let guarded = 'let __botlab_iters = 0;\n';
  guarded += code.replace(
    /\b(for|while)\s*\(([^)]*)\)\s*\{/g,
    (_match, kw, header) =>
      `${kw} (${header}) { if (++__botlab_iters > ${MAX_LOOP_ITERATIONS}) { throw new Error("Batas putaran loop terlampaui (${MAX_LOOP_ITERATIONS}x). Periksa kondisi loop!"); }`
  );
  return guarded;
}

/**
 * Synchronous fallback evaluator (used in Node/Vitest where Web Worker isn't native,
 * or if Worker is unavailable).
 */
export function runJavaScriptSync(code: string, items: LevelItem[] = []): EngineExecutionResult {
  const start = performance.now();
  const steps: SimulationStep[] = [];
  const logs: string[] = [];

  let curX = 0;
  let curY = 0;
  let curDir: 0 | 1 | 2 | 3 = 1;

  const pushStep = (partial: Omit<SimulationStep, 'stepIndex'>) => {
    if (steps.length >= MAX_LOOP_ITERATIONS) {
      throw new Error('Terlalu banyak langkah simulasi (maks 2000).');
    }
    steps.push({ stepIndex: steps.length, ...partial });
  };

  const api = {
    data: items.map((it) => ({ ...it, ...(it.extra ?? {}) })),
    buah: items.map((it) => ({
      nama: it.label,
      kemanisan: it.value ?? 0,
      ...(it.extra ?? {}),
    })),
    kue: items.map((it) => ({
      nama: it.label,
      tag: it.tag ?? '',
      berat: it.value ?? 0,
      ...(it.extra ?? {}),
    })),
    roket: items.map((it) => ({
      nama: it.label,
      detik: it.value ?? 0,
      ...(it.extra ?? {}),
    })),
    log: (...args: unknown[]) => {
      logs.push(args.map((a) => String(a)).join(' '));
    },
    proses: (index: number, keputusan: string, nilai?: number | string) => {
      pushStep({
        action: 'proses',
        targetIndex: index,
        decision: keputusan as SimulationStep['decision'],
        value: nilai,
      });
    },
    sortir: (index: number, tujuan: 'jus' | 'kompos' | 'juice' | 'compost') => {
      const dec = tujuan === 'jus' || tujuan === 'juice' ? 'juice' : 'compost';
      pushStep({
        action: 'sortir',
        targetIndex: index,
        decision: dec,
      });
    },
    beri_ceri: (index: number, beri: boolean) => {
      pushStep({
        action: 'beri_ceri',
        targetIndex: index,
        decision: beri ? 'cherry' : 'skip',
      });
    },
    maju: (langkah = 1) => {
      for (let i = 0; i < langkah; i++) {
        if (curDir === 0) curY -= 1;
        else if (curDir === 1) curX += 1;
        else if (curDir === 2) curY += 1;
        else curX -= 1;
        pushStep({ action: 'maju', x: curX, y: curY, dir: curDir });
      }
    },
    belok_kiri: () => {
      curDir = ((curDir + 3) % 4) as 0 | 1 | 2 | 3;
      pushStep({ action: 'belok_kiri', x: curX, y: curY, dir: curDir });
    },
    belok_kanan: () => {
      curDir = ((curDir + 1) % 4) as 0 | 1 | 2 | 3;
      pushStep({ action: 'belok_kanan', x: curX, y: curY, dir: curDir });
    },
    luncurkan: (index: number, waktu: number) => {
      pushStep({
        action: 'luncurkan',
        targetIndex: index,
        decision: 'launch',
        value: waktu,
      });
    },
    catat: (label: string, nilai: number | string) => {
      pushStep({
        action: 'catat',
        label,
        value: nilai,
      });
    },
  };

  try {
    const guarded = instrumentLoops(code);
    const fn = new Function(
      'api',
      `with (api) {\n${guarded}\n}`
    );
    fn(api);
    return {
      success: true,
      steps,
      logs,
      executionMs: Math.round(performance.now() - start),
    };
  } catch (err) {
    return {
      success: false,
      steps,
      logs,
      error: err instanceof Error ? err.message : String(err),
      executionMs: Math.round(performance.now() - start),
    };
  }
}

/**
 * Isolated Web Worker execution for JavaScript puzzles (with 1000ms timeout).
 */
export function runJavaScript(
  code: string,
  items: LevelItem[] = [],
  startPos: { x: number; y: number; dir: 0 | 1 | 2 | 3 } = { x: 0, y: 0, dir: 1 }
): Promise<EngineExecutionResult> {
  if (typeof Worker === 'undefined') {
    return Promise.resolve(runJavaScriptSync(code, items));
  }

  return new Promise((resolve) => {
    const start = performance.now();
    const guarded = instrumentLoops(code);

    const workerSource = `
      self.onmessage = function(e) {
        const { code, items, startPos } = e.data;
        const steps = [];
        const logs = [];
        let curX = startPos.x;
        let curY = startPos.y;
        let curDir = startPos.dir;

        function pushStep(partial) {
          if (steps.length >= ${MAX_LOOP_ITERATIONS}) {
            throw new Error("Terlalu banyak langkah simulasi (maks ${MAX_LOOP_ITERATIONS}).");
          }
          steps.push(Object.assign({ stepIndex: steps.length }, partial));
        }

        const api = {
          data: items.map(it => Object.assign({}, it, it.extra || {})),
          buah: items.map(it => Object.assign({ nama: it.label, kemanisan: it.value || 0 }, it.extra || {})),
          kue: items.map(it => Object.assign({ nama: it.label, tag: it.tag || '', berat: it.value || 0 }, it.extra || {})),
          roket: items.map(it => Object.assign({ nama: it.label, detik: it.value || 0 }, it.extra || {})),
          log: function() {
            logs.push(Array.from(arguments).map(String).join(' '));
          },
          proses: function(index, keputusan, nilai) {
            pushStep({ action: 'proses', targetIndex: index, decision: keputusan, value: nilai });
          },
          sortir: function(index, tujuan) {
            const dec = (tujuan === 'jus' || tujuan === 'juice') ? 'juice' : 'compost';
            pushStep({ action: 'sortir', targetIndex: index, decision: dec });
          },
          beri_ceri: function(index, beri) {
            pushStep({ action: 'beri_ceri', targetIndex: index, decision: beri ? 'cherry' : 'skip' });
          },
          maju: function(langkah) {
            const n = langkah === undefined ? 1 : langkah;
            for (let i = 0; i < n; i++) {
              if (curDir === 0) curY -= 1;
              else if (curDir === 1) curX += 1;
              else if (curDir === 2) curY += 1;
              else curX -= 1;
              pushStep({ action: 'maju', x: curX, y: curY, dir: curDir });
            }
          },
          belok_kiri: function() {
            curDir = (curDir + 3) % 4;
            pushStep({ action: 'belok_kiri', x: curX, y: curY, dir: curDir });
          },
          belok_kanan: function() {
            curDir = (curDir + 1) % 4;
            pushStep({ action: 'belok_kanan', x: curX, y: curY, dir: curDir });
          },
          luncurkan: function(index, waktu) {
            pushStep({ action: 'luncurkan', targetIndex: index, decision: 'launch', value: waktu });
          },
          catat: function(label, nilai) {
            pushStep({ action: 'catat', label: label, value: nilai });
          }
        };

        try {
          const fn = new Function('api', 'with (api) {\\n' + code + '\\n}');
          fn(api);
          self.postMessage({ success: true, steps, logs });
        } catch (err) {
          self.postMessage({
            success: false,
            steps,
            logs,
            error: err && err.message ? err.message : String(err)
          });
        }
      };
    `;

    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    const timer = setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        success: false,
        steps: [],
        logs: [],
        timedOut: true,
        error: `Waktu eksekusi habis (${TIMEOUT_MS}ms). Periksa apakah ada loop tanpa henti!`,
        executionMs: TIMEOUT_MS,
      });
    }, TIMEOUT_MS);

    worker.onmessage = (ev) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        ...ev.data,
        executionMs: Math.round(performance.now() - start),
      });
    };

    worker.onerror = (ev) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve({
        success: false,
        steps: [],
        logs: [],
        error: ev.message || 'Kesalahan sintaks JavaScript.',
        executionMs: Math.round(performance.now() - start),
      });
    };

    worker.postMessage({ code: guarded, items, startPos });
  });
}
