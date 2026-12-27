import { getClaimableQuestsCount } from './quests';
import {
  ALL_LANGS,
  EXPERT_UNLOCK_LEVELS,
  type BoosterType,
  type ChapterThemeId,
  type KeySkinId,
  type PlateSkinId,
  type SaveState,
} from './types';

export interface PlateSkinDef {
  id: PlateSkinId;
  name: string;
  desc: string;
  price: number;
  expertRequired?: number;
  preview: string;
}

export interface KeySkinDef {
  id: KeySkinId;
  name: string;
  desc: string;
  price: number;
  expertRequired?: number;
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
  { id: 'clockwork_gold', name: 'Золотий Хронос', desc: 'Експертний скін із гравіюванням шестерень', price: 0, expertRequired: 3, preview: 'linear-gradient(135deg,#f5d77c,#b88322,#4f340a)' },
  { id: 'aurora', name: 'Полярне Сяйво', desc: 'Експертний перелив смарагду й неба', price: 0, expertRequired: 10, preview: 'linear-gradient(135deg,#104d4e,#2fc49f,#79e2d8,#f4da78)' },
];

export const KEY_SKINS: KeySkinDef[] = [
  { id: 'ivory', name: 'Слонова Кістка', desc: 'Класичні вінтажні клавіші', price: 0, bg: '#f3e7ce', fg: '#241911', ring: '#b68135' },
  { id: 'obsidian', name: 'Чорний Обсидіан', desc: 'Ебонітова клавіша із золотим текстом', price: 130, bg: '#262220', fg: '#f8dc88', ring: '#d8ab54' },
  { id: 'royal_gold', name: 'Королівська Позолота', desc: 'Масивна золота клавіша', price: 190, bg: '#e9bd5c', fg: '#241406', ring: '#7d5014' },
  { id: 'festive', name: 'Різдвяна Емаль', desc: 'Біла емаль і малинові літери', price: 150, bg: '#fff5e8', fg: '#9e1f27', ring: '#2b7a52' },
  { id: 'celestial', name: 'Астролябія', desc: 'Експертна сапфірова емаль і зоряне золото', price: 0, expertRequired: 5, bg: '#162447', fg: '#f8e39e', ring: '#c9a04c' },
  { id: 'diamond', name: 'Королівський Алмаз', desc: 'Експертний кришталево-платиновий блиск', price: 0, expertRequired: 15, bg: '#eef7fc', fg: '#15202b', ring: '#8ad4eb' },
];

export interface ChapterDef {
  id: number;
  theme: ChapterThemeId;
  emoji: string;
  title: string;
  shortTitle: string;
  lore: string;
  startLevel: number;
  endLevel: number;
  isExpert?: boolean;
}

