import type {
  BoosterType,
  DictionaryEntry,
  DifficultyId,
  KeySkinId,
  PlateSkinId,
  SaveState,
  ThemeId,
  VocabTrack,
  VocabWord,
} from './types';

const STORAGE_KEY = 'lexiscrew_steampunk_save_v3';
const LEGACY_KEYS = ['lexiscrew_steampunk_save_v2', 'lexiscrew_steampunk_save_v1'];

const VALID_PLATES: PlateSkinId[] = ['default', 'stained', 'candy', 'copper', 'crystal'];
const VALID_KEYS: KeySkinId[] = ['ivory', 'obsidian', 'royal_gold', 'festive'];

export function createDefaultSave(): SaveState {
  return {
    gears: 160,
    hints: 3,
    theme: 'christmas',
    difficulty: 'normal',
    mode: 'UA_TO_EN',
    track: 'XMAS',
    soundEnabled: true,
    musicEnabled: true,
    musicVolume: 0.75,
    hapticsEnabled: true,
    boosters: { drill: 2, magnet: 2, hammer: 2, magnifier: 2 },
    levels: {},
    highestUnlockedLevel: 1,
    dictionary: {},
    bossRecords: {},
    claimedAchievements: [],
    perfectQuizCount: 0,
    maxCleanCombo: 0,
    blitzBestScore: 0,
    blitzBestWords: 0,
    dailyStreak: 0,
    lastDailyCompletedDate: null,
    claimedAdventDoors: [],
    ownedPlateSkins: ['default'],
    equippedPlateSkin: 'default',
    ownedKeySkins: ['ivory'],
    equippedKeySkin: 'ivory',
  };
}

function isValidTheme(t: unknown): t is ThemeId {
  return t === 'christmas' || t === 'dark' || t === 'light';
}

function isValidDifficulty(d: unknown): d is DifficultyId {
  return d === 'easy' || d === 'normal' || d === 'hard';
}

function isValidTrack(t: unknown): t is VocabTrack {
  return t === 'A1' || t === 'A2' || t === 'B1' || t === 'B2' || t === 'C1' || t === 'XMAS' || t === 'IT' || t === 'TRAVEL';
}

