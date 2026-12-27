import { recordWordReview } from './srs';
import {
  ALL_CEFR_LEVELS,
  ALL_LANGS,
  ALL_TRACKS,
  MASTERY_MAX,
  STREAK_FREEZE_MAX,
  type BoosterType,
  type CefrLevel,
  type DictionaryEntry,
  type DifficultyId,
  type GameMode,
  type KeySkinId,
  type LangProfileState,
  type PlateSkinId,
  type QuestCycleProgress,
  type ReminderTimeSlot,
  type SaveState,
  type SnowMode,
  type TargetLang,
  type ThemeId,
  type VocabTrack,
  type VocabWord,
} from './types';

const STORAGE_KEY = 'lexiscrew_steampunk_save_v5';
const LEGACY_KEYS = [
  'lexiscrew_steampunk_save_v4',
  'lexiscrew_steampunk_save_v3',
  'lexiscrew_steampunk_save_v2',
  'lexiscrew_steampunk_save_v1',
];

const VALID_PLATES: PlateSkinId[] = ['default', 'stained', 'candy', 'copper', 'crystal', 'clockwork_gold', 'aurora'];
const VALID_KEYS: KeySkinId[] = ['ivory', 'obsidian', 'royal_gold', 'festive', 'celestial', 'diamond'];
const VALID_REMINDER_TIMES: ReminderTimeSlot[] = ['09:00', '14:00', '19:30', '21:00'];

export function createDefaultLangProfile(lang: TargetLang): LangProfileState {
  return {
    track: lang === 'en' ? 'XMAS' : 'A1',
    levels: {},
    highestUnlockedLevel: 1,
    expertLevels: {},
    highestExpertLevel: 1,
    dictionary: {},
    wordleWins: 0,
    wordlePlayed: 0,
    wordleStreak: 0,
    wordleBestStreak: 0,
    lastWordleDailyDate: null,
    cefrLevel: null,
    cefrScorePct: 0,
  };
}

function createEmptyLangProgressMap(): Record<TargetLang, LangProfileState> {
  const map = {} as Record<TargetLang, LangProfileState>;
  for (const lg of ALL_LANGS) {
    map[lg] = createDefaultLangProfile(lg);
  }
  return map;
}

function syncActiveToLangProfile(save: SaveState): void {
  if (!save.langProgress) {
    save.langProgress = createEmptyLangProgressMap();
  }
  save.langProgress[save.lang] = {
    track: save.track,
    levels: save.levels,
    highestUnlockedLevel: save.highestUnlockedLevel,
    expertLevels: save.expertLevels,
    highestExpertLevel: save.highestExpertLevel,
    dictionary: save.dictionary,
    wordleWins: save.wordleWins,
    wordlePlayed: save.wordlePlayed,
    wordleStreak: save.wordleStreak,
    wordleBestStreak: save.wordleBestStreak,
    lastWordleDailyDate: save.lastWordleDailyDate,
    cefrLevel: save.cefrLevel ?? null,
    cefrScorePct: save.cefrScorePct ?? 0,
  };
}

function applyLangProfileToActive(save: SaveState, lang: TargetLang): void {
  const prof = save.langProgress[lang] ?? createDefaultLangProfile(lang);
  save.lang = lang;
  save.track = prof.track;
  save.levels = prof.levels;
  save.highestUnlockedLevel = prof.highestUnlockedLevel;
  save.expertLevels = prof.expertLevels;
  save.highestExpertLevel = prof.highestExpertLevel;
  save.dictionary = prof.dictionary;
  save.wordleWins = prof.wordleWins;
  save.wordlePlayed = prof.wordlePlayed;
  save.wordleStreak = prof.wordleStreak;
  save.wordleBestStreak = prof.wordleBestStreak;
  save.lastWordleDailyDate = prof.lastWordleDailyDate;
  save.cefrLevel = prof.cefrLevel ?? null;
  save.cefrScorePct = prof.cefrScorePct ?? 0;
}

