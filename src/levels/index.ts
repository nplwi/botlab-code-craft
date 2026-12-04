import type { LanguageId, LevelDefinition } from '../types';
import { JS_LEVELS } from './jsLevels';
import { PY_LEVELS } from './pyLevels';
import { SQL_LEVELS } from './sqlLevels';
import { C_LEVELS } from './cLevels';

export { WORKSHOPS, TIER_NAMES } from './workshops';
export { countMeaningfulLines } from './helpers';

export const ALL_LEVELS: LevelDefinition[] = [
  ...JS_LEVELS,
  ...PY_LEVELS,
  ...SQL_LEVELS,
  ...C_LEVELS,
];

export function getLevelsByLanguage(lang: LanguageId): LevelDefinition[] {
  return ALL_LEVELS.filter((l) => l.language === lang).sort(
    (a, b) => a.tier - b.tier || a.orderInTier - b.orderInTier
  );
}

export function getLevelById(id: string): LevelDefinition | undefined {
  return ALL_LEVELS.find((l) => l.id === id);
}
