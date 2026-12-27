import { getLocalDateKey } from './progression';
import { recordQuestEvent } from './quests';
import { persistSave } from './storage';
import {
  DAILY_GOAL_REWARD_GEARS,
  STREAK_FREEZE_COST,
  STREAK_FREEZE_MAX,
  STREAK_REPAIR_BASE_COST,
  STREAK_REPAIR_MAX_COST,
  STREAK_REPAIR_PER_DAY,
  STREAK_REPAIR_WINDOW_MS,
  type SaveState,
} from './types';

function parseDateKeyToUtcDay(dateKey: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  return Math.floor(Date.UTC(y, mo, d) / 86_400_000);
}

function diffDays(fromKey: string, toKey: string): number {
  const a = parseDateKeyToUtcDay(fromKey);
  const b = parseDateKeyToUtcDay(toKey);
  if (a === null || b === null) return 0;
  return b - a;
}

export function getTodayXp(save: SaveState, todayKey = getLocalDateKey()): number {
  return save.dailyXpDate === todayKey ? save.dailyXp : 0;
}

/**
 * Checks whether the player missed 1–2 days since their last activity and
 * silently applies streak freezes (up to STREAK_FREEZE_MAX) to keep the streak.
 */
export function checkAndApplyStreakFreeze(
  save: SaveState,
  todayKey = getLocalDateKey(),
): { frozeCount: number; streakLost: boolean } {
  let changed = false;
  if (save.dailyXpDate !== todayKey) {
    save.dailyXpDate = todayKey;
    save.dailyXp = 0;
    changed = true;
  }

  const nowMs = Date.now();
  if (save.lostStreakAt !== null && nowMs - save.lostStreakAt > STREAK_REPAIR_WINDOW_MS) {
    save.lostStreakValue = 0;
    save.lostStreakAt = null;
    changed = true;
  }

  const lastKey = save.lastActivityDate ?? save.lastDailyCompletedDate;
  if (!lastKey || save.dailyStreak <= 0) {
    if (changed) persistSave(save);
    return { frozeCount: 0, streakLost: false };
  }

  const gap = diffDays(lastKey, todayKey);
  if (gap <= 1) {
    if (changed) persistSave(save);
    return { frozeCount: 0, streakLost: false };
  }

  const missedDays = gap - 1;
  if (missedDays > 0 && missedDays <= save.streakFreezes) {
    save.streakFreezes -= missedDays;
    save.lastFreezeUsedDate = todayKey;
    // Anchor lastActivityDate to yesterday so today's activity keeps the streak alive
    const [y, mo, d] = todayKey.split('-').map(Number);
    const yest = new Date(y, mo - 1, d);
    yest.setDate(yest.getDate() - 1);
    save.lastActivityDate = getLocalDateKey(yest);
    persistSave(save);
    return { frozeCount: missedDays, streakLost: false };
  }

  if (save.dailyStreak >= 2) {
    save.lostStreakValue = save.dailyStreak;
    save.lostStreakAt = nowMs;
  }
  save.dailyStreak = 0;
  persistSave(save);
  return { frozeCount: 0, streakLost: true };
}

export function recordLearningActivity(
  save: SaveState,
  xpEarned: number,
  todayKey = getLocalDateKey(),
): { xpAdded: number; streakIncremented: boolean; goalJustCompleted: boolean } {
  const safeXp = Math.max(0, Math.round(xpEarned));
  if (save.dailyXpDate !== todayKey) {
    save.dailyXpDate = todayKey;
    save.dailyXp = 0;
  }

  const prevXp = save.dailyXp;
  save.dailyXp += safeXp;
  save.totalXp += safeXp;

  if (!save.xpHistory || typeof save.xpHistory !== 'object') {
    save.xpHistory = {};
  }
  save.xpHistory[todayKey] = (save.xpHistory[todayKey] ?? 0) + safeXp;
  const histKeys = Object.keys(save.xpHistory).sort();
  if (histKeys.length > 21) {
    for (const oldKey of histKeys.slice(0, histKeys.length - 21)) {
      delete save.xpHistory[oldKey];
    }
  }

  let streakIncremented = false;
  const lastKey = save.lastActivityDate;
  if (lastKey !== todayKey) {
    const gap = lastKey ? diffDays(lastKey, todayKey) : 999;
    if (gap === 1 && save.dailyStreak > 0) {
      save.dailyStreak += 1;
    } else if (save.dailyStreak <= 0 || gap > 1) {
      save.dailyStreak = 1;
    }
    save.lastActivityDate = todayKey;
    streakIncremented = true;
  }

  if (save.dailyStreak > save.bestDailyStreak) {
    save.bestDailyStreak = save.dailyStreak;
  }

  let goalJustCompleted = false;
  if (
    prevXp < save.dailyXpGoal &&
    save.dailyXp >= save.dailyXpGoal &&
    save.dailyGoalClaimedDate !== todayKey
  ) {
    save.dailyGoalClaimedDate = todayKey;
    save.gears += DAILY_GOAL_REWARD_GEARS;
    goalJustCompleted = true;
  }

  recordQuestEvent(save, { xpEarned: safeXp });
  persistSave(save);
  return { xpAdded: safeXp, streakIncremented, goalJustCompleted };
}