export function createDefaultSave(): SaveState {
  const langProgress = createEmptyLangProgressMap();
  const en = langProgress.en;
  return {
    lang: 'en',
    langProgress,
    gears: 160,
    hints: 3,
    theme: 'christmas',
    snowMode: 'on',
    difficulty: 'normal',
    mode: 'EN_TO_UA',
    modeMigratedV32: true,
    track: en.track,
    soundEnabled: true,
    musicEnabled: true,
    musicVolume: 0.32,
    musicMigratedV32: true,
    hapticsEnabled: true,
    tutorialCompleted: false,
    seenMechanicTips: [],
    boosters: { drill: 2, magnet: 2, hammer: 2, magnifier: 2 },
    levels: en.levels,
    highestUnlockedLevel: en.highestUnlockedLevel,
    expertLevels: en.expertLevels,
    highestExpertLevel: en.highestExpertLevel,
    dictionary: en.dictionary,
    bossRecords: {},
    claimedAchievements: [],
    perfectQuizCount: 0,
    maxCleanCombo: 0,
    totalScore: 0,
    bestOrderStreak: 0,
    blitzBestScore: 0,
    blitzBestWords: 0,
    wordleWins: en.wordleWins,
    wordlePlayed: en.wordlePlayed,
    wordleStreak: en.wordleStreak,
    wordleBestStreak: en.wordleBestStreak,
    lastWordleDailyDate: en.lastWordleDailyDate,
    trainerCorrect: 0,
    trainerBestStreak: 0,
    articleCorrect: 0,
    dailyStreak: 0,
    bestDailyStreak: 0,
    streakFreezes: 1,
    lastActivityDate: null,
    lastFreezeUsedDate: null,
    dailyXp: 0,
    dailyXpDate: null,
    dailyXpGoal: 50,
    dailyGoalClaimedDate: null,
    totalXp: 0,
    reviewsCompleted: 0,
    lastDailyCompletedDate: null,
    completedDailyDates: [],
    claimedAdventDoors: [],
    ownedPlateSkins: ['default'],
    equippedPlateSkin: 'default',
    ownedKeySkins: ['ivory'],
    equippedKeySkin: 'ivory',
    cefrLevel: null,
    cefrScorePct: 0,
    xpHistory: {},
    dailyQuests: { key: '', progress: {}, claimedIds: [], chestClaimed: false },
    weeklyQuests: { key: '', progress: {}, claimedIds: [], chestClaimed: false },
    questsClaimedTotal: 0,
    reminderEnabled: false,
    reminderTime: '19:30',
    lastReminderDate: null,
    lostStreakValue: 0,
    lostStreakAt: null,
    relaxedMode: false,
    tiltGravity: false,
  };
}

function isValidLang(l: unknown): l is TargetLang {
  return typeof l === 'string' && ALL_LANGS.includes(l as TargetLang);
}

function isValidCefr(v: unknown): v is CefrLevel {
  return typeof v === 'string' && ALL_CEFR_LEVELS.includes(v as CefrLevel);
}

function isValidReminderTime(v: unknown): v is ReminderTimeSlot {
  return typeof v === 'string' && VALID_REMINDER_TIMES.includes(v as ReminderTimeSlot);
}

function isValidTheme(t: unknown): t is ThemeId {
  return t === 'christmas' || t === 'dark' || t === 'light';
}

function isValidSnowMode(m: unknown): m is SnowMode {
  return m === 'on' || m === 'auto' || m === 'off';
}

function isValidDifficulty(d: unknown): d is DifficultyId {
  return d === 'easy' || d === 'normal' || d === 'hard';
}

function isValidTrack(t: unknown): t is VocabTrack {
  return typeof t === 'string' && ALL_TRACKS.includes(t as VocabTrack);
}

function isValidXpGoal(g: unknown): g is 30 | 50 | 100 {
  return g === 30 || g === 50 || g === 100;
}

function clampNum(v: unknown, fb: number, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fb;
}

