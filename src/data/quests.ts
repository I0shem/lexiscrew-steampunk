import { getLocalDateKey } from './progression';
import { addBoosterCharge, persistSave } from './storage';
import { BOOSTER_META, type BoosterType, type SaveState } from './types';

export type QuestMetric =
  | 'wordsCollected'
  | 'levelsCleared'
  | 'xpEarned'
  | 'quizCorrect'
  | 'wordlePlayed'
  | 'orderHits'
  | 'starsEarned'
  | 'cleanWords';

export interface QuestDef {
  id: string;
  scope: 'daily' | 'weekly';
  metric: QuestMetric;
  target: number;
  rewardGears: number;
  rewardBooster?: BoosterType;
  rewardHints?: number;
  emoji: string;
  title: string;
  desc: string;
}

export const DAILY_CHEST_GEARS = 70;
export const DAILY_CHEST_HINTS = 1;
export const WEEKLY_CHEST_GEARS = 150;
export const WEEKLY_CHEST_HINTS = 1;
export const WEEKLY_CHEST_BOOSTER: BoosterType = 'hammer';

const DAILY_CAT_A: QuestDef[] = [
  { id: 'd_words_6', scope: 'daily', metric: 'wordsCollected', target: 6, rewardGears: 30, emoji: '🔤', title: 'Збирач слів', desc: 'Збери або закріпи 6 слів сьогодні' },
  { id: 'd_order_10', scope: 'daily', metric: 'orderHits', target: 10, rewardGears: 30, emoji: '🎯', title: 'Точний порядок', desc: 'Натисни 10 літер по порядку' },
  { id: 'd_clean_3', scope: 'daily', metric: 'cleanWords', target: 3, rewardGears: 35, emoji: '✨', title: 'Чистий друк', desc: 'Збери 3 слова без буфера' },
];

const DAILY_CAT_B: QuestDef[] = [
  { id: 'd_lvl_1', scope: 'daily', metric: 'levelsCleared', target: 1, rewardGears: 35, emoji: '🔩', title: 'Майстер дошки', desc: 'Пройди 1 рівень гри' },
  { id: 'd_stars_3', scope: 'daily', metric: 'starsEarned', target: 3, rewardGears: 35, emoji: '⭐', title: 'Зоряна зміна', desc: 'Здобудь 3 зірки за рівні' },
  { id: 'd_wordle_1', scope: 'daily', metric: 'wordlePlayed', target: 1, rewardGears: 30, emoji: '🟩', title: 'Партія СловоДруку', desc: 'Заверши 1 гру у СловоДрук' },
];

const DAILY_CAT_C: QuestDef[] = [
  { id: 'd_xp_40', scope: 'daily', metric: 'xpEarned', target: 40, rewardGears: 35, emoji: '⚡', title: 'Ритм дня', desc: 'Зароби 40 XP за сьогодні' },
  { id: 'd_quiz_5', scope: 'daily', metric: 'quizCorrect', target: 5, rewardGears: 30, emoji: '🎓', title: 'Пильна перевірка', desc: 'Дай 5 правильних відповідей у тестах' },
  { id: 'd_xp_50', scope: 'daily', metric: 'xpEarned', target: 50, rewardGears: 40, rewardHints: 1, emoji: '🔥', title: 'Повний оберт', desc: 'Зароби 50 XP за сьогодні' },
];

const WEEKLY_QUESTS: QuestDef[] = [
  {
    id: 'w_xp_250',
    scope: 'weekly',
    metric: 'xpEarned',
    target: 250,
    rewardGears: 95,
    emoji: '🏆',
    title: 'Тижневий темп',
    desc: 'Набери 250 XP за цей тиждень',
  },
  {
    id: 'w_words_25',
    scope: 'weekly',
    metric: 'wordsCollected',
    target: 25,
    rewardGears: 85,
    rewardBooster: 'magnet',
    emoji: '📚',
    title: 'Лексичний марафон',
    desc: 'Збери або закріпи 25 слів за тиждень',
  },
];

