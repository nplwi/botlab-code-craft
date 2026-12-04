import type { LevelDefinition, LevelItem } from '../types';
import {
  validateCakeConveyor,
  validateFireworkSequence,
  validateFruitSort,
  validateParkGrid,
} from './helpers';

const JS_FRUIT_ITEMS: LevelItem[] = [
  { id: 1, label: 'Mangga', value: 85 },
  { id: 2, label: 'Jeruk Nipis', value: 42 },
  { id: 3, label: 'Melon', value: 92 },
  { id: 4, label: 'Apel Hijau', value: 65 },
  { id: 5, label: 'Stroberi', value: 78 },
];

const JS_CAKE_ITEMS: LevelItem[] = [
  { id: 1, label: 'Kue Vanila', value: 500, tag: 'normal' },
  { id: 2, label: 'Kue Cokelat', value: 600, tag: 'normal' },
  { id: 3, label: 'Kue Stroberi', value: 450, tag: 'alergi ceri' },
  { id: 4, label: 'Kue Keju', value: 550, tag: 'normal' },
  { id: 5, label: 'Kue Matcha', value: 480, tag: 'alergi ceri' },
];

const JS_FIREWORK_ITEMS: LevelItem[] = [
  { id: 1, label: 'Roket Emas', value: 2 },
  { id: 2, label: 'Roket Biru', value: 2 },
  { id: 3, label: 'Roket Merah', value: 4 },
  { id: 4, label: 'Roket Hijau', value: 5 },
];

