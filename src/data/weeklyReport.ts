import { getLocalDateKey } from './progression';
import { getTodayXp } from './retention';
import { persistSave } from './storage';
import { getVocabularyForLang } from './vocabulary';
import {
  ALL_CEFR_LEVELS,
  ALL_TRACKS,
  MASTERY_MAX,
  TRACK_META,
  type CefrLevel,
  type ReminderTimeSlot,
  type SaveState,
  type VocabTrack,
} from './types';

export interface XpDayBar {
  dateKey: string;
  label: string;
  xp: number;
  goalMet: boolean;
  isToday: boolean;
}

export interface CefrBandStat {
  level: CefrLevel;
  seen: number;
  mastered: number;
  total: number;
  pct: number;
}

export interface TrackAccuracyStat {
  track: VocabTrack;
  label: string;
  seen: number;
  accuracyPct: number;
  avgMastery: number;
}

export interface WeeklyReport {
  days: XpDayBar[];
  weekTotalXp: number;
  activeDays: number;
  maxDayXp: number;
  srsStages: number[]; // length 5 for mastery 0..4
  totalDictWords: number;
  cefrCoverage: CefrBandStat[];
  weakestTrack: TrackAccuracyStat | null;
  strongestTrack: TrackAccuracyStat | null;
}

const WEEKDAY_UK = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

export const REMINDER_SLOTS: Array<{ slot: ReminderTimeSlot; label: string }> = [
  { slot: '09:00', label: '09:00 · Ранок' },
  { slot: '14:00', label: '14:00 · День' },
  { slot: '19:30', label: '19:30 · Вечір' },
  { slot: '21:00', label: '21:00 · Перед сном' },
];

export function buildWeeklyReport(save: SaveState, now = new Date()): WeeklyReport {
  const days: XpDayBar[] = [];
  const todayKey = getLocalDateKey(now);
  let weekTotalXp = 0;
  let activeDays = 0;
  let maxDayXp: number = save.dailyXpGoal;

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = getLocalDateKey(d);
    const histXp = save.xpHistory?.[key] ?? 0;
    const xp = key === todayKey ? Math.max(histXp, getTodayXp(save, todayKey)) : histXp;
    weekTotalXp += xp;
    if (xp > 0) activeDays += 1;
    if (xp > maxDayXp) maxDayXp = xp;
    days.push({
      dateKey: key,
      label: WEEKDAY_UK[d.getDay()],
      xp,
      goalMet: xp >= save.dailyXpGoal,
      isToday: key === todayKey,
    });
  }

  const srsStages = [0, 0, 0, 0, 0];
  const entries = Object.values(save.dictionary);
  for (const e of entries) {
    const m = Math.max(0, Math.min(MASTERY_MAX, Math.floor(e.mastery ?? 0)));
    srsStages[m] += 1;
  }

  const byTrack = getVocabularyForLang(save.lang);
  const cefrCoverage: CefrBandStat[] = ALL_CEFR_LEVELS.map((level) => {
    const words = byTrack[level] ?? [];
    let seen = 0;
    let mastered = 0;
    for (const w of words) {
      const e = save.dictionary[w.id];
      if (!e) continue;
      seen += 1;
      if (e.mastery >= 3) mastered += 1;
    }
    return {
      level,
      seen,
      mastered,
      total: words.length,
      pct: words.length > 0 ? Math.round((seen / words.length) * 100) : 0,
    };
  });

  const trackStats: TrackAccuracyStat[] = [];
  for (const track of ALL_TRACKS) {
    const tEntries = entries.filter((e) => e.track === track);
    if (tEntries.length < 2) continue;
    let correct = 0;
    let wrong = 0;
    let masterySum = 0;
    for (const e of tEntries) {
      correct += Math.max(0, e.correctQuizCount ?? 0);
      wrong += Math.max(0, e.wrongCount ?? 0);
      masterySum += Math.max(0, e.mastery ?? 0);
    }
    const attempts = correct + wrong;
    const accuracyPct = attempts > 0 ? Math.round((correct / attempts) * 100) : Math.round((masterySum / (tEntries.length * MASTERY_MAX)) * 100);
    trackStats.push({
      track,
      label: TRACK_META[track].label,
      seen: tEntries.length,
      accuracyPct,
      avgMastery: Number((masterySum / tEntries.length).toFixed(1)),
    });
  }

  trackStats.sort((a, b) => a.accuracyPct - b.accuracyPct || a.avgMastery - b.avgMastery);
  const weakestTrack = trackStats.length > 0 ? trackStats[0] : null;
  const strongestTrack = trackStats.length > 0 ? trackStats[trackStats.length - 1] : null;

  return {
    days,
    weekTotalXp,
    activeDays,
    maxDayXp,
    srsStages,
    totalDictWords: entries.length,
    cefrCoverage,
    weakestTrack,
    strongestTrack,
  };
}

export function getNotificationPermissionStatus(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export async function requestReminderPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export async function sendLocalStudyNotification(title: string, body: string): Promise<boolean> {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, {
          body,
          tag: 'lexiscrew-study-reminder',
          icon: './favicon.svg',
        });
        return true;
      }
    }
  } catch {
    // Fallback below to plain Notification constructor
  }
  try {
    new Notification(title, { body, tag: 'lexiscrew-study-reminder' });
    return true;
  } catch {
    return false;
  }
}

export function checkDueStudyReminder(save: SaveState, now = new Date()): string | null {
  if (!save.reminderEnabled) return null;
  const todayKey = getLocalDateKey(now);
  if (save.lastReminderDate === todayKey) return null;
  if (getTodayXp(save, todayKey) >= save.dailyXpGoal) return null;

  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const currentHHMM = `${hh}:${mm}`;
  if (currentHHMM < save.reminderTime) return null;

  save.lastReminderDate = todayKey;
  persistSave(save);

  const remaining = Math.max(0, save.dailyXpGoal - getTodayXp(save, todayKey));
  const msg = `⏰ Час короткої практики! До цілі дня залишилося ${remaining} XP.`;
  void sendLocalStudyNotification('LexiScrew · Друкарська Майстерня', msg);
  return msg;
}
