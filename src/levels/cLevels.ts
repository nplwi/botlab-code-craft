import type { LevelDefinition, LevelItem } from '../types';
import {
  validateCakeConveyor,
  validateFireworkSequence,
  validateFruitSort,
  validateParkGrid,
} from './helpers';

const C_FRUIT_ITEMS: LevelItem[] = [
  { id: 1, label: 'Apel Mesin', value: 78 },
  { id: 2, label: 'Lemon Asam', value: 35 },
  { id: 3, label: 'Pir Manis', value: 88 },
  { id: 4, label: 'Kiwi Muda', value: 60 },
];

const C_CAKE_ITEMS: LevelItem[] = [
  { id: 1, label: 'Kue Roda A', value: 500, tag: 'normal' },
  { id: 2, label: 'Kue Roda B', value: 500, tag: 'alergi ceri' },
  { id: 3, label: 'Kue Roda C', value: 500, tag: 'normal' },
];

const C_FIREWORK_ITEMS: LevelItem[] = [
  { id: 1, label: 'Roket Mikro 1', value: 1 },
  { id: 2, label: 'Roket Mikro 2', value: 1 },
  { id: 3, label: 'Roket Mikro 3', value: 2 },
  { id: 4, label: 'Roket Mikro 4', value: 2 },
];

