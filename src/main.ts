import './style.css';
import {
  ALL_LANGS,
  ALL_TRACKS,
  BOOSTER_COST,
  BOOSTER_META,
  DIFFICULTY_META,
  EXPERT_UNLOCK_LEVELS,
  HINT_COST,
  LANG_META,
  MASTERY_MAX,
  MASTERY_STAGE_LABELS,
  SNOW_MODE_META,
  STREAK_FREEZE_COST,
  STREAK_FREEZE_MAX,
  THEME_META,
  TRACK_META,
  type BoosterType,
  type DifficultyId,
  type KeySkinId,
  type PlateSkinId,
  type PreparedLevel,
  type SaveState,
  type SnowMode,
  type TargetLang,
  type ThemeId,
  type VocabTrack,
  type VocabWord,
} from './data/types';
import { getLevelMeta } from './data/levels';
import {
  ACHIEVEMENTS,
  ADVENT_DOORS,
  BOSS_MUSEUM,
  KEY_SKINS,
  PLATE_SKINS,
  getAdventDoorStatus,
  getCampaignClearedCount,
  getChapterForLevel,
  getClaimableBadgesCount,
  getLocalDateKey,
  getPastDateKeys,
  getPlayerRank,
  getUnlockedAdventCount,
  isExpertUnlocked,
  syncExpertSkinUnlocks,
} from './data/progression';
import { fillContextPair, getWordContextPair, type ContextPair } from './data/contextSentences';
import {
  buyStreakFreeze,
  canRepairStreak,
  checkAndApplyStreakFreeze,
  computeLevelStars,
  getTodayXp,
  getTotalCampaignStars,
  recordLearningActivity,
  repairStreak,
} from './data/retention';
import {
  formatNextReviewShort,
  getDueReviewWords,
  isEntryDueForReview,
  recordWordReview,
} from './data/srs';
import {
  addBoosterCharge,
  createDefaultSave,
  exportSaveCode,
  exportSaveJson,
  importSaveCode,
  importSaveJson,
  loadSave,
  markDailyDateCompleted,
  markExpertLevelCleared,
  markLevelCleared,
  persistSave,
  recordBossWin,
  switchActiveLanguage,
} from './data/storage';
import {
  createRng,
  formatWordWithArticle,
  getAllWordsForLang,
  getQuizOptions,
  getStarterPracticeWords,
  shuffleInPlace,
} from './data/vocabulary';
import { sfx } from './audio/sfx';
import { music } from './audio/music';
import { haptics } from './audio/haptics';
import { GameController, type GameSnapshot, type RunStats } from './game/GameController';
import { ICONS } from './ui/icons';
import { SnowOverlay } from './ui/snowEffect';
import { renderChapterMapScreen } from './ui/chapterMapView';
import { renderLanguageModal } from './ui/languageModal';
import { applyWordleInput, createWordleState, renderWordleScreen, type WordleState } from './ui/wordleView';
import { createTrainerState, renderTrainerScreen, type TrainerState } from './ui/trainerView';
import { MECHANIC_TIPS, renderRulesScreen, renderTutorialModal } from './ui/rulesTutorial';
import { ensureQuestCycles, recordQuestEvent } from './data/quests';
import { createCefrSession, type CefrSession } from './data/cefrTest';
import { checkDueStudyReminder } from './data/weeklyReport';
import { renderCefrModal } from './ui/cefrModal';
import { renderQuestsReportView, type QuestsTab } from './ui/questsReportView';
import { renderStreakModal } from './ui/streakModal';

type ScreenName =
  | 'menu'
  | 'map'
  | 'wordle'
  | 'trainer'
  | 'rules'
  | 'daily'
  | 'quests'
  | 'trophies'
  | 'shop'
  | 'game'
  | 'dictionary'
  | 'minigame';

interface QuizState {
  prepared: PreparedLevel;
  stats: RunStats;
  index: number;
  results: Array<boolean | null>;
  currentOptions: string[];
  selectedOption: string | null;
  correctCount: number;
  quizBonusGears: number;
  contexts: Record<string, ContextPair>;
}

interface VictoryState {
  levelId: number;
  expertId?: number;
  levelTitle: string;
  runType: 'campaign' | 'daily' | 'advent' | 'expert' | 'review';
  isBoss: boolean;
  levelGears: number;
  quizBonus: number;
  quizCorrect: number;
  quizTotal: number;
  earnedHint: boolean;
  starsEarned: 1 | 2 | 3;
  xpGained: number;
  goalJustCompleted: boolean;
  levelScore: number;
  orderBonusTotal: number;
  orderPenaltyTotal: number;
  elapsedSec: number;
  isNewBestTime: boolean;
  dailyStreak: number;
  dailyBonusAdded: boolean;
  adventRewardLabel?: string;
  unlockedSkins?: string[];
}

interface MatchPairItem {
  pairId: string;
  wordId: string;
  text: string;
  isUnlockedWord: boolean;
  matched: boolean;
}

interface MiniGameState {
  isPracticeDeck: boolean;
  left: MatchPairItem[];
  right: MatchPairItem[];
  selectedLeftId: string | null;
  selectedRightId: string | null;
  wrongFlashIds: string[];
  matchedCount: number;
  totalPairs: number;
  combo: number;
  bestCombo: number;
  completed: boolean;
  rewardGears: number;
}

const THEME_KEYS: ThemeId[] = ['christmas', 'dark', 'light'];
const SNOW_KEYS: SnowMode[] = ['on', 'auto', 'off'];
const DIFF_KEYS: DifficultyId[] = ['easy', 'normal', 'hard'];
const TRACK_KEYS: VocabTrack[] = ALL_TRACKS;
const BOOSTER_KEYS: BoosterType[] = ['drill', 'magnet', 'hammer', 'magnifier'];

const save: SaveState = loadSave();
if (ensureQuestCycles(save)) persistSave(save);
const startupFreeze = checkAndApplyStreakFreeze(save);
let freezeNotice =
  startupFreeze.frozeCount > 0
    ? `🧊 Заморозка врятувала твою серію (використано: ${startupFreeze.frozeCount}). Залишилось: ${save.streakFreezes}/${STREAK_FREEZE_MAX}`
    : startupFreeze.streakLost
      ? canRepairStreak(save).available
        ? 'Серія скинулась — натисни 🔥 у меню, щоб відновити за 💎 протягом 48 год!'
        : 'Серія днів скинулась — почни нову сьогодні!'
      : '';
const startupReminder = checkDueStudyReminder(save);
if (!freezeNotice && startupReminder) freezeNotice = startupReminder;
window.setInterval(() => {
  const dueMsg = checkDueStudyReminder(save);
  if (dueMsg && !freezeNotice) {
    freezeNotice = dueMsg;
    if (currentScreen === 'menu') renderMenu();
  }
}, 60_000);

sfx.enabled = save.soundEnabled;
haptics.enabled = save.hapticsEnabled;
music.setTheme(save.theme);
music.setVolume(save.musicVolume);
music.setEnabled(save.musicEnabled);
document.documentElement.dataset.theme = save.theme;

if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('/sw.js').catch(() => {
    // Optional offline PWA caching
  });
}

let currentScreen: ScreenName = 'menu';
let activeChapterIdx = Math.max(0, Math.min(4, Math.floor((save.highestUnlockedLevel - 1) / 10)));
let currentSnapshot: GameSnapshot | null = null;
let quizState: QuizState | null = null;
let victoryData: VictoryState | null = null;
let blitzOverStats: (RunStats & { isNewRecord: boolean; gearsEarned: number }) | null = null;
let pauseOpen = false;
let settingsOpen = false;
let languageOpen = false;
let cefrOpen = false;
let cefrSession: CefrSession | null = null;
let streakOpen = false;
let streakFeedback = '';
let questsTab: QuestsTab = 'quests';
let questsFeedback = '';
let settingsReturnToPause = false;
let tutorialOpen = false;
let tutorialStep = 0;
let tutorialResumeGame = false;
let rulesTab: 'basics' | 'mechanics' | 'modes' = 'basics';
let activeMechanicTipKey: string | null = null;
let dismissedHintWordId: string | null = null;
let resetArmed = false;
let backupText = '';
let backupNotice = '';
let dictSearch = '';
let dictFilter: 'ALL' | VocabTrack = 'ALL';
let dictTab: 'unlocked' | 'all' = 'unlocked';
let shopFeedback = '';
let adventFeedback = '';
let trophyFeedback = '';
let miniGame: MiniGameState | null = null;
let wordleState: WordleState | null = null;
let trainerState: TrainerState | null = null;

const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <canvas id="snow-overlay" aria-hidden="true"></canvas>
  <div class="stage">
    <section id="screen-menu" class="screen"></section>
    <section id="screen-map" class="screen hidden"></section>
    <section id="screen-wordle" class="screen hidden"></section>
    <section id="screen-trainer" class="screen hidden"></section>
    <section id="screen-rules" class="screen hidden"></section>
    <section id="screen-daily" class="screen hidden"></section>
    <section id="screen-quests" class="screen hidden"></section>
    <section id="screen-trophies" class="screen hidden"></section>
    <section id="screen-shop" class="screen hidden"></section>
    <section id="screen-game" class="screen hidden">
      <div id="game-topbar" class="game-topbar"></div>
      <div id="game-carriage" class="typewriter-carriage"></div>
      <div id="buffer-rack" class="buffer-rack"></div>
      <div class="board-stage">
        <div class="board-wrap">
          <canvas id="board-canvas"></canvas>
          <div id="mech-tip-pill" class="mech-tip-pill hidden"></div>
          <div id="hint-clue-banner" class="hint-clue-banner hidden"></div>
          <div id="hammer-banner" class="hammer-banner hidden">Обери пластину, щоб розбити молотком</div>
          <div id="board-toast" class="board-toast hidden"></div>
        </div>
      </div>
      <div id="booster-dock" class="booster-dock"></div>
    </section>
    <section id="screen-dictionary" class="screen hidden"></section>
    <section id="screen-minigame" class="screen hidden"></section>
    <div id="modal-root"></div>
  </div>
