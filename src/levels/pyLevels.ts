import type { LevelDefinition, LevelItem } from '../types';
import {
  validateCakeConveyor,
  validateFireworkSequence,
  validateFruitSort,
  validateParkGrid,
} from './helpers';

const PY_FRUIT_ITEMS: LevelItem[] = [
  { id: 1, label: 'Tomat Ceri', value: 82 },
  { id: 2, label: 'Melon Mini', value: 55 },
  { id: 3, label: 'Anggur Hijau', value: 74 },
  { id: 4, label: 'Stroberi Hutan', value: 68 },
];

const PY_CAKE_ITEMS: LevelItem[] = [
  { id: 1, label: 'Pot Kebun A', value: 100, tag: 'normal' },
  { id: 2, label: 'Pot Kebun B', value: 100, tag: 'alergi ceri' },
  { id: 3, label: 'Pot Kebun C', value: 100, tag: 'normal' },
  { id: 4, label: 'Pot Kebun D', value: 100, tag: 'alergi ceri' },
];

const PY_FIREWORK_ITEMS: LevelItem[] = [
  { id: 1, label: 'Balon Cuaca 1', value: 1 },
  { id: 2, label: 'Balon Cuaca 2', value: 1 },
  { id: 3, label: 'Balon Cuaca 3', value: 2 },
  { id: 4, label: 'Balon Cuaca 4', value: 3 },
];

