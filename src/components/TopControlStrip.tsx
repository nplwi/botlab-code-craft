import React from 'react';
import { soundEngine } from '../audio/soundEngine';

interface TopControlStripProps {
  totalStars: number;
  maxStars: number;
  unlockedStickersCount: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenStickerBook: () => void;
  onGoHome?: () => void;
  showBackButton?: boolean;
}

export const TopControlStrip: React.FC<TopControlStripProps> = ({
  totalStars,
  maxStars,
  unlockedStickersCount,
  soundEnabled,
  onToggleSound,
  onOpenStickerBook,
  onGoHome,
  showBackButton = false,
}) => {
  return (
    <header className="w-full bg-[#FAF8F5] border-b-2 border-[#1E293B] px-4 py-3 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Brand Stamp & Optional Back */}
        <div className="flex items-center gap-3">
          {showBackButton && onGoHome && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playButtonPop();
                onGoHome();
              }}
              className="tactile-btn bg-white px-3 py-1.5 text-sm font-bold flex items-center gap-1.5"
            >
              <span aria-hidden="true">&larr;</span> Papan Bengkel
            </button>
          )}
          <div
            onClick={onGoHome}
            className={`flex items-center gap-2.5 ${onGoHome ? 'cursor-pointer' : ''}`}
          >
            <div className="bg-[#FFB800] border-2 border-[#1E293B] rounded-[4px] px-2.5 py-1 shadow-[2px_2px_0px_#1E293B] flex items-center gap-2">
              <span className="font-mono font-bold text-xs tracking-wider text-[#1E293B]">
                BOTLAB // CODE &amp; CRAFT
              </span>
            </div>
            <span className="hidden md:inline-block font-mono text-xs text-[#1E293B]/70 border border-[#1E293B]/40 px-1.5 py-0.5 rounded-[2px]">
              REV 2.4 • ID
            </span>
          </div>
        </div>

        {/* Right: Progress, Physical Sound Switch, Sticker Pinboard */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* Progress Counter */}
          <div className="tactile-tag bg-white px-3 py-1.5 flex items-center gap-3 text-xs font-mono font-bold">
            <span className="flex items-center gap-1" title="Total Bintang">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#FFB800" stroke="#1E293B" strokeWidth="2">
                <polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9" />
              </svg>
              {totalStars}/{maxStars}
            </span>
            <span className="text-[#1E293B]/30">|</span>
            <span className="flex items-center gap-1" title="Stiker Terkumpul">
              <span className="inline-block w-2.5 h-2.5 bg-[#22C55E] border border-[#1E293B] rounded-[2px]" />
              {unlockedStickersCount} Stiker
            </span>
          </div>

          {/* Physical Toggle Switch for Sound FX */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            className="tactile-btn bg-white px-2.5 py-1.5 flex items-center gap-2 text-xs font-bold"
            title="Aktif/Nonaktifkan Suara Mekanik"
          >
            <span className="font-mono">SFX</span>
            <span
              className={`relative inline-flex items-center w-9 h-5 border-2 border-[#1E293B] rounded-[3px] transition-colors ${
                soundEnabled ? 'bg-[#22C55E]' : 'bg-[#E2E8F0]'
              }`}
            >
              <span
                className={`inline-block w-3.5 h-3.5 bg-white border border-[#1E293B] rounded-[1px] transition-transform ${
                  soundEnabled ? 'translate-x-4' : 'translate-x-0.5'
                }`}
              />
            </span>
          </button>

          {/* Sticker Pinboard Button */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playButtonPop();
              onOpenStickerBook();
            }}
            className="tactile-btn bg-[#FFB800] px-3.5 py-1.5 text-xs font-extrabold flex items-center gap-1.5"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.2">
              <rect x="4" y="4" width="16" height="16" rx="2" />
              <circle cx="12" cy="12" r="3" fill="#22C55E" />
            </svg>
            Buku Stiker
          </button>
        </div>
      </div>
    </header>
  );
};
