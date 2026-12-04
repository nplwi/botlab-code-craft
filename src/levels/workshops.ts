import type { TierNumber, WorkshopMeta } from '../types';

export const WORKSHOPS: WorkshopMeta[] = [
  {
    id: 'javascript',
    name: 'Bengkel JavaScript',
    robotName: 'Sparky',
    robotNickname: 'Si Gesit',
    domain: 'Taman Pintar & Kafe Otomatis',
    accentColor: '#FFB800',
    folderColor: '#FEF3C7',
    difficultyLabel: 'Pemula - Mahir',
    difficultyMeter: 2,
    description:
      'Bantu Sparky menyortir buah segar, menghias kue di konveyor, hingga menavigasi taman kota dengan JavaScript.',
  },
  {
    id: 'python',
    name: 'Bengkel Python',
    robotName: 'Pip',
    robotNickname: 'Si Analis',
    domain: 'Rumah Kaca & Observatorium Cuaca',
    accentColor: '#22C55E',
    folderColor: '#DCFCE7',
    difficultyLabel: 'Pemula - Mahir',
    difficultyMeter: 2,
    description:
      'Dampingi Pip memantau sensor kelembapan, menyaring data botani, dan menghitung jadwal peluncuran roket cuaca.',
  },
  {
    id: 'sql',
    name: 'Bengkel SQL',
    robotName: 'Query',
    robotNickname: 'Si Detektif Arsip',
    domain: 'Perpustakaan Kota & Kantor Pos Pusat',
    accentColor: '#2563EB',
    folderColor: '#DBEAFE',
    difficultyLabel: 'Menengah',
    difficultyMeter: 3,
    description:
      'Temani Query menelusuri ribuan arsip buku, melacak paket pos kilat, dan menyusun laporan relasional dengan SQL.',
  },
  {
    id: 'c',
    name: 'Bengkel C',
    robotName: 'Cog',
    robotNickname: 'Si Mekanik Presisi',
    domain: 'Menara Jam Raksasa & Kalibrasi Roket Mikro',
    accentColor: '#F97316',
    folderColor: '#FFEDD5',
    difficultyLabel: 'Presisi Tinggi',
    difficultyMeter: 4,
    description:
      'Kendalikan roda gigi, array sensor 2D, dan timer roket milik Cog dengan bahasa C yang cepat dan presisi.',
  },
];

export const TIER_NAMES: Record<TierNumber, { title: string; subtitle: string }> = {
  1: {
    title: 'Tingkat 1: Magang Bengkel',
    subtitle: 'Variabel, aritmetika, & percabangan',
  },
  2: {
    title: 'Tingkat 2: Teknisi Terampil',
    subtitle: 'Perulangan, array/list, & penyaringan pola',
  },
  3: {
    title: 'Tingkat 3: Kepala Insinyur',
    subtitle: 'Peta/kamus, antrean, & navigasi grid 2D',
  },
  4: {
    title: 'Tingkat 4: Maestro Inovasi',
    subtitle: 'Efisiensi langkah, kasus tepi, & batas baris kode',
  },
};
