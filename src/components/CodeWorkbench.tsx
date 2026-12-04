import React, { useEffect, useMemo, useRef, useState } from 'react';
import type {
  EngineExecutionResult,
  LevelDefinition,
  LevelItem,
  SaveState,
  ValidationOutcome,
} from '../types';
import { countMeaningfulLines, getLevelsByLanguage } from '../levels';
import { runJavaScript } from '../engines/jsEngine';
import { initPyodide, isPyodideReady, runPython } from '../engines/pythonEngine';
import { runSql } from '../engines/sqlEngine';
import { runC } from '../engines/cEngine';
import { soundEngine } from '../audio/soundEngine';
import { SimulationStage } from './SimulationStage';

interface CodeWorkbenchProps {
  level: LevelDefinition;
  saveState: SaveState;
  onRecordWin: (levelId: string, stars: number, lines: number, stickerId: string, efficiencyBadge: boolean) => void;
  onSelectLevel: (level: LevelDefinition) => void;
}

export const CodeWorkbench: React.FC<CodeWorkbenchProps> = ({
  level,
  saveState,
  onRecordWin,
  onSelectLevel,
}) => {
  const [code, setCode] = useState(level.starterCode);
  const [showHint, setShowHint] = useState(false);
  const [sandboxMode, setSandboxMode] = useState(false);
  const [sandboxItems, setSandboxItems] = useState<LevelItem[] | undefined>(undefined);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [isRunning, setIsRunning] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [execResult, setExecResult] = useState<EngineExecutionResult | null>(null);
  const [validation, setValidation] = useState<ValidationOutcome | null>(null);
  const [visibleStepCount, setVisibleStepCount] = useState(0);
  const [pyodideProgress, setPyodideProgress] = useState<{ percent: number; label: string } | null>(null);

  const timerRef = useRef<number | null>(null);

  // Reset editor when level changes
  useEffect(() => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setCode(level.starterCode);
    setShowHint(false);
    setSandboxMode(false);
    setSandboxItems(undefined);
    setExecResult(null);
    setValidation(null);
    setVisibleStepCount(0);
    setIsPlaying(false);
    setIsRunning(false);

    if (level.language === 'python' && !isPyodideReady()) {
      setPyodideProgress({ percent: 5, label: 'Mempersiapkan mesin Python...' });
      initPyodide((percent, label) => {
        setPyodideProgress({ percent, label });
        if (percent >= 100) {
          setTimeout(() => setPyodideProgress(null), 500);
        }
      }).catch(() => {
        setPyodideProgress(null);
      });
    } else {
      setPyodideProgress(null);
    }
  }, [level.id, level.language, level.starterCode]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const activeItems = useMemo(
    () => (sandboxMode && sandboxItems ? sandboxItems : level.items ?? []),
    [sandboxMode, sandboxItems, level.items]
  );

  // Tier sandbox unlock: unlocked if at least one level in this language & tier is completed
  const tierUnlocked = useMemo(() => {
    const sameTier = getLevelsByLanguage(level.language).filter((l) => l.tier === level.tier);
    return sameTier.some((l) => saveState.progress[l.id]?.completed);
  }, [level.language, level.tier, saveState.progress]);

  const lineCount = useMemo(
    () => countMeaningfulLines(code, level.language),
    [code, level.language]
  );

  const nextLevel = useMemo(() => {
    const list = getLevelsByLanguage(level.language);
    const idx = list.findIndex((l) => l.id === level.id);
    return idx >= 0 && idx + 1 < list.length ? list[idx + 1] : undefined;
  }, [level.id, level.language]);

  const handleToggleSandbox = () => {
    soundEngine.playButtonPop();
    if (!sandboxMode && level.generateSandboxItems) {
      setSandboxItems(level.generateSandboxItems());
      setSandboxMode(true);
    } else {
      setSandboxMode(false);
      setSandboxItems(undefined);
    }
    setExecResult(null);
    setValidation(null);
    setVisibleStepCount(0);
  };

  const handleReset = () => {
    soundEngine.playButtonPop();
    if (timerRef.current) window.clearInterval(timerRef.current);
    setCode(level.starterCode);
    setExecResult(null);
    setValidation(null);
    setVisibleStepCount(0);
    setIsPlaying(false);
  };

  const handleRun = async () => {
    soundEngine.playButtonPop();
    if (timerRef.current) window.clearInterval(timerRef.current);
    setIsRunning(true);
    setIsPlaying(false);
    setVisibleStepCount(0);
    setValidation(null);

    const startPos = level.grid?.start ?? { x: 0, y: 0, dir: 1 as const };
    let res: EngineExecutionResult;

    if (level.language === 'javascript') {
      res = await runJavaScript(code, activeItems, startPos);
    } else if (level.language === 'python') {
      res = await runPython(code, activeItems, startPos, (percent, label) => {
        setPyodideProgress({ percent, label });
        if (percent >= 100) setTimeout(() => setPyodideProgress(null), 400);
      });
    } else if (level.language === 'sql') {
      res = await runSql(code, level.sqlSeed!);
    } else {
      res = runC(code, activeItems, startPos);
    }

    const outcome = level.validate(res, sandboxMode ? activeItems : undefined);
    setExecResult(res);
    setValidation(outcome);
    setIsRunning(false);

    if (res.steps.length === 0) {
      setVisibleStepCount(0);
      if (outcome.passed) {
        soundEngine.playVictoryMarimba();
        onRecordWin(
          level.id,
          outcome.stars,
          lineCount,
          level.stickerId,
          lineCount <= level.maxLinesForBadge
        );
      } else {
        soundEngine.playErrorTap();
      }
      return;
    }

    // Step-by-step playback
    setIsPlaying(true);
    let current = 0;
    const intervalMs = speed === 2 ? 150 : 320;

    timerRef.current = window.setInterval(() => {
      current += 1;
      setVisibleStepCount(current);
      soundEngine.playStepTick(current);

      if (current >= res.steps.length) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        setIsPlaying(false);
        if (outcome.passed) {
          soundEngine.playVictoryMarimba();
          onRecordWin(
            level.id,
            outcome.stars,
            lineCount,
            level.stickerId,
            lineCount <= level.maxLinesForBadge
          );
        } else {
          soundEngine.playErrorTap();
        }
      }
    }, intervalMs);
  };

  const editorLines = code.split('\n');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = code.substring(0, start) + '  ' + code.substring(end);
      setCode(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
    soundEngine.playKeyClick();
  };

  return (
    <main className="max-w-7xl mx-auto px-4 py-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT PANEL: Blueprint Simulation Stage */}
        <div className="lg:col-span-6">
          <SimulationStage
            level={level}
            activeItems={activeItems}
            execResult={execResult}
            validation={validation}
            visibleStepCount={visibleStepCount}
            isPlaying={isPlaying}
            speed={speed}
            onChangeSpeed={setSpeed}
            pyodideProgress={pyodideProgress}
            lineCount={lineCount}
            onNextLevel={
              nextLevel
                ? () => {
                    soundEngine.playButtonPop();
                    onSelectLevel(nextLevel);
                  }
                : undefined
            }
          />
        </div>

        {/* RIGHT PANEL: Kartu Misi + Tactile Code Editor & Control Deck */}
        <div className="lg:col-span-6 space-y-4">
          {/* Kartu Misi (Physical Mission Spec Sheet) */}
          <section className="tactile-card bg-white p-4 relative">
            <span className="absolute top-1.5 left-2 font-mono text-xs text-[#1E293B]/40">+</span>
            <span className="absolute top-1.5 right-2 font-mono text-xs text-[#1E293B]/40">+</span>

            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="font-mono text-[11px] font-bold uppercase bg-[#FAF8F5] border border-[#1E293B] px-2 py-0.5 rounded-[2px]">
                KARTU MISI // {level.workshopName}
              </div>
              <div className="font-mono text-[11px] font-bold text-[#1E293B]/75">
                Target Ringkas: &le; {level.maxLinesForBadge} baris
              </div>
            </div>

            <h1 className="text-lg font-extrabold text-[#1E293B]">{level.title}</h1>
            <p className="text-xs text-[#1E293B]/85 mt-1">{level.storyBrief}</p>

            <div className="tear-line my-3" />

            <div className="bg-[#FAF8F5] border-2 border-[#1E293B] rounded-[4px] p-2.5 text-xs">
              <span className="font-extrabold">Tugas: </span>
              {level.missionGoal}
            </div>

            <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="bg-[#F0F7FF] border border-[#1E293B] rounded-[2px] p-2 font-mono text-[11px]">
                <div className="font-bold mb-1">API Bengkel:</div>
                {level.apiDocs.map((doc, i) => (
                  <div key={i} className="truncate" title={doc}>
                    • {doc}
                  </div>
                ))}
              </div>
              <div className="bg-[#FAF8F5] border border-[#1E293B] rounded-[2px] p-2 font-mono text-[11px]">
                <div className="font-bold mb-1">Contoh I/O:</div>
                {level.examples.map((ex, i) => (
                  <div key={i} className="truncate" title={`${ex.input} -> ${ex.output}`}>
                    {ex.input} &rarr; <strong>{ex.output}</strong>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Tactile Light-Mode Code Editor */}
          <section className="tactile-card bg-white overflow-hidden">
            <div className="bg-[#FAF8F5] border-b-2 border-[#1E293B] px-3 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2 font-mono text-xs font-bold">
                <span className="px-1.5 py-0.5 bg-[#1E293B] text-white rounded-[2px] uppercase text-[10px]">
                  {level.language}
                </span>
                <span>editor_kode.{level.language === 'python' ? 'py' : level.language === 'javascript' ? 'js' : level.language}</span>
              </div>
              <span className="font-mono text-[11px] text-[#1E293B]/75">
                {lineCount} baris aktif
              </span>
            </div>

            <div className="flex bg-white min-h-[210px] max-h-[300px] overflow-auto">
              {/* Line Number Gutter */}
              <div
                aria-hidden="true"
                className="bg-[#FAF8F5] border-r-2 border-[#1E293B] py-3 px-2.5 text-right font-mono text-xs text-[#1E293B]/50 select-none leading-6 shrink-0"
              >
                {editorLines.map((_, idx) => (
                  <div key={idx}>{idx + 1}</div>
                ))}
              </div>

              {/* Monospace Code Input */}
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={handleKeyDown}
                spellCheck={false}
                aria-label="Editor Kode"
                className="code-editor flex-1 p-3 font-mono text-xs leading-6 text-[#1E293B] bg-white focus:outline-none resize-none min-w-0"
                rows={Math.max(8, editorLines.length + 1)}
              />
            </div>

            {/* Optional Hint Drawer */}
            {showHint && (
              <div className="bg-[#FFFBEB] border-t-2 border-[#1E293B] px-3 py-2.5 text-xs">
                <span className="font-mono font-bold uppercase mr-1.5">[PETUNJUK]:</span>
                {level.hint}
              </div>
            )}

            {/* Console Output Drawer */}
            {execResult && execResult.logs.length > 0 && (
              <div className="bg-[#FAF8F5] border-t-2 border-[#1E293B] px-3 py-2 font-mono text-[11px] max-h-24 overflow-y-auto">
                <div className="font-bold text-[#1E293B]/70 mb-0.5">LOG KONSOL:</div>
                {execResult.logs.map((l, i) => (
                  <div key={i}>&gt; {l}</div>
                ))}
              </div>
            )}

            {/* Bottom Hardware Control Deck */}
            <div className="bg-[#FAF8F5] border-t-2 border-[#1E293B] p-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={isRunning || isPlaying}
                  onClick={handleRun}
                  className="tactile-btn bg-[#22C55E] px-4 py-2 text-xs font-extrabold flex items-center gap-1.5"
                >
                  <span aria-hidden="true">&#9654;</span>
                  {isRunning ? 'Memproses...' : isPlaying ? 'Berjalan...' : 'Jalankan Kode'}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="tactile-btn bg-[#FAF8F5] px-3 py-2 text-xs font-bold"
                >
                  Reset
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playButtonPop();
                    setShowHint((v) => !v);
                  }}
                  className="tactile-btn bg-[#FFB800] px-3 py-2 text-xs font-bold"
                >
                  {showHint ? 'Tutup Petunjuk' : 'Petunjuk'}
                </button>
              </div>

              {/* Sandbox Mode Toggle */}
              {level.generateSandboxItems && (
                <button
                  type="button"
                  disabled={!tierUnlocked}
                  onClick={handleToggleSandbox}
                  title={
                    tierUnlocked
                      ? 'Uji kode dengan data acak'
                      : 'Selesaikan 1 misi di tingkat ini untuk membuka Kotak Pasir'
                  }
                  className={`tactile-btn px-3 py-2 text-xs font-bold ${
                    sandboxMode ? 'bg-[#2563EB] text-white' : 'bg-white'
                  }`}
                >
                  {sandboxMode ? 'Kotak Pasir: AKTIF' : tierUnlocked ? 'Kotak Pasir' : 'Kotak Pasir (Terkunci)'}
                </button>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};
