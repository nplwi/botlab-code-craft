import React from 'react';
import type {
  EngineExecutionResult,
  LevelDefinition,
  LevelItem,
  SimulationStep,
  ValidationOutcome,
} from '../types';
import { RobotMascot, type RobotMood } from '../assets/robots/RobotMascots';

interface SimulationStageProps {
  level: LevelDefinition;
  activeItems: LevelItem[];
  execResult: EngineExecutionResult | null;
  validation: ValidationOutcome | null;
  visibleStepCount: number;
  isPlaying: boolean;
  speed: 1 | 2;
  onChangeSpeed: (s: 1 | 2) => void;
  pyodideProgress: { percent: number; label: string } | null;
  lineCount: number;
  onNextLevel?: () => void;
}

const CONFETTI_PIECES = [
  { left: '10%', color: '#FFB800', delay: '0s', shape: 'rect' },
  { left: '22%', color: '#22C55E', delay: '0.15s', shape: 'tri' },
  { left: '35%', color: '#2563EB', delay: '0.08s', shape: 'rect' },
  { left: '48%', color: '#F97316', delay: '0.22s', shape: 'rect' },
  { left: '62%', color: '#FFB800', delay: '0.05s', shape: 'tri' },
  { left: '75%', color: '#22C55E', delay: '0.18s', shape: 'rect' },
  { left: '88%', color: '#2563EB', delay: '0.12s', shape: 'tri' },
];

