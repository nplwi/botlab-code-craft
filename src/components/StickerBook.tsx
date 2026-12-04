import React, { useRef, useState } from 'react';
import type { PlacedSticker } from '../types';
import { STICKER_CATALOG, StickerGraphic } from '../assets/robots/Stickers';
import { soundEngine } from '../audio/soundEngine';

interface StickerBookProps {
  unlockedStickers: string[];
  placedStickers: PlacedSticker[];
  onUpdatePlaced: (next: PlacedSticker[]) => void;
  onClose: () => void;
}

export const StickerBook: React.FC<StickerBookProps> = ({
  unlockedStickers,
  placedStickers,
  onUpdatePlaced,
  onClose,
}) => {
  const boardRef = useRef<HTMLDivElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const addStickerToBoard = (stickerId: string) => {
    soundEngine.playButtonPop();
    const newItem: PlacedSticker = {
      instanceId: `${stickerId}-${Date.now()}`,
      stickerId,
      x: 40 + ((placedStickers.length * 48) % 240),
      y: 40 + ((placedStickers.length * 36) % 180),
      rotation: ((placedStickers.length % 5) - 2) * 4,
    };
    onUpdatePlaced([...placedStickers, newItem]);
  };

  const removePlaced = (instanceId: string) => {
    soundEngine.playButtonPop();
    onUpdatePlaced(placedStickers.filter((p) => p.instanceId !== instanceId));
  };

  const handlePointerDown = (instanceId: string) => {
    setDraggingId(instanceId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingId || !boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const x = Math.max(8, Math.min(rect.width - 72, e.clientX - rect.left - 32));
    const y = Math.max(8, Math.min(rect.height - 72, e.clientY - rect.top - 32));
    onUpdatePlaced(
      placedStickers.map((p) => (p.instanceId === draggingId ? { ...p, x, y } : p))
    );
  };

  const handlePointerUp = () => {
    setDraggingId(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1E293B]/60 flex items-center justify-center p-4">
      <div className="tactile-card bg-[#FAF8F5] w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b-2 border-[#1E293B] px-5 py-3.5 flex items-center justify-between">
          <div>
            <div className="font-mono text-[11px] font-bold uppercase text-[#1E293B]/70">
              KOLEKSI PAPERCRAFT // LOCALSTORAGE
            </div>
            <h2 className="text-lg font-extrabold">Buku Stiker &amp; Papan Kerja Pribadi</h2>
          </div>
          <div className="flex items-center gap-2">
            {placedStickers.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playButtonPop();
                  onUpdatePlaced([]);
                }}
                className="tactile-btn bg-white px-3 py-1.5 text-xs font-bold"
              >
                Bersihkan Papan
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonPop();
                onClose();
              }}
              className="tactile-btn bg-[#FFB800] px-3.5 py-1.5 text-xs font-extrabold"
            >
              Tutup
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 overflow-hidden">
          {/* Left Tray: Unlocked Stickers */}
          <div className="border-b-2 md:border-b-0 md:border-r-2 border-[#1E293B] p-4 overflow-y-auto bg-white">
            <h3 className="font-mono text-xs font-bold uppercase mb-3">
              Stiker Terbuka ({unlockedStickers.length}/{STICKER_CATALOG.length})
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {STICKER_CATALOG.map((stk) => {
                const unlocked = unlockedStickers.includes(stk.id);
                return (
                  <button
                    key={stk.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => addStickerToBoard(stk.id)}
                    className={`tactile-btn p-2 flex flex-col items-center text-center ${
                      unlocked ? 'bg-[#FAF8F5]' : 'bg-[#E2E8F0] opacity-50'
                    }`}
                  >
                    <StickerGraphic stickerId={stk.id} size={48} />
                    <span className="font-mono text-[10px] font-bold mt-1 leading-tight">
                      {unlocked ? stk.name : 'Terkunci'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Papan Kerja Pribadi */}
          <div className="md:col-span-2 p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs font-bold">
                PAPAN KERJA PRIBADI (Seret &amp; atur stiker sesukamu, klik kanan/ganda untuk hapus)
              </span>
            </div>
            <div
              ref={boardRef}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="flex-1 min-h-[320px] bg-cutting-mat border-2 border-[#1E293B] rounded-[6px] relative overflow-hidden select-none touch-none"
            >
              {placedStickers.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center text-center p-6 pointer-events-none">
                  <div className="bg-white/90 border-2 border-dashed border-[#1E293B] rounded-[4px] px-4 py-3 font-mono text-xs">
                    Klik stiker yang sudah terbuka di panel kiri untuk menempelkannya di papan kerja!
                  </div>
                </div>
              )}

              {placedStickers.map((p) => (
                <div
                  key={p.instanceId}
                  onPointerDown={() => handlePointerDown(p.instanceId)}
                  onDoubleClick={() => removePlaced(p.instanceId)}
                  style={{
                    left: p.x,
                    top: p.y,
                    transform: `rotate(${p.rotation}deg)`,
                  }}
                  className="absolute cursor-grab active:cursor-grabbing hover:scale-105 transition-transform"
                  title="Seret untuk memindahkan, klik ganda untuk melepas"
                >
                  <StickerGraphic stickerId={p.stickerId} size={68} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