export const CHAPTERS: ChapterDef[] = [
  {
    id: 1,
    theme: 'workshop',
    emoji: '🎄',
    title: 'Різдвяна Майстерня',
    shortTitle: 'Гл. 1',
    lore: 'Ялинкові вогники, перші слова й теплі латунні гвинти',
    startLevel: 1,
    endLevel: 10,
  },
  {
    id: 2,
    theme: 'observatory',
    emoji: '🔭',
    title: 'Зимова Обсерваторія',
    shortTitle: 'Гл. 2',
    lore: 'Зоряні циферблати, крихке скло та перші диграфи',
    startLevel: 11,
    endLevel: 20,
  },
  {
    id: 3,
    theme: 'foundry',
    emoji: '⚙️',
    title: 'Бурштинова Друкарня',
    shortTitle: 'Гл. 3',
    lore: 'Гаряча мідь, броньовані гайки ×2 і подвійні ланцюги',
    startLevel: 21,
    endLevel: 30,
  },
  {
    id: 4,
    theme: 'cathedral',
    emoji: '❄️',
    title: 'Крижаний Собор',
    shortTitle: 'Гл. 4',
    lore: 'Вітражне скло, морозні тиски та складні 5-шарові вузли',
    startLevel: 31,
    endLevel: 40,
  },
  {
    id: 5,
    theme: 'express',
    emoji: '🚂',
    title: 'Королівський Експрес',
    shortTitle: 'Гл. 5',
    lore: 'Фінальний відрізок кампанії до Цитаделі Експертів',
    startLevel: 41,
    endLevel: 50,
  },
  {
    id: 6,
    theme: 'citadel',
    emoji: '👑',
    title: 'Цитадель Експертів',
    shortTitle: 'Експерт',
    lore: 'Рідкісні слова C2, жорсткі штрафи й 4 ексклюзивні скіни',
    startLevel: 1,
    endLevel: 20,
    isExpert: true,
  },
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
  { id: 'order_10', title: 'Ювелір Послідовності', desc: 'Натисни 10 літер поспіль у точному порядку слова', rewardGears: 65, isUnlocked: (s) => s.bestOrderStreak >= 10 },
  { id: 'words_15', title: 'Збирач Лексики', desc: 'Відкрий 15 слів у власному словнику', rewardGears: 60, isUnlocked: (s) => Object.keys(s.dictionary).length >= 15 },
  { id: 'words_50', title: 'Хранитель Словника', desc: 'Відкрий 50 слів у власному словнику', rewardGears: 100, isUnlocked: (s) => Object.keys(s.dictionary).length >= 50 },
  { id: 'wordle_3', title: 'Майстер СловоДруку', desc: 'Відгадай 3 слова у режимі «СловоДрук»', rewardGears: 65, isUnlocked: (s) => s.wordleWins >= 3 },
  { id: 'boss_1', title: 'Приборкувач Машин', desc: 'Переможи першого Боса', rewardGears: 75, isUnlocked: (s) => Object.keys(s.bossRecords).length >= 1 },
  { id: 'blitz_4', title: 'Бліц-Друкар', desc: 'Збери 4+ слова за один раунд Бліцу', rewardGears: 65, isUnlocked: (s) => s.blitzBestWords >= 4 },
  { id: 'quiz_perfect_3', title: 'Відмінник Перекладу', desc: 'Пройди 3 тести після рівнів на 100%', rewardGears: 60, isUnlocked: (s) => s.perfectQuizCount >= 3 },
  { id: 'advent_3', title: 'Дух Різдва', desc: 'Відкрий 3 віконця Адвент-календаря', rewardGears: 55, isUnlocked: (s) => s.claimedAdventDoors.length >= 3 },
  { id: 'skin_1', title: 'Естет Майстерні', desc: 'Придбай або відкрий будь-який новий скін', rewardGears: 50, isUnlocked: (s) => s.ownedPlateSkins.length > 1 || s.ownedKeySkins.length > 1 },
  { id: 'expert_1', title: 'Експерт Словотвору', desc: 'Пройди перший рівень режиму Експерт (50+)', rewardGears: 150, isUnlocked: (s) => Object.keys(s.expertLevels).length >= 1 },
  {
    id: 'polyglot_2',
    title: 'Поліглот Майстерні',
    desc: 'Відкрий слова щонайменше у 2 різних мовах',
    rewardGears: 80,
    isUnlocked: (s) => {
      const counts = ALL_LANGS.map((lg) =>
        lg === s.lang ? Object.keys(s.dictionary).length : Object.keys(s.langProgress?.[lg]?.dictionary ?? {}).length,
      );
      return counts.filter((c) => c > 0).length >= 2;
    },
  },
  {
    id: 'polyglot_4',
    title: 'Посол Поліглотів',
    desc: 'Відкрий слова щонайменше у 4 різних мовах',
    rewardGears: 120,
    isUnlocked: (s) => {
      const counts = ALL_LANGS.map((lg) =>
        lg === s.lang ? Object.keys(s.dictionary).length : Object.keys(s.langProgress?.[lg]?.dictionary ?? {}).length,
      );
      return counts.filter((c) => c > 0).length >= 4;
    },
  },
  {
    id: 'article_master',
    title: 'Знавець Артиклів',
    desc: 'Дай 15 правильних відповідей у вправі «Артиклі»',
    rewardGears: 75,
    isUnlocked: (s) => s.articleCorrect >= 15,
  },
  { id: 'srs_review_3', title: 'Майстер Памʼяті', desc: 'Пройди 3 сесії інтервального повторення', rewardGears: 70, isUnlocked: (s) => s.reviewsCompleted >= 3 },
  {
    id: 'stars_30',
    title: 'Зоряний Механік',
    desc: 'Збери 30 зірок ★★★ на мапі кампанії',
    rewardGears: 90,
    isUnlocked: (s) => {
      let sum = 0;
      for (let i = 1; i <= 50; i++) sum += s.levels[i]?.bestStars ?? 0;
      return sum >= 30;
    },
  },
  {
    id: 'quest_hunter',
    title: 'Мисливець за Квестами',
    desc: 'Виконай і отримай нагороду за 5 квестів',
    rewardGears: 70,
    isUnlocked: (s) => (s.questsClaimedTotal ?? 0) >= 5,
  },
  {
    id: 'cefr_calibrated',
    title: 'Компас CEFR',
    desc: 'Визнач свій рівень CEFR хоча б для однієї мови',
    rewardGears: 60,
    isUnlocked: (s) =>
      ALL_LANGS.some((lg) => Boolean(lg === s.lang ? s.cefrLevel : s.langProgress?.[lg]?.cefrLevel)),
  },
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

export function getPastDateKeys(count = 14): string[] {
  const out: string[] = [];
  const base = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() - i);
    out.push(getLocalDateKey(d));
  }
  return out;
}