export const SimulationStage: React.FC<SimulationStageProps> = ({
  level,
  activeItems,
  execResult,
  validation,
  visibleStepCount,
  isPlaying,
  speed,
  onChangeSpeed,
  pyodideProgress,
  lineCount,
  onNextLevel,
}) => {
  const steps = execResult?.steps ?? [];
  const playedSteps = steps.slice(0, visibleStepCount);
  const playbackFinished = execResult !== null && visibleStepCount >= steps.length && !isPlaying;

  let mood: RobotMood = 'idle';
  if (playbackFinished && validation) {
    mood = validation.passed ? 'happy' : 'confused';
  }

  // Determine current robot grid position for park-grid
  const grid = level.grid;
  let botX = grid?.start.x ?? 0;
  let botY = grid?.start.y ?? 0;
  let botDir = grid?.start.dir ?? 1;
  if (grid) {
    for (const st of playedSteps) {
      if (st.x !== undefined) botX = st.x;
      if (st.y !== undefined) botY = st.y;
      if (st.dir !== undefined) botDir = st.dir;
    }
  }

  return (
    <div className="tactile-card bg-cutting-mat relative overflow-hidden flex flex-col min-h-[460px]">
      {/* Top Centimeter Ruler Ticks */}
      <div className="h-5 bg-[#FAF8F5] border-b-2 border-[#1E293B] flex items-end justify-between px-6 select-none">
        {Array.from({ length: 16 }).map((_, idx) => (
          <div key={idx} className="flex flex-col items-center">
            <span className="font-mono text-[8px] text-[#1E293B]/60 leading-none mb-0.5">
              {idx * 2}
            </span>
            <div className={`w-[1.5px] bg-[#1E293B] ${idx % 2 === 0 ? 'h-2' : 'h-1'}`} />
          </div>
        ))}
      </div>

      {/* Left Centimeter Ruler Strip + Main Stage Content */}
      <div className="flex flex-1 relative">
        <div className="w-5 bg-[#FAF8F5] border-r-2 border-[#1E293B] flex flex-col justify-between py-4 items-end select-none shrink-0">
          {Array.from({ length: 10 }).map((_, idx) => (
            <div key={idx} className="flex items-center">
              <div className={`h-[1.5px] bg-[#1E293B] ${idx % 2 === 0 ? 'w-2.5' : 'w-1.5'}`} />
            </div>
          ))}
        </div>

        {/* Stage Canvas Area */}
        <div className="flex-1 p-4 md:p-5 flex flex-col justify-between relative">
          {/* Stage Top Bar: Scene Label & Speed Controls */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="tactile-tag bg-white px-2.5 py-1 font-mono text-[11px] font-bold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#22C55E] border border-[#1E293B]" />
              SIMULASI // {level.id.toUpperCase()}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[11px] font-bold text-[#1E293B]/70 mr-1">
                KECEPATAN:
              </span>
              {([1, 2] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onChangeSpeed(s)}
                  className={`tactile-btn px-2 py-0.5 font-mono text-xs font-bold ${
                    speed === s ? 'bg-[#FFB800]' : 'bg-white'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>

          {/* Pyodide Tactile Papercraft Loading Bar */}
          {pyodideProgress && (
            <div className="mb-3 bg-white border-2 border-[#1E293B] rounded-[4px] p-3 shadow-[3px_3px_0px_#1E293B]">
              <div className="flex items-center justify-between font-mono text-xs font-bold mb-1.5">
                <span>{pyodideProgress.label}</span>
                <span>{pyodideProgress.percent}%</span>
              </div>
              <div className="w-full h-4 bg-[#FAF8F5] border-2 border-[#1E293B] rounded-[2px] overflow-hidden">
                <div
                  className="h-full bg-[#22C55E] transition-all duration-300"
                  style={{ width: `${pyodideProgress.percent}%` }}
                />
              </div>
            </div>
          )}

          {/* Geometric Paper Confetti on Win */}
          {playbackFinished && validation?.passed && (
            <div className="pointer-events-none absolute inset-0 overflow-hidden z-20">
              {CONFETTI_PIECES.map((c, idx) => (
                <div
                  key={idx}
                  style={{
                    left: c.left,
                    backgroundColor: c.color,
                    animation: `confetti-fall 1.6s ease-in ${c.delay} forwards`,
                  }}
                  className="absolute top-0 w-3.5 h-3.5 border-2 border-[#1E293B] rounded-[2px]"
                />
              ))}
            </div>
          )}

          {/* Scene Renderer */}
          <div className="flex-1 flex flex-col justify-center">
            {level.sceneType === 'fruit-sorter' && (
              <FruitSorterScene items={activeItems} playedSteps={playedSteps} />
            )}
            {level.sceneType === 'cake-conveyor' && (
              <CakeConveyorScene items={activeItems} playedSteps={playedSteps} />
            )}
            {level.sceneType === 'park-grid' && grid && (
              <ParkGridScene
                grid={grid}
                botX={botX}
                botY={botY}
                botDir={botDir}
                language={level.language}
                mood={mood}
              />
            )}
            {level.sceneType === 'firework-launch' && (
              <FireworkScene items={activeItems} playedSteps={playedSteps} />
            )}
            {(level.sceneType === 'greenhouse-gauge' ||
              level.sceneType === 'gear-calibration') && (
              <GaugeCalibrationScene items={activeItems} playedSteps={playedSteps} />
            )}
            {level.sceneType === 'archive-table' && (
              <ArchiveTableScene level={level} execResult={execResult} />
            )}
          </div>

          {/* Bottom Robot Mascot + Speech Bubble Diagnostic / Victory Banner */}
          <div className="mt-4 pt-3 border-t-2 border-dashed border-[#1E293B]/40 flex items-end gap-3">
            <div className="shrink-0">
              <RobotMascot language={level.language} mood={mood} size={74} />
            </div>

            <div className="flex-1 min-w-0">
              {!execResult && (
                <div className="bg-white border-2 border-[#1E293B] rounded-[4px] p-3 text-xs font-medium shadow-[3px_3px_0px_#1E293B]">
                  Siap menguji kodemu! Tekan <strong className="font-extrabold">Jalankan Kode</strong> di panel kanan.
                </div>
              )}

              {execResult && !playbackFinished && (
                <div className="bg-[#FFFBEB] border-2 border-[#1E293B] rounded-[4px] p-3 text-xs font-mono font-bold shadow-[3px_3px_0px_#1E293B]">
                  Menjalankan langkah {visibleStepCount} / {steps.length}...
                </div>
              )}

              {playbackFinished && validation && validation.passed && (
                <div className="bg-[#DCFCE7] border-2 border-[#1E293B] rounded-[4px] p-3 shadow-[3px_3px_0px_#1E293B]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-extrabold text-sm text-[#1E293B]">
                        MISI BERHASIL! (+{validation.stars} Bintang)
                      </div>
                      <p className="text-xs text-[#1E293B]/90 mt-0.5">{validation.feedback}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-1.5 font-mono text-[11px]">
                        <span className="bg-white border border-[#1E293B] px-1.5 py-0.5 rounded-[2px]">
                          Langkah: {steps.length}
                        </span>
                        <span className="bg-white border border-[#1E293B] px-1.5 py-0.5 rounded-[2px]">
                          Baris: {lineCount}
                        </span>
                        {lineCount <= level.maxLinesForBadge && (
                          <span className="bg-[#FFB800] border border-[#1E293B] px-1.5 py-0.5 rounded-[2px] font-bold">
                            LENCANA KODE RINGKAS!
                          </span>
                        )}
                      </div>
                    </div>
                    {onNextLevel && (
                      <button
                        type="button"
                        onClick={onNextLevel}
                        className="tactile-btn bg-[#22C55E] px-3 py-1.5 text-xs font-extrabold shrink-0"
                      >
                        Misi Berikutnya &rarr;
                      </button>
                    )}
                  </div>
                </div>
              )}

              {playbackFinished && validation && !validation.passed && (
                <div className="bg-[#FFEDD5] border-2 border-[#1E293B] rounded-[4px] p-3 shadow-[3px_3px_0px_#1E293B] relative">
                  <div className="font-extrabold text-xs text-[#9A3412] uppercase font-mono">
                    Laporan Robot:
                  </div>
                  <p className="text-xs font-bold text-[#1E293B] mt-0.5">{validation.feedback}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* --- Scene Sub-Visualizers --- */

const FruitSorterScene: React.FC<{ items: LevelItem[]; playedSteps: SimulationStep[] }> = ({
  items,
  playedSteps,
}) => {
  const getDecision = (idx: number) => {
    const found = [...playedSteps].reverse().find((s) => s.action === 'sortir' && s.targetIndex === idx);
    return found?.decision;
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#FEF3C7] border-2 border-[#1E293B] rounded-[4px] p-3">
          <div className="font-mono text-xs font-bold uppercase mb-2">Keranjang Jus</div>
          <div className="flex flex-wrap gap-1.5 min-h-[36px]">
            {items.map((it, idx) =>
              getDecision(idx) === 'juice' ? (
                <span
                  key={it.id}
                  className="bg-[#FFB800] border-2 border-[#1E293B] px-2 py-0.5 rounded-[2px] font-mono text-xs font-bold"
                >
                  {it.label} ({it.value})
                </span>
              ) : null
            )}
          </div>
        </div>

        <div className="bg-[#E2E8F0] border-2 border-[#1E293B] rounded-[4px] p-3">
          <div className="font-mono text-xs font-bold uppercase mb-2">Tong Kompos</div>
          <div className="flex flex-wrap gap-1.5 min-h-[36px]">
            {items.map((it, idx) =>
              getDecision(idx) === 'compost' ? (
                <span
                  key={it.id}
                  className="bg-white border-2 border-[#1E293B] px-2 py-0.5 rounded-[2px] font-mono text-xs font-bold"
                >
                  {it.label} ({it.value})
                </span>
              ) : null
            )}
          </div>
        </div>
      </div>

      {/* Unsorted Belt */}
      <div className="bg-white border-2 border-[#1E293B] rounded-[4px] p-3">
        <div className="font-mono text-[11px] font-bold text-[#1E293B]/70 mb-2">
          ANTRIAN BAN BERJALAN
        </div>
        <div className="flex flex-wrap gap-2">
          {items.map((it, idx) => {
            const dec = getDecision(idx);
            return (
              <div
                key={it.id}
                className={`px-2.5 py-1.5 border-2 border-[#1E293B] rounded-[4px] font-mono text-xs transition-opacity ${
                  dec ? 'opacity-40 bg-[#FAF8F5]' : 'bg-[#FFFBEB] font-bold'
                }`}
              >
                [{idx}] {it.label}: {it.value}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const CakeConveyorScene: React.FC<{ items: LevelItem[]; playedSteps: SimulationStep[] }> = ({
  items,
  playedSteps,
}) => {
  const getCherry = (idx: number) => {
    const found = [...playedSteps].reverse().find((s) => s.action === 'beri_ceri' && s.targetIndex === idx);
    return found?.decision;
  };

  return (
    <div className="bg-white border-2 border-[#1E293B] rounded-[4px] p-4">
      <div className="font-mono text-[11px] font-bold text-[#1E293B]/70 mb-3">
        KONVEYOR KUE ULANG TAHUN
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {items.map((cake, idx) => {
          const dec = getCherry(idx);
          const allergy = cake.tag === 'alergi ceri';
          return (
            <div
              key={cake.id}
              className="border-2 border-[#1E293B] rounded-[4px] p-2.5 bg-[#FAF8F5] flex flex-col items-center text-center relative"
            >
              {/* Cherry indicator */}
              <div className="h-6 flex items-center justify-center">
                {dec === 'cherry' && (
                  <span className="inline-block w-4 h-4 rounded-full bg-[#EF4444] border-2 border-[#1E293B]" title="Diberi Ceri" />
                )}
                {dec === 'skip' && (
                  <span className="font-mono text-[10px] font-bold text-[#22C55E] border border-[#1E293B] bg-[#DCFCE7] px-1 rounded-[2px]">
                    AMAN (SKIP)
                  </span>
                )}
              </div>
              <div className="w-14 h-7 bg-white border-2 border-[#1E293B] rounded-[3px] mt-1 flex items-center justify-center font-mono text-[10px] font-bold">
                #{idx}
              </div>
              <div className="text-xs font-extrabold mt-1.5">{cake.label}</div>
              {allergy && (
                <span className="mt-1 font-mono text-[10px] font-bold bg-[#FFEDD5] border border-[#1E293B] px-1.5 rounded-[2px]">
                  alergi ceri
                </span>
              )}
            </div>
          );
        })}
      </div>
      {/* Belt track */}
      <div className="mt-3 h-3 bg-[#1E293B] rounded-[2px] flex items-center justify-around px-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <span key={i} className="w-2 h-1 bg-[#FFB800]" />
        ))}
      </div>
    </div>
  );
};

const ParkGridScene: React.FC<{
  grid: NonNullable<LevelDefinition['grid']>;
  botX: number;
  botY: number;
  botDir: 0 | 1 | 2 | 3;
  language: LevelDefinition['language'];
  mood: RobotMood;
}> = ({ grid, botX, botY, botDir, language, mood }) => {
  const dirArrows = ['↑', '→', '↓', '←'];
  return (
    <div className="flex flex-col items-center">
      <div
        className="grid gap-1.5 bg-white p-3 border-2 border-[#1E293B] rounded-[6px] shadow-[3px_3px_0px_#1E293B]"
        style={{ gridTemplateColumns: `repeat(${grid.cols}, minmax(48px, 64px))` }}
      >
        {Array.from({ length: grid.rows }).map((_, y) =>
          Array.from({ length: grid.cols }).map((__, x) => {
            const isBot = botX === x && botY === y;
            const isGoal = grid.goal.x === x && grid.goal.y === y;
            const obs = grid.obstacles.find((o) => o.x === x && o.y === y);

            let bg = '#FAF8F5';
            if (isGoal) bg = '#DCFCE7';
            if (obs?.kind === 'puddle') bg = '#DBEAFE';
            if (obs?.kind === 'rock') bg = '#E2E8F0';

            return (
              <div
                key={`${x}-${y}`}
                style={{ backgroundColor: bg }}
                className="aspect-square border-2 border-[#1E293B] rounded-[4px] flex flex-col items-center justify-center relative"
              >
                <span className="absolute top-0.5 left-1 font-mono text-[8px] text-[#1E293B]/45">
                  {x},{y}
                </span>
                {isBot && (
                  <div className="flex flex-col items-center">
                    <RobotMascot language={language} mood={mood} size={34} />
                    <span className="font-mono text-[10px] font-bold leading-none bg-[#FFB800] border border-[#1E293B] px-1 rounded-[2px]">
                      {dirArrows[botDir]}
                    </span>
                  </div>
                )}
                {!isBot && isGoal && (
                  <span className="font-mono text-[10px] font-bold bg-[#22C55E] text-white border border-[#1E293B] px-1.5 py-0.5 rounded-[2px]">
                    TUJUAN
                  </span>
                )}
                {!isBot && obs?.kind === 'puddle' && (
                  <span className="font-mono text-[9px] font-bold text-[#1D4ED8]">AIR</span>
                )}
                {!isBot && obs?.kind === 'rock' && (
                  <span className="font-mono text-[9px] font-bold text-[#334155]">BATU</span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

const FireworkScene: React.FC<{ items: LevelItem[]; playedSteps: SimulationStep[] }> = ({
  items,
  playedSteps,
}) => {
  const getLaunchTime = (idx: number) => {
    const found = [...playedSteps].reverse().find((s) => s.action === 'luncurkan' && s.targetIndex === idx);
    return found?.value;
  };

  return (
    <div className="bg-white border-2 border-[#1E293B] rounded-[4px] p-4">
      <div className="font-mono text-[11px] font-bold text-[#1E293B]/70 mb-3">
        LANDASAN PELUNCURAN ROKET
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {items.map((r, idx) => {
          const t = getLaunchTime(idx);
          const launched = t !== undefined;
          return (
            <div
              key={r.id}
              className={`border-2 border-[#1E293B] rounded-[4px] p-3 flex flex-col items-center text-center transition-all ${
                launched ? 'bg-[#FEF3C7] -translate-y-1' : 'bg-[#FAF8F5]'
              }`}
            >
              <svg width="36" height="36" viewBox="0 0 40 40">
                <polygon
                  points="20,4 28,22 12,22"
                  fill={launched ? '#F97316' : '#CBD5E1'}
                  stroke="#1E293B"
                  strokeWidth="2"
                />
                <rect x="15" y="22" width="10" height="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2" />
              </svg>
              <div className="text-xs font-extrabold mt-1">{r.label}</div>
              <div className="font-mono text-[11px] font-bold mt-1 px-1.5 py-0.5 bg-white border border-[#1E293B] rounded-[2px]">
                {launched ? `t = ${t}s` : 'Siaga'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const GaugeCalibrationScene: React.FC<{ items: LevelItem[]; playedSteps: SimulationStep[] }> = ({
  items,
  playedSteps,
}) => {
  const getVal = (idx: number) => {
    const found = [...playedSteps].reverse().find((s) => s.action === 'proses' && s.targetIndex === idx);
    return found?.value;
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {items.map((it, idx) => {
        const computed = getVal(idx);
        return (
          <div
            key={it.id}
            className="bg-white border-2 border-[#1E293B] rounded-[4px] p-3 flex flex-col justify-between"
          >
            <div className="font-mono text-[11px] font-bold text-[#1E293B]/70">
              [{idx}] {it.label}
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-xs text-[#1E293B]/70">Input: {it.value}</span>
              <span
                className={`font-mono text-sm font-extrabold px-2 py-0.5 border-2 border-[#1E293B] rounded-[2px] ${
                  computed !== undefined ? 'bg-[#DCFCE7]' : 'bg-[#FAF8F5]'
                }`}
              >
                {computed !== undefined ? computed : '--'}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const ArchiveTableScene: React.FC<{
  level: LevelDefinition;
  execResult: EngineExecutionResult | null;
}> = ({ level, execResult }) => {
  const cols = execResult?.sqlColumns ?? [];
  const rows = execResult?.sqlRows ?? [];

  return (
    <div className="bg-white border-2 border-[#1E293B] rounded-[4px] p-3 overflow-x-auto">
      <div className="flex items-center justify-between mb-2">
        <span className="font-mono text-xs font-bold">
          ARSIP TABEL: {level.sqlSeed?.tableName}
        </span>
        {execResult && (
          <span className="font-mono text-[11px] bg-[#DBEAFE] border border-[#1E293B] px-1.5 py-0.5 rounded-[2px]">
            {rows.length} baris hasil
          </span>
        )}
      </div>

      {rows.length > 0 ? (
        <table className="w-full text-left border-collapse font-mono text-xs">
          <thead>
            <tr className="bg-[#F0F7FF]">
              {cols.map((c) => (
                <th key={c} className="border-2 border-[#1E293B] px-2 py-1 font-bold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, rIdx) => (
              <tr key={rIdx} className="odd:bg-white even:bg-[#FAF8F5]">
                {cols.map((c) => (
                  <td key={c} className="border-2 border-[#1E293B] px-2 py-1">
                    {String(r[c] ?? '')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="text-xs text-[#1E293B]/70 font-mono py-4 text-center">
          {execResult
            ? 'Kueri tidak mengembalikan baris data.'
            : 'Jalankan kueri SQL untuk melihat hasil arsip di sini.'}
        </div>
      )}
    </div>
  );
};
