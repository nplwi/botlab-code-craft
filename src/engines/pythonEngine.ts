import type { EngineExecutionResult, LevelItem, SimulationStep } from '../types';

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    set: (key: string, val: unknown) => void;
    get: (key: string) => unknown;
  };
}

declare global {
  interface Window {
    loadPyodide?: (opts: { indexURL: string }) => Promise<PyodideInstance>;
  }
}

let pyodidePromise: Promise<PyodideInstance> | null = null;
let pyodideInstance: PyodideInstance | null = null;

const PYODIDE_CDN = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';

export function isPyodideReady(): boolean {
  return pyodideInstance !== null;
}

export async function initPyodide(
  onProgress?: (percent: number, label: string) => void
): Promise<PyodideInstance> {
  if (pyodideInstance) {
    onProgress?.(100, 'Mesin Python siap!');
    return pyodideInstance;
  }
  if (pyodidePromise) return pyodidePromise;

  pyodidePromise = (async () => {
    onProgress?.(15, 'Mengambil modul Pyodide dari CDN...');
    if (!window.loadPyodide) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = `${PYODIDE_CDN}pyodide.js`;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Gagal memuat Pyodide CDN. Periksa koneksi internet.'));
        document.head.appendChild(script);
      });
    }

    onProgress?.(55, 'Merakit interpreter Python (WASM)...');
    if (!window.loadPyodide) {
      throw new Error('Pyodide loader tidak tersedia.');
    }
    const py = await window.loadPyodide({ indexURL: PYODIDE_CDN });
    onProgress?.(90, 'Menyiapkan API robot Pip...');
    pyodideInstance = py;
    onProgress?.(100, 'Mesin Python siap!');
    return py;
  })();

  try {
    return await pyodidePromise;
  } catch (err) {
    pyodidePromise = null;
    throw err;
  }
}

export async function runPython(
  code: string,
  items: LevelItem[] = [],
  startPos: { x: number; y: number; dir: 0 | 1 | 2 | 3 } = { x: 0, y: 0, dir: 1 },
  onProgress?: (percent: number, label: string) => void
): Promise<EngineExecutionResult> {
  const start = performance.now();
  try {
    const py = await initPyodide(onProgress);

    const payloadJson = JSON.stringify({ items, startPos });
    py.globals.set('__botlab_payload__', payloadJson);

    const prelude = `
import json, sys, io

__payload = json.loads(__botlab_payload__)
__items = __payload["items"]
__start = __payload["startPos"]
__steps = []
__cur_x = __start["x"]
__cur_y = __start["y"]
__cur_dir = __start["dir"]

def __push_step(action, **kwargs):
    if len(__steps) >= 2000:
        raise RuntimeError("Batas langkah simulasi terlampaui (maks 2000).")
    d = {"stepIndex": len(__steps), "action": action}
    d.update(kwargs)
    __steps.append(d)

data = []
buah = []
kue = []
roket = []

for it in __items:
    extra = it.get("extra") or {}
    row = dict(it)
    row.update(extra)
    data.append(row)
    b = {"nama": it.get("label", ""), "kemanisan": it.get("value", 0)}
    b.update(extra)
    buah.append(b)
    k = {"nama": it.get("label", ""), "tag": it.get("tag", ""), "berat": it.get("value", 0)}
    k.update(extra)
    kue.append(k)
    r = {"nama": it.get("label", ""), "detik": it.get("value", 0)}
    r.update(extra)
    roket.append(r)

def sortir(index, tujuan):
    dec = "juice" if tujuan in ("jus", "juice") else "compost"
    __push_step("sortir", targetIndex=int(index), decision=dec)

def beri_ceri(index, beri):
    __push_step("beri_ceri", targetIndex=int(index), decision=("cherry" if beri else "skip"))

def proses(index, keputusan, nilai=None):
    kw = {"targetIndex": int(index), "decision": str(keputusan)}
    if nilai is not None:
        kw["value"] = nilai
    __push_step("proses", **kw)

def maju(langkah=1):
    global __cur_x, __cur_y
    for _ in range(int(langkah)):
        if __cur_dir == 0:
            __cur_y -= 1
        elif __cur_dir == 1:
            __cur_x += 1
        elif __cur_dir == 2:
            __cur_y += 1
        else:
            __cur_x -= 1
        __push_step("maju", x=__cur_x, y=__cur_y, dir=__cur_dir)

def belok_kiri():
    global __cur_dir
    __cur_dir = (__cur_dir + 3) % 4
    __push_step("belok_kiri", x=__cur_x, y=__cur_y, dir=__cur_dir)

def belok_kanan():
    global __cur_dir
    __cur_dir = (__cur_dir + 1) % 4
    __push_step("belok_kanan", x=__cur_x, y=__cur_y, dir=__cur_dir)

def luncurkan(index, waktu):
    __push_step("luncurkan", targetIndex=int(index), decision="launch", value=waktu)

def catat(label, nilai):
    __push_step("catat", label=str(label), value=nilai)

__stdout_buf = io.StringIO()
__old_stdout = sys.stdout
sys.stdout = __stdout_buf
`;

    const indentedUser = code
      .split('\n')
      .map((line) => line)
      .join('\n');

    const epilogue = `
sys.stdout = __old_stdout
json.dumps({"steps": __steps, "logs": __stdout_buf.getvalue().splitlines()})
`;

    // Execute prelude, then user code inside try/finally to always restore stdout
    await py.runPythonAsync(prelude);
    let resultJson = '';
    try {
      await py.runPythonAsync(indentedUser);
      resultJson = (await py.runPythonAsync(epilogue)) as string;
    } catch (innerErr) {
      await py.runPythonAsync('sys.stdout = __old_stdout').catch(() => {});
      throw innerErr;
    }

    const parsed = JSON.parse(resultJson) as { steps: SimulationStep[]; logs: string[] };
    return {
      success: true,
      steps: parsed.steps,
      logs: parsed.logs,
      executionMs: Math.round(performance.now() - start),
    };
  } catch (err) {
    return {
      success: false,
      steps: [],
      logs: [],
      error: err instanceof Error ? err.message : String(err),
      executionMs: Math.round(performance.now() - start),
    };
  }
}
