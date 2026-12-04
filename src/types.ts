export type LanguageId = 'javascript' | 'python' | 'sql' | 'c';

export type TierNumber = 1 | 2 | 3 | 4;

export type VisualSceneType =
  | 'fruit-sorter'      // Mesin Jus Otomatis & sorting tasks
  | 'cake-conveyor'     // Konveyor Kue Ulang Tahun & belt tasks
  | 'park-grid'         // Kurir Taman Kota & 2D grid navigation
  | 'firework-launch'   // Festival Kembang Api & clockwork/rocket timing
  | 'greenhouse-gauge'  // Pip Python weather/greenhouse telemetry
  | 'archive-table'     // Query SQL library/post-office ledger
  | 'gear-calibration'; // Cog C mechanical gauges & arrays

export interface SimulationStep {
  stepIndex: number;
  action: string;
  label?: string;
  targetIndex?: number;
  decision?: 'juice' | 'compost' | 'cherry' | 'skip' | 'accept' | 'reject' | 'launch' | 'alert' | 'ok';
  x?: number;
  y?: number;
  dir?: 0 | 1 | 2 | 3; // 0: Up, 1: Right, 2: Down, 3: Left
  value?: number | string;
  note?: string;
}

export interface LevelExample {
  input: string;
  output: string;
}

export interface GridConfig {
  cols: number;
  rows: number;
  start: { x: number; y: number; dir: 0 | 1 | 2 | 3 };
  goal: { x: number; y: number };
  obstacles: Array<{ x: number; y: number; kind: 'puddle' | 'rock' | 'wall' }>;
}

export interface LevelItem {
  id: string | number;
  label: string;
  value?: number;
  tag?: string;
  extra?: Record<string, string | number | boolean>;
}

export interface SqlSeedData {
  schemaSql: string;
  seedSql: string;
  tableName: string;
  displayColumns: string[];
}

export interface LevelDefinition {
  id: string; // e.g. 'js-1-1'
  language: LanguageId;
  tier: TierNumber;
  orderInTier: 1 | 2;
  title: string;
  subtitle: string;
  workshopName: string;
  sceneType: VisualSceneType;
  isSignature?: boolean;
  storyBrief: string;
  missionGoal: string;
  apiDocs: string[];
  examples: LevelExample[];
  starterCode: string;
  solutionCode: string;
  hint: string;
  maxLinesForBadge: number;
  maxSteps?: number;
  stickerId: string;
  stickerName: string;
  // Scene-specific initial data
  items?: LevelItem[];
  grid?: GridConfig;
  sqlSeed?: SqlSeedData;
  // Validation function run against execution output
  validate: (result: EngineExecutionResult, sandboxItems?: LevelItem[]) => ValidationOutcome;
  // Optional sandbox generator for randomized inputs
  generateSandboxItems?: () => LevelItem[];
}

export interface EngineExecutionResult {
  success: boolean;
  steps: SimulationStep[];
  logs: string[];
  sqlRows?: Array<Record<string, unknown>>;
  sqlColumns?: string[];
  error?: string;
  timedOut?: boolean;
  executionMs: number;
}

export interface ValidationOutcome {
  passed: boolean;
  feedback: string; // Specific diagnostic hint in Bahasa Indonesia
  failedStepIndex?: number;
  stars: 0 | 1 | 2 | 3;
}

export interface LevelProgress {
  completed: boolean;
  stars: number;
  bestLines: number;
  efficiencyBadge: boolean;
}

export interface PlacedSticker {
  instanceId: string;
  stickerId: string;
  x: number;
  y: number;
  rotation: number;
}

export interface SaveState {
  progress: Record<string, LevelProgress>;
  unlockedStickers: string[];
  placedStickers: PlacedSticker[];
  soundEnabled: boolean;
}

export interface WorkshopMeta {
  id: LanguageId;
  name: string;
  robotName: string;
  robotNickname: string;
  domain: string;
  accentColor: string;
  folderColor: string;
  difficultyLabel: string;
  difficultyMeter: number; // 1 to 4
  description: string;
}