export const JS_LEVELS: LevelDefinition[] = [
  // TIER 1 - LEVEL 1 (Signature: Mesin Jus Otomatis)
  {
    id: 'js-1-1',
    language: 'javascript',
    tier: 1,
    orderInTier: 1,
    isSignature: true,
    title: 'Mesin Jus Otomatis',
    subtitle: 'Penyortiran buah matang & mentah',
    workshopName: 'Bengkel JavaScript — Sparky',
    sceneType: 'fruit-sorter',
    storyBrief:
      'Kafe kebun Sparky kebanjiran pesanan jus segar! Namun sensor penyortir masih rusak dan memasukkan semua buah ke kompos.',
    missionGoal:
      'Sortir setiap buah di array `buah`. Jika `kemanisan > 70`, kirim ke `"jus"`, selain itu kirim ke `"kompos"`.',
    apiDocs: [
      'buah: array objek { nama, kemanisan }',
      'sortir(index, "jus" | "kompos")',
    ],
    examples: [
      { input: 'buah[0] = { nama: "Mangga", kemanisan: 85 }', output: 'sortir(0, "jus")' },
      { input: 'buah[1] = { nama: "Jeruk Nipis", kemanisan: 42 }', output: 'sortir(1, "kompos")' },
    ],
    starterCode: `// Perbaiki syarat kemanisan buah (> 70)!
for (let i = 0; i < buah.length; i++) {
  if (buah[i].kemanisan > 99) {
    sortir(i, "jus");
  } else {
    sortir(i, "kompos");
  }
}`,
    solutionCode: `for (let i = 0; i < buah.length; i++) {
  if (buah[i].kemanisan > 70) {
    sortir(i, "jus");
  } else {
    sortir(i, "kompos");
  }
}`,
    hint: 'Ubah angka batas 99 pada kondisi `if (buah[i].kemanisan > 99)` menjadi `70`.',
    maxLinesForBadge: 7,
    stickerId: 'stk-juice',
    stickerName: 'Stiker Jus Segar',
    items: JS_FRUIT_ITEMS,
    generateSandboxItems: () =>
      ['Mangga', 'Nanas', 'Jeruk', 'Melon', 'Lemon'].map((nama, idx) => ({
        id: idx + 1,
        label: nama,
        value: Math.floor(Math.random() * 60) + 40,
      })),
    validate: (res, sandbox) => validateFruitSort(res, sandbox ?? JS_FRUIT_ITEMS, 70),
  },

  // TIER 1 - LEVEL 2
  {
    id: 'js-1-2',
    language: 'javascript',
    tier: 1,
    orderInTier: 2,
    title: 'Takaran Gula Kafe',
    subtitle: 'Aritmetika & penyesuaian resep',
    workshopName: 'Bengkel JavaScript — Sparky',
    sceneType: 'greenhouse-gauge',
    storyBrief:
      'Sparky meracik sirup kafe. Setiap gelas butuh total takaran manis tepat 100 poin: kombinasi kemanisan alami buah + gula tambahan.',
    missionGoal:
      'Untuk setiap item `data`, hitung `gula = 100 - data[i].value` lalu panggil `proses(i, "ok", gula)` jika gula >= 0.',
    apiDocs: [
      'data: array objek { label, value }',
      'proses(index, "ok", nilaiGula)',
    ],
    examples: [
      { input: 'value = 75', output: 'proses(0, "ok", 25)' },
    ],
    starterCode: `for (let i = 0; i < data.length; i++) {
  // Hitung sisa gula agar totalnya 100
  let gula = 100 + data[i].value;
  proses(i, "ok", gula);
}`,
    solutionCode: `for (let i = 0; i < data.length; i++) {
  let gula = 100 - data[i].value;
  proses(i, "ok", gula);
}`,
    hint: 'Ganti tanda `+` menjadi `-` agar `gula = 100 - data[i].value`.',
    maxLinesForBadge: 5,
    stickerId: 'stk-citrus',
    stickerName: 'Stiker Jeruk Manis',
    items: [
      { id: 1, label: 'Teh Leci', value: 65 },
      { id: 2, label: 'Kopi Susu', value: 40 },
      { id: 3, label: 'Matcha', value: 55 },
    ],
    validate: (res, sandbox) => {
      if (!res.success) return { passed: false, feedback: res.error ?? 'Error', stars: 0 };
      const items = sandbox ?? [
        { id: 1, label: 'Teh Leci', value: 65 },
        { id: 2, label: 'Kopi Susu', value: 40 },
        { id: 3, label: 'Matcha', value: 55 },
      ];
      const steps = res.steps.filter((s) => s.action === 'proses');
      if (steps.length < items.length) {
        return { passed: false, feedback: 'Belum semua minuman ditakar!', stars: 0 };
      }
      for (let i = 0; i < items.length; i++) {
        const expected = 100 - (items[i].value ?? 0);
        const st = steps.find((s) => s.targetIndex === i);
        if (!st || st.value !== expected) {
          return {
            passed: false,
            feedback: `${items[i].label} butuh ${expected}g gula, bukan ${st?.value ?? '?'}g.`,
            stars: 0,
          };
        }
      }
      return { passed: true, feedback: 'Takaran sirup kafe pas dan seimbang!', stars: 3 };
    },
  },

  // TIER 2 - LEVEL 1 (Signature: Konveyor Kue Ulang Tahun)
  {
    id: 'js-2-1',
    language: 'javascript',
    tier: 2,
    orderInTier: 1,
    isSignature: true,
    title: 'Konveyor Kue Ulang Tahun',
    subtitle: 'Menghias ceri sambil cek alergi',
    workshopName: 'Bengkel JavaScript — Sparky',
    sceneType: 'cake-conveyor',
    storyBrief:
      'Pesta ulang tahun kota dimulai sebentar lagi! Sparky harus menaruh ceri di atas kue pada ban berjalan, tetapi wajib melewati kue bertag `"alergi ceri"`.',
    missionGoal:
      'Periksa seluruh array `kue`. Panggil `beri_ceri(i, true)` jika `kue[i].tag !== "alergi ceri"`, selain itu `beri_ceri(i, false)`.',
    apiDocs: [
      'kue: array objek { nama, tag }',
      'beri_ceri(index, true | false)',
    ],
    examples: [
      { input: '{ nama: "Kue Cokelat", tag: "normal" }', output: 'beri_ceri(i, true)' },
      { input: '{ nama: "Kue Stroberi", tag: "alergi ceri" }', output: 'beri_ceri(i, false)' },
    ],
    starterCode: `// Jangan beri ceri pada kue yang bertag "alergi ceri"!
for (let i = 0; i < kue.length; i++) {
  beri_ceri(i, true);
}`,
    solutionCode: `for (let i = 0; i < kue.length; i++) {
  if (kue[i].tag === "alergi ceri") {
    beri_ceri(i, false);
  } else {
    beri_ceri(i, true);
  }
}`,
    hint: 'Tambahkan pengecekan `if (kue[i].tag === "alergi ceri")` untuk memanggil `beri_ceri(i, false)`.',
    maxLinesForBadge: 7,
    stickerId: 'stk-cake',
    stickerName: 'Stiker Kue Ceri',
    items: JS_CAKE_ITEMS,
    generateSandboxItems: () =>
      ['Kue Cokelat', 'Kue Vanila', 'Kue Keju', 'Kue Pandan', 'Kue Moka'].map((nama, idx) => ({
        id: idx + 1,
        label: nama,
        value: 500,
        tag: Math.random() > 0.5 ? 'alergi ceri' : 'normal',
      })),
    validate: (res, sandbox) => validateCakeConveyor(res, sandbox ?? JS_CAKE_ITEMS),
  },

  // TIER 2 - LEVEL 2
  {
    id: 'js-2-2',
    language: 'javascript',
    tier: 2,
    orderInTier: 2,
    title: 'Filter Daun Kering',
    subtitle: 'Penyaringan array pola sensor',
    workshopName: 'Bengkel JavaScript — Sparky',
    sceneType: 'fruit-sorter',
    storyBrief:
      'Kebun atap kafe penuh daun gugur. Daun dengan tingkat kesegaran `<= 30` harus masuk kompos, sedangkan yang segar tetap di pot.',
    missionGoal:
      'Loop semua item di `data`. Jika `data[i].value <= 30`, panggil `sortir(i, "kompos")`, jika tidak panggil `sortir(i, "jus")` (simpan).',
    apiDocs: ['data: array { label, value }', 'sortir(index, "jus" | "kompos")'],
    examples: [{ input: 'value = 25', output: 'sortir(i, "kompos")' }],
    starterCode: `for (let i = 0; i < data.length; i++) {
  // Perbaiki kondisi daun kering (<= 30)
  if (data[i].value > 30) {
    sortir(i, "kompos");
  } else {
    sortir(i, "jus");
  }
}`,
    solutionCode: `for (let i = 0; i < data.length; i++) {
  if (data[i].value <= 30) {
    sortir(i, "kompos");
  } else {
    sortir(i, "jus");
  }
}`,
    hint: 'Kondisinya terbalik! Ubah `>` menjadi `<=`.',
    maxLinesForBadge: 7,
    stickerId: 'stk-belt',
    stickerName: 'Stiker Konveyor Kue',
    items: [
      { id: 1, label: 'Daun Mint', value: 85 },
      { id: 2, label: 'Daun Kering A', value: 18 },
      { id: 3, label: 'Daun Kemangi', value: 72 },
      { id: 4, label: 'Daun Kering B', value: 30 },
    ],
    validate: (res, sandbox) =>
      validateFruitSort(
        res,
        sandbox ?? [
          { id: 1, label: 'Daun Mint', value: 85 },
          { id: 2, label: 'Daun Kering A', value: 18 },
          { id: 3, label: 'Daun Kemangi', value: 72 },
          { id: 4, label: 'Daun Kering B', value: 30 },
        ],
        30
      ),
  },

  // TIER 3 - LEVEL 1 (Signature: Kurir Taman Kota)
  {
    id: 'js-3-1',
    language: 'javascript',
    tier: 3,
    orderInTier: 1,
    isSignature: true,
    title: 'Kurir Taman Kota',
    subtitle: 'Navigasi grid 2D hindari genangan',
    workshopName: 'Bengkel JavaScript — Sparky',
    sceneType: 'park-grid',
    storyBrief:
      'Hujan baru reda dan meninggalkan genangan air di Taman Kota! Sparky harus mengantar surat dari (0, 0) menuju kotak pos di (4, 3).',
    missionGoal:
      'Program perintah `maju()`, `belok_kiri()`, dan `belok_kanan()` agar Sparky tiba di kotak pos tanpa menginjak genangan air.',
    apiDocs: [
      'maju(langkah = 1): melangkah ke arah hadap',
      'belok_kiri() / belok_kanan(): putar 90°',
    ],
    examples: [{ input: 'Mulai di (0,0) hadap Timur', output: 'maju(2); belok_kanan(); maju(2); ...' }],
    starterCode: `// Sparky mulai di (0,0) menghadap Timur (kanan)
// Awas genangan di (2,0), (2,1), dan (3,2)!
maju(4);
belok_kanan();
maju(3);`,
    solutionCode: `maju(1);
belok_kanan();
maju(2);
belok_kiri();
maju(1);
belok_kanan();
maju(1);
belok_kiri();
maju(2);`,
    hint: 'Jalan aman: maju(1), belok_kanan(), maju(2), belok_kiri(), maju(1), belok_kanan(), maju(1), belok_kiri(), maju(2).',
    maxLinesForBadge: 10,
    stickerId: 'stk-compass',
    stickerName: 'Stiker Kurir Taman',
    grid: {
      cols: 5,
      rows: 4,
      start: { x: 0, y: 0, dir: 1 },
      goal: { x: 4, y: 3 },
      obstacles: [
        { x: 2, y: 0, kind: 'puddle' },
        { x: 2, y: 1, kind: 'puddle' },
        { x: 3, y: 2, kind: 'puddle' },
        { x: 0, y: 3, kind: 'rock' },
      ],
    },
    validate: (res) =>
      validateParkGrid(res, {
        cols: 5,
        rows: 4,
        start: { x: 0, y: 0, dir: 1 },
        goal: { x: 4, y: 3 },
        obstacles: [
          { x: 2, y: 0, kind: 'puddle' },
          { x: 2, y: 1, kind: 'puddle' },
          { x: 3, y: 2, kind: 'puddle' },
          { x: 0, y: 3, kind: 'rock' },
        ],
      }),
  },

  // TIER 3 - LEVEL 2
  {
    id: 'js-3-2',
    language: 'javascript',
    tier: 3,
    orderInTier: 2,
    title: 'Antrean Pesanan Kafe',
    subtitle: 'Pemetaan harga & antrean pesanan',
    workshopName: 'Bengkel JavaScript — Sparky',
    sceneType: 'cake-conveyor',
    storyBrief:
      'Pelanggan kafe memesan menu lewat antrean. Sparky perlu memetakan setiap nama menu ke tag `"alergi ceri"` jika mengandung kacang/ceri agar kasir aman.',
    missionGoal:
      'Buat objek peta `daftarMenu` lalu proses `kue` menggunakan peta tersebut untuk memanggil `beri_ceri(i, aman)`.',
    apiDocs: ['kue: array { nama, tag }', 'beri_ceri(index, boolean)'],
    examples: [{ input: 'kue[i].nama === "Kue Kacang"', output: 'beri_ceri(i, false)' }],
    starterCode: `const aman = {
  "Kue Vanila": true,
  "Kue Cokelat": true,
  "Kue Stroberi": false
};
for (let i = 0; i < kue.length; i++) {
  beri_ceri(i, true);
}`,
    solutionCode: `const aman = {
  "Kue Vanila": true,
  "Kue Cokelat": true,
  "Kue Stroberi": false
};
for (let i = 0; i < kue.length; i++) {
  beri_ceri(i, Boolean(aman[kue[i].nama]));
}`,
    hint: 'Gunakan `aman[kue[i].nama]` di dalam `beri_ceri(i, ...)`!',
    maxLinesForBadge: 9,
    stickerId: 'stk-map',
    stickerName: 'Stiker Peta Kota',
    items: [
      { id: 1, label: 'Kue Vanila', tag: 'normal' },
      { id: 2, label: 'Kue Stroberi', tag: 'alergi ceri' },
      { id: 3, label: 'Kue Cokelat', tag: 'normal' },
    ],
    validate: (res, sandbox) =>
      validateCakeConveyor(
        res,
        sandbox ?? [
          { id: 1, label: 'Kue Vanila', tag: 'normal' },
          { id: 2, label: 'Kue Stroberi', tag: 'alergi ceri' },
          { id: 3, label: 'Kue Cokelat', tag: 'normal' },
        ]
      ),
  },

  // TIER 4 - LEVEL 1 (Signature: Festival Kembang Api)
  {
    id: 'js-4-1',
    language: 'javascript',
    tier: 4,
    orderInTier: 1,
    isSignature: true,
    title: 'Festival Kembang Api',
    subtitle: 'Sinkronisasi timer tanpa tabrakan',
    workshopName: 'Bengkel JavaScript — Sparky',
    sceneType: 'firework-launch',
    storyBrief:
      'Malam puncak festival! Empat roket kembang api memiliki timer awal yang bertabrakan di udara. Jadwalkan ulang agar setiap roket meluncur berurutan dengan jeda minimal 3 detik.',
    missionGoal:
      'Panggil `luncurkan(i, waktu)` untuk semua roket di `roket` dengan jeda antar roket >= 3 detik dalam maksimal 6 baris kode.',
    apiDocs: [
      'roket: array { nama, detik }',
      'luncurkan(index, waktuDetik)',
    ],
    examples: [{ input: '4 roket', output: 'luncurkan(0, 0); luncurkan(1, 3); luncurkan(2, 6); ...' }],
    starterCode: `// Timer saat ini bertabrakan! Atur jeda minimal 3 detik.
for (let i = 0; i < roket.length; i++) {
  luncurkan(i, roket[i].detik);
}`,
    solutionCode: `for (let i = 0; i < roket.length; i++) {
  luncurkan(i, i * 3);
}`,
    hint: 'Gunakan `i * 3` sebagai waktu peluncuran agar roket meluncur di detik 0, 3, 6, dan 9!',
    maxLinesForBadge: 4,
    maxSteps: 6,
    stickerId: 'stk-rocket',
    stickerName: 'Stiker Kembang Api',
    items: JS_FIREWORK_ITEMS,
    validate: (res, sandbox) => validateFireworkSequence(res, sandbox ?? JS_FIREWORK_ITEMS, 3, 6),
  },

  // TIER 4 - LEVEL 2
  {
    id: 'js-4-2',
    language: 'javascript',
    tier: 4,
    orderInTier: 2,
    title: 'Kalibrasi Lampu Taman',
    subtitle: 'Efisiensi langkah & kasus tepi',
    workshopName: 'Bengkel JavaScript — Sparky',
    sceneType: 'park-grid',
    storyBrief:
      'Sparky harus menyalakan sakelar taman di (3, 2) dari (0, 0) dengan rute paling efisien (maksimal 6 langkah gerakan!).',
    missionGoal:
      'Capai (3, 2) dari (0, 0) hadap Timur dengan total <= 6 langkah `maju`/`belok` dan hindari semua batu.',
    apiDocs: ['maju(n)', 'belok_kiri()', 'belok_kanan()'],
    examples: [{ input: '(0,0) -> (3,2)', output: 'maju(3); belok_kanan(); maju(2);' }],
    starterCode: `// Rute ini menabrak batu di (2, 0)! Cari rute singkat <= 6 langkah.
maju(3);
belok_kanan();
maju(2);`,
    solutionCode: `belok_kanan();
maju(2);
belok_kiri();
maju(3);`,
    hint: 'Belok kanan dulu dari (0,0) ke Selatan, maju(2) ke (0,2), lalu belok_kiri() dan maju(3)!',
    maxLinesForBadge: 4,
    maxSteps: 7,
    stickerId: 'stk-star',
    stickerName: 'Stiker Maestro JS',
    grid: {
      cols: 4,
      rows: 3,
      start: { x: 0, y: 0, dir: 1 },
      goal: { x: 3, y: 2 },
      obstacles: [
        { x: 2, y: 0, kind: 'rock' },
        { x: 2, y: 1, kind: 'puddle' },
      ],
    },
    validate: (res) =>
      validateParkGrid(
        res,
        {
          cols: 4,
          rows: 3,
          start: { x: 0, y: 0, dir: 1 },
          goal: { x: 3, y: 2 },
          obstacles: [
            { x: 2, y: 0, kind: 'rock' },
            { x: 2, y: 1, kind: 'puddle' },
          ],
        },
        7
      ),
  },
];
