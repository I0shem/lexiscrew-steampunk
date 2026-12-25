import type { BoosterType, KeySkinId, PlateSkinId, SaveState } from './types';

export interface PlateSkinDef {
  id: PlateSkinId;
  name: string;
  desc: string;
  price: number;
  preview: string;
}

export interface KeySkinDef {
  id: KeySkinId;
  name: string;
  desc: string;
  price: number;
  bg: string;
  fg: string;
  ring: string;
}

export const PLATE_SKINS: PlateSkinDef[] = [
  { id: 'default', name: 'Класичне Скло', desc: 'Адаптується до теми гри', price: 0, preview: 'linear-gradient(135deg,#2d7a64,#a83c3c,#d49836)' },
  { id: 'stained', name: 'Вітражний Собор', desc: 'Ювелірне скло з золотим свинцем', price: 140, preview: 'linear-gradient(135deg,#1d6e7a,#9c2c42,#c98a18)' },
  { id: 'candy', name: 'Карамельна Тростина', desc: 'Святкові мʼятно-малинові смужки', price: 160, preview: 'repeating-linear-gradient(45deg,#c6393c 0 8px,#f8efe0 8px 16px)' },
  { id: 'copper', name: 'Антична Мідь', desc: 'Полірована мідь і теплий бурштин', price: 180, preview: 'linear-gradient(135deg,#a95a32,#d68f45,#6e391b)' },
  { id: 'crystal', name: 'Крижаний Кришталь', desc: 'Сріблясті грані зимового льоду', price: 220, preview: 'linear-gradient(135deg,#7acbe0,#d4f1f8,#4f8ea8)' },
];

export const KEY_SKINS: KeySkinDef[] = [
  { id: 'ivory', name: 'Слонова Кістка', desc: 'Класичні вінтажні клавіші', price: 0, bg: '#f3e7ce', fg: '#241911', ring: '#b68135' },
  { id: 'obsidian', name: 'Чорний Обсидіан', desc: 'Ебонітова клавіша із золотим текстом', price: 130, bg: '#262220', fg: '#f8dc88', ring: '#d8ab54' },
  { id: 'royal_gold', name: 'Королівська Позолота', desc: 'Масивна золота клавіша', price: 190, bg: '#e9bd5c', fg: '#241406', ring: '#7d5014' },
  { id: 'festive', name: 'Різдвяна Емаль', desc: 'Біла емаль і малинові літери', price: 150, bg: '#fff5e8', fg: '#9e1f27', ring: '#2b7a52' },
];

export interface BossMuseumDef {
  bossIndex: number;
  levelId: number;
  name: string;
  emoji: string;
  desc: string;
}

export const BOSS_MUSEUM: BossMuseumDef[] = [
  { bossIndex: 0, levelId: 5, name: 'Повітряний Біплан', emoji: '✈️', desc: '4-шаровий крилатий апарат із паровим манометром' },
  { bossIndex: 1, levelId: 10, name: 'Королівський Хронометр', emoji: '🕰️', desc: 'Механічний годинник із замком, ключем та склом' },
  { bossIndex: 2, levelId: 15, name: 'Різдвяна Ялинка', emoji: '🎄', desc: '5-шарова святкова ялинка з броньованими гайками' },
  { bossIndex: 3, levelId: 20, name: 'Паровий Локомотив', emoji: '🚂', desc: 'Важкий броньований експрес майстерні' },
  { bossIndex: 4, levelId: 25, name: 'Небесний Дирижабль', emoji: '🎈', desc: 'Грандіозний повітряний крейсер із ланцюгами' },
];

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  rewardGears: number;
  isUnlocked: (s: SaveState) => boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_win', title: 'Перший Відбиток', desc: 'Пройди свій перший рівень кампанії', rewardGears: 40, isUnlocked: (s) => Object.keys(s.levels).length >= 1 },
  { id: 'clean_3', title: 'Чистий Друкар', desc: 'Збери комбо Чистого друку ×2.0 (3 слова без буфера)', rewardGears: 50, isUnlocked: (s) => s.maxCleanCombo >= 3 },
  { id: 'words_15', title: 'Збирач Лексики', desc: 'Відкрий 15 слів у власному словнику', rewardGears: 60, isUnlocked: (s) => Object.keys(s.dictionary).length >= 15 },
  { id: 'boss_1', title: 'Приборкувач Машин', desc: 'Переможи першого Боса', rewardGears: 75, isUnlocked: (s) => Object.keys(s.bossRecords).length >= 1 },
  { id: 'blitz_4', title: 'Бліц-Друкар', desc: 'Збери 4+ слова за один раунд Бліцу', rewardGears: 65, isUnlocked: (s) => s.blitzBestWords >= 4 },
  { id: 'quiz_perfect_3', title: 'Відмінник Перекладу', desc: 'Пройди 3 тести після рівнів на 100%', rewardGears: 60, isUnlocked: (s) => s.perfectQuizCount >= 3 },
  { id: 'advent_3', title: 'Дух Різдва', desc: 'Відкрий 3 віконця Адвент-календаря', rewardGears: 55, isUnlocked: (s) => s.claimedAdventDoors.length >= 3 },
  { id: 'skin_1', title: 'Естет Майстерні', desc: 'Придбай будь-який скін у Магазині', rewardGears: 50, isUnlocked: (s) => s.ownedPlateSkins.length > 1 || s.ownedKeySkins.length > 1 },
];