export function getCampaignClearedCount(save: SaveState): number {
  return Object.values(save.levels).filter((l) => l?.completed).length;
}

export function isExpertUnlocked(save: SaveState): boolean {
  return getCampaignClearedCount(save) >= EXPERT_UNLOCK_LEVELS || save.highestUnlockedLevel > EXPERT_UNLOCK_LEVELS;
}

export function syncExpertSkinUnlocks(save: SaveState): string[] {
  const clearedExpert = Object.values(save.expertLevels).filter((l) => l?.completed).length;
  const newlyUnlocked: string[] = [];
  for (const ps of PLATE_SKINS) {
    if (ps.expertRequired && clearedExpert >= ps.expertRequired && !save.ownedPlateSkins.includes(ps.id)) {
      save.ownedPlateSkins.push(ps.id);
      newlyUnlocked.push(`Пластини «${ps.name}»`);
    }
  }
  for (const ks of KEY_SKINS) {
    if (ks.expertRequired && clearedExpert >= ks.expertRequired && !save.ownedKeySkins.includes(ks.id)) {
      save.ownedKeySkins.push(ks.id);
      newlyUnlocked.push(`Клавіші «${ks.name}»`);
    }
  }
  return newlyUnlocked;
}

export function getUnlockedAdventCount(save: SaveState): number {
  return Math.min(12, 1 + getCampaignClearedCount(save) + save.completedDailyDates.length);
}

export type AdventDoorStatus = 'claimed' | 'ready_gift' | 'catchup_playable';

export function getAdventDoorStatus(save: SaveState, day: number): AdventDoorStatus {
  if (save.claimedAdventDoors.includes(day)) return 'claimed';
  if (day === 1 || day <= getUnlockedAdventCount(save)) return 'ready_gift';
  return 'catchup_playable';
}

export function getClaimableBadgesCount(save: SaveState): {
  daily: number;
  trophies: number;
  wordle: number;
  quests: number;
} {
  const today = getLocalDateKey();
  const dailyTodo = save.completedDailyDates.includes(today) ? 0 : 1;
  let doorsReady = 0;
  for (let d = 1; d <= 12; d++) {
    if (getAdventDoorStatus(save, d) !== 'claimed') doorsReady += 1;
  }
  const achReady = ACHIEVEMENTS.filter((a) => !save.claimedAchievements.includes(a.id) && a.isUnlocked(save)).length;
  const wordleTodo = save.lastWordleDailyDate === today ? 0 : 1;
  return {
    daily: dailyTodo + doorsReady,
    trophies: achReady,
    wordle: wordleTodo,
    quests: getClaimableQuestsCount(save),
  };
}

export function getPlayerRank(save: SaveState): string {
  const expertDone = Object.values(save.expertLevels).filter((l) => l?.completed).length;
  if (expertDone >= 15) return 'Легенда Майстерні';
  if (expertDone >= 3) return 'Великий Експерт';
  const pts =
    getCampaignClearedCount(save) * 2 +
    Object.keys(save.dictionary).length +
    Object.keys(save.bossRecords).length * 5 +
    save.wordleWins * 3;
  if (pts >= 160) return 'Гранд-Архіваріус';
  if (pts >= 80) return 'Майстер Слова';
  if (pts >= 35) return 'Друкар';
  if (pts >= 10) return 'Підмайстер';
  return 'Новачок';
}

export function getCleanComboMultiplier(cleanStreak: number): number {
  if (cleanStreak >= 4) return 3.0;
  if (cleanStreak === 3) return 2.0;
  if (cleanStreak === 2) return 1.5;
  return 1.0;
}

export function getChapterForLevel(levelId: number): ChapterDef {
  if (levelId > 50) return CHAPTERS[5];
  const idx = Math.max(0, Math.min(4, Math.floor((levelId - 1) / 10)));
  return CHAPTERS[idx];
}