`;

const snowOverlay = new SnowOverlay(document.getElementById('snow-overlay') as HTMLCanvasElement);

const elMenu = document.getElementById('screen-menu')!;
const elMap = document.getElementById('screen-map')!;
const elWordle = document.getElementById('screen-wordle')!;
const elTrainer = document.getElementById('screen-trainer')!;
const elRules = document.getElementById('screen-rules')!;
const elDaily = document.getElementById('screen-daily')!;
const elQuests = document.getElementById('screen-quests')!;
const elTrophies = document.getElementById('screen-trophies')!;
const elShop = document.getElementById('screen-shop')!;
const elGame = document.getElementById('screen-game')!;
const elGameTopbar = document.getElementById('game-topbar')!;
const elGameCarriage = document.getElementById('game-carriage')!;
const elBufferRack = document.getElementById('buffer-rack')!;
const elBoardCanvas = document.getElementById('board-canvas') as HTMLCanvasElement;
const elMechTip = document.getElementById('mech-tip-pill')!;
const elHintClueBanner = document.getElementById('hint-clue-banner')!;
const elHammerBanner = document.getElementById('hammer-banner')!;
const elBoardToast = document.getElementById('board-toast')!;
const elBoosterDock = document.getElementById('booster-dock')!;
const elDict = document.getElementById('screen-dictionary')!;
const elMini = document.getElementById('screen-minigame')!;
const elModalRoot = document.getElementById('modal-root')!;

function syncSnow(): void {
  snowOverlay.setConfig(save.snowMode, save.theme, isExpertUnlocked(save));
}

syncSnow();

document.addEventListener('pointerdown', () => {
  sfx.unlock();
  music.unlockAndStart();
}, { once: true });

// Auto-pause background audio & game loop when app/tab loses visibility (ideal for Android)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    music.setEnabled(false);
    if (currentScreen === 'game' && !pauseOpen) gameController.pauseLoop();
  } else {
    music.setEnabled(save.musicEnabled);
    if (currentScreen === 'game' && !pauseOpen && !tutorialOpen && !settingsOpen) {
      gameController.resumeLoop();
    }
  }
});

// Physical keyboard support for Wordle («СловоДрук»)
document.addEventListener('keydown', (ev) => {
  if (currentScreen !== 'wordle' || !wordleState || isModalActive()) return;
  if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
  if (ev.key === 'Enter' || ev.key === 'Backspace' || /^\p{L}$/u.test(ev.key)) {
    applyWordleInput(wordleState, save, ev.key, renderWordle);
  }
});

const gameController = new GameController(elBoardCanvas, save, {
  onStateChange: (snapshot) => {
    currentSnapshot = snapshot;
    if (currentScreen === 'game') renderGameHUD(snapshot);
  },
  onLevelCleared: (prepared, stats) => {
    save.totalScore += stats.levelScore;
    persistSave(save);
    if (prepared.runType === 'campaign' && prepared.blueprint.isBoss && prepared.blueprint.bossIndex !== undefined) {
      recordBossWin(save, prepared.blueprint.bossIndex, stats.moves, stats.elapsedSec);
    }
    startEndOfLevelQuiz(prepared, stats);
  },
  onBlitzOver: (stats) => {
    const isNewRecord = stats.blitzScore > save.blitzBestScore;
    if (stats.blitzScore > save.blitzBestScore) save.blitzBestScore = stats.blitzScore;
    if (stats.blitzWords > save.blitzBestWords) save.blitzBestWords = stats.blitzWords;
    const gearsEarned = Math.max(15, Math.round(stats.blitzScore * 0.25));
    save.gears += gearsEarned;
    save.totalScore += stats.blitzScore;
    persistSave(save);
    haptics.victory();
    blitzOverStats = { ...stats, isNewRecord, gearsEarned };
    renderBlitzOverModal();
  },
  onBufferShake: () => {
    elBufferRack.classList.remove('shake');
    void elBufferRack.offsetWidth;
    elBufferRack.classList.add('shake');
  },
});

function garlandHtml(): string {
  return `<div class="garland-row" aria-hidden="true">${['b-gold', 'b-red', 'b-green', 'b-ivory', 'b-gold', 'b-red', 'b-green', 'b-ivory', 'b-gold', 'b-red'].map((c) => `<span class="bulb ${c}"></span>`).join('')}</div>`;
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatClock(totalSeconds: number): string {
  const sec = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function isModalActive(): boolean {
  return Boolean(quizState || victoryData || blitzOverStats || pauseOpen || settingsOpen || languageOpen || cefrOpen || streakOpen || tutorialOpen);
}

function grantAdventDoorRewards(day: number): string {
  const door = ADVENT_DOORS.find((d) => d.day === day);
  if (!door || save.claimedAdventDoors.includes(day)) return '';
  save.claimedAdventDoors.push(day);
  const parts: string[] = [];
  if (door.gears) {
    save.gears += door.gears;
    parts.push(`+${door.gears} 💎`);
  }
  if (door.hints) {
    save.hints += door.hints;
    parts.push(`+${door.hints} 💡`);
  }
  if (door.booster) {
    addBoosterCharge(save, door.booster, 1);
    parts.push(`+1 ${BOOSTER_META[door.booster].name}`);
  }
  if (door.plateSkin) {
    if (!save.ownedPlateSkins.includes(door.plateSkin)) {
      save.ownedPlateSkins.push(door.plateSkin);
    }
    parts.push('Скін «Карамельна Тростина» відкрито!');
  }
  persistSave(save);
  return parts.join(', ');
}

function refreshCurrentView(): void {
  if (currentScreen === 'menu') renderMenu();
  else if (currentScreen === 'map') renderMap();
  else if (currentScreen === 'wordle') renderWordle();
  else if (currentScreen === 'trainer') renderTrainer();
  else if (currentScreen === 'rules') renderRules();
  else if (currentScreen === 'daily') renderDaily();
  else if (currentScreen === 'quests') renderQuests();
  else if (currentScreen === 'trophies') renderTrophies();
  else if (currentScreen === 'shop') renderShop();
  else if (currentScreen === 'game' && currentSnapshot) renderGameHUD(currentSnapshot);
  else if (currentScreen === 'dictionary') renderDictionary();
  else if (currentScreen === 'minigame') renderMiniGame();
}

function applyTheme(theme: ThemeId): void {
  save.theme = theme;
  document.documentElement.dataset.theme = theme;
  music.setTheme(theme);
  syncSnow();
  persistSave(save);
  gameController.setTheme(theme);
  refreshCurrentView();
  if (settingsOpen) renderSettingsModal();
  else if (pauseOpen) renderPauseModal();
}

function cycleTheme(): void {
  const idx = THEME_KEYS.indexOf(save.theme);
  applyTheme(THEME_KEYS[(idx + 1) % THEME_KEYS.length]);
}

function cycleSnowMode(): void {
  const idx = SNOW_KEYS.indexOf(save.snowMode);
  save.snowMode = SNOW_KEYS[(idx + 1) % SNOW_KEYS.length];
  syncSnow();
  persistSave(save);
  refreshCurrentView();
  if (settingsOpen) renderSettingsModal();
  else if (pauseOpen) renderPauseModal();
}

function toggleSound(): void {
  save.soundEnabled = !save.soundEnabled;
  sfx.enabled = save.soundEnabled;
  persistSave(save);
  refreshCurrentView();
  if (settingsOpen) renderSettingsModal();
  else if (pauseOpen) renderPauseModal();
}

function toggleMusic(): void {
  save.musicEnabled = !save.musicEnabled;
  music.setEnabled(save.musicEnabled);
  if (save.musicEnabled) music.unlockAndStart();
  persistSave(save);
  refreshCurrentView();
  if (settingsOpen) renderSettingsModal();
  else if (pauseOpen) renderPauseModal();
}

function toggleHaptics(): void {
  save.hapticsEnabled = !save.hapticsEnabled;
  haptics.enabled = save.hapticsEnabled;
  if (save.hapticsEnabled) haptics.light();
  persistSave(save);
  if (settingsOpen) renderSettingsModal();
  else if (pauseOpen) renderPauseModal();
}

function showScreen(screen: ScreenName): void {
  currentScreen = screen;
  pauseOpen = false;
  settingsOpen = false;
  languageOpen = false;
  cefrOpen = false;
  streakOpen = false;
  tutorialOpen = false;
  if (screen !== 'game') {
    quizState = null;
    victoryData = null;
    blitzOverStats = null;
    activeMechanicTipKey = null;
    elModalRoot.innerHTML = '';
    gameController.setPaused(false);
    gameController.pauseLoop();
  } else {
    gameController.resumeLoop();
  }

  elMenu.classList.toggle('hidden', screen !== 'menu');
  elMap.classList.toggle('hidden', screen !== 'map');
  elWordle.classList.toggle('hidden', screen !== 'wordle');
  elTrainer.classList.toggle('hidden', screen !== 'trainer');
  elRules.classList.toggle('hidden', screen !== 'rules');
  elDaily.classList.toggle('hidden', screen !== 'daily');
  elQuests.classList.toggle('hidden', screen !== 'quests');
  elTrophies.classList.toggle('hidden', screen !== 'trophies');
  elShop.classList.toggle('hidden', screen !== 'shop');
  elGame.classList.toggle('hidden', screen !== 'game');
  elDict.classList.toggle('hidden', screen !== 'dictionary');
  elMini.classList.toggle('hidden', screen !== 'minigame');

  shopFeedback = '';
  adventFeedback = '';
  trophyFeedback = '';
  questsFeedback = '';
  refreshCurrentView();
}

function openTutorial(resumeGame: boolean): void {
  tutorialOpen = true;
  tutorialStep = 0;
  tutorialResumeGame = resumeGame;
  pauseOpen = false;
  settingsOpen = false;
  streakOpen = false;
  if (resumeGame) gameController.setPaused(true);
  renderTutorial();
}

function renderTutorial(): void {
  if (!tutorialOpen) return;
  renderTutorialModal(elModalRoot, tutorialStep, {
    onPrev: () => {
      tutorialStep = Math.max(0, tutorialStep - 1);
      renderTutorial();
    },
    onNext: () => {
      tutorialStep += 1;
      renderTutorial();
    },
    onFinish: () => {
      tutorialOpen = false;
      save.tutorialCompleted = true;
      persistSave(save);
      elModalRoot.innerHTML = '';
      if (tutorialResumeGame) gameController.setPaused(false);
      tutorialResumeGame = false;
    },
  });
}

function checkFirstMechanicTip(snap: GameSnapshot): void {
  if (activeMechanicTipKey || tutorialOpen || pauseOpen || settingsOpen) return;
  const unseen = snap.activeMechanics.find((m) => MECHANIC_TIPS[m] && !save.seenMechanicTips.includes(m));
  if (unseen) {
    activeMechanicTipKey = unseen;
    save.seenMechanicTips.push(unseen);
    persistSave(save);
  }
}

function launchLevel(levelId: number): void {
  sfx.unlock();
  music.unlockAndStart();
  quizState = null;
  victoryData = null;
  blitzOverStats = null;
  pauseOpen = false;
  settingsOpen = false;
  streakOpen = false;
  activeMechanicTipKey = null;
  dismissedHintWordId = null;
  elModalRoot.innerHTML = '';
  showScreen('game');
  gameController.startLevel(levelId, save.track, save.mode, save.difficulty);
  if (levelId === 1 && !save.tutorialCompleted) {
    openTutorial(true);
  }
}

function launchDaily(dateKey?: string): void {
  sfx.unlock();
  music.unlockAndStart();
  quizState = null;
  victoryData = null;
  blitzOverStats = null;
  pauseOpen = false;
  settingsOpen = false;
  streakOpen = false;
  activeMechanicTipKey = null;
  dismissedHintWordId = null;
  elModalRoot.innerHTML = '';
  showScreen('game');
  gameController.startDailyChallenge(save.track, save.mode, save.difficulty, dateKey);
}

function launchAdventDoor(day: number): void {
  sfx.unlock();
  music.unlockAndStart();
  quizState = null;
  victoryData = null;
  blitzOverStats = null;
  pauseOpen = false;
  settingsOpen = false;
  streakOpen = false;
  activeMechanicTipKey = null;
  dismissedHintWordId = null;
  elModalRoot.innerHTML = '';
  showScreen('game');
  gameController.startAdventDoor(day, save.mode);
}

function launchExpert(expertId: number): void {
  sfx.unlock();
  music.unlockAndStart();
  quizState = null;
  victoryData = null;
  blitzOverStats = null;
  pauseOpen = false;
  settingsOpen = false;
  streakOpen = false;
  activeMechanicTipKey = null;
  dismissedHintWordId = null;
  elModalRoot.innerHTML = '';
  showScreen('game');
  gameController.startExpertLevel(expertId, save.mode);
}

function launchBlitz(): void {
  sfx.unlock();
  music.unlockAndStart();
  quizState = null;
  victoryData = null;
  blitzOverStats = null;
  pauseOpen = false;
  settingsOpen = false;
  streakOpen = false;
  activeMechanicTipKey = null;
  dismissedHintWordId = null;
  elModalRoot.innerHTML = '';
  showScreen('game');
  gameController.startBlitz(save.track, save.mode);
}

function launchReview(): void {
  sfx.unlock();
  music.unlockAndStart();
  quizState = null;
  victoryData = null;
  blitzOverStats = null;
  pauseOpen = false;
  settingsOpen = false;
  languageOpen = false;
  streakOpen = false;
  activeMechanicTipKey = null;
  dismissedHintWordId = null;
  elModalRoot.innerHTML = '';
  showScreen('game');
  gameController.startReviewSession(save.mode, save.difficulty);
}

function handleLanguageSwitch(newLang: TargetLang): void {
  if (save.lang !== newLang) {
    switchActiveLanguage(save, newLang);
    activeChapterIdx = Math.max(0, Math.min(4, Math.floor((save.highestUnlockedLevel - 1) / 10)));
    wordleState = null;
    trainerState = null;
    miniGame = null;
    dictFilter = 'ALL';
    syncSnow();
  }
  languageOpen = false;
  elModalRoot.innerHTML = '';
  refreshCurrentView();
}

function openLanguageModal(): void {
  languageOpen = true;
  settingsOpen = false;
  pauseOpen = false;
  streakOpen = false;
  renderLanguageModal(elModalRoot, save, {
    onClose: () => {
      languageOpen = false;
      elModalRoot.innerHTML = '';
    },
    onSelectLang: handleLanguageSwitch,
    onRerenderModal: () => {
      if (languageOpen) openLanguageModal();
    },
    onAfterGoalChange: refreshCurrentView,
    onStartCefrTest: () => openCefrTest(),
  });
}

function openStreakModal(): void {
  streakOpen = true;
  streakFeedback = '';
  languageOpen = false;
  settingsOpen = false;
  pauseOpen = false;
  cefrOpen = false;
  tutorialOpen = false;
  renderStreak();
}

function renderStreak(): void {
  if (!streakOpen) return;
  renderStreakModal(elModalRoot, save, streakFeedback || null, {
    onClose: () => {
      streakOpen = false;
      streakFeedback = '';
      elModalRoot.innerHTML = '';
      refreshCurrentView();
    },
    onBuyFreeze: () => {
      const res = buyStreakFreeze(save);
      streakFeedback = res.message;
      sfx.playQuizFeedback(res.ok);
      if (res.ok) haptics.medium();
      else haptics.blocked();
      refreshCurrentView();
      renderStreak();
    },
    onRepairStreak: () => {
      const res = repairStreak(save);
      streakFeedback = res.message;
      sfx.playQuizFeedback(res.ok);
      if (res.ok) haptics.victory();
      else haptics.blocked();
      refreshCurrentView();
      renderStreak();
    },
  });
}

function openCefrTest(): void {
  sfx.unlock();
  music.unlockAndStart();
  languageOpen = false;
  settingsOpen = false;
  pauseOpen = false;
  streakOpen = false;
  tutorialOpen = false;
  cefrOpen = true;
  cefrSession = createCefrSession(save.lang);
  renderCefr();
}

function renderCefr(): void {
  if (!cefrOpen || !cefrSession) return;
  renderCefrModal(elModalRoot, save, cefrSession, {
    onClose: () => {
      cefrOpen = false;
      cefrSession = null;
      elModalRoot.innerHTML = '';
      refreshCurrentView();
    },
    onApplyRecommended: (track, difficulty) => {
      save.track = track;
      save.difficulty = difficulty;
      persistSave(save);
      wordleState = null;
      trainerState = null;
      cefrOpen = false;
      cefrSession = null;
      elModalRoot.innerHTML = '';
      refreshCurrentView();
    },
    onRerender: renderCefr,
    onSaveChanged: refreshCurrentView,
  });
}

function renderQuests(): void {
  renderQuestsReportView(elQuests, save, questsTab, questsFeedback || null, {
    onBack: () => showScreen('menu'),
    onSwitchTab: (tab) => {
      questsTab = tab;
      questsFeedback = '';
      renderQuests();
    },
    onFeedback: (msg) => {
      questsFeedback = msg;
    },
    onOpenCefr: openCefrTest,
    onTrainTrack: (track) => {
      trainerState = createTrainerState(save, 'cloze', track);
      showScreen('trainer');
    },
    onRerender: renderQuests,
  });
}

function openWordle(): void {
  sfx.unlock();
  music.unlockAndStart();
  if (!wordleState || wordleState.lang !== save.lang) {
    const dailyDone = save.lastWordleDailyDate === getLocalDateKey();
    wordleState = createWordleState(save, 5, 'ALL', !dailyDone);
  }
  showScreen('wordle');
}

function openTrainer(): void {
  sfx.unlock();
  music.unlockAndStart();
  if (!trainerState) {
    trainerState = createTrainerState(save, 'cloze', 'ALL');
  }
  showScreen('trainer');
}

/* ---------- Full Menu Hub ---------- */
function renderMenu(): void {
  const langMeta = LANG_META[save.lang];
  const langWordsCount = getAllWordsForLang(save.lang).length;
  const dictCount = Object.keys(save.dictionary).length;
  const badges = getClaimableBadgesCount(save);
  const rank = getPlayerRank(save);
  const nextLvl = save.highestUnlockedLevel;
  const nextMeta = getLevelMeta(nextLvl);
  const clearedCampaign = getCampaignClearedCount(save);
  const currentChap = getChapterForLevel(nextLvl);
  const expertOpen = isExpertUnlocked(save);
  const bossDefeated = Object.keys(save.bossRecords).length;
  const starsTotal = getTotalCampaignStars(save);
  const dueWords = getDueReviewWords(save);
  const todayXp = getTodayXp(save);
  const xpPct = Math.min(100, Math.round((todayXp / save.dailyXpGoal) * 100));
  const repairInfo = canRepairStreak(save);

  elMenu.innerHTML = `
    <div class="hub-topbar">
      <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
        <button id="btn-menu-lang" class="lang-pill" title="Паспорт мов (${langMeta.label})">${langMeta.flag} ${langMeta.shortCode}</button>
        <span class="rank-pill">🎖️ ${rank}</span>
        <button id="btn-streak-info" class="streak-pill interactive-pill" title="Серія днів — натисни для деталей і відновлення">🔥 ${save.dailyStreak}${repairInfo.available ? ' !' : ''}</button>
        <button id="btn-freeze-info" class="freeze-pill interactive-pill" title="Заморозка серії — натисни для деталей і купівлі">🧊 ${save.streakFreezes}/${STREAK_FREEZE_MAX}</button>
        <span class="gear-badge ruby-badge" id="menu-gears-badge">${ICONS.ruby}<span>${save.gears}</span></span>
      </div>
      <div class="topbar-icons">
        <button id="btn-menu-snow" class="icon-btn ${save.snowMode === 'off' ? 'muted' : ''}" title="Сніжок: ${SNOW_MODE_META[save.snowMode].label}">${SNOW_MODE_META[save.snowMode].emoji}</button>
        <button id="btn-menu-music" class="icon-btn ${save.musicEnabled ? '' : 'muted'}" title="Фонова музика">🎵</button>
        <button id="btn-menu-sound" class="icon-btn ${save.soundEnabled ? '' : 'muted'}" title="Звукові ефекти">${save.soundEnabled ? ICONS.soundOn : ICONS.soundOff}</button>
        <button id="btn-menu-settings" class="icon-btn" title="Налаштування">⚙️</button>
      </div>
    </div>

    ${freezeNotice ? `<div class="freeze-notice-banner"><span>${escapeHtml(freezeNotice)}</span><button id="btn-dismiss-freeze" class="mech-tip-close">✕</button></div>` : ''}

    <div class="hero-card">
      ${garlandHtml()}
      <h1 class="menu-title">LEXISCREW</h1>
      <p class="menu-subtitle">${langMeta.flag} ${langMeta.label} (${langMeta.cityBadge}) · ${langWordsCount} слів · ★ ${starsTotal.earned}/${starsTotal.max}${save.cefrLevel ? ` · 🎓 ${save.cefrLevel}` : ''}</p>
      <div class="xp-goal-strip" id="hero-xp-strip" title="Натисни, щоб змінити щоденну ціль XP">
        <span class="xp-goal-label">⚡ ${todayXp}/${save.dailyXpGoal} XP</span>
        <div class="xp-bar-track"><div class="xp-bar-fill" style="width:${xpPct}%"></div></div>
        <span class="xp-goal-pct">${xpPct >= 100 ? '✓ +25💎' : `${xpPct}%`}</span>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;">
        <button id="btn-hero-setup" class="hero-setup-pill" title="Змінити тему, складність або словник">
          ${THEME_META[save.theme].emoji} ${THEME_META[save.theme].label} · ${DIFFICULTY_META[save.difficulty].label} · ${save.mode === 'UA_TO_EN' ? langMeta.pairUaToTarget : langMeta.pairTargetToUa} · ${TRACK_META[save.track].label} ✎
        </button>
        <button id="btn-hero-expert" class="hero-setup-pill ${expertOpen ? 'expert-ready' : ''}">
          ${expertOpen ? `👑 Експерт E${save.highestExpertLevel}` : `🔒 Експерт ${clearedCampaign}/${EXPERT_UNLOCK_LEVELS}`}
        </button>
      </div>
      <div class="hero-cta-row">
        <button id="btn-hero-play" class="brass-btn hero-play-btn">
          ▶ ГРАТИ — ${nextMeta.isBoss ? `БОС ${nextLvl} 👑` : `РІВЕНЬ ${nextLvl}`}
        </button>
        <button id="btn-hero-wordle" class="secondary-btn hero-wordle-btn">
          🔤 СловоДрук
        </button>
      </div>
      ${
        dueWords.length > 0
          ? `<button id="btn-hero-review" class="review-queue-btn">🔁 Повторення: ${dueWords.length} сл. чекають</button>`
          : ''
      }
    </div>

    <div class="hub-grid">
      <button id="nav-map" class="hub-card">
        <span class="hub-card-icon">🗺️</span>
        <strong>Мапа глав</strong>
        <span>${currentChap.emoji} ${currentChap.shortTitle} · ${clearedCampaign}/50 · ★${starsTotal.earned}</span>
      </button>

      <button id="nav-wordle" class="hub-card">
        ${badges.wordle > 0 ? `<span class="notif-badge">1</span>` : ''}
        <span class="hub-card-icon">🔤</span>
        <strong>СловоДрук (Wordle)</strong>
        <span>${save.wordleWins > 0 ? `Перемог: ${save.wordleWins} · 🔥 ${save.wordleStreak}` : `5/6/7 літер · ${langMeta.shortCode}`}</span>
      </button>

      <button id="nav-trainer" class="hub-card">
        <span class="hub-card-icon">🎓</span>
        <strong>Тренажер & SRS</strong>
        <span>Речення, тест, SRS, артиклі${dueWords.length > 0 ? ` (${dueWords.length})` : ''}</span>
      </button>

      <button id="nav-blitz" class="hub-card">
        <span class="hub-card-icon">⏱️</span>
        <strong>Бліц-друкарня</strong>
        <span>${save.blitzBestScore > 0 ? `Рекорд: ${save.blitzBestScore} · ${save.blitzBestWords} сл.` : '90 секунд на швидкість'}</span>
      </button>

      <button id="nav-quests" class="hub-card">
        ${badges.quests > 0 ? `<span class="notif-badge">${badges.quests}</span>` : ''}
        <span class="hub-card-icon">📜</span>
        <strong>Квести & Звіт</strong>
        <span>3 щоденні + 2 тижневі скрині</span>
      </button>

      <button id="nav-cefr" class="hub-card">
        <span class="hub-card-icon">🧭</span>
        <strong>Тест рівня CEFR</strong>
        <span>${save.cefrLevel ? `Рівень: ${save.cefrLevel} (${save.cefrScorePct}%)` : '10 питань A1–C1 · +45 💎'}</span>
      </button>

      <button id="nav-daily" class="hub-card">
        ${badges.daily > 0 ? `<span class="notif-badge">${badges.daily}</span>` : ''}
        <span class="hub-card-icon">🎁</span>
        <strong>Щоденний & Адвент</strong>
        <span>Заморозки, архів + 12 віконець</span>
      </button>

      <button id="nav-dict" class="hub-card">
        <span class="hub-card-icon">📖</span>
        <strong>Мій Словник ${langMeta.flag}</strong>
        <span>${dictCount}/${langWordsCount} · ${ALL_TRACKS.length} тем</span>
      </button>

      <button id="nav-trophies" class="hub-card">
        ${badges.trophies > 0 ? `<span class="notif-badge">${badges.trophies}</span>` : ''}
        <span class="hub-card-icon">🏆</span>
        <strong>Музей & Досягнення</strong>
        <span>${bossDefeated}/5 босів · ${save.claimedAchievements.length}/${ACHIEVEMENTS.length}</span>
      </button>

      <button id="nav-shop" class="hub-card">
        <span class="hub-card-icon">🎨</span>
        <strong>Магазин Скінів</strong>
        <span>Скіни, заморозки, бустери</span>
      </button>
    </div>

    <div class="menu-actions">
      <button id="btn-open-minigame" class="secondary-btn">${ICONS.pairs}<span>З'єднай пари</span></button>
      <button id="btn-open-rules" class="secondary-btn">📘 <span>Правила й Туторіал</span></button>
    </div>
  `;

  document.getElementById('btn-menu-lang')!.onclick = openLanguageModal;
  document.getElementById('btn-streak-info')!.onclick = openStreakModal;
  document.getElementById('btn-freeze-info')!.onclick = openStreakModal;
  document.getElementById('hero-xp-strip')!.onclick = openLanguageModal;
  document.getElementById('btn-dismiss-freeze')?.addEventListener('click', () => {
    freezeNotice = '';
    renderMenu();
  });
  document.getElementById('btn-menu-snow')!.onclick = cycleSnowMode;
  document.getElementById('btn-menu-music')!.onclick = toggleMusic;
  document.getElementById('btn-menu-sound')!.onclick = toggleSound;
  document.getElementById('btn-menu-settings')!.onclick = () => openSettingsModal(false);
  document.getElementById('btn-hero-setup')!.onclick = () => openSettingsModal(false);
  document.getElementById('btn-hero-expert')!.onclick = () => {
    if (expertOpen) launchExpert(save.highestExpertLevel);
    else {
      activeChapterIdx = 5;
      showScreen('map');
    }
  };
  document.getElementById('btn-hero-play')!.onclick = () => launchLevel(nextLvl);
  document.getElementById('btn-hero-wordle')!.onclick = openWordle;
  document.getElementById('btn-hero-review')?.addEventListener('click', launchReview);

  document.getElementById('nav-map')!.onclick = () => showScreen('map');
  document.getElementById('nav-wordle')!.onclick = openWordle;
  document.getElementById('nav-trainer')!.onclick = openTrainer;
  document.getElementById('nav-blitz')!.onclick = launchBlitz;
  document.getElementById('nav-quests')!.onclick = () => showScreen('quests');
  document.getElementById('nav-cefr')!.onclick = openCefrTest;
  document.getElementById('nav-daily')!.onclick = () => showScreen('daily');
  document.getElementById('nav-dict')!.onclick = () => showScreen('dictionary');
  document.getElementById('nav-trophies')!.onclick = () => showScreen('trophies');
  document.getElementById('nav-shop')!.onclick = () => showScreen('shop');

  document.getElementById('btn-open-minigame')!.onclick = () => startMiniGame();
  document.getElementById('btn-open-rules')!.onclick = () => showScreen('rules');
}

/* ---------- Illustrated Chapter Map ---------- */
function renderMap(): void {
  renderChapterMapScreen(elMap, save, activeChapterIdx, getAllWordsForLang(save.lang).length, {
    onBack: () => showScreen('menu'),
    onSelectChapter: (idx) => {
      activeChapterIdx = idx;
      renderMap();
    },
    onSelectDifficulty: (diff) => {
      save.difficulty = diff;
      persistSave(save);
      renderMap();
    },
    onSelectTrack: (track) => {
      save.track = track;
      persistSave(save);
      renderMap();
    },
    onLaunchLevel: launchLevel,
    onLaunchExpert: launchExpert,
    onLaunchReview: launchReview,
  });
}

function renderWordle(): void {
  if (!wordleState) wordleState = createWordleState(save, 5, 'ALL', false);
  renderWordleScreen(elWordle, save, wordleState, {
    onBack: () => showScreen('menu'),
    onRestart: (len, trk, isDaily) => {
      wordleState = createWordleState(save, len, trk, isDaily, wordleState?.recentTemplateIds ?? []);
      renderWordle();
    },
    onRerender: renderWordle,
  });
}

function renderTrainer(): void {
  if (!trainerState) trainerState = createTrainerState(save, 'cloze', 'ALL');
  renderTrainerScreen(elTrainer, save, trainerState, {
    onBack: () => showScreen('menu'),
    onRerender: renderTrainer,
  });
}

function renderRules(): void {
  renderRulesScreen(elRules, rulesTab, {
    onBack: () => showScreen('menu'),
    onTab: (tab) => {
      rulesTab = tab;
      renderRules();
    },
    onStartTutorial: () => openTutorial(false),
  });
}

/* ---------- Daily Archive (14 days catch-up) & Non-Expiring Advent Calendar ---------- */
function renderDaily(): void {
  const todayKey = getLocalDateKey();
  const doneToday = save.completedDailyDates.includes(todayKey);
  const pastKeys = getPastDateKeys(14);
  const unlockedCount = getUnlockedAdventCount(save);

  elDaily.innerHTML = `
    <div class="screen-header">
      <button id="btn-daily-back" class="icon-btn" title="До меню">${ICONS.back}</button>
      <h1 class="screen-title">Щоденний & Адвент</h1>
      <span class="gear-badge ruby-badge">${ICONS.ruby}<span>${save.gears}</span></span>
    </div>

    <div class="brass-panel" style="display:flex;flex-direction:column;gap:8px;">
      ${garlandHtml()}
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <strong style="font-family:var(--font-display);font-size:17px;color:var(--brass-bright);">Виклик дня · ${todayKey.slice(5)}</strong>
          <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">Нагорода: +90 💎 · +1 💡 · +1 Магніт</div>
        </div>
        <span class="streak-pill">🔥 ${save.dailyStreak}</span>
      </div>
      <button id="btn-play-daily" class="${doneToday ? 'secondary-btn' : 'brass-btn'}">
        ${doneToday ? '✓ Виконано сьогодні (зіграти знову)' : '▶ Почати щоденний виклик'}
      </button>
    </div>

    <button id="btn-daily-quests-jump" class="secondary-btn" style="font-size:12.5px;">📜 Квести, Скрині та Тижневий звіт${getClaimableBadgesCount(save).quests > 0 ? ` (${getClaimableBadgesCount(save).quests})` : ''}</button>

    <div class="brass-panel" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
      <div style="min-width:0;">
        <strong style="font-size:13.5px;color:var(--brass-bright);">🧊 Заморозка серії (${save.streakFreezes}/${STREAK_FREEZE_MAX})</strong>
        <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">Автоматично рятує серію, якщо пропустиш 1–2 дні</div>
      </div>
      <button id="btn-daily-buy-freeze" class="${save.streakFreezes >= STREAK_FREEZE_MAX ? 'secondary-btn' : 'brass-btn'}" style="padding:7px 11px;font-size:11.5px;white-space:nowrap;" ${save.streakFreezes >= STREAK_FREEZE_MAX ? 'disabled' : ''}>
        ${save.streakFreezes >= STREAK_FREEZE_MAX ? 'Максимум' : `${STREAK_FREEZE_COST} 💎`}
      </button>
    </div>

    <div class="brass-panel" style="display:flex;flex-direction:column;gap:7px;">
      <p class="section-label"><span>Пропущені щоденні (14 днів)</span><span>${save.completedDailyDates.length} пройдено</span></p>
      <p style="margin:0;font-size:11px;color:var(--text-muted);">Пропустив день? Натисни будь-яку дату, щоб пройти виклик і отримати повну нагороду!</p>
      <div class="daily-archive-grid">
        ${pastKeys.map((dk) => {
          const done = save.completedDailyDates.includes(dk);
          const isToday = dk === todayKey;
          const label = `${dk.slice(8)}.${dk.slice(5, 7)}`;
          return `<button id="daily-arch-${dk}" class="daily-chip ${done ? 'done' : ''} ${isToday ? 'today' : ''}" data-dk="${dk}">
            <span>${done ? '✓ ' : '▶ '}${label}</span>
          </button>`;
        }).join('')}
      </div>
    </div>

    ${adventFeedback ? `<div class="brass-panel" style="font-size:12.5px;color:#cff7df;border-color:var(--success);text-align:center;">${escapeHtml(adventFeedback)}</div>` : ''}

    <div class="brass-panel" style="display:flex;flex-direction:column;gap:8px;">
      <p class="section-label"><span>Різдвяний Адвент-календар</span><span>Подарунок: ${unlockedCount}/12</span></p>
      <p style="margin:0;font-size:11.5px;color:var(--text-muted);">Жодне віконце не згорає! Готові відкриваються миттєво (№6 — скін «Карамельна Тростина»), а інші можна пройти будь-коли через святковий міні-рівень.</p>
      <div class="advent-grid">
        ${ADVENT_DOORS.map((door) => {
          const st = getAdventDoorStatus(save, door.day);
          const cls = st === 'claimed' ? 'claimed' : st === 'ready_gift' ? 'ready' : 'catchup';
          const prefix = st === 'claimed' ? '✓ ' : st === 'ready_gift' ? '🎁 ' : '▶ ';
          return `
            <button id="advent-door-${door.day}" class="advent-door ${cls}" data-day="${door.day}" data-status="${st}" ${st === 'claimed' ? 'disabled' : ''}>
              <strong>${prefix}${door.day}</strong>
              <span>${st === 'catchup_playable' ? `Пройти → ${door.label}` : door.label}</span>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;

  document.getElementById('btn-daily-back')!.onclick = () => showScreen('menu');
  document.getElementById('btn-play-daily')!.onclick = () => launchDaily(todayKey);
  document.getElementById('btn-daily-quests-jump')!.onclick = () => showScreen('quests');
  document.getElementById('btn-daily-buy-freeze')?.addEventListener('click', () => {
    const res = buyStreakFreeze(save);
    sfx.playQuizFeedback(res.ok);
    if (res.ok) haptics.medium();
    else haptics.blocked();
    adventFeedback = res.message;
    renderDaily();
  });

  elDaily.querySelectorAll<HTMLButtonElement>('[data-dk]').forEach((btn) => {
    btn.onclick = () => launchDaily(btn.dataset.dk!);
  });

  elDaily.querySelectorAll<HTMLButtonElement>('[data-day]').forEach((btn) => {
    btn.onclick = () => {
      const day = Number(btn.dataset.day);
      const status = btn.dataset.status;
      if (status === 'claimed') return;
      if (status === 'ready_gift') {
        const rewardText = grantAdventDoorRewards(day);
        if (rewardText) {
          sfx.playWordVictoryChord();
          haptics.victory();
          adventFeedback = `Віконце ${day} відкрито: ${rewardText}`;
          renderDaily();
        }
      } else {
        launchAdventDoor(day);
      }
    };
  });
}

/* ---------- Boss Trophy Museum & Achievements ---------- */
function renderTrophies(): void {
  const expertDone = Object.values(save.expertLevels).filter((l) => l?.completed).length;
  elTrophies.innerHTML = `
    <div class="screen-header">
      <button id="btn-trophies-back" class="icon-btn" title="До меню">${ICONS.back}</button>
      <h1 class="screen-title">Музей & Досягнення</h1>
      <span class="gear-badge ruby-badge">${ICONS.ruby}<span>${save.gears}</span></span>
    </div>

    <div class="brass-panel" style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;">
      <span>Загальні бали: <strong style="color:var(--brass-bright);">${save.totalScore}</strong></span>
      <span>Макс. порядок: <strong style="color:var(--brass-bright);">×${save.bestOrderStreak}</strong></span>
      <span>Експерт: <strong style="color:var(--brass-bright);">${expertDone}/20</strong></span>
    </div>

    ${trophyFeedback ? `<div class="brass-panel" style="font-size:12.5px;color:#cff7df;border-color:var(--success);text-align:center;">${escapeHtml(trophyFeedback)}</div>` : ''}

    <div class="brass-panel" style="display:flex;flex-direction:column;gap:8px;">
      <p class="section-label"><span>Трофеї Механізмів</span><span>${Object.keys(save.bossRecords).length}/5</span></p>
      ${BOSS_MUSEUM.map((boss) => {
        const rec = save.bossRecords[boss.bossIndex];
        return `
          <div class="boss-card">
            <div class="boss-emblem ${rec ? 'defeated' : 'locked'}">${boss.emoji}</div>
            <div class="boss-info">
              <strong>${boss.name}</strong>
              <small>${rec ? `Перемог: ${rec.wins} · Рекорд: ${rec.bestMoves} х. / ${rec.bestTimeSec} с` : boss.desc}</small>
            </div>
            <button id="btn-boss-play-${boss.bossIndex}" class="secondary-btn" style="padding:7px 11px;font-size:11.5px;white-space:nowrap;" data-boss-lvl="${boss.levelId}">
              ${rec ? 'Реванш' : `Р.${boss.levelId}`}
            </button>
          </div>
        `;
      }).join('')}
    </div>

    <div class="brass-panel" style="display:flex;flex-direction:column;gap:8px;">
      <p class="section-label"><span>Досягнення Майстерні</span><span>${save.claimedAchievements.length}/${ACHIEVEMENTS.length}</span></p>
      ${ACHIEVEMENTS.map((ach) => {
        const claimed = save.claimedAchievements.includes(ach.id);
        const unlocked = ach.isUnlocked(save);
        return `
          <div class="ach-row ${claimed ? 'claimed' : ''}">
            <div style="min-width:0;">
              <strong>${claimed ? '✓ ' : ''}${ach.title}</strong>
              <span>${ach.desc}</span>
            </div>
            ${
              claimed
                ? `<span style="font-size:11px;color:var(--success);font-weight:700;white-space:nowrap;">Отримано</span>`
                : unlocked
                  ? `<button id="btn-ach-${ach.id}" class="brass-btn" style="padding:6px 10px;font-size:11.5px;white-space:nowrap;" data-ach="${ach.id}">+${ach.rewardGears} 💎</button>`
                  : `<span style="font-size:11px;color:var(--text-muted);font-family:var(--font-mono);white-space:nowrap;">+${ach.rewardGears} 💎</span>`
            }
          </div>
        `;
      }).join('')}
    </div>
  `;

  document.getElementById('btn-trophies-back')!.onclick = () => showScreen('menu');
  elTrophies.querySelectorAll<HTMLButtonElement>('[data-boss-lvl]').forEach((btn) => {
    btn.onclick = () => launchLevel(Number(btn.dataset.bossLvl));
  });
  elTrophies.querySelectorAll<HTMLButtonElement>('[data-ach]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.ach!;
      const ach = ACHIEVEMENTS.find((a) => a.id === id);
      if (!ach || save.claimedAchievements.includes(id) || !ach.isUnlocked(save)) return;
      save.claimedAchievements.push(id);
      save.gears += ach.rewardGears;
      persistSave(save);
      sfx.playWordVictoryChord();
      haptics.victory();
      trophyFeedback = `Досягнення «${ach.title}»: +${ach.rewardGears} 💎!`;
      renderTrophies();
    };
  });
}

/* ---------- Skin & Booster Workshop Shop ---------- */
function renderShop(): void {
  const icons: Record<BoosterType, string> = { drill: ICONS.drill, magnet: ICONS.magnet, hammer: ICONS.hammer, magnifier: ICONS.magnifier };

  elShop.innerHTML = `
    <div class="screen-header">
      <button id="btn-shop-back" class="icon-btn" title="До меню">${ICONS.back}</button>
      <h1 class="screen-title">Магазин Скінів</h1>
      <span class="gear-badge ruby-badge" id="shop-gears-badge">${ICONS.ruby}<span>${save.gears}</span></span>
    </div>

    ${shopFeedback ? `<div class="brass-panel" style="font-size:12.5px;text-align:center;color:var(--brass-bright);">${escapeHtml(shopFeedback)}</div>` : ''}

    <div class="brass-panel" style="display:flex;flex-direction:column;gap:8px;">
      <p class="section-label"><span>Скіни пластин</span><span>${save.ownedPlateSkins.length}/${PLATE_SKINS.length}</span></p>
      <div class="skin-grid">
        ${PLATE_SKINS.map((sk) => {
          const owned = save.ownedPlateSkins.includes(sk.id);
          const equipped = save.equippedPlateSkin === sk.id;
          const lockedExpert = Boolean(sk.expertRequired && !owned);
          const btnText = equipped
            ? '✓ Одягнено'
            : owned
              ? 'Одягнути'
              : lockedExpert
                ? `👑 За E${sk.expertRequired}`
                : `${sk.price} 💎`;
          return `
            <div class="skin-card ${equipped ? 'equipped' : ''} ${lockedExpert ? 'expert-locked-card' : ''}">
              <div class="skin-swatch" style="background:${sk.preview};"></div>
              <strong>${sk.name}</strong>
              <small>${sk.desc}</small>
              <button id="btn-plate-${sk.id}" class="${equipped || owned || lockedExpert ? 'secondary-btn' : 'brass-btn'}" style="padding:7px 8px;font-size:11.5px;" data-plate="${sk.id}" ${equipped || lockedExpert ? 'disabled' : ''}>
                ${btnText}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <div class="brass-panel" style="display:flex;flex-direction:column;gap:8px;">
      <p class="section-label"><span>Скіни клавіш</span><span>${save.ownedKeySkins.length}/${KEY_SKINS.length}</span></p>
      <div class="skin-grid">
        ${KEY_SKINS.map((sk) => {
          const owned = save.ownedKeySkins.includes(sk.id);
          const equipped = save.equippedKeySkin === sk.id;
          const lockedExpert = Boolean(sk.expertRequired && !owned);
          const btnText = equipped
            ? '✓ Одягнено'
            : owned
              ? 'Одягнути'
              : lockedExpert
                ? `👑 За E${sk.expertRequired}`
                : `${sk.price} 💎`;
          return `
            <div class="skin-card ${equipped ? 'equipped' : ''} ${lockedExpert ? 'expert-locked-card' : ''}">
              <div class="skin-swatch" style="background:var(--bg-well);">
                <span class="key-swatch-circle" style="background:${sk.bg};color:${sk.fg};border-color:${sk.ring};">A</span>
              </div>
              <strong>${sk.name}</strong>
              <small>${sk.desc}</small>
              <button id="btn-key-${sk.id}" class="${equipped || owned || lockedExpert ? 'secondary-btn' : 'brass-btn'}" style="padding:7px 8px;font-size:11.5px;" data-key="${sk.id}" ${equipped || lockedExpert ? 'disabled' : ''}>
                ${btnText}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <div class="brass-panel" style="display:flex;flex-direction:column;gap:8px;">
      <p class="section-label"><span>Підказки та Бустери</span><span>💡 ×${save.hints}</span></p>
      <div class="ach-row">
        <div>
          <strong>💡 Розумна підказка (запас: ${save.hints})</strong>
          <span>Відкриває літеру і підсвічує клавішу на полі</span>
        </div>
        <button id="btn-buy-hint" class="brass-btn" style="padding:7px 11px;font-size:11.5px;white-space:nowrap;">${HINT_COST} 💎</button>
      </div>
      <div class="ach-row">
        <div>
          <strong>🧊 Заморозка серії (${save.streakFreezes}/${STREAK_FREEZE_MAX})</strong>
          <span>Автоматично рятує серію при пропуску 1–2 днів</span>
        </div>
        <button id="btn-buy-freeze" class="${save.streakFreezes >= STREAK_FREEZE_MAX ? 'secondary-btn' : 'brass-btn'}" style="padding:7px 11px;font-size:11.5px;white-space:nowrap;" ${save.streakFreezes >= STREAK_FREEZE_MAX ? 'disabled' : ''}>${save.streakFreezes >= STREAK_FREEZE_MAX ? 'Макс.' : `${STREAK_FREEZE_COST} 💎`}</button>
      </div>
      <div class="skin-grid">
        ${BOOSTER_KEYS.map((bk) => `
          <div class="skin-card">
            <div style="display:flex;align-items:center;gap:6px;color:var(--brass-bright);">${icons[bk]}<strong>${BOOSTER_META[bk].name}</strong></div>
            <small>${BOOSTER_META[bk].shortDesc} · В наявності: ${save.boosters[bk]}</small>
            <button id="btn-buy-${bk}" class="secondary-btn" style="padding:7px 8px;font-size:11.5px;" data-buy-booster="${bk}">+1 · ${BOOSTER_COST[bk]} 💎</button>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  document.getElementById('btn-shop-back')!.onclick = () => showScreen('menu');

  elShop.querySelectorAll<HTMLButtonElement>('[data-plate]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.plate as PlateSkinId;
      const sk = PLATE_SKINS.find((p) => p.id === id);
      if (!sk) return;
      if (save.ownedPlateSkins.includes(id)) {
        save.equippedPlateSkin = id;
        shopFeedback = `Одягнено скін пластин «${sk.name}».`;
      } else if (sk.expertRequired) {
        return;
      } else if (save.gears >= sk.price) {
        save.gears -= sk.price;
        save.ownedPlateSkins.push(id);
        save.equippedPlateSkin = id;
        sfx.playWordVictoryChord();
        haptics.medium();
        shopFeedback = `Придбано та одягнено «${sk.name}»!`;
      } else {
        sfx.playQuizFeedback(false);
        shopFeedback = `Не вистачає рубінів (потрібно ${sk.price} 💎).`;
      }
      persistSave(save);
      gameController.refreshSkins();
      renderShop();
    };
  });

  elShop.querySelectorAll<HTMLButtonElement>('[data-key]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.key as KeySkinId;
      const sk = KEY_SKINS.find((k) => k.id === id);
      if (!sk) return;
      if (save.ownedKeySkins.includes(id)) {
        save.equippedKeySkin = id;
        shopFeedback = `Одягнено скін клавіш «${sk.name}».`;
      } else if (sk.expertRequired) {
        return;
      } else if (save.gears >= sk.price) {
        save.gears -= sk.price;
        save.ownedKeySkins.push(id);
        save.equippedKeySkin = id;
        sfx.playWordVictoryChord();
        haptics.medium();
        shopFeedback = `Придбано та одягнено «${sk.name}»!`;
      } else {
        sfx.playQuizFeedback(false);
        shopFeedback = `Не вистачає рубінів (потрібно ${sk.price} 💎).`;
      }
      persistSave(save);
      gameController.refreshSkins();
      renderShop();
    };
  });

  document.getElementById('btn-buy-hint')!.onclick = () => {
    if (save.gears < HINT_COST) {
      sfx.playQuizFeedback(false);
      shopFeedback = `Потрібно ${HINT_COST} 💎 для підказки.`;
    } else {
      save.gears -= HINT_COST;
      save.hints += 1;
      sfx.playQuizFeedback(true);
      haptics.light();
      shopFeedback = 'Придбано +1 розумну підказку!';
      persistSave(save);
    }
    renderShop();
  };

  document.getElementById('btn-buy-freeze')?.addEventListener('click', () => {
    const res = buyStreakFreeze(save);
    sfx.playQuizFeedback(res.ok);
    if (res.ok) haptics.medium();
    else haptics.blocked();
    shopFeedback = res.message;
    renderShop();
  });

  elShop.querySelectorAll<HTMLButtonElement>('[data-buy-booster]').forEach((btn) => {
    btn.onclick = () => {
      const bk = btn.dataset.buyBooster as BoosterType;
      const cost = BOOSTER_COST[bk];
      if (save.gears < cost) {
        sfx.playQuizFeedback(false);
        shopFeedback = `Потрібно ${cost} 💎 для «${BOOSTER_META[bk].name}».`;
      } else {
        save.gears -= cost;
        addBoosterCharge(save, bk, 1);
        sfx.playQuizFeedback(true);
        haptics.light();
        shopFeedback = `Придбано +1 «${BOOSTER_META[bk].name}»!`;
      }
      persistSave(save);
      renderShop();
    };
  });
}

/* ---------- Game HUD ---------- */
function renderGameHUD(snap: GameSnapshot): void {
  checkFirstMechanicTip(snap);

  const langMeta = LANG_META[snap.lang];
  const isBlitz = snap.runType === 'blitz';
  const headingTitle = isBlitz
    ? `⚡ Бліц · Хв.${snap.blitzWave + 1}`
    : snap.runType === 'daily'
      ? `🎁 ${snap.title}`
      : snap.runType === 'advent'
        ? `🎄 ${snap.title}`
        : snap.runType === 'expert'
          ? `👑 ${snap.title}`
          : snap.runType === 'review'
            ? `🔁 ${snap.title}`
            : `${snap.isBoss ? '👑 ' : ''}Р.${snap.levelId} · ${snap.title}`;

  elGameTopbar.innerHTML = `
    <button id="btn-game-pause" class="icon-btn" title="Пауза">⏸</button>
    <div class="game-heading">
      <div class="game-heading-title">${headingTitle}</div>
      <div class="game-heading-sub">
        ${
          isBlitz
            ? `<span class="blitz-timer">${formatClock(snap.blitzTimeLeft)}</span><span>${snap.blitzWords} сл. · ${snap.blitzScore} оч.</span>`
            : `<span>${TRACK_META[snap.track].label}</span><button id="btn-game-mode-toggle" class="mode-switch-mini">${snap.mode === 'UA_TO_EN' ? langMeta.pairUaToTarget : langMeta.pairTargetToUa}</button><span>${snap.remainingScrews} кл.</span>${!snap.relaxedMode ? `<span id="game-level-timer" class="level-timer-pill">⏱ ${formatClock(snap.elapsedSec)}</span>` : ''}`
        }
      </div>
    </div>
    <button id="btn-game-theme" class="icon-btn" title="Змінити тему">${THEME_META[snap.theme].emoji}</button>
    <span class="gear-badge ruby-badge">${ICONS.ruby}<span>${snap.gears}</span></span>
    <button id="btn-game-restart" class="icon-btn" title="Спочатку">${ICONS.restart}</button>
  `;

  document.getElementById('btn-game-pause')!.onclick = openPauseModal;
  document.getElementById('btn-game-mode-toggle')?.addEventListener('click', () => {
    gameController.setMode(snap.mode === 'UA_TO_EN' ? 'EN_TO_UA' : 'UA_TO_EN');
  });
  document.getElementById('btn-game-theme')!.onclick = cycleTheme;
  document.getElementById('btn-game-restart')!.onclick = () => {
    pauseOpen = false;
    settingsOpen = false;
    blitzOverStats = null;
    elModalRoot.innerHTML = '';
    gameController.restartLevel();
  };

  const totalWords = snap.words.length;
  const activeWord = snap.words[Math.min(snap.activeWordIndex, totalWords - 1)];
  const nextExpectedIdx = activeWord && !activeWord.completed ? activeWord.slots.findIndex((sl) => !sl.filled) : -1;
  const doneChips = snap.words.filter((w) => w.completed).map((w) => `<span class="done-chip">✓ ${w.word.en}</span>`).join('');

  const promptHtml = activeWord
    ? snap.mode === 'UA_TO_EN'
      ? `<div class="paper-prompt">${activeWord.word.ua}</div>`
      : activeWord.translationHintRevealed
        ? `<div class="paper-prompt en-mode-prompt">Підказка: «${activeWord.word.ua}»</div>`
        : `<div class="paper-prompt en-mode-prompt">${langMeta.promptCollect}</div>`
    : `<div class="paper-prompt">Усі слова зібрано!</div>`;

  const slotsHtml = activeWord
    ? activeWord.slots
        .map((sl, idx) => {
          const cls = ['letter-slot'];
          let text = '_';
          if (sl.isDigraph) cls.push('digraph');
          if (sl.isDiacritic) cls.push('diacritic');
          if (sl.filled) {
            cls.push('filled');
            if (sl.outOfOrder) cls.push('out-of-order');
            text = sl.token;
          } else {
            if (idx === nextExpectedIdx) cls.push('next-target');
            if (sl.permanentlyHinted || snap.magnifierSeconds > 0) {
              cls.push('hint');
              text = sl.token;
            } else if (snap.mode === 'EN_TO_UA') {
              cls.push('ghost');
              text = sl.token;
            } else {
              text = sl.isDigraph ? `[${'·'.repeat(sl.token.length)}]` : '_';
            }
          }
          return `<span class="${cls.join(' ')}">${text}</span>`;
        })
        .join('')
    : '';

  const hintLabel = snap.hints > 0 ? `💡 ×${snap.hints}` : `💡 ${HINT_COST} 💎`;
  const comboBadge = snap.cleanStreak >= 2 ? `<span class="combo-badge">🔥 ×${snap.cleanMultiplier.toFixed(1)}</span>` : '';
  const deltaBadge = snap.lastScoreEvent
    ? `<span class="score-delta ${snap.lastScoreEvent.delta >= 0 ? 'pos' : 'neg'}">${snap.lastScoreEvent.delta >= 0 ? '+' : '−'}${Math.abs(snap.lastScoreEvent.delta)}</span>`
    : '';

  elGameCarriage.innerHTML = `
    <div class="carriage-roller"></div>
    <div class="paper-ribbon">
      <div class="paper-top-meta">
        <span>${Math.min(snap.activeWordIndex + 1, totalWords)}/${totalWords} · <strong class="score-pill">★ ${snap.levelScore}</strong>${deltaBadge}</span>
        ${comboBadge}
        <button id="btn-smart-hint" class="hint-btn-mini" title="Відкрити літеру та підсвітити клавішу">${hintLabel}</button>
      </div>
      ${promptHtml}
      <div class="word-slots-row">${slotsHtml}</div>
      ${doneChips ? `<div class="done-words-strip">${doneChips}</div>` : ''}
      ${
        snap.wordCelebration
          ? `<div class="celebration-banner">
              <strong>✦ ${snap.wordCelebration.en} ✦</strong>
              <span>${snap.wordCelebration.ua} · +${snap.wordCelebration.bonus} 💎${snap.wordCelebration.perfectOrder ? ' · Точний порядок +50!' : ''}${snap.wordCelebration.mult > 1 ? ` (×${snap.wordCelebration.mult.toFixed(1)})` : ''}${(snap.wordCelebration.speedMult ?? 1) > 1 ? ` <span class="speed-badge">⚡ ×${snap.wordCelebration.speedMult!.toFixed(1)}</span>` : ''}${isBlitz ? ' · +4с' : ''}</span>
            </div>`
          : ''
      }
    </div>
  `;

  document.getElementById('btn-smart-hint')!.onclick = () => {
    dismissedHintWordId = null;
    activeMechanicTipKey = null;
    gameController.useHint();
  };

  const sockets: string[] = [];
  for (let i = 0; i < snap.maxBufferSlots; i++) {
    const it = snap.buffer[i];
    sockets.push(it ? `<span class="buffer-socket filled ${it.isDigraph ? 'digraph' : ''} ${it.isDiacritic ? 'diacritic' : ''}">${it.token}</span>` : '<span class="buffer-socket"></span>');
  }
  elBufferRack.classList.toggle('overheated', snap.overheatSeconds > 0);
  const bufferLabelText = snap.overheatSeconds > 0
    ? `🔥 ПЕРЕГРІВ (${snap.overheatSeconds}с)`
    : `Буфер ${snap.buffer.length}/${snap.maxBufferSlots}`;
  elBufferRack.innerHTML = `<span class="buffer-label">${bufferLabelText}</span>${sockets.join('')}`;

  const activeHintWord = snap.words[snap.activeWordIndex]?.word;
  const curWordId = activeHintWord?.id ?? null;
  if (snap.activeHintClue && dismissedHintWordId !== curWordId) {
    const artBadge = activeHintWord?.article ? ` <span class="grammar-tag">${escapeHtml(activeHintWord.article)}</span>` : '';
    elHintClueBanner.innerHTML = `<div><strong>💡 ${escapeHtml(snap.activeHintClue.wordUa)}${artBadge}</strong><div class="hint-clue-en">${langMeta.flag} ${escapeHtml(snap.activeHintClue.en)}</div><div class="hint-clue-ua">🇺🇦 ${escapeHtml(snap.activeHintClue.ua)}</div></div><button id="btn-dismiss-hint-clue" class="mech-tip-close" title="Сховати">✕</button>`;
    elHintClueBanner.classList.remove('hidden');
    elMechTip.classList.add('hidden');
    document.getElementById('btn-dismiss-hint-clue')!.onclick = () => {
      dismissedHintWordId = curWordId;
      elHintClueBanner.classList.add('hidden');
    };
  } else {
    elHintClueBanner.classList.add('hidden');
    if (activeMechanicTipKey && MECHANIC_TIPS[activeMechanicTipKey]) {
      const tip = MECHANIC_TIPS[activeMechanicTipKey];
      elMechTip.innerHTML = `<span><strong>${tip.icon} ${tip.title}:</strong> ${tip.desc}</span><button id="btn-dismiss-tip" class="mech-tip-close">✕</button>`;
      elMechTip.classList.remove('hidden');
      document.getElementById('btn-dismiss-tip')!.onclick = () => {
        activeMechanicTipKey = null;
        elMechTip.classList.add('hidden');
      };
    } else {
      elMechTip.classList.add('hidden');
    }
  }

  elHammerBanner.classList.toggle('hidden', !snap.hammerArmed);
  if (snap.toast) {
    elBoardToast.textContent = snap.toast.text;
    elBoardToast.className = `board-toast ${snap.toast.tone}`;
  } else elBoardToast.classList.add('hidden');

  const icons: Record<BoosterType, string> = { drill: ICONS.drill, magnet: ICONS.magnet, hammer: ICONS.hammer, magnifier: ICONS.magnifier };
  elBoosterDock.innerHTML = BOOSTER_KEYS.map((k) => {
    const c = snap.boosters[k];
    const armed = k === 'hammer' && snap.hammerArmed;
    return `<button id="btn-booster-${k}" class="booster-btn ${armed ? 'armed' : ''}" data-booster="${k}" title="${BOOSTER_META[k].shortDesc}">
      ${icons[k]}<span class="booster-name">${BOOSTER_META[k].name}</span><span class="booster-sub">${c > 0 ? `×${c}` : `${BOOSTER_COST[k]} 💎`}</span>
    </button>`;
  }).join('');
  elBoosterDock.querySelectorAll<HTMLButtonElement>('[data-booster]').forEach((b) => {
    b.onclick = () => gameController.useBooster(b.dataset.booster as BoosterType);
  });

  if (snap.status === 'buffer_fail') renderFailModal('buffer', snap);
  else if (snap.status === 'steam_fail') renderFailModal('steam', snap);
  else if (!isModalActive()) elModalRoot.innerHTML = '';
}

/* ---------- Pause Modal ---------- */
function openPauseModal(): void {
  pauseOpen = true;
  settingsOpen = false;
  streakOpen = false;
  tutorialOpen = false;
  gameController.setPaused(true);
  renderPauseModal();
}

function renderPauseModal(): void {
  if (!pauseOpen) return;
  const langMeta = LANG_META[save.lang];
  elModalRoot.innerHTML = `
    <div id="modal-pause" class="modal-backdrop"><div class="modal-card">
      <h2 class="modal-title">Пауза</h2>
      <p class="modal-sub">Фізика та таймер призупинено</p>
      <div class="pill-row-3">
        ${THEME_KEYS.map((tk) => `<button class="theme-chip ${save.theme === tk ? 'active' : ''}" data-p-theme="${tk}">${THEME_META[tk].emoji} ${THEME_META[tk].label}</button>`).join('')}
      </div>
      <div class="setting-row"><span>Сніжок</span><button id="p-snow" class="secondary-btn" style="padding:5px 12px;font-size:12px;">${SNOW_MODE_META[save.snowMode].emoji} ${SNOW_MODE_META[save.snowMode].label}</button></div>
      <div class="setting-row"><span>Фонова музика</span><button id="p-music" class="secondary-btn" style="padding:5px 12px;font-size:12px;">${save.musicEnabled ? 'Увімк.' : 'Вимк.'}</button></div>
      <div class="setting-row"><span>Звукові ефекти</span><button id="p-sound" class="secondary-btn" style="padding:5px 12px;font-size:12px;">${save.soundEnabled ? 'Увімк.' : 'Вимк.'}</button></div>
      <div class="setting-row"><span>Вібрація (Haptics)</span><button id="p-haptics" class="secondary-btn" style="padding:5px 12px;font-size:12px;">${save.hapticsEnabled ? 'Увімк.' : 'Вимк.'}</button></div>
      <div class="setting-row"><span>Режим слів</span><button id="p-mode" class="secondary-btn" style="padding:5px 12px;font-size:12px;">${save.mode === 'UA_TO_EN' ? langMeta.pairUaToTarget : langMeta.pairTargetToUa}</button></div>
      <div class="modal-actions">
        <button id="p-resume" class="brass-btn">▶ Продовжити</button>
        <div class="modal-actions-row">
          <button id="p-restart" class="secondary-btn">↻ Спочатку</button>
          <button id="p-settings" class="secondary-btn">⚙️ Ще</button>
        </div>
        <div class="modal-actions-row">
          <button id="p-tutorial" class="secondary-btn">📘 Туторіал</button>
          <button id="p-menu" class="secondary-btn">🏠 Меню</button>
        </div>
      </div>
    </div></div>
  `;

  elModalRoot.querySelectorAll<HTMLButtonElement>('[data-p-theme]').forEach((b) => {
    b.onclick = () => applyTheme(b.dataset.pTheme as ThemeId);
  });
  document.getElementById('p-snow')!.onclick = cycleSnowMode;
  document.getElementById('p-music')!.onclick = toggleMusic;
  document.getElementById('p-sound')!.onclick = toggleSound;
  document.getElementById('p-haptics')!.onclick = toggleHaptics;
  document.getElementById('p-mode')!.onclick = () => {
    gameController.setMode(save.mode === 'UA_TO_EN' ? 'EN_TO_UA' : 'UA_TO_EN');
    renderPauseModal();
  };
  document.getElementById('p-resume')!.onclick = () => {
    pauseOpen = false;
    elModalRoot.innerHTML = '';
    gameController.setPaused(false);
  };
  document.getElementById('p-restart')!.onclick = () => {
    pauseOpen = false;
    elModalRoot.innerHTML = '';
    gameController.restartLevel();
  };
  document.getElementById('p-settings')!.onclick = () => openSettingsModal(true);
  document.getElementById('p-tutorial')!.onclick = () => openTutorial(true);
  document.getElementById('p-menu')!.onclick = () => showScreen('menu');
}

/* ---------- Settings Modal ---------- */
function openSettingsModal(fromPause: boolean): void {
  settingsOpen = true;
  settingsReturnToPause = fromPause;
  pauseOpen = false;
  languageOpen = false;
  streakOpen = false;
  resetArmed = false;
  backupNotice = '';
  renderSettingsModal();
}

function applyLoadedBackup(loaded: SaveState): void {
  Object.assign(save, loaded);
  sfx.enabled = save.soundEnabled;
  haptics.enabled = save.hapticsEnabled;
  music.setTheme(save.theme);
  music.setVolume(save.musicVolume);
  music.setEnabled(save.musicEnabled);
  document.documentElement.dataset.theme = save.theme;
  syncSnow();
  gameController.refreshSkins();
  gameController.setRelaxedMode(save.relaxedMode);
  gameController.setTiltGravityEnabled(save.tiltGravity);
  activeChapterIdx = Math.max(0, Math.min(4, Math.floor((save.highestUnlockedLevel - 1) / 10)));
  wordleState = null;
  trainerState = null;
  sfx.playWordVictoryChord();
  backupNotice = 'Прогрес успішно відновлено!';
  refreshCurrentView();
}

function renderSettingsModal(): void {
  if (!settingsOpen) return;
  const langMeta = LANG_META[save.lang];
  const langWordsCount = getAllWordsForLang(save.lang).length;
  const volPct = Math.round(save.musicVolume * 100);
  elModalRoot.innerHTML = `
    <div id="modal-settings" class="modal-backdrop"><div class="modal-card" style="max-height:92dvh;overflow-y:auto;">
      <div style="display:flex;align-items:center;justify-content:space-between;">
        <h2 class="modal-title" style="text-align:left;font-size:19px;">⚙️ Налаштування</h2>
        <button id="s-close" class="icon-btn" title="Закрити">✕</button>
      </div>

      <div>
        <p class="section-label"><span>Мова вивчення</span><span>${langMeta.flag} ${langMeta.label}</span></p>
        <div class="lang-mini-row">
          ${ALL_LANGS.map((code) => `<button class="theme-chip ${save.lang === code ? 'active' : ''}" data-s-lang="${code}">${LANG_META[code].flag} ${LANG_META[code].shortCode}</button>`).join('')}
        </div>
      </div>

      <div>
        <p class="section-label"><span>Тема та музика</span><span>${THEME_META[save.theme].label}</span></p>
        <div class="pill-row-3">
          ${THEME_KEYS.map((tk) => `<button id="btn-theme-${tk}" class="theme-chip ${save.theme === tk ? 'active' : ''}" data-s-theme="${tk}">${THEME_META[tk].emoji} ${THEME_META[tk].label}</button>`).join('')}
        </div>
      </div>

      <div class="setting-row">
        <span>Ефект сніжку</span>
        <button id="s-snow" class="secondary-btn" style="padding:5px 11px;font-size:12px;">${SNOW_MODE_META[save.snowMode].emoji} ${SNOW_MODE_META[save.snowMode].label}</button>
      </div>
      <div class="setting-row">
        <span>Фонова музика</span>
        <button id="s-music" class="secondary-btn" style="padding:5px 11px;font-size:12px;">${save.musicEnabled ? 'Увімк.' : 'Вимк.'}</button>
      </div>
      <div class="setting-row">
        <span>Гучність (<span id="s-vol-label">${volPct}%</span>)</span>
        <input id="s-vol-slider" class="setting-slider" type="range" min="0" max="100" value="${volPct}" />
      </div>
      <div class="setting-row">
        <span>Звукові ефекти</span>
        <button id="s-sound" class="secondary-btn" style="padding:5px 11px;font-size:12px;">${save.soundEnabled ? 'Увімк.' : 'Вимк.'}</button>
      </div>
      <div class="setting-row">
        <span>Вібрація (Haptics)</span>
        <button id="s-haptics" class="secondary-btn" style="padding:5px 11px;font-size:12px;">${save.hapticsEnabled ? 'Увімк.' : 'Вимк.'}</button>
      </div>
      <div class="setting-row">
        <span>⏱ Таймер і бонус швидкості</span>
        <button id="s-relaxed" class="secondary-btn" style="padding:5px 11px;font-size:12px;">${save.relaxedMode ? 'Спокійний' : 'Увімк.'}</button>
      </div>
      <div class="setting-row">
        <span>📱 Нахил телефона (фізика)</span>
        <button id="s-tilt" class="secondary-btn" style="padding:5px 11px;font-size:12px;">${save.tiltGravity ? 'Увімк.' : 'Вимк.'}</button>
      </div>

      <div>
        <p class="section-label"><span>Режим слів</span></p>
        <div class="mode-toggle-group">
          <button id="s-mode-en" class="mode-btn ${save.mode === 'EN_TO_UA' ? 'active' : ''}"><strong>${langMeta.pairTargetToUa}</strong><span>Одразу ${langMeta.shortCode}</span></button>
          <button id="s-mode-ua" class="mode-btn ${save.mode === 'UA_TO_EN' ? 'active' : ''}"><strong>${langMeta.pairUaToTarget}</strong><span>Спочатку переклад</span></button>
        </div>
      </div>

      <div>
        <p class="section-label"><span>Складність</span></p>
        <div class="pill-row-3">
          ${DIFF_KEYS.map((dk) => `<button class="diff-chip ${save.difficulty === dk ? 'active' : ''}" data-s-diff="${dk}"><strong>${DIFFICULTY_META[dk].label}</strong><span>${DIFFICULTY_META[dk].sub}</span></button>`).join('')}
        </div>
      </div>

      <div>
        <p class="section-label"><span>Тематичний словник (${langWordsCount})</span></p>
        <div class="track-grid">
          ${TRACK_KEYS.map((tk) => `<button class="track-chip ${save.track === tk ? 'active' : ''}" data-s-track="${tk}"><strong>${TRACK_META[tk].label}</strong><span>${TRACK_META[tk].sub}</span></button>`).join('')}
        </div>
      </div>

      <button id="s-open-rules" class="secondary-btn" style="font-size:12.5px;">📘 Правила гри та Туторіал</button>

      <div style="display:flex;flex-direction:column;gap:6px;border-top:1px solid var(--border-brass);padding-top:8px;">
        <p class="section-label" style="margin:0;"><span>Резервна копія прогресу</span></p>
        <div class="modal-actions-row">
          <button id="s-download-json" class="secondary-btn" style="font-size:11.5px;padding:7px;">⬇ Файл .json</button>
          <button id="s-upload-json" class="secondary-btn" style="font-size:11.5px;padding:7px;">⬆ Завантажити</button>
        </div>
        <input id="s-upload-input" type="file" accept="application/json,.json" class="hidden" />
        <div class="modal-actions-row">
          <button id="s-export" class="secondary-btn" style="font-size:11.5px;padding:7px;">Експорт коду</button>
          <button id="s-import" class="secondary-btn" style="font-size:11.5px;padding:7px;">Імпорт коду</button>
        </div>
        <textarea id="s-backup-area" class="backup-textarea" placeholder="Код збереження (Base64)...">${escapeHtml(backupText)}</textarea>
        ${backupNotice ? `<div style="font-size:11.5px;color:var(--brass-bright);text-align:center;">${escapeHtml(backupNotice)}</div>` : ''}
      </div>

      <button id="s-reset" class="secondary-btn" style="border-color:var(--danger);color:${resetArmed ? '#ffd3cb' : 'var(--text-light)'};background:${resetArmed ? 'var(--danger-bg)' : ''};">
        ${resetArmed ? '⚠️ Натисни ще раз для повного скидання' : 'Скинути весь прогрес'}
      </button>
    </div></div>
  `;

  document.getElementById('s-close')!.onclick = () => {
    settingsOpen = false;
    if (settingsReturnToPause) {
      pauseOpen = true;
      renderPauseModal();
    } else {
      elModalRoot.innerHTML = '';
    }
  };
  elModalRoot.querySelectorAll<HTMLButtonElement>('[data-s-lang]').forEach((b) => {
    b.onclick = () => {
      const code = b.dataset.sLang as TargetLang;
      if (save.lang !== code) {
        switchActiveLanguage(save, code);
        activeChapterIdx = Math.max(0, Math.min(4, Math.floor((save.highestUnlockedLevel - 1) / 10)));
        wordleState = null;
        trainerState = null;
        miniGame = null;
        dictFilter = 'ALL';
        syncSnow();
        refreshCurrentView();
      }
      renderSettingsModal();
    };
  });
  elModalRoot.querySelectorAll<HTMLButtonElement>('[data-s-theme]').forEach((b) => {
    b.onclick = () => applyTheme(b.dataset.sTheme as ThemeId);
  });
  document.getElementById('s-snow')!.onclick = cycleSnowMode;
  document.getElementById('s-music')!.onclick = toggleMusic;
  document.getElementById('s-sound')!.onclick = toggleSound;
  document.getElementById('s-haptics')!.onclick = toggleHaptics;
  document.getElementById('s-relaxed')!.onclick = () => {
    gameController.setRelaxedMode(!save.relaxedMode);
    sfx.playWordleKey();
    haptics.light();
    refreshCurrentView();
    renderSettingsModal();
  };
  document.getElementById('s-tilt')!.onclick = async () => {
    const next = !save.tiltGravity;
    if (next && typeof DeviceOrientationEvent !== 'undefined') {
      const devOri = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
      if (typeof devOri.requestPermission === 'function') {
        try {
          const perm = await devOri.requestPermission();
          if (perm !== 'granted') {
            backupNotice = 'Дозвіл на датчик нахилу не надано.';
            renderSettingsModal();
            return;
          }
        } catch {
          backupNotice = 'Не вдалося запросити дозвіл на датчик нахилу.';
          renderSettingsModal();
          return;
        }
      }
    }
    gameController.setTiltGravityEnabled(next);
    sfx.playWordleKey();
    haptics.light();
    refreshCurrentView();
    renderSettingsModal();
  };
  document.getElementById('s-open-rules')!.onclick = () => showScreen('rules');

  const volSlider = document.getElementById('s-vol-slider') as HTMLInputElement;
  const volLabel = document.getElementById('s-vol-label')!;
  volSlider.oninput = () => {
    const val = Number(volSlider.value);
    save.musicVolume = val / 100;
    volLabel.textContent = `${val}%`;
    music.setVolume(save.musicVolume);
  };
  volSlider.onchange = () => persistSave(save);

  document.getElementById('s-mode-ua')!.onclick = () => {
    gameController.setMode('UA_TO_EN');
    refreshCurrentView();
    renderSettingsModal();
  };
  document.getElementById('s-mode-en')!.onclick = () => {
    gameController.setMode('EN_TO_UA');
    refreshCurrentView();
    renderSettingsModal();
  };
  elModalRoot.querySelectorAll<HTMLButtonElement>('[data-s-diff]').forEach((b) => {
    b.onclick = () => {
      save.difficulty = b.dataset.sDiff as DifficultyId;
      persistSave(save);
      refreshCurrentView();
      renderSettingsModal();
    };
  });
  elModalRoot.querySelectorAll<HTMLButtonElement>('[data-s-track]').forEach((b) => {
    b.onclick = () => {
      save.track = b.dataset.sTrack as VocabTrack;
      persistSave(save);
      refreshCurrentView();
      renderSettingsModal();
    };
  });

  document.getElementById('s-download-json')!.onclick = () => {
    try {
      const json = exportSaveJson(save);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lexiscrew-backup-${getLocalDateKey()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      backupNotice = 'Файл резервної копії .json завантажено!';
    } catch {
      backupNotice = 'Не вдалося створити файл.';
    }
    renderSettingsModal();
  };

  const uploadInput = document.getElementById('s-upload-input') as HTMLInputElement;
  document.getElementById('s-upload-json')!.onclick = () => uploadInput.click();
  uploadInput.onchange = () => {
    const file = uploadInput.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const loaded = importSaveJson(String(reader.result ?? ''));
      if (!loaded) {
        sfx.playQuizFeedback(false);
        backupNotice = 'Невірний формат JSON-файлу.';
      } else {
        applyLoadedBackup(loaded);
      }
      renderSettingsModal();
    };
    reader.readAsText(file);
  };

  const backupArea = document.getElementById('s-backup-area') as HTMLTextAreaElement;
  document.getElementById('s-export')!.onclick = () => {
    backupText = exportSaveCode(save);
    backupNotice = 'Код сформовано! Скопіюй його нижче.';
    try {
      navigator.clipboard?.writeText(backupText);
      backupNotice = 'Код скопійовано у буфер обміну!';
    } catch {
      // Clipboard optional in sandboxed webview
    }
    renderSettingsModal();
  };
  document.getElementById('s-import')!.onclick = () => {
    backupText = backupArea.value;
    const loaded = importSaveCode(backupText);
    if (!loaded) {
      sfx.playQuizFeedback(false);
      backupNotice = 'Невірний код збереження.';
    } else {
      applyLoadedBackup(loaded);
    }
    renderSettingsModal();
  };

  document.getElementById('s-reset')!.onclick = () => {
    if (!resetArmed) {
      resetArmed = true;
      renderSettingsModal();
      return;
    }
    const fresh = createDefaultSave();
    Object.assign(save, fresh);
    persistSave(save);
    sfx.enabled = save.soundEnabled;
    haptics.enabled = save.hapticsEnabled;
    music.setTheme(save.theme);
    music.setVolume(save.musicVolume);
    music.setEnabled(save.musicEnabled);
    document.documentElement.dataset.theme = save.theme;
    syncSnow();
    gameController.refreshSkins();
    gameController.setRelaxedMode(save.relaxedMode);
    gameController.setTiltGravityEnabled(save.tiltGravity);
    activeChapterIdx = 0;
    wordleState = null;
    trainerState = null;
    resetArmed = false;
    backupText = '';
    backupNotice = 'Прогрес скинуто до початкового.';
    refreshCurrentView();
    renderSettingsModal();
  };
}

/* ---------- Fail / Blitz Over / Quiz / Victory Modals ---------- */
function renderFailModal(kind: 'buffer' | 'steam', snap: GameSnapshot): void {
  if (kind === 'buffer') {
    const canDrill = snap.maxBufferSlots < 8 && (snap.boosters.drill > 0 || snap.gears >= BOOSTER_COST.drill);
    const canMag = snap.boosters.magnet > 0 || snap.gears >= BOOSTER_COST.magnet;
    elModalRoot.innerHTML = `
      <div class="modal-backdrop"><div class="modal-card">
        <h2 class="modal-title">Буфер переповнено</h2>
        <p class="modal-sub">Усі запасні отвори зайняті, а потрібна літера перекрита.</p>
        <div class="modal-actions">
          ${canDrill ? `<button id="r-drill" class="brass-btn">Дриль: +1 слот</button>` : ''}
          ${canMag ? `<button id="r-mag" class="secondary-btn">Магніт: витягнути літеру</button>` : ''}
          <div class="modal-actions-row"><button id="f-menu" class="secondary-btn">До меню</button><button id="f-retry" class="brass-btn">Ще раз</button></div>
        </div>
      </div></div>`;
    document.getElementById('r-drill')?.addEventListener('click', () => { elModalRoot.innerHTML = ''; gameController.useBooster('drill'); });
    document.getElementById('r-mag')?.addEventListener('click', () => { elModalRoot.innerHTML = ''; gameController.useBooster('magnet'); });
  } else {
    elModalRoot.innerHTML = `
      <div class="modal-backdrop"><div class="modal-card">
        <h2 class="modal-title">Паровий вибух!</h2>
        <p class="modal-sub">Тиск у клавіші-манометрі перевищив норму.</p>
        <div class="modal-actions">
          ${snap.gears >= 50 ? '<button id="r-steam" class="brass-btn">Скинути пару (50 💎)</button>' : ''}
          <div class="modal-actions-row"><button id="f-menu" class="secondary-btn">До меню</button><button id="f-retry" class="brass-btn">Ще раз</button></div>
        </div>
      </div></div>`;
    document.getElementById('r-steam')?.addEventListener('click', () => { elModalRoot.innerHTML = ''; gameController.rescueSteam(); });
  }
  document.getElementById('f-menu')!.onclick = () => showScreen('menu');
  document.getElementById('f-retry')!.onclick = () => { elModalRoot.innerHTML = ''; gameController.restartLevel(); };
}

function renderBlitzOverModal(): void {
  if (!blitzOverStats) return;
  const st = blitzOverStats;
  elModalRoot.innerHTML = `
    <div id="modal-blitz-over" class="modal-backdrop"><div class="modal-card">
      <h2 class="modal-title">⚡ Час вичерпано!</h2>
      <p class="modal-sub">${st.isNewRecord ? 'Новий рекорд Бліц-друкарні!' : `Найкращий результат: ${save.blitzBestScore} очок`} · +${st.gearsEarned} 💎</p>
      <div class="victory-stats">
        <div class="victory-stat"><strong>${st.blitzWords}</strong><span>Слів</span></div>
        <div class="victory-stat"><strong>${st.blitzWaves}</strong><span>Хвиль</span></div>
        <div class="victory-stat"><strong>${st.blitzScore}</strong><span>Очок</span></div>
      </div>
      <div class="modal-actions">
        <button id="btn-blitz-again" class="brass-btn">↻ Грати ще раз</button>
        <button id="btn-blitz-menu" class="secondary-btn">До головного меню</button>
      </div>
    </div></div>
  `;
  document.getElementById('btn-blitz-again')!.onclick = launchBlitz;
  document.getElementById('btn-blitz-menu')!.onclick = () => showScreen('menu');
}

function startEndOfLevelQuiz(prepared: PreparedLevel, stats: RunStats): void {
  const lang = prepared.lang ?? save.lang;
  const contexts: Record<string, ContextPair> = {};
  const usedIds = new Set<string>();
  for (const w of prepared.words) {
    const pair = getWordContextPair(w, true, { excludeTemplateIds: usedIds });
    contexts[w.id] = pair;
    if (pair.templateId) usedIds.add(pair.templateId);
  }
  quizState = {
    prepared,
    stats,
    index: 0,
    results: prepared.words.map(() => null),
    currentOptions: getQuizOptions(prepared.words[0], prepared.track, Date.now() + 17, lang),
    selectedOption: null,
    correctCount: 0,
    quizBonusGears: 0,
    contexts,
  };
  renderQuizModal();
}

function renderQuizModal(): void {
  if (!quizState) return;
  const word = quizState.prepared.words[quizState.index];
  const lang = quizState.prepared.lang ?? save.lang;
  const langMeta = LANG_META[lang];
  const answered = quizState.selectedOption !== null;
  const baseCtx = quizState.contexts[word.id] ?? getWordContextPair(word, true);
  const ctxPair = answered ? fillContextPair(baseCtx, word) : baseCtx;
  const dots = quizState.results.map((r, i) => `<span class="quiz-dot ${i === quizState!.index && r === null ? 'active' : r === true ? 'ok' : r === false ? 'err' : ''}"></span>`).join('');
  elModalRoot.innerHTML = `
    <div id="modal-quiz" class="modal-backdrop"><div class="modal-card">
      <h2 class="modal-title">Перевірка слів рівня</h2>
      <p class="modal-sub">Слово ${quizState.index + 1} з ${quizState.prepared.words.length} · Обери переклад (100% = +1 💡)</p>
      <div class="quiz-dots">${dots}</div>
      <div class="quiz-word-box">
        <strong>${formatWordWithArticle(word)}</strong>
        <div class="context-sentence">${langMeta.flag} ${escapeHtml(ctxPair.en)}</div>
        <div class="context-sentence-ua">🇺🇦 ${escapeHtml(ctxPair.ua)}</div>
      </div>
      <div class="quiz-options">
        ${quizState.currentOptions.map((opt, idx) => {
          const cls = ['quiz-option'];
          if (answered) {
            if (opt === word.ua) cls.push('correct');
            else if (opt === quizState!.selectedOption) cls.push('wrong');
          }
          return `<button id="quiz-opt-${idx}" class="${cls.join(' ')}" data-oi="${idx}" ${answered ? 'disabled' : ''}>${opt}</button>`;
        }).join('')}
      </div>
      ${answered ? `<button id="btn-quiz-next" class="brass-btn">${quizState.index + 1 < quizState.prepared.words.length ? 'Наступне слово' : 'Завершити рівень'}</button>` : ''}
    </div></div>`;

  elModalRoot.querySelectorAll<HTMLButtonElement>('[data-oi]').forEach((btn) => {
    btn.onclick = () => {
      if (!quizState || quizState.selectedOption !== null) return;
      const chosen = quizState.currentOptions[Number(btn.dataset.oi)];
      const cur = quizState.prepared.words[quizState.index];
      const ok = chosen === cur.ua;
      quizState.selectedOption = chosen;
      quizState.results[quizState.index] = ok;
      if (ok) {
        quizState.correctCount += 1;
        quizState.quizBonusGears += 15;
        sfx.playQuizFeedback(true);
        haptics.light();
        const isClean = !quizState.stats.usedRescue && quizState.stats.orderPenaltyTotal <= 15;
        recordWordReview(save, cur, isClean ? 3 : 2);
        recordQuestEvent(save, { quizCorrect: 1 });
      } else {
        sfx.playQuizFeedback(false);
        haptics.blocked();
        recordWordReview(save, cur, 0);
      }
      renderQuizModal();
    };
  });

  document.getElementById('btn-quiz-next')?.addEventListener('click', () => {
    if (!quizState) return;
    if (quizState.index + 1 < quizState.prepared.words.length) {
      quizState.index += 1;
      const nextWord = quizState.prepared.words[quizState.index];
      quizState.currentOptions = getQuizOptions(nextWord, quizState.prepared.track, Date.now() + quizState.index * 53, quizState.prepared.lang ?? save.lang);
      quizState.selectedOption = null;
      renderQuizModal();
    } else {
      const bp = quizState.prepared.blueprint;
      const rt = quizState.prepared.runType;
      const earnedHint = quizState.correctCount === quizState.prepared.words.length;
      const speedParSec = quizState.prepared.words.length * 18;
      const starsEarned = computeLevelStars(quizState.stats, quizState.correctCount, quizState.prepared.words.length, speedParSec);
      if (earnedHint) {
        save.hints += 1;
        save.perfectQuizCount += 1;
      }
      save.gears += bp.rewardGears + quizState.quizBonusGears;

      let dailyBonusAdded = false;
      let adventRewardLabel = '';
      let unlockedSkins: string[] = [];
      let expertId: number | undefined;
      let isNewBestTime = false;

      if (rt === 'daily') {
        const dk = quizState.prepared.dailyDateKey ?? getLocalDateKey();
        const isFirstCompletionForDate = markDailyDateCompleted(save, dk);
        if (isFirstCompletionForDate) {
          save.hints += 1;
          addBoosterCharge(save, 'magnet', 1);
          dailyBonusAdded = true;
          if (dk === getLocalDateKey()) {
            save.lastDailyCompletedDate = dk;
          }
        }
        persistSave(save);
      } else if (rt === 'advent' && quizState.prepared.adventDay) {
        adventRewardLabel = grantAdventDoorRewards(quizState.prepared.adventDay);
      } else if (rt === 'expert') {
        expertId = bp.id - 5000;
        isNewBestTime = markExpertLevelCleared(save, expertId, starsEarned, quizState.stats.elapsedSec);
        unlockedSkins = syncExpertSkinUnlocks(save);
        persistSave(save);
      } else if (rt === 'review') {
        save.reviewsCompleted += 1;
        persistSave(save);
      } else {
        isNewBestTime = markLevelCleared(save, bp.id, starsEarned, quizState.stats.elapsedSec);
        syncSnow();
      }

      recordQuestEvent(save, { levelsCleared: 1, starsEarned });
      const xpRes = recordLearningActivity(save, rt === 'review' ? 25 : rt === 'expert' ? 30 : 20);

      victoryData = {
        levelId: bp.id,
        expertId,
        levelTitle: bp.title,
        runType: rt === 'daily' || rt === 'advent' || rt === 'expert' || rt === 'review' ? rt : 'campaign',
        isBoss: Boolean(bp.isBoss),
        levelGears: bp.rewardGears,
        quizBonus: quizState.quizBonusGears,
        quizCorrect: quizState.correctCount,
        quizTotal: quizState.prepared.words.length,
        earnedHint,
        starsEarned,
        xpGained: xpRes.xpAdded,
        goalJustCompleted: xpRes.goalJustCompleted,
        levelScore: quizState.stats.levelScore,
        orderBonusTotal: quizState.stats.orderBonusTotal,
        orderPenaltyTotal: quizState.stats.orderPenaltyTotal,
        elapsedSec: quizState.stats.elapsedSec,
        isNewBestTime,
        dailyStreak: save.dailyStreak,
        dailyBonusAdded,
        adventRewardLabel,
        unlockedSkins,
      };
      quizState = null;
      sfx.playWordVictoryChord();
      haptics.victory();
      renderVictoryModal();
    }
  });
}

function renderVictoryModal(): void {
  if (!victoryData) return;
  const v = victoryData;
  const isDaily = v.runType === 'daily';
  const isAdvent = v.runType === 'advent';
  const isExpert = v.runType === 'expert';
  const isReview = v.runType === 'review';
  const nextId = isExpert ? (v.expertId ?? 1) + 1 : v.levelId + 1;

  const title = isDaily
    ? 'Виклик дня виконано!'
    : isAdvent
      ? '🎄 Віконце Адвенту відкрито!'
      : isExpert
        ? '👑 Експертний рівень пройдено!'
        : isReview
          ? '🔁 Повторення завершено!'
          : v.isBoss
            ? '👑 Боса переможено!'
            : 'Стінку очищено!';

  const subParts: string[] = [isDaily ? `${v.levelTitle} · Серія: 🔥 ${v.dailyStreak}` : v.levelTitle];
  if (v.elapsedSec > 0) subParts.push(`⏱ ${formatClock(v.elapsedSec)}${v.isNewBestTime ? ' 🏆' : ''}`);
  if (v.xpGained > 0) subParts.push(`+${v.xpGained} XP`);
  if (v.goalJustCompleted) subParts.push('Ціль дня! +25 💎');
  if (v.earnedHint) subParts.push('100% тест: +1 💡');
  if (v.dailyBonusAdded) subParts.push('Нагорода дня: +1 💡, +1 Магніт');
  if (v.adventRewardLabel) subParts.push(`Подарунок: ${v.adventRewardLabel}`);
  if (v.unlockedSkins && v.unlockedSkins.length > 0) subParts.push(`Новий скін: ${v.unlockedSkins.join(', ')}!`);

  const starsHtml = [0, 1, 2]
    .map((i) => `<span class="v-star ${i < v.starsEarned ? 'earned' : ''}">${i < v.starsEarned ? '★' : '☆'}</span>`)
    .join('');

  elModalRoot.innerHTML = `
    <div id="modal-victory" class="modal-backdrop"><div class="modal-card">
      <div class="victory-stars-row">${starsHtml}</div>
      <h2 class="modal-title">${title}</h2>
      <p class="modal-sub">${subParts.join(' · ')}</p>
      <div class="victory-stats">
        <div class="victory-stat"><strong>${v.levelScore}</strong><span>Бали</span></div>
        <div class="victory-stat"><strong>+${v.levelGears + v.quizBonus}</strong><span>Рубіни 💎</span></div>
        <div class="victory-stat"><strong>${v.quizCorrect}/${v.quizTotal}</strong><span>Тест</span></div>
      </div>
      <div style="text-align:center;font-size:11.5px;color:var(--text-muted);">
        Порядок літер: <strong style="color:var(--success);">+${v.orderBonusTotal}</strong> · Штрафи: <strong style="color:var(--danger);">−${v.orderPenaltyTotal}</strong>
      </div>
      <div class="modal-actions">
        ${
          isDaily || isAdvent
            ? `<button id="btn-victory-daily" class="brass-btn">🎁 До Адвенту та викликів</button>`
            : isReview
              ? `<button id="btn-victory-review" class="brass-btn">🔁 Ще повторення</button>`
              : isExpert
                ? `<button id="btn-victory-next-exp" class="brass-btn">Наступний Експерт (E${nextId})</button>`
                : `<button id="btn-victory-next" class="brass-btn">Наступний рівень (${nextId})</button>`
        }
        <div class="modal-actions-row">
          <button id="btn-victory-dict" class="secondary-btn">У Словник</button>
          <button id="btn-victory-menu" class="secondary-btn">До меню</button>
        </div>
      </div>
    </div></div>`;

  document.getElementById('btn-victory-daily')?.addEventListener('click', () => {
    victoryData = null;
    elModalRoot.innerHTML = '';
    showScreen('daily');
  });
  document.getElementById('btn-victory-review')?.addEventListener('click', launchReview);
  document.getElementById('btn-victory-next-exp')?.addEventListener('click', () => launchExpert(nextId));
  document.getElementById('btn-victory-next')?.addEventListener('click', () => launchLevel(nextId));
  document.getElementById('btn-victory-dict')!.onclick = () => { victoryData = null; elModalRoot.innerHTML = ''; showScreen('dictionary'); };
  document.getElementById('btn-victory-menu')!.onclick = () => { victoryData = null; elModalRoot.innerHTML = ''; showScreen('menu'); };
}

/* ---------- Dictionary ---------- */
function renderDictionary(): void {
  const langMeta = LANG_META[save.lang];
  const langAllWords = getAllWordsForLang(save.lang);
  const unlockedEntries = Object.values(save.dictionary).sort((a, b) => b.lastSeenAt - a.lastSeenAt);
  const q = dictSearch.trim().toLowerCase();

  const listToRender =
    dictTab === 'unlocked'
      ? unlockedEntries.filter((e) => (dictFilter === 'ALL' || e.track === dictFilter) && (!q || e.en.toLowerCase().includes(q) || e.ua.toLowerCase().includes(q)))
      : langAllWords.filter((w) => (dictFilter === 'ALL' || w.track === dictFilter) && (!q || w.en.toLowerCase().includes(q) || w.ua.toLowerCase().includes(q))).map((w) => {
          const d = save.dictionary[w.id];
          return {
            wordId: w.id,
            en: w.en,
            ua: w.ua,
            track: w.track,
            lang: w.lang ?? save.lang,
            article: w.article,
            mastery: d?.mastery ?? 0,
            unlocked: Boolean(d),
            entry: d,
          };
        });

  const maxShow = 250;
  const shownList = listToRender.slice(0, maxShow);
  const usedDictTemplateIds = new Set<string>();

  elDict.innerHTML = `
    <div class="screen-header">
      <button id="btn-dict-back" class="icon-btn">${ICONS.back}</button>
      <h1 class="screen-title">Мій Словник ${langMeta.flag}</h1>
      <span class="gear-badge">${unlockedEntries.length}/${langAllWords.length}</span>
    </div>

    <div class="tab-toggle">
      <button id="btn-tab-unlocked" class="tab-btn ${dictTab === 'unlocked' ? 'active' : ''}">Мої відкриті (${unlockedEntries.length})</button>
      <button id="btn-tab-all" class="tab-btn ${dictTab === 'all' ? 'active' : ''}">Увесь словник (${langAllWords.length})</button>
    </div>

    <div class="brass-panel" style="display:flex;flex-direction:column;gap:7px;">
      <input id="dict-search" class="search-input" type="search" placeholder="${langMeta.searchPlaceholder}" value="${escapeHtml(dictSearch)}" />
      <div class="filter-scroll">
        <button class="filter-pill ${dictFilter === 'ALL' ? 'active' : ''}" data-filter="ALL">Усі</button>
        ${TRACK_KEYS.map((tk) => `<button class="filter-pill ${dictFilter === tk ? 'active' : ''}" data-filter="${tk}">${TRACK_META[tk].label}</button>`).join('')}
      </div>
    </div>

    <div class="modal-actions-row">
      <button id="btn-dict-play-match" class="brass-btn" style="font-size:12.5px;">${ICONS.pairs}<span>З'єднай пари</span></button>
      <button id="btn-dict-play-trainer" class="secondary-btn" style="font-size:12.5px;">🎓 Тренажер & SRS</button>
    </div>

    <div class="dict-list">
      ${
        listToRender.length === 0
          ? `<div class="brass-panel empty-state">${dictTab === 'unlocked' && unlockedEntries.length === 0 ? 'Словник поки порожній. Пройди перший рівень або перемкнись на «Увесь словник»!' : 'За цим фільтром слів не знайдено.'}</div>`
          : shownList
              .map((item) => {
                const isUnlocked = 'unlocked' in item ? item.unlocked : true;
                const entryObj = 'entry' in item ? item.entry : item;
                const article = item.article ?? entryObj?.article;
                const mastery = Math.max(0, Math.min(MASTERY_MAX, item.mastery));
                const stageLabel = MASTERY_STAGE_LABELS[mastery] ?? 'Нове';
                const dueNow = isUnlocked && entryObj ? isEntryDueForReview(entryObj) : false;
                const srsNote = isUnlocked && entryObj ? (dueNow ? '🔁 Повторити' : formatNextReviewShort(entryObj)) : '';
                if (usedDictTemplateIds.size >= 8) usedDictTemplateIds.clear();
                const ctxPair = getWordContextPair(
                  { id: item.wordId, en: item.en, ua: item.ua, track: item.track, lang: item.lang ?? save.lang, article },
                  false,
                  { excludeTemplateIds: usedDictTemplateIds },
                );
                if (ctxPair.templateId) usedDictTemplateIds.add(ctxPair.templateId);
                return `<div class="dict-row ${isUnlocked ? '' : 'locked-row'}">
                  <div style="min-width:0;">
                    <div class="dict-word-en">${item.en}${article ? ` <span class="grammar-tag">${article}</span>` : ''}</div>
                    <div class="dict-word-ua">${item.ua}</div>
                    <div class="dict-context">${langMeta.flag} ${escapeHtml(ctxPair.en)}</div>
                    <div class="dict-context-ua">🇺🇦 ${escapeHtml(ctxPair.ua)}</div>
                  </div>
                  <div class="dict-right">
                    <span class="dict-track">${TRACK_META[item.track].label}${isUnlocked ? '' : ' · нове'}</span>
                    <div class="mastery-pips" title="${stageLabel}">${[0, 1, 2, 3].map((i) => `<span class="pip ${i < mastery ? (mastery >= 4 ? 'on master' : 'on') : ''}"></span>`).join('')}</div>
                    ${isUnlocked ? `<span class="srs-pill ${dueNow ? 'due' : ''}">${srsNote}</span>` : ''}
                  </div>
                </div>`;
              })
              .join('') +
            (listToRender.length > maxShow
              ? `<div class="brass-panel empty-state" style="padding:12px;">Показано ${maxShow} із ${listToRender.length} слів — обери тему або скористайся пошуком.</div>`
              : '')
      }
    </div>
  `;

  document.getElementById('btn-dict-back')!.onclick = () => showScreen('menu');
  document.getElementById('btn-tab-unlocked')!.onclick = () => { dictTab = 'unlocked'; renderDictionary(); };
  document.getElementById('btn-tab-all')!.onclick = () => { dictTab = 'all'; renderDictionary(); };
  document.getElementById('btn-dict-play-match')!.onclick = () => startMiniGame();
  document.getElementById('btn-dict-play-trainer')!.onclick = openTrainer;
  const inp = document.getElementById('dict-search') as HTMLInputElement;
  inp.oninput = () => {
    dictSearch = inp.value;
    const pos = inp.selectionStart ?? dictSearch.length;
    renderDictionary();
    const r = document.getElementById('dict-search') as HTMLInputElement;
    r.focus();
    r.setSelectionRange(pos, pos);
  };
  elDict.querySelectorAll<HTMLButtonElement>('.filter-pill').forEach((b) => {
    b.onclick = () => {
      dictFilter = b.dataset.filter as 'ALL' | VocabTrack;
      renderDictionary();
    };
  });
}

/* ---------- Matching Mini-Game ---------- */
function startMiniGame(): void {
  const entries = Object.values(save.dictionary).sort((a, b) => a.mastery - b.mastery || a.lastSeenAt - b.lastSeenAt);
  const isPracticeDeck = entries.length < 4;
  const words: Array<VocabWord & { isUnlockedWord: boolean }> = isPracticeDeck
    ? getStarterPracticeWords(save.lang).map((w) => ({ ...w, isUnlockedWord: false }))
    : entries.slice(0, 6).map((e) => ({ id: e.wordId, en: e.en, ua: e.ua, track: e.track, lang: e.lang ?? save.lang, article: e.article, isUnlockedWord: true }));
  const rng = createRng(Date.now());
  const left = words.map((w, i) => ({ pairId: `p${i}`, wordId: w.id, text: formatWordWithArticle(w), isUnlockedWord: w.isUnlockedWord, matched: false }));
  const right = words.map((w, i) => ({ pairId: `p${i}`, wordId: w.id, text: w.ua, isUnlockedWord: w.isUnlockedWord, matched: false }));
  shuffleInPlace(left, rng);
  shuffleInPlace(right, rng);
  miniGame = { isPracticeDeck, left, right, selectedLeftId: null, selectedRightId: null, wrongFlashIds: [], matchedCount: 0, totalPairs: words.length, combo: 0, bestCombo: 0, completed: false, rewardGears: 0 };
  showScreen('minigame');
}

function renderMiniGame(): void {
  if (!miniGame) return;
  const mg = miniGame;
  const cnt = Object.keys(save.dictionary).length;
  elMini.innerHTML = `
    <div class="screen-header">
      <button id="btn-mini-back" class="icon-btn">${ICONS.back}</button>
      <h1 class="screen-title">З'єднай пари ${LANG_META[save.lang].flag}</h1>
      <span class="gear-badge ruby-badge">${ICONS.ruby}<span>${save.gears}</span></span>
    </div>
    <div class="brass-panel minigame-stats"><span>Знайдено: <strong>${mg.matchedCount}/${mg.totalPairs}</strong></span><span>Комбо: <strong>×${Math.max(1, mg.combo)}</strong></span></div>
    ${mg.isPracticeDeck ? `<div class="brass-panel" style="font-size:12.5px;color:var(--text-muted);line-height:1.4;">У твоєму словнику поки ${cnt} з 4 слів для власного набору — увімкнено стартову практику. Пройди ще ${cnt === 0 ? 'перший рівень' : 'один рівень'}!</div>` : ''}
    <div class="minigame-columns">
      <div class="match-col">${mg.left.map((it) => `<button class="match-card en ${it.matched ? 'matched' : ''} ${mg.selectedLeftId === it.pairId ? 'selected' : ''} ${mg.wrongFlashIds.includes(`L:${it.pairId}`) ? 'wrong' : ''}" data-side="L" data-pair="${it.pairId}">${it.text}</button>`).join('')}</div>
      <div class="match-col">${mg.right.map((it) => `<button class="match-card ua ${it.matched ? 'matched' : ''} ${mg.selectedRightId === it.pairId ? 'selected' : ''} ${mg.wrongFlashIds.includes(`R:${it.pairId}`) ? 'wrong' : ''}" data-side="R" data-pair="${it.pairId}">${it.text}</button>`).join('')}</div>
    </div>
    ${mg.completed ? `<div class="brass-panel" style="text-align:center;display:flex;flex-direction:column;gap:9px;">
      <strong style="font-family:var(--font-display);font-size:21px;color:var(--brass-bright);">Усі пари з'єднано!</strong>
      <span style="font-size:13px;color:var(--text-muted);">Комбо: ×${Math.max(1, mg.bestCombo)} · +${mg.rewardGears} 💎 · +10 XP</span>
      <div class="modal-actions-row"><button id="btn-mini-again" class="brass-btn">Ще раунд</button><button id="btn-mini-home" class="secondary-btn">До меню</button></div>
    </div>` : ''}
  `;
  document.getElementById('btn-mini-back')!.onclick = () => showScreen('menu');
  document.getElementById('btn-mini-again')?.addEventListener('click', () => startMiniGame());
  document.getElementById('btn-mini-home')?.addEventListener('click', () => showScreen('menu'));
  elMini.querySelectorAll<HTMLButtonElement>('.match-card').forEach((btn) => {
    btn.onclick = () => {
      if (!miniGame || miniGame.completed) return;
      const side = btn.dataset.side as 'L' | 'R';
      const pid = btn.dataset.pair!;
      if (side === 'L') miniGame.selectedLeftId = miniGame.selectedLeftId === pid ? null : pid;
      else miniGame.selectedRightId = miniGame.selectedRightId === pid ? null : pid;
      if (miniGame.selectedLeftId && miniGame.selectedRightId) {
        if (miniGame.selectedLeftId === miniGame.selectedRightId) {
          const li = miniGame.left.find((x) => x.pairId === miniGame!.selectedLeftId)!;
          const ri = miniGame.right.find((x) => x.pairId === miniGame!.selectedRightId)!;
          li.matched = true;
          ri.matched = true;
          miniGame.matchedCount += 1;
          miniGame.combo += 1;
          miniGame.bestCombo = Math.max(miniGame.bestCombo, miniGame.combo);
          sfx.playQuizFeedback(true);
          haptics.light();
          if (li.isUnlockedWord && save.dictionary[li.wordId]) {
            const d = save.dictionary[li.wordId];
            recordWordReview(save, { id: d.wordId, en: d.en, ua: d.ua, track: d.track, lang: d.lang ?? save.lang, article: d.article }, 2);
          }
          miniGame.selectedLeftId = null;
          miniGame.selectedRightId = null;
          if (miniGame.matchedCount === miniGame.totalPairs) {
            miniGame.completed = true;
            miniGame.rewardGears = 30 + Math.max(0, miniGame.bestCombo - 1) * 5;
            save.gears += miniGame.rewardGears;
            recordQuestEvent(save, { wordsCollected: miniGame.totalPairs });
            recordLearningActivity(save, 10);
            persistSave(save);
            sfx.playWordVictoryChord();
            haptics.victory();
          }
        } else {
          miniGame.wrongFlashIds = [`L:${miniGame.selectedLeftId}`, `R:${miniGame.selectedRightId}`];
          miniGame.selectedLeftId = null;
          miniGame.selectedRightId = null;
          miniGame.combo = 0;
          sfx.playQuizFeedback(false);
          haptics.blocked();
          setTimeout(() => {
            if (!miniGame) return;
            miniGame.wrongFlashIds = [];
            if (currentScreen === 'minigame') renderMiniGame();
          }, 350);
        }
      }
      renderMiniGame();
    };
  });
}

const urlMode = (new URLSearchParams(window.location.search).get('mode') || window.location.hash.replace(/^#/, '')).toLowerCase();
if (urlMode === 'wordle') {
  openWordle();
} else if (urlMode === 'trainer') {
  openTrainer();
} else if (urlMode === 'map') {
  showScreen('map');
} else if (urlMode === 'daily') {
  showScreen('daily');
} else if (urlMode === 'quests') {
  showScreen('quests');
} else if (urlMode === 'cefr') {
  renderMenu();
  openCefrTest();
} else if (urlMode === 'rules') {
  showScreen('rules');
} else {
  renderMenu();
}
