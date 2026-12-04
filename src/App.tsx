import React, { useEffect, useMemo, useState } from 'react';
import type { LevelDefinition, PlacedSticker, SaveState } from './types';
import { ALL_LEVELS } from './levels';
import { loadSaveState, persistSaveState } from './storage/saveState';
import { soundEngine } from './audio/soundEngine';
import { TopControlStrip } from './components/TopControlStrip';
import { WorkshopLanding } from './components/WorkshopLanding';
import { CodeWorkbench } from './components/CodeWorkbench';
import { StickerBook } from './components/StickerBook';

export const App: React.FC = () => {
  const [saveState, setSaveState] = useState<SaveState>(() => loadSaveState());
  const [activeLevel, setActiveLevel] = useState<LevelDefinition | null>(null);
  const [showStickerBook, setShowStickerBook] = useState(false);

  useEffect(() => {
    soundEngine.setEnabled(saveState.soundEnabled);
    persistSaveState(saveState);
  }, [saveState]);

  const totalStars = useMemo(
    () =>
      Object.values(saveState.progress).reduce((sum, p) => sum + (p.stars ?? 0), 0),
    [saveState.progress]
  );

  const maxStars = ALL_LEVELS.length * 3;

  const handleToggleSound = () => {
    const next = !saveState.soundEnabled;
    soundEngine.setEnabled(next);
    if (next) soundEngine.playButtonPop();
    setSaveState((prev) => ({ ...prev, soundEnabled: next }));
  };

  const handleRecordWin = (
    levelId: string,
    stars: number,
    lines: number,
    stickerId: string,
    efficiencyBadge: boolean
  ) => {
    setSaveState((prev) => {
      const existing = prev.progress[levelId];
      const nextProgress = {
        ...prev.progress,
        [levelId]: {
          completed: true,
          stars: Math.max(existing?.stars ?? 0, stars),
          bestLines: existing ? Math.min(existing.bestLines, lines) : lines,
          efficiencyBadge: Boolean(existing?.efficiencyBadge || efficiencyBadge),
        },
      };

      const nextStickers = new Set(prev.unlockedStickers);
      nextStickers.add(stickerId);
      if (efficiencyBadge) {
        nextStickers.add('stk-ringkas');
      }

      return {
        ...prev,
        progress: nextProgress,
        unlockedStickers: Array.from(nextStickers),
      };
    });
  };

  const handleUpdatePlacedStickers = (next: PlacedSticker[]) => {
    setSaveState((prev) => ({ ...prev, placedStickers: next }));
  };

  return (
    <div className="min-h-screen bg-drafting-paper flex flex-col">
      <TopControlStrip
        totalStars={totalStars}
        maxStars={maxStars}
        unlockedStickersCount={saveState.unlockedStickers.length}
        soundEnabled={saveState.soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenStickerBook={() => setShowStickerBook(true)}
        onGoHome={() => setActiveLevel(null)}
        showBackButton={activeLevel !== null}
      />

      <div className="flex-1">
        {activeLevel ? (
          <CodeWorkbench
            level={activeLevel}
            saveState={saveState}
            onRecordWin={handleRecordWin}
            onSelectLevel={(lvl) => setActiveLevel(lvl)}
          />
        ) : (
          <WorkshopLanding
            saveState={saveState}
            onSelectLevel={(lvl) => setActiveLevel(lvl)}
          />
        )}
      </div>

      {showStickerBook && (
        <StickerBook
          unlockedStickers={saveState.unlockedStickers}
          placedStickers={saveState.placedStickers}
          onUpdatePlaced={handleUpdatePlacedStickers}
          onClose={() => setShowStickerBook(false)}
        />
      )}
    </div>
  );
};

export default App;