export interface AdventDoorDef {
  day: number;
  label: string;
  gears?: number;
  hints?: number;
  booster?: BoosterType;
  plateSkin?: PlateSkinId;
}

export const ADVENT_DOORS: AdventDoorDef[] = [
  { day: 1, label: '+60 ⚙', gears: 60 },
  { day: 2, label: '+2 💡', hints: 2 },
  { day: 3, label: '+1 Магніт', booster: 'magnet' },
  { day: 4, label: '+75 ⚙', gears: 75 },
  { day: 5, label: '+1 Молоток', booster: 'hammer' },
  { day: 6, label: 'Скін Карамель', plateSkin: 'candy' },
  { day: 7, label: '+1 Дриль', booster: 'drill' },
  { day: 8, label: '+100 ⚙', gears: 100 },
  { day: 9, label: '+2 💡', hints: 2 },
  { day: 10, label: '+1 Лупа', booster: 'magnifier' },
  { day: 11, label: '+120 ⚙', gears: 120 },
  { day: 12, label: '+150 ⚙ + 💡', gears: 150, hints: 1 },
];

export function getLocalDateKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getUnlockedAdventCount(save: SaveState): number {
  return Math.min(12, 1 + Object.keys(save.levels).length + (save.lastDailyCompletedDate ? 1 : 0));
}

export function getClaimableBadgesCount(save: SaveState): { daily: number; trophies: number } {
  const today = getLocalDateKey();
  const dailyTodo = save.lastDailyCompletedDate === today ? 0 : 1;
  const unlockedDoors = getUnlockedAdventCount(save);
  let doorsReady = 0;
  for (let d = 1; d <= unlockedDoors; d++) {
    if (!save.claimedAdventDoors.includes(d)) doorsReady += 1;
  }
  const achReady = ACHIEVEMENTS.filter((a) => !save.claimedAchievements.includes(a.id) && a.isUnlocked(save)).length;
  return { daily: dailyTodo + doorsReady, trophies: achReady };
}

export function getPlayerRank(save: SaveState): string {
  const pts = Object.keys(save.levels).length * 2 + Object.keys(save.dictionary).length + Object.keys(save.bossRecords).length * 5;
  if (pts >= 120) return 'Гранд-Архіваріус';
  if (pts >= 65) return 'Майстер Слова';
  if (pts >= 30) return 'Друкар';
  if (pts >= 10) return 'Підмайстер';
  return 'Новачок';
}

export function getCleanComboMultiplier(cleanStreak: number): number {
  if (cleanStreak >= 4) return 3.0;
  if (cleanStreak === 3) return 2.0;
  if (cleanStreak === 2) return 1.5;
  return 1.0;
}