function sanitizeQuestCycle(raw: unknown, fallbackKey = ''): QuestCycleProgress {
  if (!raw || typeof raw !== 'object') {
    return { key: fallbackKey, progress: {}, claimedIds: [], chestClaimed: false };
  }
  const r = raw as Partial<QuestCycleProgress>;
  const progress: Record<string, number> = {};
  if (r.progress && typeof r.progress === 'object') {
    for (const [k, v] of Object.entries(r.progress)) {
      progress[k] = Math.floor(clampNum(v, 0));
    }
  }
  return {
    key: typeof r.key === 'string' ? r.key : fallbackKey,
    progress,
    claimedIds: Array.isArray(r.claimedIds) ? r.claimedIds.filter((x): x is string => typeof x === 'string') : [],
    chestClaimed: r.chestClaimed === true,
  };
}

function sanitizeXpHistory(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object') return {};
  const entries = Object.entries(raw as Record<string, unknown>)
    .filter(([k, v]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .slice(-21);
  const out: Record<string, number> = {};
  for (const [k, v] of entries) {
    out[k] = Math.floor(v as number);
  }
  return out;
}

function sanitizeDictionary(raw: unknown, defaultLang: TargetLang): Record<string, DictionaryEntry> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<string, DictionaryEntry> = {};
  for (const [k, v] of Object.entries(raw as Record<string, Partial<DictionaryEntry>>)) {
    if (!v || typeof v !== 'object' || typeof v.en !== 'string' || typeof v.ua !== 'string') continue;
    const mappedTrack = (v.track as string) === 'A2_B1' ? 'B1' : v.track;
    out[k] = {
      wordId: typeof v.wordId === 'string' ? v.wordId : k,
      en: v.en,
      ua: v.ua,
      track: isValidTrack(mappedTrack) ? mappedTrack : 'A1',
      lang: isValidLang(v.lang) ? v.lang : defaultLang,
      article: typeof v.article === 'string' ? v.article : undefined,
      mastery: Math.floor(clampNum(v.mastery, 0, 0, MASTERY_MAX)),
      seenCount: Math.max(1, Math.floor(clampNum(v.seenCount, 1))),
      correctQuizCount: Math.floor(clampNum(v.correctQuizCount, 0)),
      wrongCount: Math.floor(clampNum(v.wrongCount, 0)),
      srsIntervalDays: clampNum(v.srsIntervalDays, 0, 0, 365),
      srsEase: clampNum(v.srsEase, 2.3, 1.3, 2.8),
      nextReviewAt: clampNum(v.nextReviewAt, 0),
      streakCorrect: Math.floor(clampNum(v.streakCorrect, 0)),
      lastSeenAt: clampNum(v.lastSeenAt, Date.now()),
    };
  }
  return out;
}

function sanitizeLevelsMap(raw: unknown): Record<number, { completed: boolean; bestStars: number; timesPlayed: number; bestTimeSec?: number }> {
  if (!raw || typeof raw !== 'object') return {};
  const out: Record<number, { completed: boolean; bestStars: number; timesPlayed: number; bestTimeSec?: number }> = {};
  for (const [k, v] of Object.entries(raw as Record<string, Record<string, unknown>>)) {
    const id = Number(k);
    if (!Number.isFinite(id) || !v || typeof v !== 'object') continue;
    const bt = typeof v.bestTimeSec === 'number' && Number.isFinite(v.bestTimeSec) && v.bestTimeSec > 0
      ? Math.max(1, Math.round(v.bestTimeSec))
      : undefined;
    out[id] = {
      completed: v.completed === true,
      bestStars: Math.floor(clampNum(v.bestStars, 0, 0, 3)),
      timesPlayed: Math.floor(clampNum(v.timesPlayed, 0)),
      ...(bt !== undefined ? { bestTimeSec: bt } : {}),
    };
  }
  return out;
}

function sanitizeLangProfile(raw: unknown, lang: TargetLang): LangProfileState {
  const fb = createDefaultLangProfile(lang);
  if (!raw || typeof raw !== 'object') return fb;
  const p = raw as Partial<Omit<LangProfileState, 'track'>> & { track?: string };
  const mappedTrack = p.track === 'A2_B1' ? 'B1' : p.track;
  return {
    track: isValidTrack(mappedTrack) ? mappedTrack : fb.track,
    levels: sanitizeLevelsMap(p.levels),
    highestUnlockedLevel: Math.max(1, Math.floor(clampNum(p.highestUnlockedLevel, 1))),
    expertLevels: sanitizeLevelsMap(p.expertLevels),
    highestExpertLevel: Math.max(1, Math.floor(clampNum(p.highestExpertLevel, 1))),
    dictionary: sanitizeDictionary(p.dictionary, lang),
    wordleWins: Math.floor(clampNum(p.wordleWins, 0)),
    wordlePlayed: Math.floor(clampNum(p.wordlePlayed, 0)),
    wordleStreak: Math.floor(clampNum(p.wordleStreak, 0)),
    wordleBestStreak: Math.floor(clampNum(p.wordleBestStreak, 0)),
    lastWordleDailyDate: typeof p.lastWordleDailyDate === 'string' ? p.lastWordleDailyDate : null,
    cefrLevel: isValidCefr(p.cefrLevel) ? p.cefrLevel : null,
    cefrScorePct: Math.floor(clampNum(p.cefrScorePct, 0, 0, 100)),
  };
}

export function loadSave(): SaveState {
  const fb = createDefaultSave();
  try {
    let raw: string | null = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      for (const lk of LEGACY_KEYS) {
        const hit = localStorage.getItem(lk);
        if (hit) {
          raw = hit;
          break;
        }
      }
    }
    if (!raw) return fb;
    const p = JSON.parse(raw) as Partial<Omit<SaveState, 'track' | 'langProgress'>> & {
      track?: string;
      langProgress?: Partial<Record<TargetLang, unknown>>;
    };

    const activeLang: TargetLang = isValidLang(p.lang) ? p.lang : 'en';
    const mappedTrack = p.track === 'A2_B1' ? 'B1' : p.track;

    const langProgress = createEmptyLangProgressMap();
    if (p.langProgress && typeof p.langProgress === 'object') {
      for (const lg of ALL_LANGS) {
        langProgress[lg] = sanitizeLangProfile(p.langProgress[lg], lg);
      }
    } else {
      // Legacy v1-v4 migration: store existing progress under English profile
      langProgress.en = sanitizeLangProfile(
        {
          track: mappedTrack,
          levels: p.levels,
          highestUnlockedLevel: p.highestUnlockedLevel,
          expertLevels: p.expertLevels,
          highestExpertLevel: p.highestExpertLevel,
          dictionary: p.dictionary,
          wordleWins: p.wordleWins,
          wordlePlayed: p.wordlePlayed,
          wordleStreak: p.wordleStreak,
          wordleBestStreak: p.wordleBestStreak,
          lastWordleDailyDate: p.lastWordleDailyDate,
        },
        'en',
      );
    }

    const activeProf = langProgress[activeLang];
    const ownedPlates = Array.isArray(p.ownedPlateSkins)
      ? Array.from(new Set(['default' as PlateSkinId, ...p.ownedPlateSkins.filter((s): s is PlateSkinId => VALID_PLATES.includes(s))]))
      : fb.ownedPlateSkins;
    const ownedKeys = Array.isArray(p.ownedKeySkins)
      ? Array.from(new Set(['ivory' as KeySkinId, ...p.ownedKeySkins.filter((s): s is KeySkinId => VALID_KEYS.includes(s))]))
      : fb.ownedKeySkins;

    const lastDaily = typeof p.lastDailyCompletedDate === 'string' ? p.lastDailyCompletedDate : null;
    const dailySet = new Set<string>(
      Array.isArray(p.completedDailyDates) ? p.completedDailyDates.filter((x) => typeof x === 'string') : [],
    );
    if (lastDaily) dailySet.add(lastDaily);

    const dailyStreak = Math.floor(clampNum(p.dailyStreak, 0));

    const modeMigratedV32 = p.modeMigratedV32 === true;
    const loadedMode: GameMode = !modeMigratedV32
      ? 'EN_TO_UA'
      : p.mode === 'UA_TO_EN'
        ? 'UA_TO_EN'
        : 'EN_TO_UA';

    const musicMigratedV32 = p.musicMigratedV32 === true;
    const rawVol = clampNum(p.musicVolume, fb.musicVolume, 0, 1);
    const loadedVol = !musicMigratedV32 && Math.abs(rawVol - 0.75) < 0.01 ? 0.32 : rawVol;

    const loaded: SaveState = {
      lang: activeLang,
      langProgress,
      gears: Math.floor(clampNum(p.gears, fb.gears)),
      hints: Math.floor(clampNum(p.hints, fb.hints)),
      theme: isValidTheme(p.theme) ? p.theme : fb.theme,
      snowMode: isValidSnowMode(p.snowMode) ? p.snowMode : fb.snowMode,
      difficulty: isValidDifficulty(p.difficulty) ? p.difficulty : fb.difficulty,
      mode: loadedMode,
      modeMigratedV32: true,
      track: activeProf.track,
      soundEnabled: typeof p.soundEnabled === 'boolean' ? p.soundEnabled : true,
      musicEnabled: typeof p.musicEnabled === 'boolean' ? p.musicEnabled : true,
      musicVolume: loadedVol,
      musicMigratedV32: true,
      hapticsEnabled: typeof p.hapticsEnabled === 'boolean' ? p.hapticsEnabled : true,
      tutorialCompleted: typeof p.tutorialCompleted === 'boolean' ? p.tutorialCompleted : false,
      seenMechanicTips: Array.isArray(p.seenMechanicTips) ? p.seenMechanicTips.filter((x) => typeof x === 'string') : [],
      boosters: {
        drill: Math.floor(clampNum(p.boosters?.drill, 2)),
        magnet: Math.floor(clampNum(p.boosters?.magnet, 2)),
        hammer: Math.floor(clampNum(p.boosters?.hammer, 2)),
        magnifier: Math.floor(clampNum(p.boosters?.magnifier, 2)),
      },
      levels: activeProf.levels,
      highestUnlockedLevel: activeProf.highestUnlockedLevel,
      expertLevels: activeProf.expertLevels,
      highestExpertLevel: activeProf.highestExpertLevel,
      dictionary: activeProf.dictionary,
      bossRecords: p.bossRecords && typeof p.bossRecords === 'object' ? p.bossRecords : {},
      claimedAchievements: Array.isArray(p.claimedAchievements) ? p.claimedAchievements.filter((x) => typeof x === 'string') : [],
      perfectQuizCount: Math.floor(clampNum(p.perfectQuizCount, 0)),
      maxCleanCombo: Math.floor(clampNum(p.maxCleanCombo, 0)),
      totalScore: Math.floor(clampNum(p.totalScore, 0)),
      bestOrderStreak: Math.floor(clampNum(p.bestOrderStreak, 0)),
      blitzBestScore: Math.floor(clampNum(p.blitzBestScore, 0)),
      blitzBestWords: Math.floor(clampNum(p.blitzBestWords, 0)),
      wordleWins: activeProf.wordleWins,
      wordlePlayed: activeProf.wordlePlayed,
      wordleStreak: activeProf.wordleStreak,
      wordleBestStreak: activeProf.wordleBestStreak,
      lastWordleDailyDate: activeProf.lastWordleDailyDate,
      trainerCorrect: Math.floor(clampNum(p.trainerCorrect, 0)),
      trainerBestStreak: Math.floor(clampNum(p.trainerBestStreak, 0)),
      articleCorrect: Math.floor(clampNum(p.articleCorrect, 0)),
      dailyStreak,
      bestDailyStreak: Math.max(dailyStreak, Math.floor(clampNum(p.bestDailyStreak, dailyStreak))),
      streakFreezes: Math.floor(clampNum(p.streakFreezes, fb.streakFreezes, 0, STREAK_FREEZE_MAX)),
      lastActivityDate: typeof p.lastActivityDate === 'string' ? p.lastActivityDate : lastDaily,
      lastFreezeUsedDate: typeof p.lastFreezeUsedDate === 'string' ? p.lastFreezeUsedDate : null,
      dailyXp: Math.floor(clampNum(p.dailyXp, 0)),
      dailyXpDate: typeof p.dailyXpDate === 'string' ? p.dailyXpDate : null,
      dailyXpGoal: isValidXpGoal(p.dailyXpGoal) ? p.dailyXpGoal : fb.dailyXpGoal,
      dailyGoalClaimedDate: typeof p.dailyGoalClaimedDate === 'string' ? p.dailyGoalClaimedDate : null,
      totalXp: Math.floor(clampNum(p.totalXp, 0)),
      reviewsCompleted: Math.floor(clampNum(p.reviewsCompleted, 0)),
      lastDailyCompletedDate: lastDaily,
      completedDailyDates: Array.from(dailySet),
      claimedAdventDoors: Array.isArray(p.claimedAdventDoors) ? p.claimedAdventDoors.filter((n) => typeof n === 'number') : [],
      ownedPlateSkins: ownedPlates,
      equippedPlateSkin: p.equippedPlateSkin && ownedPlates.includes(p.equippedPlateSkin) ? p.equippedPlateSkin : 'default',
      ownedKeySkins: ownedKeys,
      equippedKeySkin: p.equippedKeySkin && ownedKeys.includes(p.equippedKeySkin) ? p.equippedKeySkin : 'ivory',
      cefrLevel: activeProf.cefrLevel ?? null,
      cefrScorePct: activeProf.cefrScorePct ?? 0,
      xpHistory: sanitizeXpHistory(p.xpHistory),
      dailyQuests: sanitizeQuestCycle(p.dailyQuests),
      weeklyQuests: sanitizeQuestCycle(p.weeklyQuests),
      questsClaimedTotal: Math.floor(clampNum(p.questsClaimedTotal, 0)),
      reminderEnabled: p.reminderEnabled === true,
      reminderTime: isValidReminderTime(p.reminderTime) ? p.reminderTime : fb.reminderTime,
      lastReminderDate: typeof p.lastReminderDate === 'string' ? p.lastReminderDate : null,
      lostStreakValue: Math.floor(clampNum(p.lostStreakValue, 0)),
      lostStreakAt: typeof p.lostStreakAt === 'number' && Number.isFinite(p.lostStreakAt) && p.lostStreakAt > 0 ? p.lostStreakAt : null,
      relaxedMode: p.relaxedMode === true,
      tiltGravity: p.tiltGravity === true,
    };
    if (loaded.dailyXpDate && loaded.dailyXp > 0 && !loaded.xpHistory[loaded.dailyXpDate]) {
      loaded.xpHistory[loaded.dailyXpDate] = loaded.dailyXp;
    }
    if (!modeMigratedV32 || !musicMigratedV32) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(loaded));
      } catch {
        // Ignore storage errors in sandboxed contexts
      }
    }
    return loaded;
  } catch {
    return fb;
  }
}

