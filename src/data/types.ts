export type GameMode = 'UA_TO_EN' | 'EN_TO_UA';

export type ThemeId = 'christmas' | 'dark' | 'light';

export type DifficultyId = 'easy' | 'normal' | 'hard';

export type VocabTrack =
  | 'A1'
  | 'A2'
  | 'B1'
  | 'B2'
  | 'C1'
  | 'XMAS'
  | 'IT'
  | 'TRAVEL'
  | 'SCIENCE'
  | 'BUSINESS'
  | 'FOOD'
  | 'NATURE'
  | 'MEDICINE'
  | 'ART'
  | 'HISTORY'
  | 'EMOTIONS'
  | 'SPORT'
  | 'EXPERT';

export const ALL_TRACKS: VocabTrack[] = [
  'A1', 'A2', 'B1', 'B2', 'C1', 'XMAS', 'IT', 'TRAVEL', 'SCIENCE', 'BUSINESS',
  'FOOD', 'NATURE', 'MEDICINE', 'ART', 'HISTORY', 'EMOTIONS', 'SPORT', 'EXPERT',
];

export type BoosterType = 'drill' | 'magnet' | 'hammer' | 'magnifier';

export type RunType = 'campaign' | 'daily' | 'blitz' | 'expert' | 'advent';

export type ChapterThemeId = 'workshop' | 'observatory' | 'foundry' | 'cathedral' | 'express' | 'citadel';

export type SnowMode = 'on' | 'auto' | 'off';

export type PlateSkinId = 'default' | 'stained' | 'candy' | 'copper' | 'crystal' | 'clockwork_gold' | 'aurora';

export type KeySkinId = 'ivory' | 'obsidian' | 'royal_gold' | 'festive' | 'celestial' | 'diamond';

export interface VocabWord {
  id: string;
  en: string;
  ua: string;
  track: VocabTrack;
}

export interface WordSlot {
  token: string;
  filled: boolean;
  isDigraph: boolean;
  permanentlyHinted?: boolean;
  outOfOrder?: boolean;
  justFilledAt?: number;
}

export interface ActiveWordState {
  word: VocabWord;
  tokens: string[];
  slots: WordSlot[];
  completed: boolean;
  translationHintRevealed?: boolean;
  hintContextRevealed?: boolean;
}

export type ScrewSpecial = 'none' | 'frosted' | 'padlock' | 'steam' | 'armored' | 'chained';

