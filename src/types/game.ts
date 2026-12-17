export type GameState = 'START' | 'LOCATION_SELECT' | 'WAITING' | 'BITE' | 'REELING' | 'CAUGHT' | 'LOST' | 'POND' | 'SHOP';

export type Tier = 1 | 2 | 3 | 4 | 5;
export type Difficulty = 'EASY' | 'NORMAL' | 'HARD';

export interface Location {
  id: string;
  name: string;
  description: string;
  unlockCost: number;
  fishPool: string[];
  bossFishId?: string;
  background: string;
  accentColor: string;
  minTier: Tier;
  wordCount: number;
  waterType: 'fresh' | 'salt' | 'none';
}

export interface FishType {
  id: string;
  name: string;
  weight: number;
  difficulty: number;
  color: string;
  description: string;
  tier: Tier;
  value: number;
  extraWords: number;
  image?: string;
  waterType: 'fresh' | 'salt' | 'both' | 'none';
  isBoss?: boolean;
  isBattleFish?: boolean;
  minAccuracy?: number;
}

export interface SpeciesStats {
  count: number;
  maxWeight: number;
  maxKPM: number;
}

export interface CaughtFish extends FishType {
  catchId: string;
  caughtAt: number;
  actualWeight: number;
  keystrokes: number;
  timeToCatch: number;
  kpm: number;
  mistakes: number;
  isPerfect: boolean;
  isNewSpecies?: boolean;
  isNewFastestKpm?: boolean;
}

export interface RodUpgrade {
  level: number;
  name: string;
  cost: number;
  tierUnlock: number;
  tensionBonus: number;
  scene: string;
  image?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  count: number;
  value: number;
  image?: string;
  description: string;
}

export interface DifficultyConfig {
  tensionScale: number;
  spawnRate: number;
  complexity: number;
  valueMult: number;
}

export type AchievementCategory = 'CATCHES' | 'KPM' | 'PERFECT' | 'BOSS' | 'TIER' | 'COLLECTION' | 'BATTLE_WINS';

export interface Achievement {
  id: string;
  category: AchievementCategory;
  threshold?: number;
  tier?: number;
  bossId?: string;
}

export type BattleStatus = 'waiting' | 'starting' | 'active' | 'finished' | 'cancelled';

export interface BattlePlayer {
  uid: string;
  displayName: string;
  progress: number;
  isFinished: boolean;
  finishTime?: number;
}

export interface Battle {
  id: string;
  status: BattleStatus;
  players: BattlePlayer[];
  createdAt: string;
  startTime?: string;
  words: string[];
  fishId: string;
  winnerId?: string;
}

export interface BattleStats {
  wins: number;
  losses: number;
  draws: number;
}