export function persistSave(save: SaveState): void {
  try {
    syncActiveToLangProfile(save);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage errors in sandboxed iframes
  }
}

export function switchActiveLanguage(save: SaveState, newLang: TargetLang): void {
  if (save.lang === newLang) return;
  syncActiveToLangProfile(save);
  applyLangProfileToActive(save, newLang);
  persistSave(save);
}

export function getTotalLearnedWordsAllLangs(save: SaveState): Record<TargetLang, number> {
  syncActiveToLangProfile(save);
  const counts = {} as Record<TargetLang, number>;
  for (const lg of ALL_LANGS) {
    counts[lg] = Object.keys(save.langProgress[lg]?.dictionary ?? {}).length;
  }
  return counts;
}

export function exportSaveCode(save: SaveState): string {
  syncActiveToLangProfile(save);
  const json = JSON.stringify(save);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin);
}

export function importSaveCode(code: string): SaveState | null {
  try {
    const clean = code.trim();
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    return importSaveJson(json);
  } catch {
    return null;
  }
}

export function exportSaveJson(save: SaveState): string {
  syncActiveToLangProfile(save);
  return JSON.stringify({ app: 'LexiScrew', schemaVersion: 5, exportedAt: new Date().toISOString(), data: save }, null, 2);
}

export function importSaveJson(rawJson: string): SaveState | null {
  try {
    const parsed = JSON.parse(rawJson.trim()) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return null;
    const payload = (parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed) as Record<string, unknown>;
    if (typeof payload.gears !== 'number') return null;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return loadSave();
  } catch {
    return null;
  }
}