export interface ScrewBlueprint {
  id: string;
  x: number;
  y: number;
  pinnedPlanks: string[];
  special?: ScrewSpecial;
  steamMoves?: number;
  armoredTurns?: number;
  chainGroup?: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface PlankBlueprint {
  id: string;
  layer: number;
  vertices: Point2D[];
  tintIndex?: number;
  ornament?: 'gear' | 'rivets' | 'stripe' | 'dial' | 'star' | 'holly';
}

export interface KeySensorBlueprint {
  x: number;
  y: number;
  radius: number;
  triggerPlankIds: string[];
}

export interface LevelBlueprint {
  id: number;
  title: string;
  subtitle: string;
  chapter: number;
  chapterTheme?: ChapterThemeId;
  isBoss?: boolean;
  bossIndex?: number;
  isExpert?: boolean;
  adventDay?: number;
  dailyDateKey?: string;
  silhouetteLabel?: string;
  allowDigraphs: boolean;
  wordLengths: number[];
  screws: ScrewBlueprint[];
  planks: PlankBlueprint[];
  keySensor?: KeySensorBlueprint;
  width: number;
  height: number;
  baseBufferSlots: number;
  rewardGears: number;
}

export interface AssignedScrew extends ScrewBlueprint {
  token: string;
  isDigraph: boolean;
  targetWordIndex: number;
  headLayer: number;
  index: number;
  chainPartnerIndex: number | null;
}

export interface PreparedLevel {
  blueprint: LevelBlueprint;
  track: VocabTrack;
  difficulty: DifficultyId;
  runType: RunType;
  dailyDateKey?: string;
  adventDay?: number;
  words: VocabWord[];
  wordTokens: string[][];
  screws: AssignedScrew[];
}

export interface DictionaryEntry {
  wordId: string;
  en: string;
  ua: string;
  track: VocabTrack;
  mastery: number;
  seenCount: number;
  correctQuizCount: number;
  lastSeenAt: number;
}

export interface LevelProgress {
  completed: boolean;
  bestStars: number;
  timesPlayed: number;
}

export interface BossRecord {
  wins: number;
  bestMoves: number;
  bestTimeSec: number;
}

export interface SaveState {
  gears: number;
  hints: number;
  theme: ThemeId;
  snowMode: SnowMode;
  difficulty: DifficultyId;
  mode: GameMode;
  track: VocabTrack;
  soundEnabled: boolean;
  musicEnabled: boolean;
  musicVolume: number; // 0..1
  hapticsEnabled: boolean;
  tutorialCompleted: boolean;
  seenMechanicTips: string[];
  boosters: Record<BoosterType, number>;
  levels: Record<number, LevelProgress>;
  highestUnlockedLevel: number;
  expertLevels: Record<number, LevelProgress>;
  highestExpertLevel: number;
  dictionary: Record<string, DictionaryEntry>;
  // Progression & modes
  bossRecords: Record<number, BossRecord>;
  claimedAchievements: string[];
  perfectQuizCount: number;
  maxCleanCombo: number;
  totalScore: number;
  bestOrderStreak: number;
  blitzBestScore: number;
  blitzBestWords: number;
  wordleWins: number;
  wordlePlayed: number;
  wordleStreak: number;
  wordleBestStreak: number;
  lastWordleDailyDate: string | null;
  trainerCorrect: number;
  trainerBestStreak: number;
  dailyStreak: number;
  lastDailyCompletedDate: string | null;
  completedDailyDates: string[];
  claimedAdventDoors: number[];
  ownedPlateSkins: PlateSkinId[];
  equippedPlateSkin: PlateSkinId;
  ownedKeySkins: KeySkinId[];
  equippedKeySkin: KeySkinId;
}

export const BOARD_WIDTH = 360;
export const BOARD_HEIGHT = 460;

export const HINT_COST = 25;
export const WORD_COMPLETE_BONUS = 10;

export const SCORE_ORDER_BASE = 15;
export const SCORE_ORDER_STEP = 5;
export const SCORE_ORDER_PENALTY = 15;
export const SCORE_EXPERT_ORDER_PENALTY = 25;
export const SCORE_BUFFER_PENALTY = 10;
export const SCORE_PERFECT_WORD_BONUS = 50;
export const EXPERT_UNLOCK_LEVELS = 50;

export const BOOSTER_COST: Record<BoosterType, number> = {
  drill: 45,
  magnet: 60,
  hammer: 50,
  magnifier: 35,
};

export const BOOSTER_META: Record<BoosterType, { name: string; shortDesc: string }> = {
  drill: { name: 'Дриль', shortDesc: '+1 отвір буфера' },
  magnet: { name: 'Магніт', shortDesc: 'Витягнути літеру' },
  hammer: { name: 'Молоток', shortDesc: 'Розбити пластину' },
  magnifier: { name: 'Лупа', shortDesc: 'Підсвітити слово' },
};

export const THEME_META: Record<ThemeId, { label: string; emoji: string }> = {
  christmas: { label: 'Різдвяна', emoji: '🎄' },
  dark: { label: 'Темна', emoji: '🌙' },
  light: { label: 'Світла', emoji: '☀️' },
};

export const SNOW_MODE_META: Record<SnowMode, { label: string; emoji: string }> = {
  on: { label: 'Увімк.', emoji: '❄️' },
  auto: { label: 'Авто', emoji: '🌨️' },
  off: { label: 'Вимк.', emoji: '🚫' },
};

export const DIFFICULTY_META: Record<DifficultyId, { label: string; sub: string; gearMult: number; bufferBase: number }> = {
  easy: { label: 'Легка', sub: '6 буф. · ×1.0', gearMult: 1.0, bufferBase: 6 },
  normal: { label: 'Нормальна', sub: '5 буф. · ×1.2', gearMult: 1.2, bufferBase: 5 },
  hard: { label: 'Складна', sub: '4 буф. · ×1.5', gearMult: 1.5, bufferBase: 4 },
};

export const TRACK_META: Record<VocabTrack, { label: string; sub: string }> = {
  A1: { label: 'A1', sub: 'Початк.' },
  A2: { label: 'A2', sub: 'Базов.' },
  B1: { label: 'B1', sub: 'Середн.' },
  B2: { label: 'B2', sub: 'Вище сер.' },
  C1: { label: 'C1', sub: 'Просун.' },
  XMAS: { label: '🎄 Різдво', sub: 'Свята' },
  IT: { label: 'IT', sub: 'Технол.' },
  TRAVEL: { label: 'Подорожі', sub: 'Тревел' },
  SCIENCE: { label: 'Наука', sub: 'Космос' },
  BUSINESS: { label: 'Бізнес', sub: 'Фінанси' },
  FOOD: { label: 'Їжа', sub: 'Кухня' },
  NATURE: { label: 'Природа', sub: 'Світ' },
  MEDICINE: { label: '🩺 Медицина', sub: 'Здоровʼя' },
  ART: { label: '🎭 Мистецтво', sub: 'Культура' },
  HISTORY: { label: '🏛️ Історія', sub: 'Міфи' },
  EMOTIONS: { label: '💬 Емоції', sub: 'Характер' },
  SPORT: { label: '⚽ Спорт', sub: 'Рух' },
  EXPERT: { label: '👑 Експерт', sub: 'C2 Рідкісні' },
};