function clampNum(v: unknown, fb: number, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fb;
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
    const p = JSON.parse(raw) as Partial<Omit<SaveState, 'track'>> & { track?: string };
    const mappedTrack = p.track === 'A2_B1' ? 'B1' : p.track;
    const ownedPlates = Array.isArray(p.ownedPlateSkins)
      ? Array.from(new Set(['default' as PlateSkinId, ...p.ownedPlateSkins.filter((s): s is PlateSkinId => VALID_PLATES.includes(s))]))
      : fb.ownedPlateSkins;
    const ownedKeys = Array.isArray(p.ownedKeySkins)
      ? Array.from(new Set(['ivory' as KeySkinId, ...p.ownedKeySkins.filter((s): s is KeySkinId => VALID_KEYS.includes(s))]))
      : fb.ownedKeySkins;

    return {
      gears: Math.floor(clampNum(p.gears, fb.gears)),
      hints: Math.floor(clampNum(p.hints, fb.hints)),
      theme: isValidTheme(p.theme) ? p.theme : fb.theme,
      difficulty: isValidDifficulty(p.difficulty) ? p.difficulty : fb.difficulty,
      mode: p.mode === 'EN_TO_UA' ? 'EN_TO_UA' : 'UA_TO_EN',
      track: isValidTrack(mappedTrack) ? mappedTrack : fb.track,
      soundEnabled: typeof p.soundEnabled === 'boolean' ? p.soundEnabled : true,
      musicEnabled: typeof p.musicEnabled === 'boolean' ? p.musicEnabled : true,
      musicVolume: clampNum(p.musicVolume, fb.musicVolume, 0, 1),
      hapticsEnabled: typeof p.hapticsEnabled === 'boolean' ? p.hapticsEnabled : true,
      boosters: {
        drill: Math.floor(clampNum(p.boosters?.drill, 2)),
        magnet: Math.floor(clampNum(p.boosters?.magnet, 2)),
        hammer: Math.floor(clampNum(p.boosters?.hammer, 2)),
        magnifier: Math.floor(clampNum(p.boosters?.magnifier, 2)),
      },
      levels: p.levels && typeof p.levels === 'object' ? p.levels : {},
      highestUnlockedLevel: Math.max(1, Math.floor(clampNum(p.highestUnlockedLevel, 1))),
      dictionary: p.dictionary && typeof p.dictionary === 'object' ? p.dictionary : {},
      bossRecords: p.bossRecords && typeof p.bossRecords === 'object' ? p.bossRecords : {},
      claimedAchievements: Array.isArray(p.claimedAchievements) ? p.claimedAchievements.filter((x) => typeof x === 'string') : [],
      perfectQuizCount: Math.floor(clampNum(p.perfectQuizCount, 0)),
      maxCleanCombo: Math.floor(clampNum(p.maxCleanCombo, 0)),
      blitzBestScore: Math.floor(clampNum(p.blitzBestScore, 0)),
      blitzBestWords: Math.floor(clampNum(p.blitzBestWords, 0)),
      dailyStreak: Math.floor(clampNum(p.dailyStreak, 0)),
      lastDailyCompletedDate: typeof p.lastDailyCompletedDate === 'string' ? p.lastDailyCompletedDate : null,
      claimedAdventDoors: Array.isArray(p.claimedAdventDoors) ? p.claimedAdventDoors.filter((n) => typeof n === 'number') : [],
      ownedPlateSkins: ownedPlates,
      equippedPlateSkin: p.equippedPlateSkin && ownedPlates.includes(p.equippedPlateSkin) ? p.equippedPlateSkin : 'default',
      ownedKeySkins: ownedKeys,
      equippedKeySkin: p.equippedKeySkin && ownedKeys.includes(p.equippedKeySkin) ? p.equippedKeySkin : 'ivory',
    };
  } catch {
    return fb;
  }
}

export function persistSave(save: SaveState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage errors in sandboxed iframes
  }
}

export function exportSaveCode(save: SaveState): string {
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
    const parsed = JSON.parse(json) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.gears !== 'number') return null;
    localStorage.setItem(STORAGE_KEY, json);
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
  const existing = save.dictionary[word.id];
  const now = Date.now();
  if (existing) {
    existing.seenCount += 1;
    existing.lastSeenAt = now;
    if (quizCorrect) existing.correctQuizCount += 1;
    existing.mastery = Math.max(0, Math.min(3, existing.mastery + deltaMastery));
    persistSave(save);
    return existing;
  }
  const entry: DictionaryEntry = {
    wordId: word.id,
    en: word.en,
    ua: word.ua,
    track: word.track,
    mastery: Math.max(0, Math.min(3, deltaMastery)),
    seenCount: 1,
    correctQuizCount: quizCorrect ? 1 : 0,
    lastSeenAt: now,
  };
  save.dictionary[word.id] = entry;
  persistSave(save);
  return entry;
}

export function addBoosterCharge(save: SaveState, booster: BoosterType, amount: number): void {
  save.boosters[booster] = Math.max(0, save.boosters[booster] + amount);
  persistSave(save);
}

export function markLevelCleared(save: SaveState, levelId: number, stars: number): void {
  const prev = save.levels[levelId];
  save.levels[levelId] = {
    completed: true,
    bestStars: Math.max(prev?.bestStars ?? 0, stars),
    timesPlayed: (prev?.timesPlayed ?? 0) + 1,
  };
  if (levelId >= save.highestUnlockedLevel) {
    save.highestUnlockedLevel = levelId + 1;
  }
  persistSave(save);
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
