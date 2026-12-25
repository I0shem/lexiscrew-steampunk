import './style.css';
import {
  BOOSTER_COST,
  BOOSTER_META,
  DIFFICULTY_META,
  HINT_COST,
  THEME_META,
  TRACK_META,
  type BoosterType,
  type DifficultyId,
  type KeySkinId,
  type PlateSkinId,
  type PreparedLevel,
  type SaveState,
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
  getClaimableBadgesCount,
  getLocalDateKey,
  getPlayerRank,
  getUnlockedAdventCount,
} from './data/progression';
import { getWordContextSentence } from './data/contextSentences';
import {
  addBoosterCharge,
  createDefaultSave,
  exportSaveCode,
  importSaveCode,
  loadSave,
  markLevelCleared,
  persistSave,
  recordBossWin,
  upsertDictionaryWord,
} from './data/storage';
import { ALL_WORDS, STARTER_PRACTICE_WORDS, createRng, getQuizOptions, shuffleInPlace } from './data/vocabulary';
import { sfx } from './audio/sfx';
import { music } from './audio/music';
import { haptics } from './audio/haptics';
import { GameController, type GameSnapshot, type RunStats } from './game/GameController';
import { ICONS } from './ui/icons';

type ScreenName = 'menu' | 'map' | 'daily' | 'trophies' | 'shop' | 'game' | 'dictionary' | 'minigame';

interface QuizState {
  prepared: PreparedLevel;
  stats: RunStats;
  index: number;
  results: Array<boolean | null>;
  currentOptions: string[];
  selectedOption: string | null;
  correctCount: number;
  quizBonusGears: number;
}

