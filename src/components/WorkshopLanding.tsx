import React, { useState } from 'react';
import type { LanguageId, LevelDefinition, SaveState, TierNumber } from '../types';
import { TIER_NAMES, WORKSHOPS, getLevelsByLanguage } from '../levels';
import { RobotMascot } from '../assets/robots/RobotMascots';
import { soundEngine } from '../audio/soundEngine';

interface WorkshopLandingProps {
  saveState: SaveState;
  onSelectLevel: (level: LevelDefinition) => void;
}

export const WorkshopLanding: React.FC<WorkshopLandingProps> = ({
  saveState,
  onSelectLevel,
}) => {
  const [activeLang, setActiveLang] = useState<LanguageId>('javascript');
  const activeWorkshop = WORKSHOPS.find((w) => w.id === activeLang) ?? WORKSHOPS[0];
  const levels = getLevelsByLanguage(activeLang);

  return (
    <main className="max-w-7xl mx-auto px-4 py-6 space-y-8">
      {/* Drafting Table Hero Header */}
      <section className="tactile-card p-5 md:p-6 relative bg-white">
        {/* Corner Screw-Head Rivets */}
        <span className="absolute top-2 left-2 font-mono text-xs text-[#1E293B]/45 select-none">+</span>
        <span className="absolute top-2 right-2 font-mono text-xs text-[#1E293B]/45 select-none">+</span>
        <span className="absolute bottom-2 left-2 font-mono text-xs text-[#1E293B]/45 select-none">+</span>
        <span className="absolute bottom-2 right-2 font-mono text-xs text-[#1E293B]/45 select-none">+</span>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-block font-mono text-[11px] font-bold uppercase tracking-wider bg-[#F0F7FF] border-2 border-[#1E293B] px-2 py-0.5 rounded-[2px] mb-2">
              PAPAN PILIH BENGKEL • 4 BAHASA • 32 MISI
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#1E293B]">
              Selamat Datang di Bengkel BotLab!
            </h1>
            <p className="text-sm md:text-base text-[#1E293B]/80 mt-1 max-w-2xl">
              Pilih map bengkel di bawah ini, perbaiki logika robot dengan kode nyata di browser, dan kumpulkan stiker papercraft untuk papan kerjamu.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-[#FAF8F5] border-2 border-[#1E293B] rounded-[4px] px-3.5 py-2.5 shrink-0">
            <RobotMascot language={activeLang} size={52} />
            <div className="font-mono text-xs">
              <div className="font-bold">Partner Aktif:</div>
              <div className="text-[#1E293B]/80">
                {activeWorkshop.robotName} ({activeWorkshop.robotNickname})
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Specialist Workshop Folders */}
      <section aria-label="Daftar Bengkel Spesialis">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {WORKSHOPS.map((ws) => {
            const wsLevels = getLevelsByLanguage(ws.id);
            const completedCount = wsLevels.filter(
              (l) => saveState.progress[l.id]?.completed
            ).length;
            const isSelected = ws.id === activeLang;

            return (
              <div key={ws.id} className="flex flex-col">
                {/* Physical Folder Tab */}
                <div className="flex items-end pl-2">
                  <div
                    className={`px-3 py-1 text-[11px] font-mono font-bold uppercase border-2 border-b-0 border-[#1E293B] rounded-t-[4px] ${
                      isSelected ? 'bg-[#1E293B] text-white' : 'bg-[#FAF8F5] text-[#1E293B]'
                    }`}
                  >
                    {ws.id.toUpperCase()}
                  </div>
                </div>

                {/* Folder Body */}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playButtonPop();
                    setActiveLang(ws.id);
                  }}
                  style={{ backgroundColor: isSelected ? ws.folderColor : '#FFFFFF' }}
                  className={`text-left p-4 border-2 border-[#1E293B] rounded-[6px] rounded-tl-none transition-transform cursor-pointer relative ${
                    isSelected
                      ? 'shadow-[5px_5px_0px_#1E293B] -translate-y-0.5'
                      : 'shadow-[3px_3px_0px_#1E293B] hover:-translate-y-0.5'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-extrabold text-base text-[#1E293B]">{ws.name}</h2>
                      <p className="text-xs font-bold text-[#1E293B]/75">
                        {ws.robotName} — {ws.robotNickname}
                      </p>
                    </div>
                    <RobotMascot language={ws.id} size={58} />
                  </div>

                  <p className="text-xs text-[#1E293B]/80 mt-2 line-clamp-2 min-h-[32px]">
                    {ws.domain}
                  </p>

                  {/* Difficulty Meter & Progress */}
                  <div className="mt-3 pt-2.5 border-t-2 border-dashed border-[#1E293B]/30 flex items-center justify-between text-[11px] font-mono">
                    <div className="flex items-center gap-1" title={`Tingkat: ${ws.difficultyLabel}`}>
                      <span className="font-bold mr-1">LVL</span>
                      {[1, 2, 3, 4].map((dot) => (
                        <span
                          key={dot}
                          className="w-2.5 h-2.5 border border-[#1E293B] rounded-[1px]"
                          style={{
                            backgroundColor:
                              dot <= ws.difficultyMeter ? ws.accentColor : '#FAF8F5',
                          }}
                        />
                      ))}
                    </div>
                    <span className="font-bold">
                      {completedCount}/{wsLevels.length} Selesai
                    </span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Active Workshop Career Progression Tiers */}
      <section className="tactile-card p-5 md:p-6 bg-white relative">
        <span className="absolute top-2 left-2 font-mono text-xs text-[#1E293B]/45 select-none">+</span>
        <span className="absolute top-2 right-2 font-mono text-xs text-[#1E293B]/45 select-none">+</span>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b-2 border-dashed border-[#1E293B]">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="w-3.5 h-3.5 border-2 border-[#1E293B] rounded-[2px] inline-block"
                style={{ backgroundColor: activeWorkshop.accentColor }}
              />
              <h2 className="text-xl font-extrabold">{activeWorkshop.name}</h2>
            </div>
            <p className="text-sm text-[#1E293B]/80 mt-0.5">{activeWorkshop.description}</p>
          </div>
          <div className="font-mono text-xs bg-[#F0F7FF] border-2 border-[#1E293B] px-3 py-1.5 rounded-[4px] shrink-0">
            Pilih Misi untuk Memulai
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
          {([1, 2, 3, 4] as TierNumber[]).map((tier) => {
            const tierMeta = TIER_NAMES[tier];
            const tierLevels = levels.filter((l) => l.tier === tier);

            return (
              <div
                key={tier}
                className="bg-[#FAF8F5] border-2 border-[#1E293B] rounded-[6px] p-4 flex flex-col gap-3"
              >
                <div>
                  <div className="font-mono text-[11px] font-bold uppercase text-[#1E293B]/70">
                    {tierMeta.title}
                  </div>
                  <div className="text-xs font-semibold text-[#1E293B]/80">
                    {tierMeta.subtitle}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {tierLevels.map((lvl) => {
                    const prog = saveState.progress[lvl.id];
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => {
                          soundEngine.playButtonPop();
                          onSelectLevel(lvl);
                        }}
                        className="tactile-btn w-full bg-white p-3 text-left flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 bg-[#F0F7FF] border border-[#1E293B] rounded-[2px]">
                              {tier}.{lvl.orderInTier}
                            </span>
                            <span className="font-extrabold text-sm truncate">
                              {lvl.title}
                            </span>
                            {lvl.isSignature && (
                              <span className="font-mono text-[10px] font-bold bg-[#FFB800] border border-[#1E293B] px-1.5 py-0.5 rounded-[2px]">
                                MISI UTAMA
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#1E293B]/75 mt-1 truncate">
                            {lvl.subtitle}
                          </p>
                        </div>

                        <div className="flex flex-col items-end shrink-0 gap-1">
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3].map((s) => (
                              <svg
                                key={s}
                                width="13"
                                height="13"
                                viewBox="0 0 24 24"
                                fill={prog && prog.stars >= s ? '#FFB800' : '#E2E8F0'}
                                stroke="#1E293B"
                                strokeWidth="2"
                              >
                                <polygon points="12,2 15,9 22,9 17,14 19,21 12,17 5,21 7,14 2,9 9,9" />
                              </svg>
                            ))}
                          </div>
                          {prog?.efficiencyBadge && (
                            <span className="font-mono text-[10px] font-bold text-[#15803D] bg-[#DCFCE7] border border-[#1E293B] px-1 rounded-[2px]">
                              RINGKAS
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
};
