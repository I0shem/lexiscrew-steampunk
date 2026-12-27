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

export type TargetLang = 'en' | 'es' | 'it' | 'pl' | 'de' | 'fr' | 'pt' | 'cz';

export const ALL_LANGS: TargetLang[] = ['en', 'es', 'it', 'pl', 'de', 'fr', 'pt', 'cz'];

export const LANG_META: Record<
  TargetLang,
  {
    code: TargetLang;
    flag: string;
    label: string;
    shortCode: string;
    pairUaToTarget: string;
    pairTargetToUa: string;
    promptCollect: string;
    searchPlaceholder: string;
    cityBadge: string;
  }
> = {
  en: {
    code: 'en',
    flag: '🇬🇧',
    label: 'Англійська',
    shortCode: 'EN',
    pairUaToTarget: 'UA→EN',
    pairTargetToUa: 'EN→UA',
    promptCollect: 'Збери англійське слово',
    searchPlaceholder: 'Пошук англійського або українського слова...',
    cityBadge: 'Лондон',
  },
  es: {
    code: 'es',
    flag: '🇪🇸',
    label: 'Іспанська',
    shortCode: 'ES',
    pairUaToTarget: 'UA→ES',
    pairTargetToUa: 'ES→UA',
    promptCollect: 'Збери іспанське слово',
    searchPlaceholder: 'Пошук іспанського або українського слова...',
    cityBadge: 'Мадрид',
  },
  it: {
    code: 'it',
    flag: '🇮🇹',
    label: 'Італійська',
    shortCode: 'IT',
    pairUaToTarget: 'UA→IT',
    pairTargetToUa: 'IT→UA',
    promptCollect: 'Збери італійське слово',
    searchPlaceholder: 'Пошук італійського або українського слова...',
    cityBadge: 'Рим',
  },
  pl: {
    code: 'pl',
    flag: '🇵🇱',
    label: 'Польська',
    shortCode: 'PL',
    pairUaToTarget: 'UA→PL',
    pairTargetToUa: 'PL→UA',
    promptCollect: 'Збери польське слово',
    searchPlaceholder: 'Пошук польського або українського слова...',
    cityBadge: 'Краків',
  },
  de: {
    code: 'de',
    flag: '🇩🇪',
    label: 'Німецька',
    shortCode: 'DE',
    pairUaToTarget: 'UA→DE',
    pairTargetToUa: 'DE→UA',
    promptCollect: 'Збери німецьке слово',
    searchPlaceholder: 'Пошук німецького або українського слова...',
    cityBadge: 'Берлін',
  },
  fr: {
    code: 'fr',
    flag: '🇫🇷',
    label: 'Французька',
    shortCode: 'FR',
    pairUaToTarget: 'UA→FR',
    pairTargetToUa: 'FR→UA',
    promptCollect: 'Збери французьке слово',
    searchPlaceholder: 'Пошук французького або українського слова...',
    cityBadge: 'Париж',
  },
  pt: {
    code: 'pt',
    flag: '🇵🇹',
    label: 'Португальська',
    shortCode: 'PT',
    pairUaToTarget: 'UA→PT',
    pairTargetToUa: 'PT→UA',
    promptCollect: 'Збери португальське слово',
    searchPlaceholder: 'Пошук португальського або українського слова...',
    cityBadge: 'Лісабон',
  },
  cz: {
    code: 'cz',
    flag: '🇨🇿',
    label: 'Чеська',
    shortCode: 'CZ',
    pairUaToTarget: 'UA→CZ',
    pairTargetToUa: 'CZ→UA',
    promptCollect: 'Збери чеське слово',
    searchPlaceholder: 'Пошук чеського або українського слова...',
    cityBadge: 'Прага',
  },
};

export const MASTERY_MAX = 4;
export const MASTERY_STAGE_LABELS = ['Нове', 'Знайоме', 'Засвоєне', 'Вивчене', 'Майстер'] as const;

export const STREAK_FREEZE_MAX = 2;
export const STREAK_FREEZE_COST = 80;
export const DAILY_GOAL_REWARD_GEARS = 25;

export type BoosterType = 'drill' | 'magnet' | 'hammer' | 'magnifier';

export type RunType = 'campaign' | 'daily' | 'blitz' | 'expert' | 'advent' | 'review';

export type ChapterThemeId = 'workshop' | 'observatory' | 'foundry' | 'cathedral' | 'express' | 'citadel';

export type SnowMode = 'on' | 'auto' | 'off';

