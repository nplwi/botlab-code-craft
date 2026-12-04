import type { SaveState } from '../types';

const STORAGE_KEY = 'botlab_code_craft_save_v1';

const DEFAULT_SAVE: SaveState = {
  progress: {},
  unlockedStickers: [],
  placedStickers: [],
  soundEnabled: true,
};

export function loadSaveState(): SaveState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE };
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    return {
      progress: parsed.progress ?? {},
      unlockedStickers: Array.isArray(parsed.unlockedStickers) ? parsed.unlockedStickers : [],
      placedStickers: Array.isArray(parsed.placedStickers) ? parsed.placedStickers : [],
      soundEnabled: parsed.soundEnabled ?? true,
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export function persistSaveState(state: SaveState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}