export const PY_LEVELS: LevelDefinition[] = [
  // TIER 1 - LEVEL 1
  {
    id: 'py-1-1',
    language: 'python',
    tier: 1,
    orderInTier: 1,
    isSignature: true,
    title: 'Sortir Panen Rumah Kaca',
    subtitle: 'Klasifikasi kemanisan panen Pip',
    workshopName: 'Bengkel Python — Pip',
    sceneType: 'fruit-sorter',
    storyBrief:
      'Rumah kaca Pip memanen buah eksperimental. Buah dengan `kemanisan > 70` siap diperas jadi sari botani, sisanya jadi kompos organik.',
    missionGoal:
      'Iterasi daftar `buah`. Jika `b["kemanisan"] > 70`, panggil `sortir(i, "jus")`, selain itu `sortir(i, "kompos")`.',
    apiDocs: [
      'buah: list of dict {"nama": str, "kemanisan": int}',
      'sortir(index, "jus" | "kompos")',
    ],
    examples: [{ input: '{"nama": "Tomat Ceri", "kemanisan": 82}', output: 'sortir(0, "jus")' }],
    starterCode: `# Perbaiki logika penyortiran rumah kaca Pip!
for i, b in enumerate(buah):
    if b["kemanisan"] > 95:
        sortir(i, "jus")
    else:
        sortir(i, "kompos")`,
    solutionCode: `for i, b in enumerate(buah):
    if b["kemanisan"] > 70:
        sortir(i, "jus")
    else:
        sortir(i, "kompos")`,
    hint: 'Ubah angka 95 menjadi 70 pada syarat `if b["kemanisan"] > 70:`.',
    maxLinesForBadge: 6,
    stickerId: 'stk-leaf',
    stickerName: 'Stiker Rumah Kaca',
    items: PY_FRUIT_ITEMS,
    generateSandboxItems: () =>
      ['Tomat', 'Paprika', 'Anggur', 'Stroberi'].map((nama, idx) => ({
        id: idx + 1,
        label: nama,
        value: Math.floor(Math.random() * 55) + 45,
      })),
    validate: (res, sandbox) => validateFruitSort(res, sandbox ?? PY_FRUIT_ITEMS, 70),
  },

  // TIER 1 - LEVEL 2
  {
    id: 'py-1-2',
    language: 'python',
    tier: 1,
    orderInTier: 2,
    title: 'Sensor Kelembapan Harian',
    subtitle: 'Konversi suhu & selisih kelembapan',
    workshopName: 'Bengkel Python — Pip',
    sceneType: 'greenhouse-gauge',
    storyBrief:
      'Observatorium Pip menerima data suhu dalam Celsius dan butuh nilai selisih menuju suhu ideal 25°C.',
    missionGoal:
      'Untuk setiap item di `data`, hitung `selisih = 25 - item["value"]` dan panggil `proses(i, "ok", selisih)`.',
    apiDocs: ['data: list of dict {"label": str, "value": int}', 'proses(i, "ok", nilai)'],
    examples: [{ input: 'value = 19', output: 'proses(0, "ok", 6)' }],
    starterCode: `for i, item in enumerate(data):
    selisih = item["value"] - 25
    proses(i, "ok", selisih)`,
    solutionCode: `for i, item in enumerate(data):
    selisih = 25 - item["value"]
    proses(i, "ok", selisih)`,
    hint: 'Rumusnya terbalik! Gunakan `25 - item["value"]`.',
    maxLinesForBadge: 4,
    stickerId: 'stk-thermo',
    stickerName: 'Stiker Sensor Iklim',
    items: [
      { id: 1, label: 'Zona Utara', value: 18 },
      { id: 2, label: 'Zona Tengah', value: 22 },
      { id: 3, label: 'Zona Selatan', value: 27 },
    ],
    validate: (res) => {
      if (!res.success) return { passed: false, feedback: res.error ?? 'Error', stars: 0 };
      const expected = [7, 3, -2];
      const steps = res.steps.filter((s) => s.action === 'proses');
      if (steps.length < 3) return { passed: false, feedback: 'Belum semua zona diproses!', stars: 0 };
      for (let i = 0; i < 3; i++) {
        if (steps[i].value !== expected[i]) {
          return {
            passed: false,
            feedback: `Zona ke-${i + 1} harusnya selisih ${expected[i]}, tercatat ${steps[i].value}.`,
            stars: 0,
          };
        }
      }
      return { passed: true, feedback: 'Sensor iklim rumah kaca terkalibrasi akurat!', stars: 3 };
    },
  },

  // TIER 2 - LEVEL 1
  {
    id: 'py-2-1',
    language: 'python',
    tier: 2,
    orderInTier: 1,
    title: 'Konveyor Bibit & Ceri Botani',
    subtitle: 'Penyaringan list dengan tag pengecualian',
    workshopName: 'Bengkel Python — Pip',
    sceneType: 'cake-conveyor',
    storyBrief:
      'Pip menyiapkan bingkisan kue botani untuk peneliti cuaca. Kue dengan tag `"alergi ceri"` tidak boleh diberi ceri.',
    missionGoal:
      'Iterasi `kue`. Jika `k["tag"] == "alergi ceri"`, panggil `beri_ceri(i, False)`, selain itu `beri_ceri(i, True)`.',
    apiDocs: ['kue: list of dict {"nama", "tag"}', 'beri_ceri(i, True | False)'],
    examples: [{ input: 'tag == "alergi ceri"', output: 'beri_ceri(i, False)' }],
    starterCode: `for i, k in enumerate(kue):
    beri_ceri(i, True)`,
    solutionCode: `for i, k in enumerate(kue):
    beri_ceri(i, k["tag"] != "alergi ceri")`,
    hint: 'Gunakan ekspresi `k["tag"] != "alergi ceri"` pada parameter kedua `beri_ceri`.',
    maxLinesForBadge: 3,
    stickerId: 'stk-cake',
    stickerName: 'Stiker Kue Ceri',
    items: PY_CAKE_ITEMS,
    validate: (res, sandbox) => validateCakeConveyor(res, sandbox ?? PY_CAKE_ITEMS),
  },

  // TIER 2 - LEVEL 2
  {
    id: 'py-2-2',
    language: 'python',
    tier: 2,
    orderInTier: 2,
    title: 'Anomali Angin Observatorium',
    subtitle: 'Filter list dengan ambang batas',
    workshopName: 'Bengkel Python — Pip',
    sceneType: 'fruit-sorter',
    storyBrief:
      'Data kecepatan angin masuk ke stasiun Pip. Angin > 60 km/jam ditandai bahaya (`"kompos"`/arsip merah), yang aman ditandai `"jus"`/hijau.',
    missionGoal:
      'Jika `item["value"] > 60`, panggil `sortir(i, "kompos")` (peringatan), selain itu `sortir(i, "jus")` (aman).',
    apiDocs: ['data: list of dict {"label", "value"}', 'sortir(i, "jus" | "kompos")'],
    examples: [{ input: 'value = 75', output: 'sortir(i, "kompos")' }],
    starterCode: `for i, d in enumerate(data):
    sortir(i, "jus")`,
    solutionCode: `for i, d in enumerate(data):
    if d["value"] > 60:
        sortir(i, "kompos")
    else:
        sortir(i, "jus")`,
    hint: 'Tambahkan `if d["value"] > 60:` untuk memisahkan angin kencang.',
    maxLinesForBadge: 5,
    stickerId: 'stk-belt',
    stickerName: 'Stiker Konveyor Kue',
    items: [
      { id: 1, label: 'Angin Pagi', value: 25 },
      { id: 2, label: 'Badai Barat', value: 88 },
      { id: 3, label: 'Angin Sore', value: 40 },
      { id: 4, label: 'Siklon Mini', value: 95 },
    ],
    validate: (res) => {
      if (!res.success) return { passed: false, feedback: res.error ?? 'Error', stars: 0 };
      const expected = ['juice', 'compost', 'juice', 'compost'];
      const steps = res.steps.filter((s) => s.action === 'sortir');
      if (steps.length < 4) return { passed: false, feedback: 'Belum semua data angin diproses.', stars: 0 };
      for (let i = 0; i < 4; i++) {
        if (steps[i].decision !== expected[i]) {
          return { passed: false, feedback: `Data angin ke-${i + 1} salah klasifikasi!`, stars: 0 };
        }
      }
      return { passed: true, feedback: 'Peringatan badai observatorium berjalan tepat!', stars: 3 };
    },
  },

  // TIER 3 - LEVEL 1
  {
    id: 'py-3-1',
    language: 'python',
    tier: 3,
    orderInTier: 1,
    title: 'Patroli Taman Botani',
    subtitle: 'Navigasi grid 2D dengan fungsi Python',
    workshopName: 'Bengkel Python — Pip',
    sceneType: 'park-grid',
    storyBrief:
      'Pip harus memeriksa kotak sensor hujan di (3, 3) dari posisi awal (0, 0) dengan menghindari kolam air dan batu.',
    missionGoal:
      'Gunakan `maju()`, `belok_kiri()`, dan `belok_kanan()` agar Pip tiba di (3, 3).',
    apiDocs: ['maju(langkah=1)', 'belok_kiri()', 'belok_kanan()'],
    examples: [{ input: 'Mulai (0,0) hadap Timur', output: 'maju(3); belok_kanan(); ...' }],
    starterCode: `# Pip mulai di (0,0) hadap Timur. Kolam ada di (1,0) dan (2,2)!
maju(3)
belok_kanan()
maju(3)`,
    solutionCode: `belok_kanan()
maju(3)
belok_kiri()
maju(3)`,
    hint: 'Belok kanan dari (0,0), maju(3) ke (0,3), lalu belok_kiri() dan maju(3)!',
    maxLinesForBadge: 4,
    stickerId: 'stk-compass',
    stickerName: 'Stiker Kurir Taman',
    grid: {
      cols: 4,
      rows: 4,
      start: { x: 0, y: 0, dir: 1 },
      goal: { x: 3, y: 3 },
      obstacles: [
        { x: 1, y: 0, kind: 'puddle' },
        { x: 2, y: 2, kind: 'rock' },
      ],
    },
    validate: (res) =>
      validateParkGrid(res, {
        cols: 4,
        rows: 4,
        start: { x: 0, y: 0, dir: 1 },
        goal: { x: 3, y: 3 },
        obstacles: [
          { x: 1, y: 0, kind: 'puddle' },
          { x: 2, y: 2, kind: 'rock' },
        ],
      }),
  },

  // TIER 3 - LEVEL 2
  {
    id: 'py-3-2',
    language: 'python',
    tier: 3,
    orderInTier: 2,
    title: 'Kamus Pupuk Tanaman',
    subtitle: 'Lookup dictionary Python',
    workshopName: 'Bengkel Python — Pip',
    sceneType: 'greenhouse-gauge',
    storyBrief:
      'Setiap tanaman di rumah kaca butuh dosis pupuk spesifik dari kamus `dosis`.',
    missionGoal:
      'Gunakan dictionary `dosis` untuk memanggil `proses(i, "ok", dosis[d["label"]])` untuk tiap tanaman di `data`.',
    apiDocs: ['data: list of dict {"label"}', 'proses(i, "ok", nilaiDosis)'],
    examples: [{ input: 'd["label"] == "Anggrek"', output: 'proses(i, "ok", 15)' }],
    starterCode: `dosis = {"Anggrek": 15, "Pakis": 10, "Kaktus": 5}
for i, d in enumerate(data):
    proses(i, "ok", 0)`,
    solutionCode: `dosis = {"Anggrek": 15, "Pakis": 10, "Kaktus": 5}
for i, d in enumerate(data):
    proses(i, "ok", dosis[d["label"]])`,
    hint: 'Ganti `0` dengan `dosis[d["label"]]`.',
    maxLinesForBadge: 4,
    stickerId: 'stk-map',
    stickerName: 'Stiker Peta Kota',
    items: [
      { id: 1, label: 'Anggrek', value: 15 },
      { id: 2, label: 'Kaktus', value: 5 },
      { id: 3, label: 'Pakis', value: 10 },
    ],
    validate: (res) => {
      if (!res.success) return { passed: false, feedback: res.error ?? 'Error', stars: 0 };
      const exp = [15, 5, 10];
      const steps = res.steps.filter((s) => s.action === 'proses');
      if (steps.length < 3) return { passed: false, feedback: 'Belum semua tanaman diberi pupuk!', stars: 0 };
      for (let i = 0; i < 3; i++) {
        if (steps[i].value !== exp[i]) {
          return { passed: false, feedback: `Tanaman ke-${i + 1} butuh dosis ${exp[i]}ml.`, stars: 0 };
        }
      }
      return { passed: true, feedback: 'Semua tanaman menerima dosis pupuk yang tepat!', stars: 3 };
    },
  },

  // TIER 4 - LEVEL 1
  {
    id: 'py-4-1',
    language: 'python',
    tier: 4,
    orderInTier: 1,
    title: 'Peluncuran Balon Cuaca',
    subtitle: 'Penjadwalan berurutan bebas tabrakan',
    workshopName: 'Bengkel Python — Pip',
    sceneType: 'firework-launch',
    storyBrief:
      'Empat balon cuaca harus dilepas ke atmosfer dengan jeda minimal 2 detik agar sensor radionya tidak saling mengganggu.',
    missionGoal:
      'Panggil `luncurkan(i, waktu)` untuk semua item di `roket` dengan selisih >= 2 detik.',
    apiDocs: ['roket: list balon', 'luncurkan(index, waktuDetik)'],
    examples: [{ input: '4 balon', output: 'luncurkan(i, i * 2)' }],
    starterCode: `for i in range(len(roket)):
    luncurkan(i, 1)`,
    solutionCode: `for i in range(len(roket)):
    luncurkan(i, i * 2)`,
    hint: 'Ganti `1` dengan `i * 2` agar balon meluncur di detik 0, 2, 4, dan 6!',
    maxLinesForBadge: 2,
    maxSteps: 6,
    stickerId: 'stk-rocket',
    stickerName: 'Stiker Kembang Api',
    items: PY_FIREWORK_ITEMS,
    validate: (res, sandbox) => validateFireworkSequence(res, sandbox ?? PY_FIREWORK_ITEMS, 2, 6),
  },

  // TIER 4 - LEVEL 2
  {
    id: 'py-4-2',
    language: 'python',
    tier: 4,
    orderInTier: 2,
    title: 'Kalibrasi Ringkas Pip',
    subtitle: 'Efisiensi kode <= 3 baris',
    workshopName: 'Bengkel Python — Pip',
    sceneType: 'greenhouse-gauge',
    storyBrief:
      'Memori mikrokontroler Pip hampir penuh! Hitung kuadrat dari setiap nilai sensor `data` dalam kode yang sangat ringkas.',
    missionGoal:
      'Panggil `proses(i, "ok", d["value"] ** 2)` untuk semua item di `data` dalam <= 3 baris kode.',
    apiDocs: ['data: list of dict {"label", "value"}', 'proses(i, "ok", nilai)'],
    examples: [{ input: 'value = 4', output: 'proses(i, "ok", 16)' }],
    starterCode: `for i, d in enumerate(data):
    proses(i, "ok", d["value"])`,
    solutionCode: `for i, d in enumerate(data):
    proses(i, "ok", d["value"] ** 2)`,
    hint: 'Gunakan operator pangkat Python `** 2` pada `d["value"]`.',
    maxLinesForBadge: 2,
    stickerId: 'stk-ringkas',
    stickerName: 'Lencana Kode Ringkas',
    items: [
      { id: 1, label: 'Sensor A', value: 3 },
      { id: 2, label: 'Sensor B', value: 5 },
      { id: 3, label: 'Sensor C', value: 7 },
    ],
    validate: (res) => {
      if (!res.success) return { passed: false, feedback: res.error ?? 'Error', stars: 0 };
      const exp = [9, 25, 49];
      const steps = res.steps.filter((s) => s.action === 'proses');
      if (steps.length < 3) return { passed: false, feedback: 'Belum semua sensor dikalibrasi!', stars: 0 };
      for (let i = 0; i < 3; i++) {
        if (steps[i].value !== exp[i]) {
          return { passed: false, feedback: `Sensor ke-${i + 1} harusnya bernilai ${exp[i]}.`, stars: 0 };
        }
      }
      return { passed: true, feedback: 'Kalibrasi kuadrat super ringkas berhasil!', stars: 3 };
    },
  },
];
