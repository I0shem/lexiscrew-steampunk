import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  BOOSTER_COST,
  HINT_COST,
  SCORE_BUFFER_PENALTY,
  SCORE_EXPERT_ORDER_PENALTY,
  SCORE_ORDER_BASE,
  SCORE_ORDER_PENALTY,
  SCORE_ORDER_STEP,
  SCORE_PERFECT_WORD_BONUS,
  WORD_COMPLETE_BONUS,
  type ActiveWordState,
  type BoosterType,
  type ChapterThemeId,
  type DifficultyId,
  type GameMode,
  type PreparedLevel,
  type RunType,
  type SaveState,
  type TargetLang,
  type ThemeId,
  type VocabTrack,
  type VocabWord,
} from '../data/types';
import { getWordContextPair, type ContextPair } from '../data/contextSentences';
import {
  getAdventDoorBlueprint,
  getBlitzWaveBlueprint,
  getDailyChallengeBlueprint,
  getExpertLevelBlueprint,
  getLevelBlueprint,
  getReviewSessionBlueprint,
  prepareLevel,
} from '../data/levels';
import { recordQuestEvent } from '../data/quests';
import { getCleanComboMultiplier, getLocalDateKey } from '../data/progression';
import { getDueReviewWords } from '../data/srs';
import { addBoosterCharge, persistSave } from '../data/storage';
import { getAllWordsForLang, hasDiacritic, isDigraphToken } from '../data/vocabulary';
import { sfx } from '../audio/sfx';
import { haptics } from '../audio/haptics';
import { BoardRenderer, type FlyingKeyEffect, type Particle } from './BoardRenderer';
import { PhysicsBoard, type ActiveScrew } from './PhysicsBoard';

export interface BufferItem {
  token: string;
  isDigraph: boolean;
  isDiacritic?: boolean;
}

export interface RunStats {
  moves: number;
  elapsedSec: number;
  usedRescue: boolean;
  levelScore: number;
  orderBonusTotal: number;
  orderPenaltyTotal: number;
  blitzScore: number;
  blitzWords: number;
  blitzWaves: number;
}

export interface ScoreEvent {
  delta: number;
  reason: string;
  seq: number;
}

export interface GameSnapshot {
  levelId: number;
  title: string;
  subtitle: string;
  isBoss: boolean;
  isExpert: boolean;
  chapterTheme?: ChapterThemeId;
  adventDay?: number;
  dailyDateKey?: string;
  runType: RunType;
  theme: ThemeId;
  difficulty: DifficultyId;
  mode: GameMode;
  track: VocabTrack;
  lang: TargetLang;
  words: ActiveWordState[];
  activeWordIndex: number;
  buffer: BufferItem[];
  maxBufferSlots: number;
  remainingScrews: number;
  remainingPlanks: number;
  hammerArmed: boolean;
  magnifierSeconds: number;
  hintTargetScrewIndex: number | null;
  activeHintClue: { en: string; ua: string; wordUa: string } | null;
  toast: { text: string; tone: 'neutral' | 'warn' | 'good' } | null;
  status: 'playing' | 'buffer_fail' | 'steam_fail' | 'cleared' | 'blitz_over';
  paused: boolean;
  cleanStreak: number;
  cleanMultiplier: number;
  levelScore: number;
  orderBonusTotal: number;
  orderPenaltyTotal: number;
  orderStreak: number;
  lastScoreEvent: ScoreEvent | null;
  activeMechanics: string[];
  elapsedSec: number;
  relaxedMode: boolean;
  overheatSeconds: number;
  tiltGravity: boolean;
  blitzTimeLeft: number;
  blitzScore: number;
  blitzWords: number;
  blitzWave: number;
  wordCelebration: {
    en: string;
    ua: string;
    bonus: number;
    mult: number;
    perfectOrder?: boolean;
    speedMult?: number;
    wordTimeSec?: number;
  } | null;
  gears: number;
  hints: number;
  boosters: Record<BoosterType, number>;
}

export interface GameControllerCallbacks {
  onStateChange: (snapshot: GameSnapshot) => void;
  onLevelCleared: (prepared: PreparedLevel, stats: RunStats) => void;
  onBlitzOver: (stats: RunStats) => void;
  onBufferShake: () => void;
}

export class GameController {
  private canvas: HTMLCanvasElement;
  private renderer: BoardRenderer;
  private board: PhysicsBoard | null = null;
  private prepared: PreparedLevel | null = null;
  private save: SaveState;
  private callbacks: GameControllerCallbacks;

  private runType: RunType = 'campaign';
  private activeDailyDateKey: string | null = null;
  private activeAdventDay: number | null = null;
  private activeExpertId: number | null = null;

  private words: ActiveWordState[] = [];
  private activeWordIndex = 0;
  private buffer: BufferItem[] = [];
  private maxBufferSlots = 5;
  private particles: Particle[] = [];
  private flyingKeys: FlyingKeyEffect[] = [];

  private hammerArmed = false;
  private magnifierTimer = 0;
  private hintTimer = 0;
  private hintTargetScrewIndex: number | null = null;
  private hoveredPlankId: string | null = null;
  private hoveredScrewIndex: number | null = null;

  private toast: { text: string; tone: 'neutral' | 'warn' | 'good'; until: number } | null = null;
  private wordCelebration: {
    en: string;
    ua: string;
    bonus: number;
    mult: number;
    perfectOrder?: boolean;
    speedMult?: number;
    wordTimeSec?: number;
    until: number;
  } | null = null;
  private status: GameSnapshot['status'] = 'playing';
  private paused = false;
  private bufferStuckSince: number | null = null;
  private usedRescue = false;

  // Clean-type & Sequence-Order scoring
  private cleanStreak = 0;
  private wordBufferMistakes = 0;
  private levelScore = 0;
  private orderBonusTotal = 0;
  private orderPenaltyTotal = 0;
  private orderStreak = 0;
  private wordOrderMistakes = 0;
  private lastScoreEvent: { delta: number; reason: string; seq: number; until: number } | null = null;
  private scoreEventSeq = 0;

  // v3.6.0 QOL: unique per-level contexts, anti-spam overheat, timer & tilt physics
  private levelContextMap = new Map<string, ContextPair>();
  private lastScrewTapAt = 0;
  private recentMistakeTimestamps: number[] = [];
  private overheatTimer = 0;
  private consecutiveBufferMistakes = 0;
  private wordStartedAtSec = 0;
  private lastElapsedWholeSec = 0;
  private lastPlankNudgeAt = 0;
  private tiltX = 0;
  private tiltY = 1;

  private movesCount = 0;
  private elapsedSec = 0;