export function upsertDictionaryWord(
  save: SaveState,
  word: VocabWord,
  deltaMastery: number,
  quizCorrect = false,
): DictionaryEntry {
  const quality: 0 | 1 | 2 | 3 = quizCorrect ? (deltaMastery >= 2 ? 3 : 2) : deltaMastery <= 0 ? 0 : 1;
  const extra = deltaMastery >= 2 ? deltaMastery - 1 : 0;
  return recordWordReview(save, word, quality, extra);
}

export function addBoosterCharge(save: SaveState, booster: BoosterType, amount: number): void {
  save.boosters[booster] = Math.max(0, save.boosters[booster] + amount);
  persistSave(save);
}

export function markLevelCleared(save: SaveState, levelId: number, stars: number, elapsedSec?: number): boolean {
  const prev = save.levels[levelId];
  const safeSec = typeof elapsedSec === 'number' && Number.isFinite(elapsedSec) && elapsedSec > 0 ? Math.max(1, Math.round(elapsedSec)) : undefined;
  const isNewBestTime = safeSec !== undefined && (prev?.bestTimeSec === undefined || safeSec < prev.bestTimeSec);
  const bestTimeSec =
    safeSec !== undefined
      ? prev?.bestTimeSec !== undefined
        ? Math.min(prev.bestTimeSec, safeSec)
        : safeSec
      : prev?.bestTimeSec;
  save.levels[levelId] = {
    completed: true,
    bestStars: Math.max(prev?.bestStars ?? 0, stars),
    timesPlayed: (prev?.timesPlayed ?? 0) + 1,
    ...(bestTimeSec !== undefined ? { bestTimeSec } : {}),
  };
  if (levelId >= save.highestUnlockedLevel) {
    save.highestUnlockedLevel = levelId + 1;
  }
  persistSave(save);
  return isNewBestTime;
}