function hashKey(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

export function getIsoWeekKey(d = new Date()): string {
  const utc = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getActiveDailyQuests(todayKey = getLocalDateKey()): QuestDef[] {
  const h = hashKey(todayKey);
  return [
    DAILY_CAT_A[h % DAILY_CAT_A.length],
    DAILY_CAT_B[Math.floor(h / 7) % DAILY_CAT_B.length],
    DAILY_CAT_C[Math.floor(h / 19) % DAILY_CAT_C.length],
  ];
}

export function getActiveWeeklyQuests(): QuestDef[] {
  return WEEKLY_QUESTS;
}

export function ensureQuestCycles(
  save: SaveState,
  todayKey = getLocalDateKey(),
  weekKey = getIsoWeekKey(),
): boolean {
  let changed = false;
  if (!save.dailyQuests || save.dailyQuests.key !== todayKey) {
    save.dailyQuests = { key: todayKey, progress: {}, claimedIds: [], chestClaimed: false };
    changed = true;
  }
  if (!save.weeklyQuests || save.weeklyQuests.key !== weekKey) {
    save.weeklyQuests = { key: weekKey, progress: {}, claimedIds: [], chestClaimed: false };
    changed = true;
  }
  return changed;
}

export function recordQuestEvent(
  save: SaveState,
  ev: Partial<Record<QuestMetric, number>>,
): void {
  ensureQuestCycles(save);
  for (const [metric, delta] of Object.entries(ev) as Array<[QuestMetric, number | undefined]>) {
    if (!delta || delta <= 0) continue;
    const safeDelta = Math.round(delta);
    save.dailyQuests.progress[metric] = (save.dailyQuests.progress[metric] ?? 0) + safeDelta;
    save.weeklyQuests.progress[metric] = (save.weeklyQuests.progress[metric] ?? 0) + safeDelta;
  }
}

export function getQuestProgress(save: SaveState, quest: QuestDef): number {
  const cycle = quest.scope === 'daily' ? save.dailyQuests : save.weeklyQuests;
  return Math.min(quest.target, Math.max(0, cycle?.progress?.[quest.metric] ?? 0));
}

export function claimQuestReward(
  save: SaveState,
  scope: 'daily' | 'weekly',
  questId: string,
): { ok: boolean; message: string } {
  ensureQuestCycles(save);
  const quests = scope === 'daily' ? getActiveDailyQuests(save.dailyQuests.key) : getActiveWeeklyQuests();
  const q = quests.find((item) => item.id === questId);
  if (!q) return { ok: false, message: 'Квест не знайдено.' };
  const cycle = scope === 'daily' ? save.dailyQuests : save.weeklyQuests;
  if (cycle.claimedIds.includes(q.id)) return { ok: false, message: 'Нагороду вже отримано.' };
  if ((cycle.progress[q.metric] ?? 0) < q.target) {
    return { ok: false, message: 'Квест ще не завершено.' };
  }

  cycle.claimedIds.push(q.id);
  save.questsClaimedTotal = (save.questsClaimedTotal ?? 0) + 1;
  save.gears += q.rewardGears;
  const parts = [`+${q.rewardGears} 💎`];
  if (q.rewardHints) {
    save.hints += q.rewardHints;
    parts.push(`+${q.rewardHints} 💡`);
  }
  if (q.rewardBooster) {
    addBoosterCharge(save, q.rewardBooster, 1);
    parts.push(`+1 ${BOOSTER_META[q.rewardBooster].name}`);
  }
  persistSave(save);
  return { ok: true, message: `Квест «${q.title}»: ${parts.join(', ')}!` };
}

export function isQuestChestReady(save: SaveState, scope: 'daily' | 'weekly'): boolean {
  const cycle = scope === 'daily' ? save.dailyQuests : save.weeklyQuests;
  if (!cycle || cycle.chestClaimed) return false;
  const quests = scope === 'daily' ? getActiveDailyQuests(cycle.key) : getActiveWeeklyQuests();
  return quests.every((q) => (cycle.progress[q.metric] ?? 0) >= q.target);
}

export function claimQuestChest(
  save: SaveState,
  scope: 'daily' | 'weekly',
): { ok: boolean; message: string } {
  ensureQuestCycles(save);
  const cycle = scope === 'daily' ? save.dailyQuests : save.weeklyQuests;
  if (cycle.chestClaimed) return { ok: false, message: 'Скриню вже відкрито!' };
  if (!isQuestChestReady(save, scope)) {
    return { ok: false, message: 'Виконай усі квести блоку, щоб відкрити скриню.' };
  }

  cycle.chestClaimed = true;
  if (scope === 'daily') {
    save.gears += DAILY_CHEST_GEARS;
    save.hints += DAILY_CHEST_HINTS;
    persistSave(save);
    return { ok: true, message: `Латунна скриня дня: +${DAILY_CHEST_GEARS} 💎, +${DAILY_CHEST_HINTS} 💡!` };
  }

  save.gears += WEEKLY_CHEST_GEARS;
  save.hints += WEEKLY_CHEST_HINTS;
  addBoosterCharge(save, WEEKLY_CHEST_BOOSTER, 1);
  persistSave(save);
  return {
    ok: true,
    message: `Королівська скриня тижня: +${WEEKLY_CHEST_GEARS} 💎, +${WEEKLY_CHEST_HINTS} 💡, +1 ${BOOSTER_META[WEEKLY_CHEST_BOOSTER].name}!`,
  };
}

export function getClaimableQuestsCount(save: SaveState): number {
  ensureQuestCycles(save);
  let count = 0;
  for (const q of getActiveDailyQuests(save.dailyQuests.key)) {
    if (!save.dailyQuests.claimedIds.includes(q.id) && (save.dailyQuests.progress[q.metric] ?? 0) >= q.target) {
      count += 1;
    }
  }
  if (isQuestChestReady(save, 'daily')) count += 1;

  for (const q of getActiveWeeklyQuests()) {
    if (!save.weeklyQuests.claimedIds.includes(q.id) && (save.weeklyQuests.progress[q.metric] ?? 0) >= q.target) {
      count += 1;
    }
  }
  if (isQuestChestReady(save, 'weekly')) count += 1;
  return count;
}
