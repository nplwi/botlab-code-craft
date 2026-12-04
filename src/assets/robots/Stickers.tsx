import React from 'react';

export interface StickerDef {
  id: string;
  name: string;
  category: 'fruit' | 'cake' | 'compass' | 'rocket' | 'leaf' | 'book' | 'gear' | 'badge';
  color: string;
}

export const STICKER_CATALOG: StickerDef[] = [
  { id: 'stk-juice', name: 'Stiker Jus Segar', category: 'fruit', color: '#FFB800' },
  { id: 'stk-citrus', name: 'Stiker Jeruk Manis', category: 'fruit', color: '#F97316' },
  { id: 'stk-cake', name: 'Stiker Kue Ceri', category: 'cake', color: '#EF4444' },
  { id: 'stk-belt', name: 'Stiker Konveyor Kue', category: 'cake', color: '#FFB800' },
  { id: 'stk-compass', name: 'Stiker Kurir Taman', category: 'compass', color: '#22C55E' },
  { id: 'stk-map', name: 'Stiker Peta Kota', category: 'compass', color: '#2563EB' },
  { id: 'stk-rocket', name: 'Stiker Kembang Api', category: 'rocket', color: '#F97316' },
  { id: 'stk-star', name: 'Stiker Maestro JS', category: 'badge', color: '#FFB800' },
  { id: 'stk-leaf', name: 'Stiker Rumah Kaca', category: 'leaf', color: '#22C55E' },
  { id: 'stk-thermo', name: 'Stiker Sensor Iklim', category: 'leaf', color: '#2563EB' },
  { id: 'stk-book', name: 'Stiker Arsip Kota', category: 'book', color: '#2563EB' },
  { id: 'stk-mail', name: 'Stiker Pos Pusat', category: 'book', color: '#FFB800' },
  { id: 'stk-gear', name: 'Stiker Roda Gigi', category: 'gear', color: '#F97316' },
  { id: 'stk-clock', name: 'Stiker Jam Raksasa', category: 'gear', color: '#2563EB' },
  { id: 'stk-ringkas', name: 'Lencana Kode Ringkas', category: 'badge', color: '#22C55E' },
  { id: 'stk-master', name: 'Lencana Inovator', category: 'badge', color: '#FFB800' },
];

export function getStickerMeta(stickerId: string): StickerDef {
  return (
    STICKER_CATALOG.find((s) => s.id === stickerId) ?? {
      id: stickerId,
      name: stickerId,
      category: 'badge',
      color: '#FFB800',
    }
  );
}

export const StickerGraphic: React.FC<{
  stickerId: string;
  size?: number;
  className?: string;
}> = ({ stickerId, size = 64, className = '' }) => {
  const meta = getStickerMeta(stickerId);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className={className}
      aria-label={meta.name}
    >
      {/* White Die-cut Papercraft Border + Ink Outline */}
      <rect
        x="8"
        y="8"
        width="64"
        height="64"
        rx="10"
        fill="#FFFFFF"
        stroke="#1E293B"
        strokeWidth="3"
      />
      <rect
        x="13"
        y="13"
        width="54"
        height="54"
        rx="6"
        fill={meta.color}
        fillOpacity="0.22"
        stroke="#1E293B"
        strokeWidth="1.5"
        strokeDasharray="3 2"
      />

      {meta.category === 'fruit' && (
        <g>
          <circle cx="40" cy="44" r="16" fill={meta.color} stroke="#1E293B" strokeWidth="2.5" />
          <path d="M40 28 C40 20, 50 18, 52 24 C46 28, 42 28, 40 28 Z" fill="#22C55E" stroke="#1E293B" strokeWidth="2" />
          <circle cx="34" cy="40" r="3" fill="#FFFFFF" />
        </g>
      )}

      {meta.category === 'cake' && (
        <g>
          <rect x="22" y="38" width="36" height="20" rx="3" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <path d="M22 44 Q31 50 40 44 Q49 50 58 44" fill="none" stroke="#FFB800" strokeWidth="3" />
          <circle cx="40" cy="31" r="6" fill="#EF4444" stroke="#1E293B" strokeWidth="2" />
          <path d="M40 25 Q44 19 48 21" fill="none" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {meta.category === 'compass' && (
        <g>
          <circle cx="40" cy="40" r="18" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
          <polygon points="40,25 45,40 40,37 35,40" fill="#EF4444" stroke="#1E293B" strokeWidth="1.5" />
          <polygon points="40,55 45,40 40,43 35,40" fill={meta.color} stroke="#1E293B" strokeWidth="1.5" />
          <circle cx="40" cy="40" r="2.5" fill="#1E293B" />
        </g>
      )}

      {meta.category === 'rocket' && (
        <g>
          <path d="M40 19 C49 28, 49 46, 46 53 L34 53 C31 46, 31 28, 40 19 Z" fill={meta.color} stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="40" cy="35" r="4.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <polygon points="34,47 26,56 34,54" fill="#FFB800" stroke="#1E293B" strokeWidth="2" />
          <polygon points="46,47 54,56 46,54" fill="#FFB800" stroke="#1E293B" strokeWidth="2" />
        </g>
      )}

      {meta.category === 'leaf' && (
        <g>
          <path d="M25 53 C25 32, 42 22, 56 24 C56 42, 44 55, 25 53 Z" fill={meta.color} stroke="#1E293B" strokeWidth="2.5" />
          <line x1="25" y1="53" x2="48" y2="31" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {meta.category === 'book' && (
        <g>
          <rect x="23" y="24" width="34" height="32" rx="3" fill={meta.color} stroke="#1E293B" strokeWidth="2.5" />
          <rect x="28" y="29" width="24" height="6" rx="1" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.5" />
          <line x1="28" y1="42" x2="50" y2="42" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="28" y1="48" x2="44" y2="48" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {meta.category === 'gear' && (
        <g>
          <circle cx="40" cy="40" r="14" fill={meta.color} stroke="#1E293B" strokeWidth="2.5" />
          <circle cx="40" cy="40" r="6" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
          <rect x="37" y="20" width="6" height="6" fill={meta.color} stroke="#1E293B" strokeWidth="2" />
          <rect x="37" y="54" width="6" height="6" fill={meta.color} stroke="#1E293B" strokeWidth="2" />
          <rect x="20" y="37" width="6" height="6" fill={meta.color} stroke="#1E293B" strokeWidth="2" />
          <rect x="54" y="37" width="6" height="6" fill={meta.color} stroke="#1E293B" strokeWidth="2" />
        </g>
      )}

      {meta.category === 'badge' && (
        <g>
          <polygon
            points="40,20 45,32 58,33 48,42 51,55 40,48 29,55 32,42 22,33 35,32"
            fill={meta.color}
            stroke="#1E293B"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
};