interface VictoryState {
  levelId: number;
  levelTitle: string;
  runType: 'campaign' | 'daily';
  isBoss: boolean;
  levelGears: number;
  quizBonus: number;
  quizCorrect: number;
  quizTotal: number;
  earnedHint: boolean;
  dailyStreak: number;
  dailyBonusAdded: boolean;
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
const DIFF_KEYS: DifficultyId[] = ['easy', 'normal', 'hard'];
const TRACK_KEYS: VocabTrack[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'XMAS', 'IT', 'TRAVEL'];
const BOOSTER_KEYS: BoosterType[] = ['drill', 'magnet', 'hammer', 'magnifier'];

const save: SaveState = loadSave();
sfx.enabled = save.soundEnabled;
haptics.enabled = save.hapticsEnabled;
music.setTheme(save.theme);
music.setVolume(save.musicVolume);
music.setEnabled(save.musicEnabled);
document.documentElement.dataset.theme = save.theme;

let currentScreen: ScreenName = 'menu';
let currentChapter = Math.max(1, Math.floor((save.highestUnlockedLevel - 1) / 12) + 1);
let currentSnapshot: GameSnapshot | null = null;
let quizState: QuizState | null = null;
let victoryData: VictoryState | null = null;
let blitzOverStats: (RunStats & { isNewRecord: boolean; gearsEarned: number }) | null = null;
let pauseOpen = false;
let settingsOpen = false;
let settingsReturnToPause = false;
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

const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <div class="stage">
    <section id="screen-menu" class="screen"></section>
    <section id="screen-map" class="screen hidden"></section>
    <section id="screen-daily" class="screen hidden"></section>
    <section id="screen-trophies" class="screen hidden"></section>
    <section id="screen-shop" class="screen hidden"></section>
    <section id="screen-game" class="screen hidden">
      <div id="game-topbar" class="game-topbar"></div>
      <div id="game-carriage" class="typewriter-carriage"></div>
      <div id="buffer-rack" class="buffer-rack"></div>
      <div class="board-stage">
        <div class="board-wrap">
          <canvas id="board-canvas"></canvas>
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

const elMenu = document.getElementById('screen-menu')!;
const elMap = document.getElementById('screen-map')!;
const elDaily = document.getElementById('screen-daily')!;
const elTrophies = document.getElementById('screen-trophies')!;
const elShop = document.getElementById('screen-shop')!;
const elGame = document.getElementById('screen-game')!;
const elGameTopbar = document.getElementById('game-topbar')!;
const elGameCarriage = document.getElementById('game-carriage')!;
const elBufferRack = document.getElementById('buffer-rack')!;
const elBoardCanvas = document.getElementById('board-canvas') as HTMLCanvasElement;
const elHammerBanner = document.getElementById('hammer-banner')!;
const elBoardToast = document.getElementById('board-toast')!;
const elBoosterDock = document.getElementById('booster-dock')!;
const elDict = document.getElementById('screen-dictionary')!;
const elMini = document.getElementById('screen-minigame')!;
const elModalRoot = document.getElementById('modal-root')!;

document.addEventListener('pointerdown', () => {
  sfx.unlock();
  music.unlockAndStart();
}, { once: true });

const gameController = new GameController(elBoardCanvas, save, {
  onStateChange: (snapshot) => {
    currentSnapshot = snapshot;
    if (currentScreen === 'game') renderGameHUD(snapshot);
  },
  onLevelCleared: (prepared, stats) => {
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

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

function isModalActive(): boolean {
  return Boolean(quizState || victoryData || blitzOverStats || pauseOpen || settingsOpen);
}

function refreshCurrentView(): void {
  if (currentScreen === 'menu') renderMenu();
  else if (currentScreen === 'map') renderMap();
  else if (currentScreen === 'daily') renderDaily();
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
  if (screen !== 'game') {
    quizState = null;
    victoryData = null;
    blitzOverStats = null;
    elModalRoot.innerHTML = '';
    gameController.setPaused(false);
    gameController.pauseLoop();
  } else {
    gameController.resumeLoop();
  }

  elMenu.classList.toggle('hidden', screen !== 'menu');
  elMap.classList.toggle('hidden', screen !== 'map');
  elDaily.classList.toggle('hidden', screen !== 'daily');
  elTrophies.classList.toggle('hidden', screen !== 'trophies');
  elShop.classList.toggle('hidden', screen !== 'shop');
  elGame.classList.toggle('hidden', screen !== 'game');
  elDict.classList.toggle('hidden', screen !== 'dictionary');
  elMini.classList.toggle('hidden', screen !== 'minigame');

  shopFeedback = '';
  adventFeedback = '';
  trophyFeedback = '';
  refreshCurrentView();
}

function launchLevel(levelId: number): void {
  sfx.unlock();
  music.unlockAndStart();
  quizState = null;
  victoryData = null;
  blitzOverStats = null;
  pauseOpen = false;
  settingsOpen = false;
  elModalRoot.innerHTML = '';
  showScreen('game');
  gameController.startLevel(levelId, save.track, save.mode, save.difficulty);
}

function launchDaily(): void {
  sfx.unlock();
  music.unlockAndStart();
  quizState = null;
  victoryData = null;
  blitzOverStats = null;
  pauseOpen = false;
  settingsOpen = false;
  elModalRoot.innerHTML = '';
  showScreen('game');
  gameController.startDailyChallenge(save.track, save.mode, save.difficulty);
}

function launchBlitz(): void {
  sfx.unlock();
  music.unlockAndStart();
  quizState = null;
  victoryData = null;
  blitzOverStats = null;
  pauseOpen = false;
  settingsOpen = false;
  elModalRoot.innerHTML = '';
  showScreen('game');
  gameController.startBlitz(save.track, save.mode);
}

/* ---------- Full Menu Hub ---------- */
function renderMenu(): void {
  const dictCount = Object.keys(save.dictionary).length;
  const badges = getClaimableBadgesCount(save);
  const rank = getPlayerRank(save);
  const nextLvl = save.highestUnlockedLevel;
  const nextMeta = getLevelMeta(nextLvl);
  const bossDefeated = Object.keys(save.bossRecords).length;

  elMenu.innerHTML = `
    <div class="hub-topbar">
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
        <span class="rank-pill">🎖️ ${rank}</span>
        <span class="streak-pill" title="Серія щоденних викликів">🔥 ${save.dailyStreak}</span>
        <span class="gear-badge" id="menu-gears-badge">${ICONS.gear}<span>${save.gears}</span></span>
      </div>
      <div class="topbar-icons">
        <button id="btn-menu-music" class="icon-btn ${save.musicEnabled ? '' : 'muted'}" title="Фонова музика">🎵</button>
        <button id="btn-menu-sound" class="icon-btn ${save.soundEnabled ? '' : 'muted'}" title="Звукові ефекти">${save.soundEnabled ? ICONS.soundOn : ICONS.soundOff}</button>
        <button id="btn-menu-settings" class="icon-btn" title="Налаштування">⚙️</button>
      </div>
    </div>

    <div class="hero-card">
      ${garlandHtml()}
      <h1 class="menu-title">LEXISCREW</h1>
      <p class="menu-subtitle">Друкарська Майстерня Слів</p>
      <button id="btn-hero-setup" class="hero-setup-pill" title="Змінити тему, складність або словник">
        ${THEME_META[save.theme].emoji} ${THEME_META[save.theme].label} · ${DIFFICULTY_META[save.difficulty].label} · ${save.mode === 'UA_TO_EN' ? 'UA→EN' : 'EN→UA'} · ${TRACK_META[save.track].label} ✎
      </button>
      <button id="btn-hero-play" class="brass-btn hero-play-btn">
        ▶ ГРАТИ — ${nextMeta.isBoss ? `БОС ${nextLvl} 👑` : `РІВЕНЬ ${nextLvl}`}
      </button>
    </div>

    <div class="hub-grid">
      <button id="nav-map" class="hub-card">
        <span class="hub-card-icon">🗺️</span>
        <strong>Мапа рівнів</strong>
        <span>Розділи, вибір теми та Боси кожен 5-й</span>
      </button>

      <button id="nav-blitz" class="hub-card">
        <span class="hub-card-icon">⏱️</span>
        <strong>Бліц-друкарня</strong>
        <span>${save.blitzBestScore > 0 ? `Рекорд: ${save.blitzBestScore} · ${save.blitzBestWords} сл.` : '90 секунд на швидкість (+4с/слово)'}</span>
      </button>

      <button id="nav-daily" class="hub-card">
        ${badges.daily > 0 ? `<span class="notif-badge">${badges.daily}</span>` : ''}
        <span class="hub-card-icon">🎁</span>
        <strong>Щоденний & Адвент</strong>
        <span>Виклик дня та 12 святкових віконець</span>
      </button>

      <button id="nav-dict" class="hub-card">
        <span class="hub-card-icon">📖</span>
        <strong>Мій Словник</strong>
        <span>${dictCount}/${ALL_WORDS.length} слів · приклади речень</span>
      </button>

      <button id="nav-trophies" class="hub-card">
        ${badges.trophies > 0 ? `<span class="notif-badge">${badges.trophies}</span>` : ''}
        <span class="hub-card-icon">🏆</span>
        <strong>Музей Босів</strong>
        <span>${bossDefeated}/5 трофеїв · 8 досягнень</span>
      </button>

      <button id="nav-shop" class="hub-card">
        <span class="hub-card-icon">🎨</span>
        <strong>Магазин Скінів</strong>
        <span>Пластини, клавіші, підказки й бустери</span>
      </button>
    </div>

    <div class="menu-actions">
      <button id="btn-open-minigame" class="secondary-btn">${ICONS.pairs}<span>З'єднай пари</span></button>
      <button id="btn-open-settings-footer" class="secondary-btn">⚙️ <span>Налаштування</span></button>
    </div>
  `;

  document.getElementById('btn-menu-music')!.onclick = toggleMusic;
  document.getElementById('btn-menu-sound')!.onclick = toggleSound;
  document.getElementById('btn-menu-settings')!.onclick = () => openSettingsModal(false);
  document.getElementById('btn-hero-setup')!.onclick = () => openSettingsModal(false);
  document.getElementById('btn-hero-play')!.onclick = () => launchLevel(nextLvl);

  document.getElementById('nav-map')!.onclick = () => showScreen('map');
  document.getElementById('nav-blitz')!.onclick = launchBlitz;
  document.getElementById('nav-daily')!.onclick = () => showScreen('daily');
  document.getElementById('nav-dict')!.onclick = () => showScreen('dictionary');
  document.getElementById('nav-trophies')!.onclick = () => showScreen('trophies');
  document.getElementById('nav-shop')!.onclick = () => showScreen('shop');

  document.getElementById('btn-open-minigame')!.onclick = () => startMiniGame();
  document.getElementById('btn-open-settings-footer')!.onclick = () => openSettingsModal(false);
}

/* ---------- Campaign Map ---------- */
function renderMap(): void {
  const startId = (currentChapter - 1) * 12 + 1;
  const levelIds = Array.from({ length: 12 }, (_, i) => startId + i);

  elMap.innerHTML = `
    <div class="screen-header">
      <button id="btn-map-back" class="icon-btn" title="До меню">${ICONS.back}</button>
      <h1 class="screen-title">Мапа рівнів</h1>
      <span class="gear-badge">${ICONS.gear}<span>${save.gears}</span></span>
    </div>

    <div class="brass-panel">
      <p class="section-label"><span>Складність головоломки</span><span>${DIFFICULTY_META[save.difficulty].label}</span></p>
      <div class="pill-row-3">
        ${DIFF_KEYS.map((dk) => `<button id="map-diff-${dk}" class="diff-chip ${save.difficulty === dk ? 'active' : ''}" data-diff="${dk}"><strong>${DIFFICULTY_META[dk].label}</strong><span>${DIFFICULTY_META[dk].sub}</span></button>`).join('')}
      </div>
    </div>

    <div class="brass-panel">
      <p class="section-label"><span>Тематичний словник (${ALL_WORDS.length} слів)</span><span>${TRACK_META[save.track].label}</span></p>
      <div class="track-grid">
        ${TRACK_KEYS.map((tk) => `<button id="map-track-${tk.toLowerCase()}" class="track-chip ${save.track === tk ? 'active' : ''}" data-track="${tk}"><strong>${TRACK_META[tk].label}</strong><span>${TRACK_META[tk].sub}</span></button>`).join('')}
      </div>
    </div>

    <div class="brass-panel">
      <div class="chapter-nav">
        <button id="btn-chap-prev" class="icon-btn" ${currentChapter <= 1 ? 'disabled style="opacity:0.4"' : ''}>${ICONS.back}</button>
        <span class="chapter-title">Розділ ${currentChapter} · Рівні ${startId}–${startId + 11}</span>
        <button id="btn-chap-next" class="icon-btn" style="transform:rotate(180deg)">${ICONS.back}</button>
      </div>
      <div class="level-grid">
        ${levelIds.map((lvlId) => {
          const meta = getLevelMeta(lvlId);
          const cleared = Boolean(save.levels[lvlId]?.completed);
          return `
            <button id="btn-level-${lvlId}" class="level-card ${meta.isBoss ? 'boss' : ''} ${cleared ? 'cleared' : ''}" data-level="${lvlId}">
              ${cleared ? `<span class="level-tag-check">${ICONS.check}</span>` : ''}
              ${meta.isBoss ? `<span class="level-tag-boss">${ICONS.crown}</span>` : ''}
              <span class="level-num">${lvlId}</span>
              <span class="level-meta">${meta.isBoss ? meta.silhouetteLabel : `${lvlId >= 15 ? '5 ш.' : lvlId >= 7 ? '4 ш.' : '3 ш.'}`}</span>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;

  document.getElementById('btn-map-back')!.onclick = () => showScreen('menu');
  elMap.querySelectorAll<HTMLButtonElement>('[data-diff]').forEach((b) => {
    b.onclick = () => {
      save.difficulty = b.dataset.diff as DifficultyId;
      persistSave(save);
      renderMap();
    };
  });
  elMap.querySelectorAll<HTMLButtonElement>('[data-track]').forEach((b) => {
    b.onclick = () => {
      save.track = b.dataset.track as VocabTrack;
      persistSave(save);
      renderMap();
    };
  });
  document.getElementById('btn-chap-prev')!.onclick = () => {
    if (currentChapter > 1) {
      currentChapter -= 1;
      renderMap();
    }
  };
  document.getElementById('btn-chap-next')!.onclick = () => {
    currentChapter += 1;
    renderMap();
  };
  elMap.querySelectorAll<HTMLButtonElement>('[data-level]').forEach((b) => {
    b.onclick = () => launchLevel(Number(b.dataset.level));
  });
}

/* ---------- Daily Challenge & 12-Day Advent Calendar ---------- */
function renderDaily(): void {
  const todayKey = getLocalDateKey();
  const doneToday = save.lastDailyCompletedDate === todayKey;
  const unlockedCount = getUnlockedAdventCount(save);

  elDaily.innerHTML = `
    <div class="screen-header">
      <button id="btn-daily-back" class="icon-btn" title="До меню">${ICONS.back}</button>
      <h1 class="screen-title">Щоденний & Адвент</h1>
      <span class="gear-badge">${ICONS.gear}<span>${save.gears}</span></span>
    </div>

    <div class="brass-panel" style="display:flex;flex-direction:column;gap:8px;">
      ${garlandHtml()}
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <strong style="font-family:var(--font-display);font-size:17px;color:var(--brass-bright);">Виклик дня · ${todayKey.slice(5)}</strong>
          <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">Нагорода: +90 ⚙ · +1 💡 · +1 Магніт</div>
        </div>
        <span class="streak-pill">🔥 ${save.dailyStreak}</span>
      </div>
      <button id="btn-play-daily" class="${doneToday ? 'secondary-btn' : 'brass-btn'}">
        ${doneToday ? '✓ Виконано сьогодні (зіграти знову)' : '▶ Почати щоденний виклик'}
      </button>
    </div>

    ${adventFeedback ? `<div class="brass-panel" style="font-size:12.5px;color:#cff7df;border-color:var(--success);text-align:center;">${escapeHtml(adventFeedback)}</div>` : ''}

    <div class="brass-panel" style="display:flex;flex-direction:column;gap:8px;">
      <p class="section-label"><span>Різдвяний Адвент-календар</span><span>Відкрито ${unlockedCount}/12</span></p>
      <p style="margin:0;font-size:11.5px;color:var(--text-muted);">Проходь рівні або щоденний виклик, щоб відчиняти нові віконця (№6 дарує скін «Карамельна Тростина»!).</p>
      <div class="advent-grid">
        ${ADVENT_DOORS.map((door) => {
          const claimed = save.claimedAdventDoors.includes(door.day);
          const unlocked = door.day <= unlockedCount;
          const cls = claimed ? 'claimed' : unlocked ? 'ready' : 'locked';
          return `
            <button id="advent-door-${door.day}" class="advent-door ${cls}" data-day="${door.day}" ${!unlocked || claimed ? 'disabled' : ''}>
              <strong>${claimed ? '✓ ' : unlocked ? '🎁 ' : '🔒 '}${door.day}</strong>
              <span>${door.label}</span>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;

  document.getElementById('btn-daily-back')!.onclick = () => showScreen('menu');
  document.getElementById('btn-play-daily')!.onclick = launchDaily;

  elDaily.querySelectorAll<HTMLButtonElement>('[data-day]').forEach((btn) => {
    btn.onclick = () => {
      const day = Number(btn.dataset.day);
      const door = ADVENT_DOORS.find((d) => d.day === day);
      if (!door || day > unlockedCount || save.claimedAdventDoors.includes(day)) return;
      save.claimedAdventDoors.push(day);
      const parts: string[] = [];
      if (door.gears) {
        save.gears += door.gears;
        parts.push(`+${door.gears} ⚙`);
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
      sfx.playWordVictoryChord();
      haptics.victory();
      adventFeedback = `Віконце ${day} відкрито: ${parts.join(', ')}`;
      renderDaily();
    };
  });
}

/* ---------- Boss Trophy Museum & Achievements ---------- */
function renderTrophies(): void {
  elTrophies.innerHTML = `
    <div class="screen-header">
      <button id="btn-trophies-back" class="icon-btn" title="До меню">${ICONS.back}</button>
      <h1 class="screen-title">Музей Босів</h1>
      <span class="gear-badge">${ICONS.gear}<span>${save.gears}</span></span>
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
                  ? `<button id="btn-ach-${ach.id}" class="brass-btn" style="padding:6px 10px;font-size:11.5px;white-space:nowrap;" data-ach="${ach.id}">+${ach.rewardGears} ⚙</button>`
                  : `<span style="font-size:11px;color:var(--text-muted);font-family:var(--font-mono);white-space:nowrap;">+${ach.rewardGears} ⚙</span>`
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
      trophyFeedback = `Досягнення «${ach.title}»: +${ach.rewardGears} ⚙!`;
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
      <span class="gear-badge" id="shop-gears-badge">${ICONS.gear}<span>${save.gears}</span></span>
    </div>

    ${shopFeedback ? `<div class="brass-panel" style="font-size:12.5px;text-align:center;color:var(--brass-bright);">${escapeHtml(shopFeedback)}</div>` : ''}

    <div class="brass-panel" style="display:flex;flex-direction:column;gap:8px;">
      <p class="section-label"><span>Скіни пластин</span><span>${save.ownedPlateSkins.length}/${PLATE_SKINS.length}</span></p>
      <div class="skin-grid">
        ${PLATE_SKINS.map((sk) => {
          const owned = save.ownedPlateSkins.includes(sk.id);
          const equipped = save.equippedPlateSkin === sk.id;
          return `
            <div class="skin-card ${equipped ? 'equipped' : ''}">
              <div class="skin-swatch" style="background:${sk.preview};"></div>
              <strong>${sk.name}</strong>
              <small>${sk.desc}</small>
              <button id="btn-plate-${sk.id}" class="${equipped ? 'secondary-btn' : owned ? 'secondary-btn' : 'brass-btn'}" style="padding:7px 8px;font-size:11.5px;" data-plate="${sk.id}" ${equipped ? 'disabled' : ''}>
                ${equipped ? '✓ Одягнено' : owned ? 'Одягнути' : `${sk.price} ⚙`}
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
          return `
            <div class="skin-card ${equipped ? 'equipped' : ''}">
              <div class="skin-swatch" style="background:var(--bg-well);">
                <span class="key-swatch-circle" style="background:${sk.bg};color:${sk.fg};border-color:${sk.ring};">A</span>
              </div>
              <strong>${sk.name}</strong>
              <small>${sk.desc}</small>
              <button id="btn-key-${sk.id}" class="${equipped ? 'secondary-btn' : owned ? 'secondary-btn' : 'brass-btn'}" style="padding:7px 8px;font-size:11.5px;" data-key="${sk.id}" ${equipped ? 'disabled' : ''}>
                ${equipped ? '✓ Одягнено' : owned ? 'Одягнути' : `${sk.price} ⚙`}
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
        <button id="btn-buy-hint" class="brass-btn" style="padding:7px 11px;font-size:11.5px;white-space:nowrap;">${HINT_COST} ⚙</button>
      </div>
      <div class="skin-grid">
        ${BOOSTER_KEYS.map((bk) => `
          <div class="skin-card">
            <div style="display:flex;align-items:center;gap:6px;color:var(--brass-bright);">${icons[bk]}<strong>${BOOSTER_META[bk].name}</strong></div>
            <small>${BOOSTER_META[bk].shortDesc} · В наявності: ${save.boosters[bk]}</small>
            <button id="btn-buy-${bk}" class="secondary-btn" style="padding:7px 8px;font-size:11.5px;" data-buy-booster="${bk}">+1 · ${BOOSTER_COST[bk]} ⚙</button>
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
      } else if (save.gears >= sk.price) {
        save.gears -= sk.price;
        save.ownedPlateSkins.push(id);
        save.equippedPlateSkin = id;
        sfx.playWordVictoryChord();
        haptics.medium();
        shopFeedback = `Придбано та одягнено «${sk.name}»!`;
      } else {
        sfx.playQuizFeedback(false);
        shopFeedback = `Не вистачає шестерень (потрібно ${sk.price} ⚙).`;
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
      } else if (save.gears >= sk.price) {
        save.gears -= sk.price;
        save.ownedKeySkins.push(id);
        save.equippedKeySkin = id;
        sfx.playWordVictoryChord();
        haptics.medium();
        shopFeedback = `Придбано та одягнено «${sk.name}»!`;
      } else {
        sfx.playQuizFeedback(false);
        shopFeedback = `Не вистачає шестерень (потрібно ${sk.price} ⚙).`;
      }
      persistSave(save);
      gameController.refreshSkins();
      renderShop();
    };
  });

  document.getElementById('btn-buy-hint')!.onclick = () => {
    if (save.gears < HINT_COST) {
      sfx.playQuizFeedback(false);
      shopFeedback = `Потрібно ${HINT_COST} ⚙ для підказки.`;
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

  elShop.querySelectorAll<HTMLButtonElement>('[data-buy-booster]').forEach((btn) => {
    btn.onclick = () => {
      const bk = btn.dataset.buyBooster as BoosterType;
      const cost = BOOSTER_COST[bk];
      if (save.gears < cost) {
        sfx.playQuizFeedback(false);
        shopFeedback = `Потрібно ${cost} ⚙ для «${BOOSTER_META[bk].name}».`;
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
  const isBlitz = snap.runType === 'blitz';
  const headingTitle = isBlitz
    ? `⚡ Бліц · Хв.${snap.blitzWave + 1}`
    : snap.runType === 'daily'
      ? `🎁 ${snap.title}`
      : `${snap.isBoss ? '👑 ' : ''}Р.${snap.levelId} · ${snap.title}`;

  elGameTopbar.innerHTML = `
    <button id="btn-game-pause" class="icon-btn" title="Пауза">⏸</button>
    <div class="game-heading">
      <div class="game-heading-title">${headingTitle}</div>
      <div class="game-heading-sub">
        ${
          isBlitz
            ? `<span class="blitz-timer">${formatClock(snap.blitzTimeLeft)}</span><span>${snap.blitzWords} сл. · ${snap.blitzScore} оч.</span>`
            : `<span>${TRACK_META[snap.track].label}</span><button id="btn-game-mode-toggle" class="mode-switch-mini">${snap.mode === 'UA_TO_EN' ? 'UA→EN' : 'EN→UA'}</button><span>${snap.remainingScrews} кл.</span>`
        }
      </div>
    </div>
    <button id="btn-game-theme" class="icon-btn" title="Змінити тему">${THEME_META[snap.theme].emoji}</button>
    <span class="gear-badge">${ICONS.gear}<span>${snap.gears}</span></span>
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
  const doneChips = snap.words.filter((w) => w.completed).map((w) => `<span class="done-chip">✓ ${w.word.en}</span>`).join('');

  const promptHtml = activeWord
    ? snap.mode === 'UA_TO_EN'
      ? `<div class="paper-prompt">${activeWord.word.ua}</div>`
      : activeWord.translationHintRevealed
        ? `<div class="paper-prompt en-mode-prompt">Підказка: «${activeWord.word.ua}»</div>`
        : `<div class="paper-prompt en-mode-prompt">Збери англійське слово</div>`
    : `<div class="paper-prompt">Усі слова зібрано!</div>`;

  const slotsHtml = activeWord
    ? activeWord.slots
        .map((sl) => {
          const cls = ['letter-slot'];
          let text = '_';
          if (sl.isDigraph) cls.push('digraph');
          if (sl.filled) { cls.push('filled'); text = sl.token; }
          else if (sl.permanentlyHinted || snap.magnifierSeconds > 0) { cls.push('hint'); text = sl.token; }
          else if (snap.mode === 'EN_TO_UA') { cls.push('ghost'); text = sl.token; }
          else text = sl.isDigraph ? `[${'·'.repeat(sl.token.length)}]` : '_';
          return `<span class="${cls.join(' ')}">${text}</span>`;
        })
        .join('')
    : '';

  const hintLabel = snap.hints > 0 ? `💡 ×${snap.hints}` : `💡 ${HINT_COST}ш`;
  const comboBadge = snap.cleanStreak >= 2 ? `<span class="combo-badge">🔥 ×${snap.cleanMultiplier.toFixed(1)}</span>` : '';

  elGameCarriage.innerHTML = `
    <div class="carriage-roller"></div>
    <div class="paper-ribbon">
      <div class="paper-top-meta">
        <span>Слово ${Math.min(snap.activeWordIndex + 1, totalWords)}/${totalWords}</span>
        ${comboBadge}
        <button id="btn-smart-hint" class="hint-btn-mini" title="Відкрити літеру та підсвітити клавішу">${hintLabel}</button>
        <span>${snap.magnifierSeconds > 0 ? `Лупа ${snap.magnifierSeconds}с` : snap.mode === 'UA_TO_EN' ? 'UA→EN' : 'EN→UA'}</span>
      </div>
      ${promptHtml}
      <div class="word-slots-row">${slotsHtml}</div>
      ${doneChips ? `<div class="done-words-strip">${doneChips}</div>` : ''}
      ${
        snap.wordCelebration
          ? `<div class="celebration-banner">
              <strong>✦ ${snap.wordCelebration.en} ✦</strong>
              <span>${snap.wordCelebration.ua} · +${snap.wordCelebration.bonus} ⚙${snap.wordCelebration.mult > 1 ? ` (×${snap.wordCelebration.mult.toFixed(1)})` : ''}${isBlitz ? ' · +4с' : ''}</span>
            </div>`
          : ''
      }
    </div>
  `;

  document.getElementById('btn-smart-hint')!.onclick = () => gameController.useHint();

  const sockets: string[] = [];
  for (let i = 0; i < snap.maxBufferSlots; i++) {
    const it = snap.buffer[i];
    sockets.push(it ? `<span class="buffer-socket filled ${it.isDigraph ? 'digraph' : ''}">${it.token}</span>` : '<span class="buffer-socket"></span>');
  }
  elBufferRack.innerHTML = `<span class="buffer-label">Буфер ${snap.buffer.length}/${snap.maxBufferSlots}</span>${sockets.join('')}`;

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
      ${icons[k]}<span class="booster-name">${BOOSTER_META[k].name}</span><span class="booster-sub">${c > 0 ? `×${c}` : `${BOOSTER_COST[k]} ш.`}</span>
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
  gameController.setPaused(true);
  renderPauseModal();
}

function renderPauseModal(): void {
  if (!pauseOpen) return;
  elModalRoot.innerHTML = `
    <div id="modal-pause" class="modal-backdrop"><div class="modal-card">
      <h2 class="modal-title">Пауза</h2>
      <p class="modal-sub">Фізика та таймер призупинено</p>
      <div class="pill-row-3">
        ${THEME_KEYS.map((tk) => `<button class="theme-chip ${save.theme === tk ? 'active' : ''}" data-p-theme="${tk}">${THEME_META[tk].emoji} ${THEME_META[tk].label}</button>`).join('')}
      </div>
      <div class="setting-row"><span>Фонова музика</span><button id="p-music" class="secondary-btn" style="padding:5px 12px;font-size:12px;">${save.musicEnabled ? 'Увімк.' : 'Вимк.'}</button></div>
      <div class="setting-row"><span>Звукові ефекти</span><button id="p-sound" class="secondary-btn" style="padding:5px 12px;font-size:12px;">${save.soundEnabled ? 'Увімк.' : 'Вимк.'}</button></div>
      <div class="setting-row"><span>Вібрація (Haptics)</span><button id="p-haptics" class="secondary-btn" style="padding:5px 12px;font-size:12px;">${save.hapticsEnabled ? 'Увімк.' : 'Вимк.'}</button></div>
      <div class="setting-row"><span>Режим слів</span><button id="p-mode" class="secondary-btn" style="padding:5px 12px;font-size:12px;">${save.mode === 'UA_TO_EN' ? 'UA → EN' : 'EN → UA'}</button></div>
      <div class="modal-actions">
        <button id="p-resume" class="brass-btn">▶ Продовжити</button>
        <div class="modal-actions-row">
          <button id="p-restart" class="secondary-btn">↻ Спочатку</button>
          <button id="p-settings" class="secondary-btn">⚙️ Ще</button>
        </div>
        <button id="p-menu" class="secondary-btn">🏠 До головного меню</button>
      </div>
    </div></div>
  `;

  elModalRoot.querySelectorAll<HTMLButtonElement>('[data-p-theme]').forEach((b) => {
    b.onclick = () => applyTheme(b.dataset.pTheme as ThemeId);
  });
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
  document.getElementById('p-menu')!.onclick = () => showScreen('menu');
}

/* ---------- Settings Modal ---------- */
function openSettingsModal(fromPause: boolean): void {
  settingsOpen = true;
  settingsReturnToPause = fromPause;
  pauseOpen = false;
  resetArmed = false;
  backupNotice = '';
  renderSettingsModal();
}

function renderSettingsModal(): void {
  if (!settingsOpen) return;
  const volPct = Math.round(save.musicVolume * 100);
  elModalRoot.innerHTML = `
    <div id="modal-settings" class="modal-backdrop"><div class="modal-card" style="max-height:92dvh;overflow-y:auto;">
      <div style="display:flex;align-items:center;justify-content:space-between;">
        <h2 class="modal-title" style="text-align:left;font-size:19px;">⚙️ Налаштування</h2>
        <button id="s-close" class="icon-btn" title="Закрити">✕</button>
      </div>

      <div>
        <p class="section-label"><span>Тема та музика</span><span>${THEME_META[save.theme].label}</span></p>
        <div class="pill-row-3">
          ${THEME_KEYS.map((tk) => `<button id="btn-theme-${tk}" class="theme-chip ${save.theme === tk ? 'active' : ''}" data-s-theme="${tk}">${THEME_META[tk].emoji} ${THEME_META[tk].label}</button>`).join('')}
        </div>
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

      <div>
        <p class="section-label"><span>Режим слів</span></p>
        <div class="mode-toggle-group">
          <button id="s-mode-ua" class="mode-btn ${save.mode === 'UA_TO_EN' ? 'active' : ''}"><strong>UA → EN</strong><span>Спочатку переклад</span></button>
          <button id="s-mode-en" class="mode-btn ${save.mode === 'EN_TO_UA' ? 'active' : ''}"><strong>EN → UA</strong><span>Одразу англійською</span></button>
        </div>
      </div>

      <div>
        <p class="section-label"><span>Складність</span></p>
        <div class="pill-row-3">
          ${DIFF_KEYS.map((dk) => `<button class="diff-chip ${save.difficulty === dk ? 'active' : ''}" data-s-diff="${dk}"><strong>${DIFFICULTY_META[dk].label}</strong><span>${DIFFICULTY_META[dk].sub}</span></button>`).join('')}
        </div>
      </div>

      <div>
        <p class="section-label"><span>Тематичний словник</span></p>
        <div class="track-grid">
          ${TRACK_KEYS.map((tk) => `<button class="track-chip ${save.track === tk ? 'active' : ''}" data-s-track="${tk}"><strong>${TRACK_META[tk].label}</strong><span>${TRACK_META[tk].sub}</span></button>`).join('')}
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:6px;border-top:1px solid var(--border-brass);padding-top:8px;">
        <p class="section-label" style="margin:0;"><span>Резервна копія прогресу</span></p>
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
  elModalRoot.querySelectorAll<HTMLButtonElement>('[data-s-theme]').forEach((b) => {
    b.onclick = () => applyTheme(b.dataset.sTheme as ThemeId);
  });
  document.getElementById('s-music')!.onclick = toggleMusic;
  document.getElementById('s-sound')!.onclick = toggleSound;
  document.getElementById('s-haptics')!.onclick = toggleHaptics;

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
      Object.assign(save, loaded);
      sfx.enabled = save.soundEnabled;
      haptics.enabled = save.hapticsEnabled;
      music.setTheme(save.theme);
      music.setVolume(save.musicVolume);
      music.setEnabled(save.musicEnabled);
      document.documentElement.dataset.theme = save.theme;
      gameController.refreshSkins();
      currentChapter = Math.max(1, Math.floor((save.highestUnlockedLevel - 1) / 12) + 1);
      sfx.playWordVictoryChord();
      backupNotice = 'Прогрес успішно відновлено!';
      refreshCurrentView();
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
    gameController.refreshSkins();
    currentChapter = 1;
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
          ${snap.gears >= 50 ? '<button id="r-steam" class="brass-btn">Скинути пару (50 ш.)</button>' : ''}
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
      <p class="modal-sub">${st.isNewRecord ? 'Новий рекорд Бліц-друкарні!' : `Найкращий результат: ${save.blitzBestScore} очок`} · +${st.gearsEarned} ⚙</p>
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
  quizState = {
    prepared,
    stats,
    index: 0,
    results: prepared.words.map(() => null),
    currentOptions: getQuizOptions(prepared.words[0], prepared.track, Date.now() + 17),
    selectedOption: null,
    correctCount: 0,
    quizBonusGears: 0,
  };
  renderQuizModal();
}

function renderQuizModal(): void {
  if (!quizState) return;
  const word = quizState.prepared.words[quizState.index];
  const answered = quizState.selectedOption !== null;
  const contextLine = getWordContextSentence(word, !answered);
  const dots = quizState.results.map((r, i) => `<span class="quiz-dot ${i === quizState!.index && r === null ? 'active' : r === true ? 'ok' : r === false ? 'err' : ''}"></span>`).join('');
  elModalRoot.innerHTML = `
    <div id="modal-quiz" class="modal-backdrop"><div class="modal-card">
      <h2 class="modal-title">Перевірка слів рівня</h2>
      <p class="modal-sub">Слово ${quizState.index + 1} з ${quizState.prepared.words.length} · Обери переклад (100% = +1 💡)</p>
      <div class="quiz-dots">${dots}</div>
      <div class="quiz-word-box">
        <strong>${word.en}</strong>
        <div class="context-sentence">${escapeHtml(contextLine)}</div>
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
        upsertDictionaryWord(save, cur, 1, true);
      } else {
        sfx.playQuizFeedback(false);
        haptics.blocked();
        upsertDictionaryWord(save, cur, 0, false);
      }
      renderQuizModal();
    };
  });

  document.getElementById('btn-quiz-next')?.addEventListener('click', () => {
    if (!quizState) return;
    if (quizState.index + 1 < quizState.prepared.words.length) {
      quizState.index += 1;
      quizState.currentOptions = getQuizOptions(quizState.prepared.words[quizState.index], quizState.prepared.track, Date.now() + quizState.index * 53);
      quizState.selectedOption = null;
      renderQuizModal();
    } else {
      const bp = quizState.prepared.blueprint;
      const isDaily = quizState.prepared.runType === 'daily';
      const earnedHint = quizState.correctCount === quizState.prepared.words.length;
      if (earnedHint) {
        save.hints += 1;
        save.perfectQuizCount += 1;
      }
      save.gears += bp.rewardGears + quizState.quizBonusGears;

      let dailyBonusAdded = false;
      if (isDaily) {
        const todayKey = getLocalDateKey();
        if (save.lastDailyCompletedDate !== todayKey) {
          save.dailyStreak = save.lastDailyCompletedDate === getYesterdayKey() ? save.dailyStreak + 1 : 1;
          save.lastDailyCompletedDate = todayKey;
          save.hints += 1;
          addBoosterCharge(save, 'magnet', 1);
          dailyBonusAdded = true;
        }
        persistSave(save);
      } else {
        markLevelCleared(save, bp.id, earnedHint ? 3 : 2);
      }

      victoryData = {
        levelId: bp.id,
        levelTitle: bp.title,
        runType: isDaily ? 'daily' : 'campaign',
        isBoss: Boolean(bp.isBoss),
        levelGears: bp.rewardGears,
        quizBonus: quizState.quizBonusGears,
        quizCorrect: quizState.correctCount,
        quizTotal: quizState.prepared.words.length,
        earnedHint,
        dailyStreak: save.dailyStreak,
        dailyBonusAdded,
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
  const nextId = v.levelId + 1;
  elModalRoot.innerHTML = `
    <div id="modal-victory" class="modal-backdrop"><div class="modal-card">
      <h2 class="modal-title">${isDaily ? 'Виклик дня виконано!' : v.isBoss ? '👑 Боса переможено!' : 'Стінку очищено!'}</h2>
      <p class="modal-sub">
        ${isDaily ? `${v.levelTitle} · Серія: 🔥 ${v.dailyStreak}` : `Рівень ${v.levelId} · ${v.levelTitle}`}
        ${v.earnedHint ? ' · 100% тест: +1 💡!' : ''}
        ${v.dailyBonusAdded ? ' · Подарунок дня: +1 💡, +1 Магніт!' : ''}
      </p>
      <div class="victory-stats">
        <div class="victory-stat"><strong>+${v.levelGears}</strong><span>${isDaily ? 'За день' : 'За рівень'}</span></div>
        <div class="victory-stat"><strong>+${v.quizBonus}</strong><span>За тест</span></div>
        <div class="victory-stat"><strong>${v.quizCorrect}/${v.quizTotal}</strong><span>Вірно</span></div>
      </div>
      <div class="modal-actions">
        ${
          isDaily
            ? `<button id="btn-victory-daily" class="brass-btn">🎁 До Адвент-календаря</button>`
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
  document.getElementById('btn-victory-next')?.addEventListener('click', () => launchLevel(nextId));
  document.getElementById('btn-victory-dict')!.onclick = () => { victoryData = null; elModalRoot.innerHTML = ''; showScreen('dictionary'); };
  document.getElementById('btn-victory-menu')!.onclick = () => { victoryData = null; elModalRoot.innerHTML = ''; showScreen('menu'); };
}

/* ---------- Dictionary ---------- */
function renderDictionary(): void {
  const unlockedEntries = Object.values(save.dictionary).sort((a, b) => b.lastSeenAt - a.lastSeenAt);
  const q = dictSearch.trim().toLowerCase();

  const listToRender =
    dictTab === 'unlocked'
      ? unlockedEntries.filter((e) => (dictFilter === 'ALL' || e.track === dictFilter) && (!q || e.en.toLowerCase().includes(q) || e.ua.toLowerCase().includes(q)))
      : ALL_WORDS.filter((w) => (dictFilter === 'ALL' || w.track === dictFilter) && (!q || w.en.toLowerCase().includes(q) || w.ua.toLowerCase().includes(q))).map((w) => {
          const d = save.dictionary[w.id];
          return { wordId: w.id, en: w.en, ua: w.ua, track: w.track, mastery: d?.mastery ?? 0, unlocked: Boolean(d) };
        });

  elDict.innerHTML = `
    <div class="screen-header">
      <button id="btn-dict-back" class="icon-btn">${ICONS.back}</button>
      <h1 class="screen-title">Мій Словник</h1>
      <span class="gear-badge">${unlockedEntries.length}/${ALL_WORDS.length}</span>
    </div>

    <div class="tab-toggle">
      <button id="btn-tab-unlocked" class="tab-btn ${dictTab === 'unlocked' ? 'active' : ''}">Мої відкриті (${unlockedEntries.length})</button>
      <button id="btn-tab-all" class="tab-btn ${dictTab === 'all' ? 'active' : ''}">Увесь словник (${ALL_WORDS.length})</button>
    </div>

    <div class="brass-panel" style="display:flex;flex-direction:column;gap:7px;">
      <input id="dict-search" class="search-input" type="search" placeholder="Пошук англійського або українського слова..." value="${escapeHtml(dictSearch)}" />
      <div class="filter-scroll">
        <button class="filter-pill ${dictFilter === 'ALL' ? 'active' : ''}" data-filter="ALL">Усі</button>
        ${TRACK_KEYS.map((tk) => `<button class="filter-pill ${dictFilter === tk ? 'active' : ''}" data-filter="${tk}">${TRACK_META[tk].label}</button>`).join('')}
      </div>
    </div>

    <button id="btn-dict-play-match" class="brass-btn">${ICONS.pairs}<span>Міні-гра: З'єднай пари</span></button>

    <div class="dict-list">
      ${
        listToRender.length === 0
          ? `<div class="brass-panel empty-state">${dictTab === 'unlocked' && unlockedEntries.length === 0 ? 'Словник поки порожній. Пройди перший рівень або перемкнись на «Увесь словник»!' : 'За цим фільтром слів не знайдено.'}</div>`
          : listToRender
              .map((entry) => {
                const isUnlocked = 'unlocked' in entry ? entry.unlocked : true;
                const ctx = getWordContextSentence({ id: entry.wordId, en: entry.en, ua: entry.ua, track: entry.track }, false);
                return `<div class="dict-row ${isUnlocked ? '' : 'locked-row'}">
                  <div style="min-width:0;">
                    <div class="dict-word-en">${entry.en}</div>
                    <div class="dict-word-ua">${entry.ua}</div>
                    <div class="dict-context">${escapeHtml(ctx)}</div>
                  </div>
                  <div class="dict-right">
                    <span class="dict-track">${TRACK_META[entry.track].label}${isUnlocked ? '' : ' · нове'}</span>
                    <div class="mastery-pips">${[0, 1, 2].map((i) => `<span class="pip ${i < entry.mastery ? 'on' : ''}"></span>`).join('')}</div>
                  </div>
                </div>`;
              })
              .join('')
      }
    </div>
  `;

  document.getElementById('btn-dict-back')!.onclick = () => showScreen('menu');
  document.getElementById('btn-tab-unlocked')!.onclick = () => { dictTab = 'unlocked'; renderDictionary(); };
  document.getElementById('btn-tab-all')!.onclick = () => { dictTab = 'all'; renderDictionary(); };
  document.getElementById('btn-dict-play-match')!.onclick = () => startMiniGame();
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
    ? STARTER_PRACTICE_WORDS.map((w) => ({ ...w, isUnlockedWord: false }))
    : entries.slice(0, 6).map((e) => ({ id: e.wordId, en: e.en, ua: e.ua, track: e.track, isUnlockedWord: true }));
  const rng = createRng(Date.now());
  const left = words.map((w, i) => ({ pairId: `p${i}`, wordId: w.id, text: w.en, isUnlockedWord: w.isUnlockedWord, matched: false }));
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
      <h1 class="screen-title">З'єднай пари</h1>
      <span class="gear-badge">${ICONS.gear}<span>${save.gears}</span></span>
    </div>
    <div class="brass-panel minigame-stats"><span>Знайдено: <strong>${mg.matchedCount}/${mg.totalPairs}</strong></span><span>Комбо: <strong>×${Math.max(1, mg.combo)}</strong></span></div>
    ${mg.isPracticeDeck ? `<div class="brass-panel" style="font-size:12.5px;color:var(--text-muted);line-height:1.4;">У твоєму словнику поки ${cnt} з 4 слів для власного набору — увімкнено стартову практику. Пройди ще ${cnt === 0 ? 'перший рівень' : 'один рівень'}!</div>` : ''}
    <div class="minigame-columns">
      <div class="match-col">${mg.left.map((it) => `<button class="match-card en ${it.matched ? 'matched' : ''} ${mg.selectedLeftId === it.pairId ? 'selected' : ''} ${mg.wrongFlashIds.includes(`L:${it.pairId}`) ? 'wrong' : ''}" data-side="L" data-pair="${it.pairId}">${it.text}</button>`).join('')}</div>
      <div class="match-col">${mg.right.map((it) => `<button class="match-card ua ${it.matched ? 'matched' : ''} ${mg.selectedRightId === it.pairId ? 'selected' : ''} ${mg.wrongFlashIds.includes(`R:${it.pairId}`) ? 'wrong' : ''}" data-side="R" data-pair="${it.pairId}">${it.text}</button>`).join('')}</div>
    </div>
    ${mg.completed ? `<div class="brass-panel" style="text-align:center;display:flex;flex-direction:column;gap:9px;">
      <strong style="font-family:var(--font-display);font-size:21px;color:var(--brass-bright);">Усі пари з'єднано!</strong>
      <span style="font-size:13px;color:var(--text-muted);">Комбо: ×${Math.max(1, mg.bestCombo)} · +${mg.rewardGears} шестерень</span>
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
            save.dictionary[li.wordId].mastery = Math.min(3, save.dictionary[li.wordId].mastery + 1);
            save.dictionary[li.wordId].lastSeenAt = Date.now();
            persistSave(save);
          }
          miniGame.selectedLeftId = null;
          miniGame.selectedRightId = null;
          if (miniGame.matchedCount === miniGame.totalPairs) {
            miniGame.completed = true;
            miniGame.rewardGears = 30 + Math.max(0, miniGame.bestCombo - 1) * 5;
            save.gears += miniGame.rewardGears;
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

renderMenu();
