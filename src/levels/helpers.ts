import type {
  EngineExecutionResult,
  GridConfig,
  LevelItem,
  ValidationOutcome,
} from '../types';

export function countMeaningfulLines(code: string, lang: 'javascript' | 'python' | 'sql' | 'c'): number {
  return code
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => {
      if (!l) return false;
      if (lang === 'python') return !l.startsWith('#');
      if (lang === 'sql') return !l.startsWith('--');
      return !l.startsWith('//') && !l.startsWith('/*') && !l.startsWith('*') && !l.startsWith('#include');
    }).length;
}

export function validateFruitSort(
  result: EngineExecutionResult,
  items: LevelItem[],
  threshold = 70
): ValidationOutcome {
  if (!result.success) {
    return { passed: false, feedback: result.error ?? 'Kode gagal dijalankan.', stars: 0 };
  }
  const sortSteps = result.steps.filter((s) => s.action === 'sortir');
  if (sortSteps.length < items.length) {
    return {
      passed: false,
      feedback: `Baru ${sortSteps.length} dari ${items.length} buah yang disortir. Pastikan semua buah diperiksa!`,
      stars: 0,
    };
  }

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const step = sortSteps.find((s) => s.targetIndex === i);
    if (!step) {
      return {
        passed: false,
        feedback: `Buah ke-${i + 1} (${item.label}) belum disortir!`,
        failedStepIndex: i,
        stars: 0,
      };
    }
    const expected = (item.value ?? 0) > threshold ? 'juice' : 'compost';
    if (step.decision !== expected) {
      return {
        passed: false,
        feedback:
          expected === 'juice'
            ? `${item.label} punya kemanisan ${item.value} (> ${threshold}), harusnya masuk keranjang JUS!`
            : `${item.label} hanya punya kemanisan ${item.value} (≤ ${threshold}), harusnya masuk tempat KOMPOS!`,
        failedStepIndex: step.stepIndex,
        stars: 0,
      };
    }
  }

  return {
    passed: true,
    feedback: 'Mantap! Semua buah matang masuk ke mesin jus dan yang asam masuk kompos.',
    stars: 3,
  };
}

export function validateCakeConveyor(
  result: EngineExecutionResult,
  items: LevelItem[]
): ValidationOutcome {
  if (!result.success) {
    return { passed: false, feedback: result.error ?? 'Kode gagal dijalankan.', stars: 0 };
  }
  const cherrySteps = result.steps.filter((s) => s.action === 'beri_ceri');
  if (cherrySteps.length < items.length) {
    return {
      passed: false,
      feedback: `Konveyor baru memproses ${cherrySteps.length} dari ${items.length} kue.`,
      stars: 0,
    };
  }

  for (let i = 0; i < items.length; i++) {
    const cake = items[i];
    const step = cherrySteps.find((s) => s.targetIndex === i);
    if (!step) {
      return {
        passed: false,
        feedback: `Kue ke-${i + 1} (${cake.label}) terlewat di konveyor!`,
        stars: 0,
      };
    }
    const hasAllergy = cake.tag === 'alergi ceri';
    const expected = hasAllergy ? 'skip' : 'cherry';
    if (step.decision !== expected) {
      return {
        passed: false,
        feedback: hasAllergy
          ? `Kue ke-${i + 1} (${cake.label}) punya alergi ceri, jangan dikasih ceri!`
          : `Kue ke-${i + 1} (${cake.label}) aman dari alergi, harusnya diberi ceri!`,
        failedStepIndex: step.stepIndex,
        stars: 0,
      };
    }
  }

  return {
    passed: true,
    feedback: 'Sempurna! Semua kue pesta berhias ceri tanpa melanggar catatan alergi.',
    stars: 3,
  };
}

export function validateParkGrid(
  result: EngineExecutionResult,
  grid: GridConfig,
  maxSteps?: number
): ValidationOutcome {
  if (!result.success) {
    return { passed: false, feedback: result.error ?? 'Kode gagal dijalankan.', stars: 0 };
  }
  if (result.steps.length === 0) {
    return {
      passed: false,
      feedback: 'Robot belum bergerak sama sekali! Panggil maju(), belok_kiri(), atau belok_kanan().',
      stars: 0,
    };
  }

  let x = grid.start.x;
  let y = grid.start.y;

  for (let i = 0; i < result.steps.length; i++) {
    const st = result.steps[i];
    if (st.action === 'maju') {
      x = st.x ?? x;
      y = st.y ?? y;

      if (x < 0 || x >= grid.cols || y < 0 || y >= grid.rows) {
        return {
          passed: false,
          feedback: `Ups! Robot keluar dari batas peta di langkah ke-${i + 1} (${x}, ${y})!`,
          failedStepIndex: i,
          stars: 0,
        };
      }
      const hit = grid.obstacles.find((o) => o.x === x && o.y === y);
      if (hit) {
        const obsName =
          hit.kind === 'puddle'
            ? 'genangan air'
            : hit.kind === 'rock'
            ? 'batu besar'
            : 'pagar taman';
        return {
          passed: false,
          feedback: `Ups! Aku menabrak ${obsName} di langkah ke-${i + 1}!`,
          failedStepIndex: i,
          stars: 0,
        };
      }
    }
  }

  if (x !== grid.goal.x || y !== grid.goal.y) {
    return {
      passed: false,
      feedback: `Robot berhenti di (${x}, ${y}), padahal tujuan ada di (${grid.goal.x}, ${grid.goal.y}).`,
      stars: 0,
    };
  }

  if (maxSteps && result.steps.length > maxSteps) {
    return {
      passed: false,
      feedback: `Berhasil sampai, tapi butuh ${result.steps.length} langkah (batas maksimal ${maxSteps} langkah).`,
      stars: 0,
    };
  }

  return {
    passed: true,
    feedback: 'Tepat sasaran! Paket berhasil diantar tanpa menyentuh rintangan.',
    stars: 3,
  };
}

export function validateFireworkSequence(
  result: EngineExecutionResult,
  items: LevelItem[],
  minGapSec = 2,
  maxSteps?: number
): ValidationOutcome {
  if (!result.success) {
    return { passed: false, feedback: result.error ?? 'Kode gagal dijalankan.', stars: 0 };
  }
  const launches = result.steps.filter((s) => s.action === 'luncurkan');
  if (launches.length < items.length) {
    return {
      passed: false,
      feedback: `Baru ${launches.length} dari ${items.length} roket yang dijadwalkan meluncur!`,
      stars: 0,
    };
  }

  const times: number[] = [];
  for (let i = 0; i < items.length; i++) {
    const l = launches.find((s) => s.targetIndex === i);
    if (!l || typeof l.value !== 'number') {
      return {
        passed: false,
        feedback: `Roket ke-${i + 1} belum mendapat jadwal waktu peluncuran.`,
        stars: 0,
      };
    }
    times.push(l.value);
  }

  const sorted = [...times].sort((a, b) => a - b);
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] - sorted[i - 1] < minGapSec) {
      return {
        passed: false,
        feedback: `Bahaya tabrakan! Ada roket meluncur di detik ${sorted[i - 1]} dan ${sorted[i]} (jeda minimal ${minGapSec} detik).`,
        stars: 0,
      };
    }
  }

  if (maxSteps && result.steps.length > maxSteps) {
    return {
      passed: false,
      feedback: `Terlalu banyak langkah (${result.steps.length} > ${maxSteps}). Buat jadwal lebih ringkas!`,
      stars: 0,
    };
  }

  return {
    passed: true,
    feedback: 'Spektakuler! Semua kembang api meledak berurutan dengan aman di langit malam.',
    stars: 3,
  };
}