export const C_LEVELS: LevelDefinition[] = [
  // TIER 1 - LEVEL 1
  {
    id: 'c-1-1',
    language: 'c',
    tier: 1,
    orderInTier: 1,
    isSignature: true,
    title: 'Sortir Sensor Mekanik',
    subtitle: 'Variabel, if/else & loop for di C',
    workshopName: 'Bengkel C — Cog',
    sceneType: 'fruit-sorter',
    storyBrief:
      'Mesin penyortir mekanik Cog membaca nilai kemanisan lewat `ambil_kemanisan(i)`. Nilai > 70 masuk jus (`1`), lainnya kompos (`0`).',
    missionGoal:
      'Lengkapi loop `for` di `main()`. Jika `ambil_kemanisan(i) > 70`, panggil `sortir(i, 1)`, selain itu `sortir(i, 0)`.',
    apiDocs: [
      'int jumlah_data()',
      'int ambil_kemanisan(int i)',
      'void sortir(int i, int mode) // 1=jus, 0=kompos',
    ],
    examples: [{ input: 'ambil_kemanisan(0) == 78', output: 'sortir(0, 1);' }],
    starterCode: `#include <stdio.h>

int main() {
  int n = jumlah_data();
  for (int i = 0; i < n; i++) {
    int nilai = ambil_kemanisan(i);
    if (nilai > 99) {
      sortir(i, 1);
    } else {
      sortir(i, 0);
    }
  }
  return 0;
}`,
    solutionCode: `#include <stdio.h>

int main() {
  int n = jumlah_data();
  for (int i = 0; i < n; i++) {
    int nilai = ambil_kemanisan(i);
    if (nilai > 70) {
      sortir(i, 1);
    } else {
      sortir(i, 0);
    }
  }
  return 0;
}`,
    hint: 'Ubah angka `99` menjadi `70` pada kondisi `if (nilai > 70)`.',
    maxLinesForBadge: 12,
    stickerId: 'stk-gear',
    stickerName: 'Stiker Roda Gigi',
    items: C_FRUIT_ITEMS,
    validate: (res, sandbox) => validateFruitSort(res, sandbox ?? C_FRUIT_ITEMS, 70),
  },

  // TIER 1 - LEVEL 2
  {
    id: 'c-1-2',
    language: 'c',
    tier: 1,
    orderInTier: 2,
    title: 'Rasio Roda Gigi Jam',
    subtitle: 'Aritmetika integer & printf',
    workshopName: 'Bengkel C — Cog',
    sceneType: 'gear-calibration',
    storyBrief:
      'Menara jam raksasa butuh kalibrasi putaran. Setiap roda gigi berputar `nilai * 2 + 5` kali per menit.',
    missionGoal:
      'Hitung `putaran = ambil_nilai(i) * 2 + 5` untuk semua `i < jumlah_data()` lalu panggil `proses(i, 1, putaran)`.',
    apiDocs: ['int jumlah_data()', 'int ambil_nilai(int i)', 'void proses(int i, int ok, int val)'],
    examples: [{ input: 'nilai = 10', output: 'proses(0, 1, 25);' }],
    starterCode: `int main() {
  int n = jumlah_data();
  for (int i = 0; i < n; i++) {
    int putaran = ambil_nilai(i) * 2;
    proses(i, 1, putaran);
  }
  return 0;
}`,
    solutionCode: `int main() {
  int n = jumlah_data();
  for (int i = 0; i < n; i++) {
    int putaran = ambil_nilai(i) * 2 + 5;
    proses(i, 1, putaran);
  }
  return 0;
}`,
    hint: 'Tambahkan `+ 5` pada perhitungan `putaran = ambil_nilai(i) * 2 + 5;`.',
    maxLinesForBadge: 8,
    stickerId: 'stk-clock',
    stickerName: 'Stiker Jam Raksasa',
    items: [
      { id: 1, label: 'Gigi A', value: 10 },
      { id: 2, label: 'Gigi B', value: 15 },
      { id: 3, label: 'Gigi C', value: 20 },
    ],
    validate: (res) => {
      if (!res.success) return { passed: false, feedback: res.error ?? 'Error', stars: 0 };
      const exp = [25, 35, 45];
      const steps = res.steps.filter((s) => s.action === 'proses');
      if (steps.length < 3) return { passed: false, feedback: 'Belum semua roda gigi dikalibrasi.', stars: 0 };
      for (let i = 0; i < 3; i++) {
        if (steps[i].value !== exp[i]) {
          return { passed: false, feedback: `Gigi ke-${i + 1} harusnya ${exp[i]} RPM.`, stars: 0 };
        }
      }
      return { passed: true, feedback: 'Rasio roda gigi menara jam berdetak presisi!', stars: 3 };
    },
  },

  // TIER 2 - LEVEL 1
  {
    id: 'c-2-1',
    language: 'c',
    tier: 2,
    orderInTier: 1,
    title: 'Konveyor Presisi Cog',
    subtitle: 'Array & fungsi cek_alergi di C',
    workshopName: 'Bengkel C — Cog',
    sceneType: 'cake-conveyor',
    storyBrief:
      'Cog membantu bengkel kue dengan lengan mekanik C. Gunakan `cek_alergi(i)` (1 jika alergi ceri, 0 jika aman).',
    missionGoal:
      'Jika `cek_alergi(i) == 1`, panggil `beri_ceri(i, 0)`, selain itu `beri_ceri(i, 1)`.',
    apiDocs: ['int cek_alergi(int i)', 'void beri_ceri(int i, int beri)'],
    examples: [{ input: 'cek_alergi(1) == 1', output: 'beri_ceri(1, 0);' }],
    starterCode: `int main() {
  int n = jumlah_data();
  for (int i = 0; i < n; i++) {
    beri_ceri(i, 1);
  }
  return 0;
}`,
    solutionCode: `int main() {
  int n = jumlah_data();
  for (int i = 0; i < n; i++) {
    if (cek_alergi(i) == 1) {
      beri_ceri(i, 0);
    } else {
      beri_ceri(i, 1);
    }
  }
  return 0;
}`,
    hint: 'Gunakan `if (cek_alergi(i) == 1)` untuk memanggil `beri_ceri(i, 0)`.',
    maxLinesForBadge: 10,
    stickerId: 'stk-cake',
    stickerName: 'Stiker Kue Ceri',
    items: C_CAKE_ITEMS,
    validate: (res, sandbox) => validateCakeConveyor(res, sandbox ?? C_CAKE_ITEMS),
  },

  // TIER 2 - LEVEL 2
  {
    id: 'c-2-2',
    language: 'c',
    tier: 2,
    orderInTier: 2,
    title: 'Filter Bitwise Sensor',
    subtitle: 'Operator bitwise & pada array C',
    workshopName: 'Bengkel C — Cog',
    sceneType: 'gear-calibration',
    storyBrief:
      'Setiap sensor menara mengirim kode status biner. Bit ke-0 (`nilai & 1`) menandakan sensor aktif (`1`) atau mati (`0`).',
    missionGoal:
      'Deklarasikan array atau baca `ambil_nilai(i)`. Panggil `proses(i, 1, ambil_nilai(i) & 1)` untuk setiap sensor.',
    apiDocs: ['int ambil_nilai(int i)', 'void proses(int i, int ok, int bit)'],
    examples: [{ input: '5 (biner 101) & 1', output: 'proses(i, 1, 1);' }],
    starterCode: `int main() {
  int n = jumlah_data();
  for (int i = 0; i < n; i++) {
    int status = ambil_nilai(i);
    proses(i, 1, status);
  }
  return 0;
}`,
    solutionCode: `int main() {
  int n = jumlah_data();
  for (int i = 0; i < n; i++) {
    int status = ambil_nilai(i) & 1;
    proses(i, 1, status);
  }
  return 0;
}`,
    hint: 'Gunakan operator bitwise `& 1` pada `ambil_nilai(i) & 1`.',
    maxLinesForBadge: 8,
    stickerId: 'stk-gear',
    stickerName: 'Stiker Roda Gigi',
    items: [
      { id: 1, label: 'Pin 0 (5)', value: 5 },
      { id: 2, label: 'Pin 1 (4)', value: 4 },
      { id: 3, label: 'Pin 2 (7)', value: 7 },
    ],
    validate: (res) => {
      if (!res.success) return { passed: false, feedback: res.error ?? 'Error', stars: 0 };
      const exp = [1, 0, 1];
      const steps = res.steps.filter((s) => s.action === 'proses');
      if (steps.length < 3) return { passed: false, feedback: 'Belum semua pin diperiksa.', stars: 0 };
      for (let i = 0; i < 3; i++) {
        if (steps[i].value !== exp[i]) {
          return { passed: false, feedback: `Pin ke-${i} harusnya bernilai bit ${exp[i]}.`, stars: 0 };
        }
      }
      return { passed: true, feedback: 'Masking bitwise sensor bekerja sempurna!', stars: 3 };
    },
  },

  // TIER 3 - LEVEL 1
  {
    id: 'c-3-1',
    language: 'c',
    tier: 3,
    orderInTier: 1,
    title: 'Inspeksi Lantai Menara 2D',
    subtitle: 'Navigasi grid 2D dengan C',
    workshopName: 'Bengkel C — Cog',
    sceneType: 'park-grid',
    storyBrief:
      'Cog berjalan di lantai baja menara jam dari (0,0) menuju panel kontrol (3,2) sambil menghindari lubang roda gigi.',
    missionGoal:
      'Panggil `maju(n)`, `belok_kiri()`, dan `belok_kanan()` dalam `main()` untuk mencapai (3,2).',
    apiDocs: ['void maju(int n)', 'void belok_kiri()', 'void belok_kanan()'],
    examples: [{ input: '(0,0) -> (3,2)', output: 'maju(1); belok_kanan(); ...' }],
    starterCode: `int main() {
  // Cog mulai di (0,0) menghadap Timur. Lubang ada di (2,0) & (1,2).
  maju(3);
  belok_kanan();
  maju(2);
  return 0;
}`,
    solutionCode: `int main() {
  maju(1);
  belok_kanan();
  maju(1);
  belok_kiri();
  maju(2);
  belok_kanan();
  maju(1);
  return 0;
}`,
    hint: 'Jalan aman: maju(1), belok_kanan(), maju(1), belok_kiri(), maju(2), belok_kanan(), maju(1).',
    maxLinesForBadge: 10,
    stickerId: 'stk-compass',
    stickerName: 'Stiker Kurir Taman',
    grid: {
      cols: 4,
      rows: 3,
      start: { x: 0, y: 0, dir: 1 },
      goal: { x: 3, y: 2 },
      obstacles: [
        { x: 2, y: 0, kind: 'rock' },
        { x: 1, y: 2, kind: 'puddle' },
      ],
    },
    validate: (res) =>
      validateParkGrid(res, {
        cols: 4,
        rows: 3,
        start: { x: 0, y: 0, dir: 1 },
        goal: { x: 3, y: 2 },
        obstacles: [
          { x: 2, y: 0, kind: 'rock' },
          { x: 1, y: 2, kind: 'puddle' },
        ],
      }),
  },

  // TIER 3 - LEVEL 2
  {
    id: 'c-3-2',
    language: 'c',
    tier: 3,
    orderInTier: 2,
    title: 'Matriks Kalibrasi 2D',
    subtitle: 'Array 2D & nested loop di C',
    workshopName: 'Bengkel C — Cog',
    sceneType: 'gear-calibration',
    storyBrief:
      'Cog menyimpan tabel koreksi `int koreksi[2][2] = {{2, 4}, {6, 8}};`. Jumlahkan setiap baris matriks dan catat hasilnya.',
    missionGoal:
      'Gunakan array 2D `koreksi[2][2]` dan nested `for` loop untuk memanggil `proses(r, 1, jumlah_baris)` pada tiap baris `r` (0 dan 1).',
    apiDocs: ['int koreksi[2][2] = {{2, 4}, {6, 8}};', 'void proses(int baris, int ok, int total)'],
    examples: [{ input: 'baris 0: 2 + 4', output: 'proses(0, 1, 6);' }],
    starterCode: `int main() {
  int koreksi[2][2] = {{2, 4}, {6, 8}};
  for (int r = 0; r < 2; r++) {
    int total = 0;
    // Tambahkan loop kolom c (0..1) di sini
    proses(r, 1, total);
  }
  return 0;
}`,
    solutionCode: `int main() {
  int koreksi[2][2] = {{2, 4}, {6, 8}};
  for (int r = 0; r < 2; r++) {
    int total = 0;
    for (int c = 0; c < 2; c++) {
      total += koreksi[r][c];
    }
    proses(r, 1, total);
  }
  return 0;
}`,
    hint: 'Tambahkan `for (int c = 0; c < 2; c++) { total += koreksi[r][c]; }`.',
    maxLinesForBadge: 11,
    stickerId: 'stk-clock',
    stickerName: 'Stiker Jam Raksasa',
    items: [
      { id: 1, label: 'Baris 0', value: 6 },
      { id: 2, label: 'Baris 1', value: 14 },
    ],
    validate: (res) => {
      if (!res.success) return { passed: false, feedback: res.error ?? 'Error', stars: 0 };
      const steps = res.steps.filter((s) => s.action === 'proses');
      if (steps.length < 2 || steps[0].value !== 6 || steps[1].value !== 14) {
        return { passed: false, feedback: 'Baris 0 harus berjumlah 6 dan Baris 1 berjumlah 14.', stars: 0 };
      }
      return { passed: true, feedback: 'Matriks kalibrasi 2D berhasil dihitung!', stars: 3 };
    },
  },

  // TIER 4 - LEVEL 1
  {
    id: 'c-4-1',
    language: 'c',
    tier: 4,
    orderInTier: 1,
    isSignature: true,
    title: 'Kalibrasi Roket Mikro',
    subtitle: 'Timer sekuensial tanpa tabrakan',
    workshopName: 'Bengkel C — Cog',
    sceneType: 'firework-launch',
    storyBrief:
      'Empat roket mikro Cog siap uji terbang! Pastikan setiap roket meluncur dengan jeda minimal 3 detik agar lintasan aman.',
    missionGoal:
      'Dalam `for (int i = 0; i < n; i++)`, panggil `luncurkan(i, i * 3)`.',
    apiDocs: ['int jumlah_data()', 'void luncurkan(int i, int detik)'],
    examples: [{ input: '4 roket', output: 'luncurkan(i, i * 3);' }],
    starterCode: `int main() {
  int n = jumlah_data();
  for (int i = 0; i < n; i++) {
    luncurkan(i, 1);
  }
  return 0;
}`,
    solutionCode: `int main() {
  int n = jumlah_data();
  for (int i = 0; i < n; i++) {
    luncurkan(i, i * 3);
  }
  return 0;
}`,
    hint: 'Ganti `1` dengan `i * 3` pada pemanggilan `luncurkan(i, i * 3);`.',
    maxLinesForBadge: 7,
    maxSteps: 6,
    stickerId: 'stk-rocket',
    stickerName: 'Stiker Kembang Api',
    items: C_FIREWORK_ITEMS,
    validate: (res, sandbox) => validateFireworkSequence(res, sandbox ?? C_FIREWORK_ITEMS, 3, 6),
  },

  // TIER 4 - LEVEL 2
  {
    id: 'c-4-2',
    language: 'c',
    tier: 4,
    orderInTier: 2,
    title: 'Fungsi Presisi Cog',
    subtitle: 'Modularitas fungsi & efisiensi langkah',
    workshopName: 'Bengkel C — Cog',
    sceneType: 'gear-calibration',
    storyBrief:
      'Tulis fungsi pembantu `int kuadrat(int x)` di C untuk mengkalibrasi 3 pegas jam dengan cepat.',
    missionGoal:
      'Definisikan `int kuadrat(int x)` dan gunakan di `main()` untuk memanggil `proses(i, 1, kuadrat(ambil_nilai(i)))`.',
    apiDocs: ['int ambil_nilai(int i)', 'void proses(int i, int ok, int val)'],
    examples: [{ input: 'ambil_nilai(0) == 4', output: 'proses(0, 1, 16);' }],
    starterCode: `int kuadrat(int x) {
  return x;
}

int main() {
  int n = jumlah_data();
  for (int i = 0; i < n; i++) {
    proses(i, 1, kuadrat(ambil_nilai(i)));
  }
  return 0;
}`,
    solutionCode: `int kuadrat(int x) {
  return x * x;
}

int main() {
  int n = jumlah_data();
  for (int i = 0; i < n; i++) {
    proses(i, 1, kuadrat(ambil_nilai(i)));
  }
  return 0;
}`,
    hint: 'Ubah `return x;` di fungsi `kuadrat` menjadi `return x * x;`.',
    maxLinesForBadge: 10,
    stickerId: 'stk-master',
    stickerName: 'Lencana Inovator',
    items: [
      { id: 1, label: 'Pegas 1', value: 4 },
      { id: 2, label: 'Pegas 2', value: 6 },
      { id: 3, label: 'Pegas 3', value: 8 },
    ],
    validate: (res) => {
      if (!res.success) return { passed: false, feedback: res.error ?? 'Error', stars: 0 };
      const exp = [16, 36, 64];
      const steps = res.steps.filter((s) => s.action === 'proses');
      if (steps.length < 3) return { passed: false, feedback: 'Belum semua pegas dikalibrasi.', stars: 0 };
      for (let i = 0; i < 3; i++) {
        if (steps[i].value !== exp[i]) {
          return { passed: false, feedback: `Pegas ke-${i + 1} harusnya bernilai ${exp[i]}.`, stars: 0 };
        }
      }
      return { passed: true, feedback: 'Fungsi C berjalan presisi dan modular!', stars: 3 };
    },
  },
];
