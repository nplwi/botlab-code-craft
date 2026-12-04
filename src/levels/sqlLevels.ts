import type { LevelDefinition } from '../types';

export const SQL_LEVELS: LevelDefinition[] = [
  // TIER 1 - LEVEL 1
  {
    id: 'sql-1-1',
    language: 'sql',
    tier: 1,
    orderInTier: 1,
    isSignature: true,
    title: 'Arsip Buah Jus Kota',
    subtitle: 'SELECT & WHERE pada tabel arsip',
    workshopName: 'Bengkel SQL — Query',
    sceneType: 'archive-table',
    storyBrief:
      'Query bertugas mencari daftar buah yang cukup manis (`kemanisan > 70`) dari tabel `buah_arsip` untuk dikirim ke koperasi jus kota.',
    missionGoal:
      'Tulis kueri SQL untuk mengambil `nama, kemanisan` dari tabel `buah_arsip` yang memiliki `kemanisan > 70`.',
    apiDocs: [
      'Tabel: buah_arsip (id, nama, kemanisan)',
      'Gunakan SELECT ... FROM ... WHERE ...',
    ],
    examples: [{ input: 'kemanisan > 70', output: 'Mangga (85), Melon (92)' }],
    starterCode: `-- Perbaiki syarat WHERE agar hanya buah dengan kemanisan > 70 yang tampil!
SELECT nama, kemanisan
FROM buah_arsip
WHERE kemanisan > 99;`,
    solutionCode: `SELECT nama, kemanisan
FROM buah_arsip
WHERE kemanisan > 70;`,
    hint: 'Ubah `kemanisan > 99` menjadi `kemanisan > 70`.',
    maxLinesForBadge: 4,
    stickerId: 'stk-book',
    stickerName: 'Stiker Arsip Kota',
    sqlSeed: {
      tableName: 'buah_arsip',
      displayColumns: ['id', 'nama', 'kemanisan'],
      schemaSql: `CREATE TABLE buah_arsip (id INTEGER PRIMARY KEY, nama TEXT, kemanisan INTEGER);`,
      seedSql: `INSERT INTO buah_arsip VALUES (1, 'Mangga', 85), (2, 'Jeruk Nipis', 42), (3, 'Melon', 92), (4, 'Apel Hijau', 65), (5, 'Stroberi', 78);`,
    },
    validate: (res) => {
      if (!res.success) return { passed: false, feedback: res.error ?? 'Kueri gagal.', stars: 0 };
      const rows = res.sqlRows ?? [];
      const names = rows.map((r) => String(r.nama ?? '')).sort();
      const expected = ['Mangga', 'Melon', 'Stroberi'];
      if (JSON.stringify(names) !== JSON.stringify(expected)) {
        return {
          passed: false,
          feedback: `Hasil harus berisi tepat 3 buah manis (${expected.join(', ')}), bukan ${rows.length} baris.`,
          stars: 0,
        };
      }
      return { passed: true, feedback: 'Arsip buah manis berhasil ditemukan Query!', stars: 3 };
    },
  },

  // TIER 1 - LEVEL 2
  {
    id: 'sql-1-2',
    language: 'sql',
    tier: 1,
    orderInTier: 2,
    title: 'Paket Kilat Kantor Pos',
    subtitle: 'Filter multi-kondisi dengan AND',
    workshopName: 'Bengkel SQL — Query',
    sceneType: 'archive-table',
    storyBrief:
      'Kantor Pos Pusat mencari paket bertipe `"KILAT"` yang statusnya masih `"TERTUNDA"` agar segera dikirim.',
    missionGoal:
      'Ambil `kode, tujuan` dari tabel `paket_pos` dengan `tipe = \'KILAT\'` AND `status = \'TERTUNDA\'`.',
    apiDocs: ['Tabel: paket_pos (id, kode, tujuan, tipe, status)'],
    examples: [{ input: "tipe = 'KILAT' AND status = 'TERTUNDA'", output: 'PK-101, PK-104' }],
    starterCode: `SELECT kode, tujuan
FROM paket_pos
WHERE tipe = 'KILAT';`,
    solutionCode: `SELECT kode, tujuan
FROM paket_pos
WHERE tipe = 'KILAT' AND status = 'TERTUNDA';`,
    hint: "Tambahkan `AND status = 'TERTUNDA'` pada klausa WHERE.",
    maxLinesForBadge: 4,
    stickerId: 'stk-mail',
    stickerName: 'Stiker Pos Pusat',
    sqlSeed: {
      tableName: 'paket_pos',
      displayColumns: ['kode', 'tujuan', 'tipe', 'status'],
      schemaSql: `CREATE TABLE paket_pos (id INTEGER, kode TEXT, tujuan TEXT, tipe TEXT, status TEXT);`,
      seedSql: `INSERT INTO paket_pos VALUES (1,'PK-101','Bandung','KILAT','TERTUNDA'),(2,'PK-102','Surabaya','KILAT','TERKIRIM'),(3,'PK-103','Bogor','REGULER','TERTUNDA'),(4,'PK-104','Medan','KILAT','TERTUNDA');`,
    },
    validate: (res) => {
      if (!res.success) return { passed: false, feedback: res.error ?? 'Error', stars: 0 };
      const codes = (res.sqlRows ?? []).map((r) => String(r.kode ?? '')).sort();
      if (JSON.stringify(codes) !== JSON.stringify(['PK-101', 'PK-104'])) {
        return {
          passed: false,
          feedback: 'Pastikan hanya mengambil paket KILAT yang masih TERTUNDA (PK-101 & PK-104).',
          stars: 0,
        };
      }
      return { passed: true, feedback: 'Daftar paket kilat tertunda siap diberangkatkan!', stars: 3 };
    },
  },

  // TIER 2 - LEVEL 1
  {
    id: 'sql-2-1',
    language: 'sql',
    tier: 2,
    orderInTier: 1,
    title: 'Daftar Kue Bebas Alergi',
    subtitle: 'Penyaringan teks dengan != / NOT',
    workshopName: 'Bengkel SQL — Query',
    sceneType: 'archive-table',
    storyBrief:
      'Perpustakaan mengadakan acara baca buku dan memesan kue yang aman dari alergi ceri.',
    missionGoal:
      "Ambil `nama` dari tabel `pesanan_kue` di mana `tag != 'alergi ceri'`, urutkan `ORDER BY nama ASC`.",
    apiDocs: ['Tabel: pesanan_kue (id, nama, tag)'],
    examples: [{ input: "tag != 'alergi ceri'", output: 'Kue Cokelat, Kue Keju, Kue Vanila' }],
    starterCode: `SELECT nama
FROM pesanan_kue
ORDER BY nama ASC;`,
    solutionCode: `SELECT nama
FROM pesanan_kue
WHERE tag != 'alergi ceri'
ORDER BY nama ASC;`,
    hint: "Tambahkan `WHERE tag != 'alergi ceri'` sebelum `ORDER BY`.",
    maxLinesForBadge: 4,
    stickerId: 'stk-cake',
    stickerName: 'Stiker Kue Ceri',
    sqlSeed: {
      tableName: 'pesanan_kue',
      displayColumns: ['id', 'nama', 'tag'],
      schemaSql: `CREATE TABLE pesanan_kue (id INTEGER, nama TEXT, tag TEXT);`,
      seedSql: `INSERT INTO pesanan_kue VALUES (1,'Kue Vanila','normal'),(2,'Kue Stroberi','alergi ceri'),(3,'Kue Cokelat','normal'),(4,'Kue Keju','normal');`,
    },
    validate: (res) => {
      if (!res.success) return { passed: false, feedback: res.error ?? 'Error', stars: 0 };
      const names = (res.sqlRows ?? []).map((r) => String(r.nama ?? ''));
      const exp = ['Kue Cokelat', 'Kue Keju', 'Kue Vanila'];
      if (JSON.stringify(names) !== JSON.stringify(exp)) {
        return {
          passed: false,
          feedback: `Harus mengembalikan ${exp.join(', ')} secara berurutan A-Z.`,
          stars: 0,
        };
      }
      return { passed: true, feedback: 'Daftar kue aman tersusun rapi sesuai abjad!', stars: 3 };
    },
  },

  // TIER 2 - LEVEL 2
  {
    id: 'sql-2-2',
    language: 'sql',
    tier: 2,
    orderInTier: 2,
    title: 'Statistik Buku Perpustakaan',
    subtitle: 'Agregasi GROUP BY & COUNT',
    workshopName: 'Bengkel SQL — Query',
    sceneType: 'archive-table',
    storyBrief:
      'Kepala Perpustakaan meminta Query menghitung jumlah buku per kategori di rak arsip.',
    missionGoal:
      'Ambil `kategori` dan `COUNT(*) AS total` dari tabel `buku` dengan `GROUP BY kategori` dan `ORDER BY kategori ASC`.',
    apiDocs: ['Tabel: buku (id, judul, kategori)'],
    examples: [{ input: 'GROUP BY kategori', output: 'Sains: 2, Sejarah: 1' }],
    starterCode: `SELECT kategori, COUNT(*) AS total
FROM buku
ORDER BY kategori ASC;`,
    solutionCode: `SELECT kategori, COUNT(*) AS total
FROM buku
GROUP BY kategori
ORDER BY kategori ASC;`,
    hint: 'Tambahkan `GROUP BY kategori` di antara `FROM buku` dan `ORDER BY`.',
    maxLinesForBadge: 4,
    stickerId: 'stk-book',
    stickerName: 'Stiker Arsip Kota',
    sqlSeed: {
      tableName: 'buku',
      displayColumns: ['id', 'judul', 'kategori'],
      schemaSql: `CREATE TABLE buku (id INTEGER, judul TEXT, kategori TEXT);`,
      seedSql: `INSERT INTO buku VALUES (1,'Algoritma Dasar','Teknologi'),(2,'Atlas Nusantara','Geografi'),(3,'Fisika Ceria','Sains'),(4,'Robotika Mini','Teknologi'),(5,'Kimia Dapur','Sains');`,
    },
    validate: (res) => {
      if (!res.success) return { passed: false, feedback: res.error ?? 'Error', stars: 0 };
      const rows = res.sqlRows ?? [];
      if (rows.length !== 3) {
        return { passed: false, feedback: 'Harusnya ada 3 kategori (Geografi, Sains, Teknologi).', stars: 0 };
      }
      const map = Object.fromEntries(rows.map((r) => [String(r.kategori), Number(r.total)]));
      if (map.Geografi !== 1 || map.Sains !== 2 || map.Teknologi !== 2) {
        return { passed: false, feedback: 'Jumlah buku per kategori belum tepat!', stars: 0 };
      }
      return { passed: true, feedback: 'Laporan statistik rak perpustakaan selesai!', stars: 3 };
    },
  },

  // TIER 3 - LEVEL 1
  {
    id: 'sql-3-1',
    language: 'sql',
    tier: 3,
    orderInTier: 1,
    title: 'Relasi Peminjaman Buku',
    subtitle: 'INNER JOIN antar dua tabel',
    workshopName: 'Bengkel SQL — Query',
    sceneType: 'archive-table',
    storyBrief:
      'Query perlu menggabungkan tabel `peminjaman` dan `anggota` untuk mengetahui nama peminjam yang belum mengembalikan buku (`status = \'DIPINJAM\'`).',
    missionGoal:
      "JOIN `peminjaman` dengan `anggota` pada `anggota_id = anggota.id`, lalu ambil `anggota.nama, peminjaman.judul` di mana `peminjaman.status = 'DIPINJAM'`.",
    apiDocs: [
      'anggota (id, nama)',
      'peminjaman (id, anggota_id, judul, status)',
    ],
    examples: [{ input: 'JOIN anggota ON ...', output: 'Budi - Robotika' }],
    starterCode: `SELECT anggota.nama, peminjaman.judul
FROM peminjaman
JOIN anggota ON peminjaman.anggota_id = anggota.id;`,
    solutionCode: `SELECT anggota.nama, peminjaman.judul
FROM peminjaman
JOIN anggota ON peminjaman.anggota_id = anggota.id
WHERE peminjaman.status = 'DIPINJAM';`,
    hint: "Tambahkan `WHERE peminjaman.status = 'DIPINJAM'`.",
    maxLinesForBadge: 4,
    stickerId: 'stk-map',
    stickerName: 'Stiker Peta Kota',
    sqlSeed: {
      tableName: 'peminjaman',
      displayColumns: ['id', 'anggota_id', 'judul', 'status'],
      schemaSql: `CREATE TABLE anggota (id INTEGER, nama TEXT); CREATE TABLE peminjaman (id INTEGER, anggota_id INTEGER, judul TEXT, status TEXT);`,
      seedSql: `INSERT INTO anggota VALUES (1,'Sari'),(2,'Budi'),(3,'Dina'); INSERT INTO peminjaman VALUES (1,1,'Ensiklopedia','KEMBALI'),(2,2,'Robotika Dasar','DIPINJAM'),(3,3,'SQL Praktis','DIPINJAM');`,
    },
    validate: (res) => {
      if (!res.success) return { passed: false, feedback: res.error ?? 'Error', stars: 0 };
      const rows = res.sqlRows ?? [];
      if (rows.length !== 2) {
        return { passed: false, feedback: 'Harus ada tepat 2 peminjaman aktif (Budi & Dina).', stars: 0 };
      }
      return { passed: true, feedback: 'JOIN relasional berhasil melacak buku yang dipinjam!', stars: 3 };
    },
  },

  // TIER 3 - LEVEL 2
  {
    id: 'sql-3-2',
    language: 'sql',
    tier: 3,
    orderInTier: 2,
    title: 'Kurir Pos Prioritas Tinggi',
    subtitle: 'HAVING pada hasil agregasi',
    workshopName: 'Bengkel SQL — Query',
    sceneType: 'archive-table',
    storyBrief:
      'Kantor Pos ingin tahu kota tujuan mana saja yang memiliki total berat paket `SUM(berat) >= 10`.',
    missionGoal:
      'Ambil `kota, SUM(berat) AS total_berat` dari `kiriman` dengan `GROUP BY kota HAVING SUM(berat) >= 10`.',
    apiDocs: ['Tabel: kiriman (id, kota, berat)'],
    examples: [{ input: 'HAVING SUM(berat) >= 10', output: 'Jakarta: 14' }],
    starterCode: `SELECT kota, SUM(berat) AS total_berat
FROM kiriman
GROUP BY kota;`,
    solutionCode: `SELECT kota, SUM(berat) AS total_berat
FROM kiriman
GROUP BY kota
HAVING SUM(berat) >= 10;`,
    hint: 'Tambahkan `HAVING SUM(berat) >= 10;` setelah `GROUP BY kota`.',
    maxLinesForBadge: 4,
    stickerId: 'stk-mail',
    stickerName: 'Stiker Pos Pusat',
    sqlSeed: {
      tableName: 'kiriman',
      displayColumns: ['id', 'kota', 'berat'],
      schemaSql: `CREATE TABLE kiriman (id INTEGER, kota TEXT, berat INTEGER);`,
      seedSql: `INSERT INTO kiriman VALUES (1,'Jakarta',6),(2,'Jakarta',8),(3,'Solo',4),(4,'Bandung',12);`,
    },
    validate: (res) => {
      if (!res.success) return { passed: false, feedback: res.error ?? 'Error', stars: 0 };
      const rows = res.sqlRows ?? [];
      const cities = rows.map((r) => String(r.kota)).sort();
      if (JSON.stringify(cities) !== JSON.stringify(['Bandung', 'Jakarta'])) {
        return { passed: false, feedback: 'Hanya Bandung (12) dan Jakarta (14) yang >= 10 kg.', stars: 0 };
      }
      return { passed: true, feedback: 'Kota prioritas pengiriman berhasil disaring!', stars: 3 };
    },
  },

  // TIER 4 - LEVEL 1
  {
    id: 'sql-4-1',
    language: 'sql',
    tier: 4,
    orderInTier: 1,
    title: 'Jadwal Roket Terurut',
    subtitle: 'Subquery / LIMIT & ORDER BY presisi',
    workshopName: 'Bengkel SQL — Query',
    sceneType: 'archive-table',
    storyBrief:
      'Arsip pusat mencatat 5 jadwal roket, tapi ada 2 roket berstatus `"BATAL"`. Ambil 3 jadwal aktif paling awal!',
    missionGoal:
      "Ambil `nama, detik` dari `jadwal_roket` di mana `status = 'AKTIF'`, urutkan `detik ASC`, dan batasi `LIMIT 3`.",
    apiDocs: ['jadwal_roket (id, nama, detik, status)'],
    examples: [{ input: "status = 'AKTIF' ORDER BY detik ASC LIMIT 3", output: '3 roket tercepat' }],
    starterCode: `SELECT nama, detik
FROM jadwal_roket
ORDER BY detik ASC
LIMIT 3;`,
    solutionCode: `SELECT nama, detik
FROM jadwal_roket
WHERE status = 'AKTIF'
ORDER BY detik ASC
LIMIT 3;`,
    hint: "Tambahkan `WHERE status = 'AKTIF'` sebelum `ORDER BY`.",
    maxLinesForBadge: 5,
    stickerId: 'stk-rocket',
    stickerName: 'Stiker Kembang Api',
    sqlSeed: {
      tableName: 'jadwal_roket',
      displayColumns: ['id', 'nama', 'detik', 'status'],
      schemaSql: `CREATE TABLE jadwal_roket (id INTEGER, nama TEXT, detik INTEGER, status TEXT);`,
      seedSql: `INSERT INTO jadwal_roket VALUES (1,'Roket Alpha',2,'BATAL'),(2,'Roket Beta',4,'AKTIF'),(3,'Roket Gamma',7,'AKTIF'),(4,'Roket Delta',10,'AKTIF'),(5,'Roket Epsilon',1,'BATAL');`,
    },
    validate: (res) => {
      if (!res.success) return { passed: false, feedback: res.error ?? 'Error', stars: 0 };
      const names = (res.sqlRows ?? []).map((r) => String(r.nama));
      if (JSON.stringify(names) !== JSON.stringify(['Roket Beta', 'Roket Gamma', 'Roket Delta'])) {
        return { passed: false, feedback: 'Pastikan hanya roket AKTIF yang diambil berurutan!', stars: 0 };
      }
      return { passed: true, feedback: 'Jadwal roket aktif siap diluncurkan!', stars: 3 };
    },
  },

  // TIER 4 - LEVEL 2
  {
    id: 'sql-4-2',
    language: 'sql',
    tier: 4,
    orderInTier: 2,
    title: 'Audit Arsip Duplikat',
    subtitle: 'GROUP BY + HAVING COUNT(*) > 1',
    workshopName: 'Bengkel SQL — Query',
    sceneType: 'archive-table',
    storyBrief:
      'Ada nomor resi pos yang tercatat ganda di arsip! Query harus menemukan `resi` mana saja yang muncul lebih dari 1 kali.',
    missionGoal:
      'Ambil `resi, COUNT(*) AS jumlah` dari `arsip_resi` dengan `GROUP BY resi HAVING COUNT(*) > 1`.',
    apiDocs: ['arsip_resi (id, resi)'],
    examples: [{ input: 'HAVING COUNT(*) > 1', output: 'RESI-77 (2)' }],
    starterCode: `SELECT resi, COUNT(*) AS jumlah
FROM arsip_resi
GROUP BY resi;`,
    solutionCode: `SELECT resi, COUNT(*) AS jumlah
FROM arsip_resi
GROUP BY resi
HAVING COUNT(*) > 1;`,
    hint: 'Tambahkan `HAVING COUNT(*) > 1;` untuk menyaring hanya resi yang ganda.',
    maxLinesForBadge: 4,
    stickerId: 'stk-master',
    stickerName: 'Lencana Inovator',
    sqlSeed: {
      tableName: 'arsip_resi',
      displayColumns: ['id', 'resi'],
      schemaSql: `CREATE TABLE arsip_resi (id INTEGER, resi TEXT);`,
      seedSql: `INSERT INTO arsip_resi VALUES (1,'RESI-10'),(2,'RESI-77'),(3,'RESI-22'),(4,'RESI-77'),(5,'RESI-99');`,
    },
    validate: (res) => {
      if (!res.success) return { passed: false, feedback: res.error ?? 'Error', stars: 0 };
      const rows = res.sqlRows ?? [];
      if (rows.length !== 1 || rows[0].resi !== 'RESI-77') {
        return { passed: false, feedback: 'Hanya RESI-77 yang muncul lebih dari sekali.', stars: 0 };
      }
      return { passed: true, feedback: 'Audit arsip bersih! Duplikat RESI-77 ditemukan.', stars: 3 };
    },
  },
];