export type PlateSkinId = 'default' | 'stained' | 'candy' | 'copper' | 'crystal' | 'clockwork_gold' | 'aurora';

export type KeySkinId = 'ivory' | 'obsidian' | 'royal_gold' | 'festive' | 'celestial' | 'diamond';

export type WordPos = 'n' | 'n_pl' | 'v' | 'adj' | 'adv';

export interface VocabWord {
  id: string;
  en: string;
  ua: string;
  track: VocabTrack;
  lang?: TargetLang;
  article?: string;
  difficulty?: 1 | 2 | 3 | 4 | 5;
  pos?: WordPos;
}

export interface WordSlot {
  token: string;
  filled: boolean;
  isDigraph: boolean;
  isDiacritic?: boolean;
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
  isDiacritic?: boolean;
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
  lang?: TargetLang;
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
  lang?: TargetLang;
  article?: string;
  mastery: number;
  seenCount: number;
  correctQuizCount: number;
  wrongCount?: number;
  srsIntervalDays?: number;
  srsEase?: number;
  nextReviewAt?: number;
  streakCorrect?: number;
  lastSeenAt: number;
}

export interface LevelProgress {
  completed: boolean;
  bestStars: number;
  timesPlayed: number;
  bestTimeSec?: number;
}

export interface BossRecord {
  wins: number;
  bestMoves: number;
  bestTimeSec: number;
}

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export const ALL_CEFR_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
export type ReminderTimeSlot = '09:00' | '14:00' | '19:30' | '21:00';

export interface QuestCycleProgress {
  key: string;
  progress: Record<string, number>;
  claimedIds: string[];
  chestClaimed: boolean;
}

export interface LangProfileState {
  track: VocabTrack;
  levels: Record<number, LevelProgress>;
  highestUnlockedLevel: number;
  expertLevels: Record<number, LevelProgress>;
  highestExpertLevel: number;
  dictionary: Record<string, DictionaryEntry>;
  wordleWins: number;
  wordlePlayed: number;
  wordleStreak: number;
  wordleBestStreak: number;
  lastWordleDailyDate: string | null;
  cefrLevel?: CefrLevel | null;
  cefrScorePct?: number;
}

export interface SaveState {
  lang: TargetLang;
  langProgress: Record<TargetLang, LangProfileState>;
  gears: number;
  hints: number;
  theme: ThemeId;
  snowMode: SnowMode;
  difficulty: DifficultyId;
  mode: GameMode;
  modeMigratedV32?: boolean;
  track: VocabTrack;
  soundEnabled: boolean;
  musicEnabled: boolean;
  musicVolume: number; // 0..1
  musicMigratedV32?: boolean;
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
  articleCorrect: number;
  dailyStreak: number;
  bestDailyStreak: number;
  streakFreezes: number;
  lastActivityDate: string | null;
  lastFreezeUsedDate: string | null;
  dailyXp: number;
  dailyXpDate: string | null;
  dailyXpGoal: 30 | 50 | 100;
  dailyGoalClaimedDate: string | null;
  totalXp: number;
  reviewsCompleted: number;
  lastDailyCompletedDate: string | null;
  completedDailyDates: string[];
  claimedAdventDoors: number[];
  ownedPlateSkins: PlateSkinId[];
  equippedPlateSkin: PlateSkinId;
  ownedKeySkins: KeySkinId[];
  equippedKeySkin: KeySkinId;
  // v3.5.0 retention, CEFR & smart reminders
  cefrLevel: CefrLevel | null;
  cefrScorePct: number;
  xpHistory: Record<string, number>;
  dailyQuests: QuestCycleProgress;
  weeklyQuests: QuestCycleProgress;
  questsClaimedTotal: number;
  reminderEnabled: boolean;
  reminderTime: ReminderTimeSlot;
  lastReminderDate: string | null;
  // v3.6.0 QOL: streak repair, relaxed timer mode & tilt physics
  lostStreakValue: number;
  lostStreakAt: number | null;
  relaxedMode: boolean;
  tiltGravity: boolean;
}

export const BOARD_WIDTH = 360;
export const BOARD_HEIGHT = 460;

export const HINT_COST = 25;
export const WORD_COMPLETE_BONUS = 10;

export const STREAK_REPAIR_WINDOW_MS = 48 * 60 * 60 * 1000;
export const STREAK_REPAIR_BASE_COST = 150;
export const STREAK_REPAIR_PER_DAY = 10;
export const STREAK_REPAIR_MAX_COST = 400;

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