export function markExpertLevelCleared(save: SaveState, expertId: number, stars: number, elapsedSec?: number): boolean {
  const prev = save.expertLevels[expertId];
  const safeSec = typeof elapsedSec === 'number' && Number.isFinite(elapsedSec) && elapsedSec > 0 ? Math.max(1, Math.round(elapsedSec)) : undefined;
  const isNewBestTime = safeSec !== undefined && (prev?.bestTimeSec === undefined || safeSec < prev.bestTimeSec);
  const bestTimeSec =
    safeSec !== undefined
      ? prev?.bestTimeSec !== undefined
        ? Math.min(prev.bestTimeSec, safeSec)
        : safeSec
      : prev?.bestTimeSec;
  save.expertLevels[expertId] = {
    completed: true,
    bestStars: Math.max(prev?.bestStars ?? 0, stars),
    timesPlayed: (prev?.timesPlayed ?? 0) + 1,
    ...(bestTimeSec !== undefined ? { bestTimeSec } : {}),
  };
  if (expertId >= save.highestExpertLevel) {
    save.highestExpertLevel = expertId + 1;
  }
  persistSave(save);
  return isNewBestTime;
}

export function markDailyDateCompleted(save: SaveState, dateKey: string): boolean {
  const alreadyDone = save.completedDailyDates.includes(dateKey);
  if (!alreadyDone) {
    save.completedDailyDates.push(dateKey);
    persistSave(save);
  }
  return !alreadyDone;
}

export function recordBossWin(save: SaveState, bossIndex: number, moves: number, timeSec: number): void {
  const prev = save.bossRecords[bossIndex];
  if (!prev) {
    save.bossRecords[bossIndex] = { wins: 1, bestMoves: moves, bestTimeSec: Math.max(1, Math.round(timeSec)) };
  } else {
    prev.wins += 1;
    prev.bestMoves = Math.min(prev.bestMoves, moves);
    prev.bestTimeSec = Math.min(prev.bestTimeSec, Math.max(1, Math.round(timeSec)));
  }
  persistSave(save);
}