export function getStreakRepairCost(lostDays: number): number {
  return Math.min(
    STREAK_REPAIR_MAX_COST,
    STREAK_REPAIR_BASE_COST + Math.max(0, Math.floor(lostDays)) * STREAK_REPAIR_PER_DAY,
  );
}

export function canRepairStreak(
  save: SaveState,
  now = Date.now(),
): { available: boolean; lostValue: number; cost: number; hoursLeft: number } {
  if (
    save.dailyStreak !== 0 ||
    save.lostStreakValue < 2 ||
    save.lostStreakAt === null ||
    now - save.lostStreakAt >= STREAK_REPAIR_WINDOW_MS
  ) {
    return { available: false, lostValue: 0, cost: 0, hoursLeft: 0 };
  }
  const hoursLeft = Math.max(
    1,
    Math.ceil((STREAK_REPAIR_WINDOW_MS - (now - save.lostStreakAt)) / 3_600_000),
  );
  return {
    available: true,
    lostValue: save.lostStreakValue,
    cost: getStreakRepairCost(save.lostStreakValue),
    hoursLeft,
  };
}

export function repairStreak(
  save: SaveState,
  todayKey = getLocalDateKey(),
  now = Date.now(),
): { ok: boolean; message: string } {
  const info = canRepairStreak(save, now);
  if (!info.available) {
    return {
      ok: false,
      message: 'Час для відновлення серії вичерпано або серія активна.',
    };
  }
  if (save.gears < info.cost) {
    return {
      ok: false,
      message: `Потрібно ${info.cost} 💎 для відновлення серії.`,
    };
  }
  save.gears -= info.cost;
  save.dailyStreak = info.lostValue;
  if (save.dailyStreak > save.bestDailyStreak) {
    save.bestDailyStreak = save.dailyStreak;
  }
  if (getTodayXp(save, todayKey) > 0) {
    save.lastActivityDate = todayKey;
  } else {
    const [y, mo, d] = todayKey.split('-').map(Number);
    const yest = new Date(y, mo - 1, d);
    yest.setDate(yest.getDate() - 1);
    save.lastActivityDate = getLocalDateKey(yest);
  }
  save.lostStreakValue = 0;
  save.lostStreakAt = null;
  persistSave(save);
  return {
    ok: true,
    message: `Серію ${info.lostValue} дн. відновлено!`,
  };
}

export function buyStreakFreeze(save: SaveState): { ok: boolean; message: string } {
  if (save.streakFreezes >= STREAK_FREEZE_MAX) {
    return {
      ok: false,
      message: `У тебе вже максимум заморозок (${STREAK_FREEZE_MAX}/${STREAK_FREEZE_MAX}).`,
    };
  }
  if (save.gears < STREAK_FREEZE_COST) {
    return {
      ok: false,
      message: `Потрібно ${STREAK_FREEZE_COST} 💎 для заморозки серії.`,
    };
  }
  save.gears -= STREAK_FREEZE_COST;
  save.streakFreezes += 1;
  persistSave(save);
  return {
    ok: true,
    message: `Придбано заморозку серії (${save.streakFreezes}/${STREAK_FREEZE_MAX})!`,
  };
}

export function computeLevelStars(
  stats: { usedRescue: boolean; orderPenaltyTotal: number; elapsedSec?: number },
  quizCorrect: number,
  quizTotal: number,
  speedParSec?: number,
): 1 | 2 | 3 {
  const fastClear =
    speedParSec !== undefined && (stats.elapsedSec ?? Infinity) <= speedParSec && stats.orderPenaltyTotal <= 45;
  if (quizTotal > 0 && quizCorrect === quizTotal && !stats.usedRescue && (stats.orderPenaltyTotal <= 30 || fastClear)) {
    return 3;
  }
  if ((quizTotal > 0 && quizCorrect / quizTotal >= 0.66) || !stats.usedRescue) {
    return 2;
  }
  return 1;
}

export function getTotalCampaignStars(save: SaveState): { earned: number; max: number } {
  let earned = 0;
  for (let id = 1; id <= 50; id++) {
    const st = save.levels[id]?.bestStars ?? 0;
    earned += Math.max(0, Math.min(3, st));
  }
  return { earned, max: 150 };
}