  // Blitz state
  private blitzTimeLeft = 90;
  private blitzScore = 0;
  private blitzWords = 0;
  private blitzWave = 0;
  private lastBlitzWholeSec = 90;

  private rafId: number | null = null;
  private lastTime = 0;
  private runCounter = 1;
  private clearedDispatched = false;

  constructor(canvas: HTMLCanvasElement, save: SaveState, callbacks: GameControllerCallbacks) {
    this.canvas = canvas;
    this.save = save;
    this.callbacks = callbacks;
    this.renderer = new BoardRenderer(canvas, BOARD_WIDTH, BOARD_HEIGHT);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    this.canvas.addEventListener('pointermove', this.handlePointerMove);
    this.canvas.addEventListener('pointerleave', this.handlePointerLeave);
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('deviceorientation', this.handleDeviceOrientation);
  }

  public destroy(): void {
    this.stopLoop();
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerleave', this.handlePointerLeave);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('deviceorientation', this.handleDeviceOrientation);
  }

  private handleResize = (): void => {
    this.renderer.resize(this.canvas);
  };

  private handleDeviceOrientation = (ev: DeviceOrientationEvent): void => {
    if (!this.save.tiltGravity || !this.board || this.paused) return;
    if (ev.gamma === null || ev.beta === null) return;
    const rawX = Math.max(-1, Math.min(1, ev.gamma / 40));
    const rawY = Math.max(0.55, Math.min(1.1, (ev.beta + 15) / 70));
    this.tiltX = this.tiltX * 0.78 + rawX * 0.22;
    this.tiltY = this.tiltY * 0.78 + rawY * 0.22;
    this.board.setGravityTilt(this.tiltX, this.tiltY);
  };

  private resetRunMetrics(): void {
    this.paused = false;
    this.movesCount = 0;
    this.elapsedSec = 0;
    this.wordStartedAtSec = 0;
    this.lastElapsedWholeSec = 0;
    this.cleanStreak = 0;
    this.wordBufferMistakes = 0;
    this.levelScore = 0;
    this.orderBonusTotal = 0;
    this.orderPenaltyTotal = 0;
    this.orderStreak = 0;
    this.wordOrderMistakes = 0;
    this.lastScoreEvent = null;
    this.lastScrewTapAt = 0;
    this.recentMistakeTimestamps = [];
    this.overheatTimer = 0;
    this.consecutiveBufferMistakes = 0;
    this.lastPlankNudgeAt = 0;
  }

  public startLevel(levelId: number, track: VocabTrack, mode: GameMode, difficulty: DifficultyId): void {
    this.runType = 'campaign';
    this.activeDailyDateKey = null;
    this.activeAdventDay = null;
    this.activeExpertId = null;
    this.save.track = track;
    this.save.mode = mode;
    this.save.difficulty = difficulty;
    persistSave(this.save);
    this.resetRunMetrics();

    const blueprint = getLevelBlueprint(levelId, difficulty);
    this.runCounter += 1;
    const seed = levelId * 1009 + track.charCodeAt(0) * 97 + this.runCounter * 13;
    this.setupBoard(prepareLevel(blueprint, track, difficulty, seed, 'campaign', this.save.lang));
  }

  public startDailyChallenge(track: VocabTrack, mode: GameMode, difficulty: DifficultyId, dateKey?: string): void {
    const key = dateKey ?? getLocalDateKey();
    this.runType = 'daily';
    this.activeDailyDateKey = key;
    this.activeAdventDay = null;
    this.activeExpertId = null;
    this.save.track = track;
    this.save.mode = mode;
    this.save.difficulty = difficulty;
    persistSave(this.save);
    this.resetRunMetrics();
    const bp = getDailyChallengeBlueprint(key, difficulty);
    let seed = 0;
    for (let i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) >>> 0;
    this.setupBoard(prepareLevel(bp, track, difficulty, seed + 17, 'daily', this.save.lang));
  }

  public startAdventDoor(day: number, mode: GameMode): void {
    this.runType = 'advent';
    this.activeDailyDateKey = null;
    this.activeAdventDay = day;
    this.activeExpertId = null;
    this.save.mode = mode;
    persistSave(this.save);
    this.resetRunMetrics();
    const bp = getAdventDoorBlueprint(day);
    this.runCounter += 1;
    this.setupBoard(prepareLevel(bp, 'XMAS', 'normal', day * 977 + this.runCounter * 19, 'advent', this.save.lang));
  }

  public startExpertLevel(expertId: number, mode: GameMode): void {
    this.runType = 'expert';
    this.activeDailyDateKey = null;
    this.activeAdventDay = null;
    this.activeExpertId = expertId;
    this.save.mode = mode;
    persistSave(this.save);
    this.resetRunMetrics();
    const bp = getExpertLevelBlueprint(expertId);
    this.runCounter += 1;
    this.setupBoard(prepareLevel(bp, 'EXPERT', 'hard', expertId * 3137 + this.runCounter * 23, 'expert', this.save.lang));
  }

  public startReviewSession(mode: GameMode, difficulty: DifficultyId): void {
    this.runType = 'review';
    this.activeDailyDateKey = null;
    this.activeAdventDay = null;
    this.activeExpertId = null;
    this.save.mode = mode;
    this.save.difficulty = difficulty;
    persistSave(this.save);
    this.resetRunMetrics();

    const due = getDueReviewWords(this.save);
    let preferred: VocabWord[] = [...due];
    if (preferred.length < 3) {
      const unlockedLow = Object.values(this.save.dictionary)
        .sort((a, b) => a.mastery - b.mastery || a.lastSeenAt - b.lastSeenAt)
        .map((e) => ({ id: e.wordId, en: e.en, ua: e.ua, track: e.track, lang: e.lang ?? this.save.lang, article: e.article }));
      preferred = [...preferred, ...unlockedLow.filter((u) => !preferred.some((p) => p.id === u.id))];
    }
    if (preferred.length < 3) {
      const allLang = getAllWordsForLang(this.save.lang).filter((w) => w.track === 'A1');
      preferred = [...preferred, ...allLang.slice(0, 6)];
    }

    this.runCounter += 1;
    const seed = Date.now() + this.runCounter * 31;
    const bp = getReviewSessionBlueprint(Math.min(4, Math.max(3, due.length)), difficulty, seed);
    this.setupBoard(prepareLevel(bp, this.save.track, difficulty, seed, 'review', this.save.lang, preferred));
  }

