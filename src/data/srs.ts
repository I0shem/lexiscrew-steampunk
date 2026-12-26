import { persistSave } from './storage';
import {
  MASTERY_MAX,
  type DictionaryEntry,
  type SaveState,
  type VocabWord,
} from './types';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Automatic SM-2-inspired spaced repetition update driven purely by player
 * performance (no manual bookmarking or star buttons).
 *
 * quality:
 *  0 = wrong answer
 *  1 = correct with hint or order errors
 *  2 = standard correct answer
 *  3 = clean/perfect answer
 */
export function recordWordReview(
  save: SaveState,
  word: VocabWord,
  quality: 0 | 1 | 2 | 3,
  extraMasteryStep = 0,
): DictionaryEntry {
  const now = Date.now();
  const lang = word.lang ?? save.lang;
  let entry = save.dictionary[word.id];

  if (!entry) {
    entry = {
      wordId: word.id,
      en: word.en,
      ua: word.ua,
      track: word.track,
      lang,
      article: word.article,
      mastery: 0,
      seenCount: 0,
      correctQuizCount: 0,
      wrongCount: 0,
      srsIntervalDays: 0,
      srsEase: 2.3,
      nextReviewAt: now,
      streakCorrect: 0,
      lastSeenAt: now,
    };
    save.dictionary[word.id] = entry;
  }

  entry.seenCount += 1;
  entry.lastSeenAt = now;
  entry.lang = entry.lang ?? lang;
  if (word.article && !entry.article) entry.article = word.article;

  const prevEase = typeof entry.srsEase === 'number' && Number.isFinite(entry.srsEase) ? entry.srsEase : 2.3;
  const prevInterval = typeof entry.srsIntervalDays === 'number' && Number.isFinite(entry.srsIntervalDays) ? entry.srsIntervalDays : 0;
  const prevStreak = typeof entry.streakCorrect === 'number' && Number.isFinite(entry.streakCorrect) ? entry.streakCorrect : 0;
  const prevWrong = typeof entry.wrongCount === 'number' && Number.isFinite(entry.wrongCount) ? entry.wrongCount : 0;

  if (quality === 0) {
    entry.wrongCount = prevWrong + 1;
    entry.streakCorrect = 0;
    entry.srsEase = Math.max(1.3, Number((prevEase - 0.2).toFixed(2)));
    entry.srsIntervalDays = 0.01;
    entry.nextReviewAt = now + Math.round(0.01 * DAY_MS);
    entry.mastery = Math.max(0, entry.mastery - 1);
  } else {
    entry.correctQuizCount += 1;
    entry.streakCorrect = prevStreak + 1;

    const easeDelta = quality === 3 ? 0.12 : quality === 2 ? 0.04 : -0.05;
    entry.srsEase = Math.max(1.3, Math.min(2.8, Number((prevEase + easeDelta).toFixed(2))));

    let nextIntervalDays: number;
    if (prevInterval < 0.2) {
      nextIntervalDays = quality === 1 ? 0.25 : 0.5;
    } else if (prevInterval < 1) {
      nextIntervalDays = quality === 1 ? 1 : 2;
    } else {
      const mult = quality === 1 ? Math.max(1.1, entry.srsEase * 0.7) : entry.srsEase;
      nextIntervalDays = Math.min(90, Math.max(1, Math.round(prevInterval * mult)));
    }
    entry.srsIntervalDays = nextIntervalDays;
    entry.nextReviewAt = now + Math.round(nextIntervalDays * DAY_MS);

    const baseDelta = quality >= 2 ? 1 : 0;
    entry.mastery = Math.max(0, Math.min(MASTERY_MAX, entry.mastery + baseDelta + extraMasteryStep));
  }

  persistSave(save);
  return entry;
}

function entryToVocabWord(e: DictionaryEntry, fallbackLang: SaveState['lang']): VocabWord {
  return {
    id: e.wordId,
    en: e.en,
    ua: e.ua,
    track: e.track,
    lang: e.lang ?? fallbackLang,
    article: e.article,
  };
}

export function isEntryDueForReview(entry: DictionaryEntry, now = Date.now()): boolean {
  const nextDue = typeof entry.nextReviewAt === 'number' ? entry.nextReviewAt : 0;
  if (nextDue <= now) return true;
  if ((entry.wrongCount ?? 0) > 0 && entry.mastery < 3) return true;
  return false;
}

export function getDueReviewWords(save: SaveState, now = Date.now()): VocabWord[] {
  const entries = Object.values(save.dictionary).filter((e) => isEntryDueForReview(e, now));
  entries.sort((a, b) => {
    const aDue = typeof a.nextReviewAt === 'number' ? a.nextReviewAt : 0;
    const bDue = typeof b.nextReviewAt === 'number' ? b.nextReviewAt : 0;
    const aScore = (a.wrongCount ?? 0) > 0 ? 0 : 1;
    const bScore = (b.wrongCount ?? 0) > 0 ? 0 : 1;
    if (aScore !== bScore) return aScore - bScore;
    if (a.mastery !== b.mastery) return a.mastery - b.mastery;
    return aDue - bDue;
  });
  return entries.map((e) => entryToVocabWord(e, save.lang));
}

export function getMistakeWords(save: SaveState): VocabWord[] {
  const entries = Object.values(save.dictionary).filter(
    (e) => (e.wrongCount ?? 0) > 0 || e.mastery <= 1,
  );
  entries.sort((a, b) => {
    const dw = (b.wrongCount ?? 0) - (a.wrongCount ?? 0);
    if (dw !== 0) return dw;
    if (a.mastery !== b.mastery) return a.mastery - b.mastery;
    return a.lastSeenAt - b.lastSeenAt;
  });
  return entries.slice(0, 30).map((e) => entryToVocabWord(e, save.lang));
}

export function formatNextReviewShort(entry: DictionaryEntry, now = Date.now()): string {
  const nextAt = typeof entry.nextReviewAt === 'number' ? entry.nextReviewAt : 0;
  const diffMs = nextAt - now;
  if (diffMs <= 60_000) return 'Зараз до повторення';
  const hours = Math.ceil(diffMs / (60 * 60 * 1000));
  if (hours < 24) return `Через ${hours} год`;
  const days = Math.ceil(diffMs / DAY_MS);
  return `Через ${days} дн.`;
}