  public startBlitz(track: VocabTrack, mode: GameMode): void {
    this.runType = 'blitz';
    this.activeDailyDateKey = null;
    this.activeAdventDay = null;
    this.activeExpertId = null;
    this.save.track = track;
    this.save.mode = mode;
    persistSave(this.save);
    this.resetRunMetrics();
    this.blitzTimeLeft = 90;
    this.lastBlitzWholeSec = 90;
    this.blitzScore = 0;
    this.blitzWords = 0;
    this.blitzWave = 0;
    this.loadBlitzWave();
  }

  private loadBlitzWave(): void {
    const bp = getBlitzWaveBlueprint(this.blitzWave);
    this.runCounter += 1;
    const seed = Date.now() + this.blitzWave * 211 + this.runCounter * 17;
    this.setupBoard(prepareLevel(bp, this.save.track, 'normal', seed, 'blitz', this.save.lang));
    if (this.blitzWave > 0) {
      this.showToast(`Хвиля ${this.blitzWave + 1}! +5 сек`, 'good', 2.0);
    }
  }

  private setupBoard(prepared: PreparedLevel): void {
    this.prepared = prepared;
    this.words = prepared.words.map((w, idx) => {
      const toks = prepared.wordTokens[idx];
      return {
        word: w,
        tokens: toks,
        slots: toks.map((t) => ({
          token: t,
          filled: false,
          isDigraph: isDigraphToken(t),
          isDiacritic: hasDiacritic(t),
          permanentlyHinted: false,
          outOfOrder: false,
        })),
        completed: false,
        translationHintRevealed: false,
        hintContextRevealed: false,
      };
    });

    this.activeWordIndex = 0;
    this.buffer = [];
    this.maxBufferSlots = prepared.blueprint.baseBufferSlots;
    this.particles = [];
    this.flyingKeys = [];
    this.hammerArmed = false;
    this.magnifierTimer = 0;
    this.hintTimer = 0;
    this.hintTargetScrewIndex = null;
    this.hoveredPlankId = null;
    this.hoveredScrewIndex = null;
    this.toast = null;
    this.wordCelebration = null;
    this.status = 'playing';
    this.bufferStuckSince = null;
    this.usedRescue = false;
    this.clearedDispatched = false;
    this.wordStartedAtSec = this.elapsedSec;
    this.levelContextMap.clear();
    const usedTemplateIds = new Set<string>();
    for (const w of prepared.words) {
      const ctx = getWordContextPair(w, true, { excludeTemplateIds: usedTemplateIds });
      if (ctx.templateId) usedTemplateIds.add(ctx.templateId);
      this.levelContextMap.set(w.id, ctx);
    }

    this.board = new PhysicsBoard(prepared, {
      onGlassShatter: (x, y) => {
        sfx.playGlassShatter();
        haptics.light();
        this.spawnBurst(x, y, 18, '#c6ebf5', 'shard');
        this.showToast('Захисне скло розбито!', 'good', 2.0);
      },
      onKeyUnlock: (x, y) => {
        sfx.playKeyUnlock();
        haptics.medium();
        this.spawnBurst(x, y, 22, '#f4c95d', 'spark');
        this.showToast('Ключ знайдено! Замок відкрито.', 'good', 2.4);
      },
      onSteamCritical: (s) => {
        sfx.playSteamHiss();
        this.spawnBurst(s.def.x, s.def.y, 10, '#f2e8d8', 'steam');
      },
      onPlankImpact: (intensity) => {
        sfx.playPlankClink(intensity);
      },
    });
    if (!this.save.tiltGravity) {
      this.tiltX = 0;
      this.tiltY = 1;
      this.board.setGravityTilt(0, 1);
    }

    this.renderer.resize(this.canvas);
    this.emitSnapshot();
    this.startLoop();
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) this.stopLoop();
    else if (this.status === 'playing') this.startLoop();
    this.emitSnapshot();
  }

  public setMode(mode: GameMode): void {
    this.save.mode = mode;
    persistSave(this.save);
    this.emitSnapshot();
  }

  public setRelaxedMode(enabled: boolean): void {
    this.save.relaxedMode = enabled;
    persistSave(this.save);
    this.emitSnapshot();
  }

  public setTiltGravityEnabled(enabled: boolean): void {
    this.save.tiltGravity = enabled;
    if (!enabled) {
      this.tiltX = 0;
      this.tiltY = 1;
      this.board?.setGravityTilt(0, 1);
    }
    persistSave(this.save);
    this.emitSnapshot();
  }

  public setTheme(theme: ThemeId): void {
    this.save.theme = theme;
    persistSave(this.save);
    this.render();
    this.emitSnapshot();
  }

  public refreshSkins(): void {
    this.render();
  }

  public restartLevel(): void {
    if (!this.prepared) return;
    if (this.runType === 'blitz') this.startBlitz(this.save.track, this.save.mode);
    else if (this.runType === 'daily') this.startDailyChallenge(this.save.track, this.save.mode, this.save.difficulty, this.activeDailyDateKey ?? undefined);
    else if (this.runType === 'advent' && this.activeAdventDay !== null) this.startAdventDoor(this.activeAdventDay, this.save.mode);
    else if (this.runType === 'expert' && this.activeExpertId !== null) this.startExpertLevel(this.activeExpertId, this.save.mode);
    else if (this.runType === 'review') this.startReviewSession(this.save.mode, this.save.difficulty);
    else this.startLevel(this.prepared.blueprint.id, this.save.track, this.save.mode, this.save.difficulty);
  }

  public resumeLoop(): void {
    if (this.board && this.status === 'playing' && !this.paused) this.startLoop();
  }

  public pauseLoop(): void {
    this.stopLoop();
  }

  private startLoop(): void {
    this.stopLoop();
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.033, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.update(dt, now);
      this.render();
      if (!this.paused && (this.status === 'playing' || this.particles.length > 0 || this.flyingKeys.length > 0)) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private update(dt: number, now: number): void {
    if (!this.board || !this.prepared || this.paused) return;

    this.board.step(dt);
    if (this.status === 'playing') this.elapsedSec += dt;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.shape === 'steam') pt.vy -= 26 * dt;
      else if (pt.shape === 'confetti' || pt.shape === 'star') pt.vy += 170 * dt;
      else pt.vy += 320 * dt;
      pt.angle += pt.vAngle * dt;
    }

    for (let i = this.flyingKeys.length - 1; i >= 0; i--) {
      this.flyingKeys[i].progress += dt * 3.1;
      if (this.flyingKeys[i].progress >= 1) this.flyingKeys.splice(i, 1);
    }

    let needsEmit = false;

    if (this.runType === 'blitz' && this.status === 'playing') {
      this.blitzTimeLeft = Math.max(0, this.blitzTimeLeft - dt);
      const whole = Math.ceil(this.blitzTimeLeft);
      if (whole !== this.lastBlitzWholeSec) {
        this.lastBlitzWholeSec = whole;
        needsEmit = true;
      }
      if (this.blitzTimeLeft <= 0) {
        this.status = 'blitz_over';
        sfx.playCarriageBell();
        this.emitSnapshot();
        this.callbacks.onBlitzOver(this.makeStats());
        return;
      }
    }

    if (this.status === 'playing' && this.runType !== 'blitz' && !this.save.relaxedMode) {
      const wholeElapsed = Math.floor(this.elapsedSec);
      if (wholeElapsed !== this.lastElapsedWholeSec) {
        this.lastElapsedWholeSec = wholeElapsed;
        needsEmit = true;
      }
    }

    if (this.overheatTimer > 0) {
      const prevOh = Math.ceil(this.overheatTimer);
      this.overheatTimer = Math.max(0, this.overheatTimer - dt);
      if (Math.ceil(this.overheatTimer) !== prevOh) needsEmit = true;
    }

    if (this.magnifierTimer > 0) {
      const prevSec = Math.ceil(this.magnifierTimer);
      this.magnifierTimer = Math.max(0, this.magnifierTimer - dt);
      if (Math.ceil(this.magnifierTimer) !== prevSec) needsEmit = true;
    }

    if (this.hintTimer > 0) {
      this.hintTimer = Math.max(0, this.hintTimer - dt);
      if (this.hintTimer === 0) {
        this.hintTargetScrewIndex = null;
        needsEmit = true;
      }
    }

    if (this.toast && now > this.toast.until) {
      this.toast = null;
      needsEmit = true;
    }

    if (this.wordCelebration && now > this.wordCelebration.until) {
      this.wordCelebration = null;
      needsEmit = true;
    }

    if (this.lastScoreEvent && now > this.lastScoreEvent.until) {
      this.lastScoreEvent = null;
      needsEmit = true;
    }

    if (this.status === 'playing' && this.buffer.length >= this.maxBufferSlots) {
      const activeWord = this.words[this.activeWordIndex];
      const hasClickableMatch = activeWord
        ? this.board.screws.some(
            (s) =>
              !s.removed &&
              !s.covered &&
              !s.frosted &&
              !s.locked &&
              !this.board!.isChainBlocked(s) &&
              activeWord.slots.some((sl) => !sl.filled && sl.token === s.def.token),
          )
        : false;
      if (!hasClickableMatch) {
        if (this.bufferStuckSince === null) this.bufferStuckSince = now;
        else if (now - this.bufferStuckSince > 1100) {
          this.status = 'buffer_fail';
          sfx.playBufferFull();
          needsEmit = true;
        }
      } else this.bufferStuckSince = null;
    } else this.bufferStuckSince = null;

    if (this.status === 'playing' && !this.clearedDispatched && this.board.isCleared()) {
      if (this.runType === 'blitz') {
        this.blitzWave += 1;
        this.blitzTimeLeft = Math.min(99, this.blitzTimeLeft + 5);
        sfx.playWordVictoryChord();
        this.loadBlitzWave();
        return;
      }
      this.clearedDispatched = true;
      this.status = 'cleared';
      sfx.playCarriageBell();
      this.emitSnapshot();
      this.callbacks.onLevelCleared(this.prepared, this.makeStats());
      return;
    }

    if (needsEmit) this.emitSnapshot();
  }

  private makeStats(): RunStats {
    return {
      moves: this.movesCount,
      elapsedSec: Math.round(this.elapsedSec),
      usedRescue: this.usedRescue,
      levelScore: this.levelScore,
      orderBonusTotal: this.orderBonusTotal,
      orderPenaltyTotal: this.orderPenaltyTotal,
      blitzScore: this.blitzScore,
      blitzWords: this.blitzWords,
      blitzWaves: this.blitzWave,
    };
  }

  private recordScoreDelta(delta: number, reason: string): void {
    this.levelScore = Math.max(0, this.levelScore + delta);
    if (delta > 0) this.orderBonusTotal += delta;
    else this.orderPenaltyTotal += Math.abs(delta);
    this.scoreEventSeq += 1;
    this.lastScoreEvent = {
      delta,
      reason,
      seq: this.scoreEventSeq,
      until: performance.now() + 1450,
    };
  }

  private render(): void {
    if (!this.board || !this.prepared) return;
    const needed = new Set<string>();
    const active = this.words[this.activeWordIndex];
    if (active && !active.completed) {
      for (const sl of active.slots) if (!sl.filled) needed.add(sl.token);
    }
    this.renderer.render({
      board: this.board,
      theme: this.save.theme,
      chapterTheme: this.prepared.blueprint.chapterTheme,
      plateSkin: this.save.equippedPlateSkin,
      keySkin: this.save.equippedKeySkin,
      particles: this.particles,
      flyingKeys: this.flyingKeys,
      activeWordTokensNeeded: needed,
      magnifierActive: this.magnifierTimer > 0,
      hintTargetScrewIndex: this.hintTimer > 0 ? this.hintTargetScrewIndex : null,
      hammerArmed: this.hammerArmed,
      hoveredPlankId: this.hoveredPlankId,
      hoveredScrewIndex: this.hoveredScrewIndex,
      silhouetteLabel: this.prepared.blueprint.silhouetteLabel,
    });
  }

  private getCanvasLogicalPos(ev: PointerEvent): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (BOARD_WIDTH / Math.max(1, rect.width)),
      y: (ev.clientY - rect.top) * (BOARD_HEIGHT / Math.max(1, rect.height)),
    };
  }

  private handlePointerMove = (ev: PointerEvent): void => {
    if (!this.board || this.status !== 'playing' || this.paused) return;
    const pt = this.getCanvasLogicalPos(ev);
    if (this.hammerArmed) {
      const plank = this.board.hitTestPlank(pt.x, pt.y);
      this.hoveredPlankId = plank?.id ?? null;
      this.hoveredScrewIndex = null;
      this.canvas.style.cursor = plank ? 'crosshair' : 'default';
    } else {
      const screw = this.board.hitTestScrew(pt.x, pt.y);
      this.hoveredScrewIndex = screw?.def.index ?? null;
      this.hoveredPlankId = null;
      const clickable =
        screw && !screw.covered && !screw.frosted && !screw.locked && !this.board.isChainBlocked(screw);
      this.canvas.style.cursor = clickable ? 'pointer' : screw ? 'not-allowed' : 'default';
    }
  };

  private handlePointerLeave = (): void => {
    this.hoveredPlankId = null;
    this.hoveredScrewIndex = null;
  };

  private handlePointerDown = (ev: PointerEvent): void => {
    sfx.unlock();
    if (!this.board || this.status !== 'playing' || this.paused) return;
    const pt = this.getCanvasLogicalPos(ev);
    if (this.hammerArmed) {
      const plank = this.board.hitTestPlank(pt.x, pt.y);
      if (!plank) {
        this.showToast('Натисни на одну зі скляних пластин.', 'neutral', 1.8);
        this.emitSnapshot();
        return;
      }
      this.executeHammerOnPlank(plank.id);
      return;
    }
    const screw = this.board.hitTestScrew(pt.x, pt.y);
    if (!screw) {
      const plank = this.board.hitTestPlank(pt.x, pt.y);
      const now = performance.now();
      if (plank && now - this.lastPlankNudgeAt >= 320) {
        const res = this.board.nudgePlank(plank.id, pt.x, pt.y);
        this.lastPlankNudgeAt = now;
        if (res.nudged) {
          sfx.playPlankClink(0.65);
          haptics.light();
          this.spawnBurst(pt.x, pt.y, 7, '#f0d592', 'spark');
        } else if (res.lockedByScrews) {
          sfx.playPlankClink(0.22);
        }
      }
      return;
    }
    this.tryUnscrew(screw, false);
  };

  private recordPotentialSpamTap(now: number): boolean {
    this.recentMistakeTimestamps.push(now);
    const cutoff = now - 2200;
    while (this.recentMistakeTimestamps.length > 0 && this.recentMistakeTimestamps[0] < cutoff) {
      this.recentMistakeTimestamps.shift();
    }
    if (this.recentMistakeTimestamps.length >= 3) {
      this.overheatTimer = 1.6;
      this.recentMistakeTimestamps = [];
      sfx.playBlocked();
      haptics.blocked();
      this.callbacks.onBufferShake();
      this.spawnBurst(BOARD_WIDTH * 0.5, 64, 14, '#f0dfd0', 'steam');
      this.showToast('🔥 Перегрів від спаму! Обирай літери уважно (1.6с)', 'warn', 2.0);
      return true;
    }
    return false;
  }

  private tryUnscrew(screw: ActiveScrew, bypassRestrictions: boolean): void {
    if (!this.board || this.status !== 'playing') return;

    const nowMs = performance.now();
    if (!bypassRestrictions) {
      if (this.overheatTimer > 0) {
        screw.shakeTimer = 0.35;
        sfx.playBlocked();
        haptics.blocked();
        this.showToast('🔥 Перегрів механізму! Зачекай мить…', 'warn', 1.4);
        this.emitSnapshot();
        return;
      }
      if (nowMs - this.lastScrewTapAt < 260) return;
      this.lastScrewTapAt = nowMs;

      if (screw.covered) {
        screw.shakeTimer = 0.35;
        let canNudge = false;
        if (screw.blockingPlankId) {
          const bp = this.board.findPlankById(screw.blockingPlankId);
          if (bp) {
            bp.highlightTimer = 0.85;
            const activePins = bp.holes.filter((h) => !this.board!.screws[h.screwIndex].removed).length;
            canNudge = activePins <= 1;
          }
        }
        sfx.playBlocked();
        haptics.blocked();
        this.showToast(
          canNudge ? 'Перекрито — натисни на пластину, щоб відсунути!' : 'Перекрито верхньою пластиною',
          'warn',
          2.0,
        );
        this.emitSnapshot();
        return;
      }
      if (screw.frosted) {
        screw.shakeTimer = 0.35;
        sfx.playBlocked();
        haptics.blocked();
        this.showToast('Під захисним склом — скинь пластину поруч', 'warn', 2.2);
        this.emitSnapshot();
        return;
      }
      if (screw.locked) {
        screw.shakeTimer = 0.35;
        sfx.playBlocked();
        haptics.blocked();
        this.showToast('Замкнено — скинь пластину на підвісний ключ', 'warn', 2.3);
        this.emitSnapshot();
        return;
      }
      if (this.board.isChainBlocked(screw)) {
        screw.shakeTimer = 0.35;
        const partner = screw.chainPartnerIndex !== null ? this.board.screws[screw.chainPartnerIndex] : null;
        if (partner) partner.shakeTimer = 0.35;
        sfx.playBlocked();
        haptics.blocked();
        this.showToast('Ланцюг! Звільни обидві звʼязані клавіші.', 'warn', 2.3);
        this.emitSnapshot();
        return;
      }
      if (screw.armoredTurns > 1) {
        screw.armoredTurns -= 1;
        screw.pulseTimer = 0.4;
        this.movesCount += 1;
        sfx.playArmorCrack();
        haptics.medium();
        this.spawnBurst(screw.def.x, screw.def.y, 14, '#cfc6b8', 'shard');
        if (this.board.decrementSteamTimers(screw.def.index)) {
          this.status = 'steam_fail';
          sfx.playSteamHiss();
        }
        this.showToast('Броню зірвано! Натисни ще раз.', 'good', 1.8);
        this.emitSnapshot();
        return;
      }
    }

    const activeWord = this.words[this.activeWordIndex];
    const nextExpectedIdx =
      activeWord && !activeWord.completed ? activeWord.slots.findIndex((sl) => !sl.filled) : -1;
    const isExactOrderMatch =
      nextExpectedIdx !== -1 && activeWord!.slots[nextExpectedIdx].token === screw.def.token;
    const matchSlotIdx = isExactOrderMatch
      ? nextExpectedIdx
      : activeWord && !activeWord.completed
        ? activeWord.slots.findIndex((sl) => !sl.filled && sl.token === screw.def.token)
        : -1;

    if (matchSlotIdx === -1 && this.buffer.length >= this.maxBufferSlots) {
      screw.shakeTimer = 0.35;
      sfx.playBufferFull();
      haptics.blocked();
      this.callbacks.onBufferShake();
      this.showToast('Буфер заповнено! Використай Дриль або збери слово.', 'warn', 2.3);
      this.emitSnapshot();
      return;
    }

    this.movesCount += 1;

    if (screw.chainPartnerIndex !== null) {
      const partner = this.board.breakChainFor(screw);
      sfx.playChainBreak();
      haptics.medium();
      this.spawnBurst(screw.def.x, screw.def.y, 12, '#efd085', 'spark');
      if (partner) this.spawnBurst(partner.def.x, partner.def.y, 10, '#efd085', 'spark');
    }

    if (this.hintTargetScrewIndex === screw.def.index) {
      this.hintTargetScrewIndex = null;
      this.hintTimer = 0;
    }

    this.board.removeScrew(screw.def.index);
    const exploded = this.board.decrementSteamTimers(screw.def.index);

    if (matchSlotIdx !== -1 && activeWord) {
      this.consecutiveBufferMistakes = 0;
      if (isExactOrderMatch) {
        this.orderStreak += 1;
        if (this.orderStreak > this.save.bestOrderStreak) this.save.bestOrderStreak = this.orderStreak;
        const pts = Math.min(40, SCORE_ORDER_BASE + (this.orderStreak - 1) * SCORE_ORDER_STEP);
        this.recordScoreDelta(pts, 'По порядку');
        recordQuestEvent(this.save, { orderHits: 1 });
        if (this.runType === 'blitz') this.blitzScore += pts;
        sfx.playUnscrew(true);
        haptics.light();
        this.spawnBurst(screw.def.x, screw.def.y, 12, '#ffe078', 'star');
      } else {
        const expectedTok = nextExpectedIdx !== -1 ? activeWord.slots[nextExpectedIdx].token : '';
        const penalty = this.runType === 'expert' ? SCORE_EXPERT_ORDER_PENALTY : SCORE_ORDER_PENALTY;
        this.orderStreak = 0;
        this.wordOrderMistakes += 1;
        this.recordScoreDelta(-penalty, 'Не по порядку');
        activeWord.slots[matchSlotIdx].outOfOrder = true;
        sfx.playOrderPenalty();
        haptics.blocked();
        this.spawnBurst(screw.def.x, screw.def.y, 8, '#df6b52', 'spark');
        const overheated = !bypassRestrictions && this.recordPotentialSpamTap(nowMs);
        if (!overheated) {
          this.showToast(`Не по порядку: −${penalty} оч. (очікувалась «${expectedTok}»)`, 'warn', 2.2);
        }
      }
      this.flyingKeys.push({
        token: screw.def.token,
        isDigraph: screw.def.isDigraph,
        isDiacritic: screw.def.isDiacritic,
        startX: screw.def.x,
        startY: screw.def.y,
        targetX: BOARD_WIDTH * (0.28 + matchSlotIdx * 0.11),
        targetY: -18,
        progress: 0,
        toBuffer: false,
      });
      activeWord.slots[matchSlotIdx].filled = true;
      activeWord.slots[matchSlotIdx].justFilledAt = performance.now();
      this.checkWordCompletionAndDrain();
    } else {
      // Sending a screw to buffer breaks both Clean-Type and Order streaks
      this.cleanStreak = 0;
      this.orderStreak = 0;
      this.wordBufferMistakes += 1;
      const bufPenalties = [SCORE_BUFFER_PENALTY, 15, 25];
      const bufPenalty = bufPenalties[Math.min(2, this.consecutiveBufferMistakes)];
      this.consecutiveBufferMistakes += 1;
      this.recordScoreDelta(-bufPenalty, 'Буфер');
      sfx.playUnscrew(false);
      haptics.light();
      this.spawnBurst(screw.def.x, screw.def.y, 7, '#c7a474', 'spark');
      if (!bypassRestrictions) {
        const overheated = this.recordPotentialSpamTap(nowMs);
        if (!overheated && bufPenalty > SCORE_BUFFER_PENALTY) {
          this.showToast(`Зайва літера: −${bufPenalty} оч. (серія помилок)`, 'warn', 1.8);
        }
      }
      this.flyingKeys.push({
        token: screw.def.token,
        isDigraph: screw.def.isDigraph,
        isDiacritic: screw.def.isDiacritic,
        startX: screw.def.x,
        startY: screw.def.y,
        targetX: BOARD_WIDTH * 0.5,
        targetY: -6,
        progress: 0,
        toBuffer: true,
      });
      this.buffer.push({ token: screw.def.token, isDigraph: screw.def.isDigraph, isDiacritic: screw.def.isDiacritic });
    }

    if (exploded && this.status === 'playing') {
      this.status = 'steam_fail';
      sfx.playSteamHiss();
      this.spawnBurst(BOARD_WIDTH * 0.5, BOARD_HEIGHT * 0.4, 34, '#e9dfd0', 'steam');
    }

    this.emitSnapshot();
  }

  private checkWordCompletionAndDrain(): void {
    while (this.activeWordIndex < this.words.length) {
      const current = this.words[this.activeWordIndex];
      if (!current.completed && current.slots.every((sl) => sl.filled)) {
        current.completed = true;

        const perfectOrder = this.wordOrderMistakes === 0;
        if (perfectOrder) {
          this.recordScoreDelta(SCORE_PERFECT_WORD_BONUS, 'Ідеальний порядок');
        }
        this.wordOrderMistakes = 0;

        const wordTimeSec = Math.max(0.5, this.elapsedSec - this.wordStartedAtSec);
        const slotCount = Math.max(1, current.slots.length);
        const speedMult = this.save.relaxedMode
          ? 1.0
          : wordTimeSec <= slotCount * 1.6
            ? 2.0
            : wordTimeSec <= slotCount * 3.0
              ? 1.5
              : 1.0;
        if (speedMult > 1) {
          this.recordScoreDelta(Math.round(20 * speedMult), speedMult >= 2 ? 'Блискавка ×2.0' : 'Швидко ×1.5');
        }
        const speedBonus = speedMult >= 2 ? 4 : speedMult >= 1.5 ? 2 : 0;

        const wasCleanWord = this.wordBufferMistakes === 0;
        if (wasCleanWord) {
          this.cleanStreak += 1;
          if (this.cleanStreak > this.save.maxCleanCombo) {
            this.save.maxCleanCombo = this.cleanStreak;
          }
        }
        this.wordBufferMistakes = 0;
        recordQuestEvent(this.save, { wordsCollected: 1, cleanWords: wasCleanWord ? 1 : 0 });

        const mult = getCleanComboMultiplier(this.cleanStreak);
        const orderGearBonus = perfectOrder ? (this.runType === 'expert' ? 10 : 5) : 0;
        const bonus =
          Math.round((this.runType === 'blitz' ? 6 : WORD_COMPLETE_BONUS) * mult) + orderGearBonus + speedBonus;
        this.save.gears += bonus;

        if (this.runType === 'blitz') {
          this.blitzWords += 1;
          this.blitzScore += Math.round(25 * mult * speedMult) + (perfectOrder ? 20 : 0);
          this.blitzTimeLeft = Math.min(99, this.blitzTimeLeft + 4);
        }

        persistSave(this.save);
        sfx.playWordVictoryChord();
        haptics.victory();
        this.spawnCelebrationFountain();
        this.wordCelebration = {
          en: current.word.en,
          ua: current.word.ua,
          bonus,
          mult,
          perfectOrder,
          speedMult,
          wordTimeSec: Math.round(wordTimeSec * 10) / 10,
          until: performance.now() + 1850,
        };
        this.activeWordIndex += 1;
        this.wordStartedAtSec = this.elapsedSec;
        this.bufferStuckSince = null;
        this.hintTargetScrewIndex = null;
        this.hintTimer = 0;
      }

      if (this.activeWordIndex >= this.words.length) break;

      const next = this.words[this.activeWordIndex];
      let drainedAny = false;
      for (let bi = this.buffer.length - 1; bi >= 0; bi--) {
        const item = this.buffer[bi];
        const slotIdx = next.slots.findIndex((sl) => !sl.filled && sl.token === item.token);
        if (slotIdx !== -1) {
          next.slots[slotIdx].filled = true;
          next.slots[slotIdx].justFilledAt = performance.now();
          this.buffer.splice(bi, 1);
          drainedAny = true;
        }
      }
      if (!drainedAny && !next.slots.every((sl) => sl.filled)) break;
    }
  }

  private spawnCelebrationFountain(): void {
    const colors =
      this.save.theme === 'christmas'
        ? ['#f7d972', '#e04843', '#49b879', '#fff7e6']
        : this.save.theme === 'light'
          ? ['#d99b2e', '#328f7b', '#cf563c', '#f5e4bc']
          : ['#f7d972', '#df8d3e', '#56b888', '#fff0c9'];

    for (let i = 0; i < 36; i++) {
      const fromX = BOARD_WIDTH * (0.2 + Math.random() * 0.6);
      const fromY = BOARD_HEIGHT * 0.16;
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 90 + Math.random() * 190;
      const maxLife = 0.85 + Math.random() * 0.65;
      const isStar = this.save.theme === 'christmas' ? i % 2 === 0 : i % 3 === 0;
      this.particles.push({
        x: fromX,
        y: fromY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: isStar ? 5 + Math.random() * 4 : 4 + Math.random() * 3.5,
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() - 0.5) * 12,
        life: maxLife,
        maxLife,
        color: colors[i % colors.length],
        shape: isStar ? 'star' : 'confetti',
      });
    }
  }

  public useHint(): boolean {
    sfx.unlock();
    if (!this.board || this.status !== 'playing' || this.paused) return false;
    const active = this.words[this.activeWordIndex];
    if (!active || active.completed) return false;

    if (this.save.hints > 0) this.save.hints -= 1;
    else if (this.save.gears >= HINT_COST) this.save.gears -= HINT_COST;
    else {
      this.showToast(`Потрібно ${HINT_COST} 💎 рубінів для підказки!`, 'warn', 2.0);
      this.emitSnapshot();
      return false;
    }
    persistSave(this.save);

    const targetSlot =
      active.slots.find((sl) => !sl.filled && !sl.permanentlyHinted) ?? active.slots.find((sl) => !sl.filled);
    if (targetSlot) targetSlot.permanentlyHinted = true;
    active.translationHintRevealed = true;
    active.hintContextRevealed = true;

    let targetScrew: ActiveScrew | null = null;
    if (targetSlot) {
      targetScrew =
        this.board.screws.find(
          (s) =>
            !s.removed &&
            !s.covered &&
            !s.frosted &&
            !s.locked &&
            !this.board!.isChainBlocked(s) &&
            s.def.token === targetSlot.token,
        ) ?? null;

      if (!targetScrew) {
        const blockedMatch = this.board.screws.find((s) => !s.removed && s.def.token === targetSlot.token);
        if (blockedMatch?.blockingPlankId) {
          const bp = this.board.findPlankById(blockedMatch.blockingPlankId);
          if (bp) {
            targetScrew =
              bp.pinnedIndices
                .map((idx) => this.board!.screws[idx])
                .find((sc) => sc && !sc.removed && !sc.covered && !sc.frosted && !sc.locked) ?? null;
          }
        }
        if (!targetScrew) targetScrew = blockedMatch ?? null;
      }
    }

    this.hintTargetScrewIndex = targetScrew?.def.index ?? null;
    this.hintTimer = 7.0;
    sfx.playHintChime();
    haptics.light();
    if (targetScrew) this.spawnBurst(targetScrew.def.x, targetScrew.def.y, 12, '#ffda6b', 'star');
    this.showToast(
      targetSlot ? `💡 «${targetSlot.token}» · ${active.word.ua}` : `💡 ${active.word.ua}`,
      'good',
      3.0,
    );
    this.emitSnapshot();
    return true;
  }

  public useBooster(type: BoosterType): boolean {
    sfx.unlock();
    if (!this.board || this.paused || (this.status !== 'playing' && type !== 'drill' && type !== 'magnet')) return false;

    if (type === 'hammer') {
      if (this.hammerArmed) {
        this.hammerArmed = false;
        this.showToast('Молоток сховано.', 'neutral', 1.2);
        this.emitSnapshot();
        return true;
      }
      if (this.save.boosters.hammer <= 0 && this.save.gears < BOOSTER_COST.hammer) {
        this.showToast(`Потрібно ${BOOSTER_COST.hammer} 💎 рубінів!`, 'warn', 1.9);
        this.emitSnapshot();
        return false;
      }
      this.hammerArmed = true;
      this.showToast('Молоток готовий — натисни на пластину!', 'good', 3.0);
      this.emitSnapshot();
      return true;
    }

    if (type === 'drill' && this.maxBufferSlots >= 8) {
      this.showToast('Максимум слотів буфера (8).', 'warn', 1.8);
      this.emitSnapshot();
      return false;
    }
    if (type === 'magnet' && !this.findMagnetTarget()) {
      this.showToast('Усі літери поточного слова зібрані.', 'neutral', 1.6);
      this.emitSnapshot();
      return false;
    }

    const owned = this.save.boosters[type];
    const cost = BOOSTER_COST[type];
    if (owned <= 0) {
      if (this.save.gears < cost) {
        this.showToast(`Потрібно ${cost} 💎 рубінів!`, 'warn', 1.9);
        this.emitSnapshot();
        return false;
      }
      this.save.gears -= cost;
      persistSave(this.save);
    } else addBoosterCharge(this.save, type, -1);

    if (type === 'drill') {
      this.maxBufferSlots = Math.min(8, this.maxBufferSlots + 1);
      this.bufferStuckSince = null;
      if (this.status === 'buffer_fail') {
        this.status = 'playing';
        this.usedRescue = true;
        this.startLoop();
      }
      sfx.playUnscrew(true);
      this.showToast('Дриль: +1 отвір у латунному буфері!', 'good', 2.0);
    } else if (type === 'magnet') {
      const target = this.findMagnetTarget();
      if (target) {
        if (this.status === 'buffer_fail') {
          this.status = 'playing';
          this.usedRescue = true;
          this.startLoop();
        }
        this.tryUnscrew(target, true);
        this.showToast(`Магніт витягнув клавішу «${target.def.token}»!`, 'good', 2.0);
      }
    } else if (type === 'magnifier') {
      this.magnifierTimer = 6.0;
      sfx.playKeyUnlock();
      this.showToast('Лупа: літери слова підсвічено на 6 сек!', 'good', 2.0);
    }
    this.emitSnapshot();
    return true;
  }

  public rescueSteam(): boolean {
    if (this.status !== 'steam_fail' || !this.board) return false;
    if (this.save.gears < 50) {
      this.showToast('Потрібно 50 💎 рубінів для скидання пари.', 'warn', 2.0);
      this.emitSnapshot();
      return false;
    }
    this.save.gears -= 50;
    persistSave(this.save);
    this.board.defuseAllSteam(6);
    this.usedRescue = true;
    this.status = 'playing';
    this.showToast('Тиск скинуто! +6 ходів на манометрі.', 'good', 2.2);
    this.emitSnapshot();
    this.startLoop();
    return true;
  }

  private findMagnetTarget(): ActiveScrew | null {
    if (!this.board) return null;
    const active = this.words[this.activeWordIndex];
    if (!active || active.completed) return null;
    for (const sl of active.slots) {
      if (sl.filled) continue;
      const screw = this.board.screws.find((s) => !s.removed && s.def.token === sl.token);
      if (screw) return screw;
    }
    return null;
  }

  private executeHammerOnPlank(plankId: string): void {
    if (!this.board) return;
    const p = this.board.smashPlank(plankId);
    this.hammerArmed = false;
    this.hoveredPlankId = null;
    if (!p) return;
    if (this.save.boosters.hammer > 0) addBoosterCharge(this.save, 'hammer', -1);
    else if (this.save.gears >= BOOSTER_COST.hammer) {
      this.save.gears -= BOOSTER_COST.hammer;
      persistSave(this.save);
    }
    sfx.playPlankSmash();
    haptics.medium();
    this.spawnBurst(p.cx, p.cy, 26, '#e2b56c', 'splinter');
    this.showToast('Пластину розбито молотком!', 'good', 1.8);
    this.emitSnapshot();
  }

  private spawnBurst(x: number, y: number, count: number, color: string, shape: Particle['shape']): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = shape === 'steam' ? 20 + Math.random() * 65 : 60 + Math.random() * 190;
      const maxLife = shape === 'steam' ? 0.65 + Math.random() * 0.45 : 0.4 + Math.random() * 0.45;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - (shape === 'steam' ? 25 : 40),
        size: shape === 'steam' ? 8 + Math.random() * 10 : 3 + Math.random() * 5,
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() - 0.5) * 10,
        life: maxLife,
        maxLife,
        color,
        shape,
      });
    }
  }

  private showToast(text: string, tone: 'neutral' | 'warn' | 'good', durationSec: number): void {
    this.toast = { text, tone, until: performance.now() + durationSec * 1000 };
  }

  public getSnapshot(): GameSnapshot {
    const bp = this.prepared?.blueprint;
    const activeMechanicsSet = new Set<string>();
    if (this.board) {
      for (const s of this.board.screws) {
        if (s.def.special && s.def.special !== 'none') activeMechanicsSet.add(s.def.special);
      }
    }
    const activeWord = this.words[this.activeWordIndex];
    const cachedHint = activeWord ? this.levelContextMap.get(activeWord.word.id) : undefined;
    const activeHintClue =
      activeWord && !activeWord.completed && activeWord.hintContextRevealed
        ? { ...(cachedHint ?? getWordContextPair(activeWord.word, true)), wordUa: activeWord.word.ua }
        : null;
    return {
      levelId: bp?.id ?? 1,
      title: bp?.title ?? '',
      subtitle: bp?.subtitle ?? '',
      isBoss: Boolean(bp?.isBoss),
      isExpert: Boolean(bp?.isExpert),
      chapterTheme: bp?.chapterTheme,
      adventDay: this.activeAdventDay ?? bp?.adventDay,
      dailyDateKey: this.activeDailyDateKey ?? bp?.dailyDateKey,
      runType: this.runType,
      theme: this.save.theme,
      difficulty: this.save.difficulty,
      mode: this.save.mode,
      track: this.save.track,
      lang: this.save.lang,
      words: this.words,
      activeWordIndex: this.activeWordIndex,
      buffer: this.buffer,
      maxBufferSlots: this.maxBufferSlots,
      remainingScrews: this.board ? this.board.screws.filter((s) => !s.removed).length : 0,
      remainingPlanks: this.board ? this.board.planks.filter((p) => !p.removed).length : 0,
      hammerArmed: this.hammerArmed,
      magnifierSeconds: Math.ceil(this.magnifierTimer),
      hintTargetScrewIndex: this.hintTimer > 0 ? this.hintTargetScrewIndex : null,
      activeHintClue,
      toast: this.toast ? { text: this.toast.text, tone: this.toast.tone } : null,
      status: this.status,
      paused: this.paused,
      cleanStreak: this.cleanStreak,
      cleanMultiplier: getCleanComboMultiplier(this.cleanStreak),
      levelScore: this.levelScore,
      orderBonusTotal: this.orderBonusTotal,
      orderPenaltyTotal: this.orderPenaltyTotal,
      orderStreak: this.orderStreak,
      lastScoreEvent: this.lastScoreEvent
        ? { delta: this.lastScoreEvent.delta, reason: this.lastScoreEvent.reason, seq: this.lastScoreEvent.seq }
        : null,
      activeMechanics: Array.from(activeMechanicsSet),
      elapsedSec: Math.floor(this.elapsedSec),
      relaxedMode: this.save.relaxedMode,
      overheatSeconds: Math.ceil(this.overheatTimer),
      tiltGravity: this.save.tiltGravity,
      blitzTimeLeft: this.blitzTimeLeft,
      blitzScore: this.blitzScore,
      blitzWords: this.blitzWords,
      blitzWave: this.blitzWave,
      wordCelebration: this.wordCelebration
        ? {
            en: this.wordCelebration.en,
            ua: this.wordCelebration.ua,
            bonus: this.wordCelebration.bonus,
            mult: this.wordCelebration.mult,
            perfectOrder: this.wordCelebration.perfectOrder,
            speedMult: this.wordCelebration.speedMult,
            wordTimeSec: this.wordCelebration.wordTimeSec,
          }
        : null,
      gears: this.save.gears,
      hints: this.save.hints,
      boosters: { ...this.save.boosters },
    };
  }

  private emitSnapshot(): void {
    this.callbacks.onStateChange(this.getSnapshot());
  }
}
