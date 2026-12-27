import { fillContextPair, getWordContextPair, type ContextPair } from '../data/contextSentences';
import { getLocalDateKey, isExpertUnlocked } from '../data/progression';
import { recordQuestEvent } from '../data/quests';
import { recordLearningActivity } from '../data/retention';
import { recordWordReview } from '../data/srs';
import { persistSave } from '../data/storage';
import {
  ALL_TRACKS,
  LANG_META,
  TRACK_META,
  type SaveState,
  type TargetLang,
  type VocabTrack,
  type VocabWord,
} from '../data/types';
import {
  createRng,
  formatWordWithArticle,
  getAllWordsForLang,
  getWordlePool,
  hasDiacritic,
} from '../data/vocabulary';
import { sfx } from '../audio/sfx';
import { haptics } from '../audio/haptics';
import { ICONS } from './icons';

type LetterEval = 'correct' | 'present' | 'absent';
export type WordleLength = 5 | 6 | 7;

export interface WordleState {
  lang: TargetLang;
  length: WordleLength;
  track: 'ALL' | VocabTrack;
  isDaily: boolean;
  target: VocabWord;
  guesses: string[];
  evals: LetterEval[][];
  currentGuess: string;
  keyStates: Record<string, LetterEval>;
  status: 'playing' | 'won' | 'lost';
  contextShown: boolean;
  translationShown: boolean;
  revealedLetterIndex: number | null;
  rewardGears: number;
  message: string;
  shakeRow: boolean;
  shareFeedback: string;
  recentTemplateIds: string[];
  cachedContext: ContextPair;
}

const MAX_ATTEMPTS = 6;
const WORDLE_LETTER_HINT_COST = 15;

const KB_ROWS_BY_LANG: Record<TargetLang, string[][]> = {
  en: [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
  ],
  es: [
    ['Á', 'É', 'Í', 'Ó', 'Ú', 'Ü'],
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
  ],
  it: [
    ['À', 'È', 'É', 'Ì', 'Ò', 'Ù'],
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
  ],
  pl: [
    ['Ą', 'Ć', 'Ę', 'Ł', 'Ń', 'Ó', 'Ś', 'Ź', 'Ż'],
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
  ],
  de: [
    ['Ä', 'Ö', 'Ü'],
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
  ],
  fr: [
    ['À', 'Â', 'Ç', 'É', 'È', 'Ê', 'Î', 'Ô', 'Ù', 'Û'],
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
  ],
  pt: [
    ['Á', 'À', 'Â', 'Ã', 'Ç', 'É', 'Ê', 'Í', 'Ó', 'Ô', 'Õ', 'Ú'],
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
  ],
  cz: [
    ['Á', 'Č', 'Ď', 'É', 'Ě', 'Í', 'Ň', 'Ó'],
    ['Ř', 'Š', 'Ť', 'Ú', 'Ů', 'Ý', 'Ž'],
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
  ],
};

const VOWELS_RE = /[AEIOUYÁÀÂÃÄĄÉÈÊËĘĚÍÌÎÏÓÒÔÕÖÚÙÛÜŮÝ]/u;
const WORD_LETTER_RE = /^[A-ZÁÀÂÃÄĄĆČĎÉÈÊËĘĚÍÌÎÏŁŃŇÓÒÔÕÖŘŚŠŤÚÙÛÜŮÝŹŻŽÑÇ]$/u;

function getWordSetForLang(lang: TargetLang): Set<string> {
  return new Set(getAllWordsForLang(lang).map((w) => w.en));
}

export function createWordleState(
  save: SaveState,
  length: WordleLength = 5,
  track: 'ALL' | VocabTrack = 'ALL',
  isDaily = false,
  prevRecentIds: string[] = [],
): WordleState {
  const lang = save.lang;
  const pool = getWordlePool(length, track, lang);
  let target: VocabWord;
  if (isDaily) {
    const dk = `${lang}:${getLocalDateKey()}`;
    let h = 0;
    for (let i = 0; i < dk.length; i++) h = (h * 31 + dk.charCodeAt(i)) >>> 0;
    target = pool[h % pool.length];
  } else {
    const rng = createRng(Date.now() ^ Math.floor(Math.random() * 999999));
    const unseen = pool.filter((w) => !save.dictionary[w.id]);
    const pickPool = unseen.length >= 12 ? unseen : pool;
    target = pickPool[Math.floor(rng() * pickPool.length)];
  }
  const cachedContext = getWordContextPair(target, true, { excludeTemplateIds: new Set(prevRecentIds) });
  const recentTemplateIds = cachedContext.templateId
    ? [...prevRecentIds, cachedContext.templateId].slice(-8)
    : [...prevRecentIds];
  return {
    lang,
    length,
    track,
    isDaily,
    target,
    guesses: [],
    evals: [],
    currentGuess: '',
    keyStates: {},
    status: 'playing',
    contextShown: false,
    translationShown: false,
    revealedLetterIndex: null,
    rewardGears: 0,
    message: '',
    shakeRow: false,
    shareFeedback: '',
    recentTemplateIds,
    cachedContext,
  };
}

function evaluateGuess(guess: string, answer: string): LetterEval[] {
  const n = answer.length;
  const result: LetterEval[] = new Array(n).fill('absent');
  const counts: Record<string, number> = {};
  for (let i = 0; i < n; i++) {
    const ch = answer[i];
    if (guess[i] === ch) result[i] = 'correct';
    else counts[ch] = (counts[ch] ?? 0) + 1;
  }
  for (let i = 0; i < n; i++) {
    if (result[i] === 'correct') continue;
    const ch = guess[i];
    if ((counts[ch] ?? 0) > 0) {
      result[i] = 'present';
      counts[ch] -= 1;
    }
  }
  return result;
}

function rankState(s: LetterEval): number {
  return s === 'correct' ? 3 : s === 'present' ? 2 : 1;
}

function buildShareText(state: WordleState): string {
  const langMeta = LANG_META[state.lang];
  const tries = state.status === 'won' ? `${state.guesses.length}/${MAX_ATTEMPTS}` : `X/${MAX_ATTEMPTS}`;
  const header = `LexiScrew СловоДрук ${langMeta.flag} (${state.isDaily ? 'Слово дня' : `${state.length} літер`}) ${tries}`;
  const rows = state.evals.map((row) =>
    row.map((cell) => (cell === 'correct' ? '🟩' : cell === 'present' ? '🟨' : '⬛')).join(''),
  );
  return `${header}\n${rows.join('\n')}`;
}

async function copyShareText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback for restricted iframe contexts
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function applyWordleInput(
  state: WordleState,
  save: SaveState,
  key: string,
  rerender: () => void,
): void {
  if (state.status !== 'playing') return;
  const k = key.toUpperCase();

  if (k === 'BACK' || k === 'BACKSPACE') {
    if (state.currentGuess.length > 0) {
      state.currentGuess = state.currentGuess.slice(0, -1);
      state.message = '';
      sfx.playWordleKey();
      rerender();
    }
    return;
  }

  if (k === 'ENTER') {
    if (state.currentGuess.length !== state.length) {
      state.message = `Потрібно ${state.length} літер.`;
      state.shakeRow = true;
      sfx.playBlocked();
      haptics.blocked();
      rerender();
      setTimeout(() => { state.shakeRow = false; }, 350);
      return;
    }
    const guess = state.currentGuess;
    const wordSet = getWordSetForLang(state.lang);
    const hasVowelOrSyllabic = VOWELS_RE.test(guess) || (state.lang === 'cz' && /[RL]/.test(guess));
    if (!wordSet.has(guess) && !hasVowelOrSyllabic) {
      state.message = `Введи коректне слово (${LANG_META[state.lang].label.toLowerCase()}).`;
      state.shakeRow = true;
      sfx.playBlocked();
      haptics.blocked();
      rerender();
      setTimeout(() => { state.shakeRow = false; }, 350);
      return;
    }

    const ev = evaluateGuess(guess, state.target.en);
    state.guesses.push(guess);
    state.evals.push(ev);
    state.currentGuess = '';
    state.message = '';

    for (let i = 0; i < guess.length; i++) {
      const ch = guess[i];
      const prev = state.keyStates[ch];
      if (!prev || rankState(ev[i]) > rankState(prev)) {
        state.keyStates[ch] = ev[i];
      }
    }

    const won = guess === state.target.en;
    const lost = !won && state.guesses.length >= MAX_ATTEMPTS;

    if (won) {
      state.status = 'won';
      state.rewardGears =
        Math.max(20, 70 - (state.guesses.length - 1) * 10) +
        (state.length === 7 ? 20 : state.length === 6 ? 10 : 0) +
        (state.isDaily ? 25 : 0);
      save.gears += state.rewardGears;
      save.wordleWins += 1;
      save.wordlePlayed += 1;
      save.wordleStreak += 1;
      save.wordleBestStreak = Math.max(save.wordleBestStreak, save.wordleStreak);
      if (state.isDaily) save.lastWordleDailyDate = getLocalDateKey();
      recordWordReview(save, state.target, state.revealedLetterIndex !== null ? 2 : 3, 1);
      recordLearningActivity(save, 20);
      recordQuestEvent(save, { wordlePlayed: 1, wordsCollected: 1 });
      persistSave(save);
      sfx.playWordVictoryChord();
      haptics.victory();
    } else if (lost) {
      state.status = 'lost';
      save.wordlePlayed += 1;
      save.wordleStreak = 0;
      if (state.isDaily) save.lastWordleDailyDate = getLocalDateKey();
      recordWordReview(save, state.target, 0);
      recordLearningActivity(save, 8);
      recordQuestEvent(save, { wordlePlayed: 1 });
      persistSave(save);
      sfx.playOrderPenalty();
      haptics.blocked();
    } else {
      const bestState: LetterEval = ev.includes('correct') ? 'correct' : ev.includes('present') ? 'present' : 'absent';
      sfx.playWordleReveal(bestState);
      haptics.light();
    }

    rerender();
    return;
  }

  if (WORD_LETTER_RE.test(k) && state.currentGuess.length < state.length) {
    state.currentGuess += k;
    state.message = '';
    sfx.playWordleKey();
    haptics.light();
    rerender();
  }
}

export function renderWordleScreen(
  container: HTMLElement,
  save: SaveState,
  state: WordleState,
  callbacks: {
    onBack: () => void;
    onRestart: (length: WordleLength, track: 'ALL' | VocabTrack, isDaily: boolean) => void;
    onRerender: () => void;
  },
): void {
  const langMeta = LANG_META[state.lang];
  const langAllWords = getAllWordsForLang(state.lang);
  const expertOpen = isExpertUnlocked(save);
  const trackOpts: Array<'ALL' | VocabTrack> = [
    'ALL',
    ...ALL_TRACKS.filter((tk) => tk !== 'EXPERT' || expertOpen),
  ];

  const rowsHtml: string[] = [];
  for (let r = 0; r < MAX_ATTEMPTS; r++) {
    const isSubmitted = r < state.guesses.length;
    const isCurrent = r === state.guesses.length && state.status === 'playing';
    const word = isSubmitted ? state.guesses[r] : isCurrent ? state.currentGuess : '';
    const cells: string[] = [];
    for (let c = 0; c < state.length; c++) {
      const ch = word[c] ?? '';
      const cls = ['wordle-tile'];
      if (state.length === 7) cls.push('len-7');
      if (isSubmitted) cls.push(`w-${state.evals[r][c]}`);
      else if (ch) cls.push('w-filled');
      cells.push(`<div class="${cls.join(' ')}">${ch}</div>`);
    }
    rowsHtml.push(`<div class="wordle-row ${isCurrent && state.shakeRow ? 'shake' : ''}" style="grid-template-columns:repeat(${state.length},1fr);">${cells.join('')}</div>`);
  }

  const canFreeTranslate = state.guesses.length >= 2 || state.status !== 'playing';
  const fullCtx = fillContextPair(state.cachedContext, state.target);
  const ctxPair = state.status === 'playing' ? state.cachedContext : fullCtx;
  const todayDone = save.lastWordleDailyDate === getLocalDateKey();
  const revealedChar = state.revealedLetterIndex !== null ? state.target.en[state.revealedLetterIndex] : null;
  const maxGridWidth = state.length === 7 ? '366px' : state.length === 6 ? '348px' : '296px';
  const kbRows = KB_ROWS_BY_LANG[state.lang];

  container.innerHTML = `
    <div class="screen-header">
      <button id="btn-wordle-back" class="icon-btn" title="До меню">${ICONS.back}</button>
      <h1 class="screen-title">СловоДрук ${langMeta.flag}</h1>
      <span class="gear-badge ruby-badge">${ICONS.ruby}<span>${save.gears}</span></span>
    </div>

    <div class="wordle-toolbar">
      <div class="wordle-chip-row">
        <button id="w-daily" class="filter-pill ${state.isDaily ? 'active' : ''}">${todayDone ? '✓ ' : '📅 '}Слово дня</button>
        <button id="w-len-5" class="filter-pill ${!state.isDaily && state.length === 5 ? 'active' : ''}">5 літер</button>
        <button id="w-len-6" class="filter-pill ${!state.isDaily && state.length === 6 ? 'active' : ''}">6 літер</button>
        <button id="w-len-7" class="filter-pill ${!state.isDaily && state.length === 7 ? 'active' : ''}">7 літер</button>
      </div>
      <select id="w-track" class="wordle-select" aria-label="Тема слів">
        ${trackOpts.map((tk) => `<option value="${tk}" ${state.track === tk ? 'selected' : ''}>${tk === 'ALL' ? `Усі теми (${langAllWords.length})` : TRACK_META[tk].label}</option>`).join('')}
      </select>
    </div>

    <div class="wordle-hints-bar">
      <button id="w-hint-ctx" class="hint-btn-mini">📖 Контекст (безкошт.)</button>
      <button id="w-hint-letter" class="hint-btn-mini">${state.revealedLetterIndex !== null ? `✓ #${state.revealedLetterIndex + 1} «${revealedChar}»` : save.hints > 0 ? `💡 Літера (1 підк.)` : `💡 Літера (${WORDLE_LETTER_HINT_COST} 💎)`}</button>
      <button id="w-hint-ua" class="hint-btn-mini">${state.translationShown ? '✓ Переклад відкрито' : canFreeTranslate ? '🇺🇦 Переклад (безкошт.)' : '🇺🇦 Переклад (10 💎)'}</button>
      <span class="wordle-streak">🔥 ${save.wordleStreak}</span>
    </div>

    ${state.contextShown || state.translationShown || state.revealedLetterIndex !== null ? `
      <div class="wordle-clue-box">
        ${state.contextShown ? `
          <div class="context-line-en">${langMeta.flag} <em>${ctxPair.en}</em></div>
          <div class="context-sentence-ua">🇺🇦 ${ctxPair.ua}</div>
        ` : ''}
        ${state.revealedLetterIndex !== null ? `<div>💡 Літера <strong>#${state.revealedLetterIndex + 1}</strong>: <strong>«${revealedChar}»</strong></div>` : ''}
        ${state.translationShown ? `<div>Переклад: <strong>${state.target.ua}</strong>${state.target.article ? ` <span class="grammar-tag">${state.target.article}</span>` : ''}</div>` : ''}
      </div>
    ` : ''}

    ${state.message ? `<div class="wordle-msg">${state.message}</div>` : ''}

    <div class="wordle-grid" style="max-width:${maxGridWidth};">${rowsHtml.join('')}</div>

    ${state.status !== 'playing' ? `
      <div class="brass-panel wordle-result ${state.status === 'won' ? 'won' : 'lost'}">
        <strong>${state.status === 'won' ? `✦ Відгадано! +${state.rewardGears} 💎 · +20 XP ✦` : 'Спроби вичерпано · +8 XP'}</strong>
        <div class="wordle-answer">${formatWordWithArticle(state.target)} — <span>${state.target.ua}</span> <small>(${TRACK_META[state.target.track].label})</small></div>
        <div class="dict-context">${langMeta.flag} ${fullCtx.en}</div>
        <div class="dict-context-ua">🇺🇦 ${fullCtx.ua}</div>
        ${state.shareFeedback ? `<div class="wordle-share-note">${state.shareFeedback}</div>` : ''}
        <div class="modal-actions-row" style="margin-top:6px;">
          <button id="w-share" class="secondary-btn">📋 Поділитись</button>
          <button id="w-next" class="brass-btn">↻ Наступне слово</button>
          <button id="w-home" class="secondary-btn">До меню</button>
        </div>
      </div>
    ` : `
      <div class="wordle-kb">
        ${kbRows.map((row) => {
          const isDiaRow = row.every((k) => k.length === 1 && hasDiacritic(k));
          return `
          <div class="wordle-kb-row ${isDiaRow ? 'diacritic-row' : ''}">
            ${row.map((k) => {
              const st = state.keyStates[k];
              const cls = ['w-key'];
              if (k === 'ENTER' || k === 'BACK') cls.push('wide');
              if (k.length === 1 && hasDiacritic(k)) cls.push('diacritic-key');
              if (st) cls.push(`w-${st}`);
              return `<button class="${cls.join(' ')}" data-wkey="${k}">${k === 'BACK' ? '⌫' : k === 'ENTER' ? 'OK' : k}</button>`;
            }).join('')}
          </div>`;
        }).join('')}
      </div>
    `}
  `;

  document.getElementById('btn-wordle-back')!.onclick = callbacks.onBack;
  document.getElementById('w-daily')!.onclick = () => callbacks.onRestart(5, 'ALL', true);
  document.getElementById('w-len-5')!.onclick = () => callbacks.onRestart(5, state.track, false);
  document.getElementById('w-len-6')!.onclick = () => callbacks.onRestart(6, state.track, false);
  document.getElementById('w-len-7')!.onclick = () => callbacks.onRestart(7, state.track, false);
  (document.getElementById('w-track') as HTMLSelectElement).onchange = (ev) => {
    const val = (ev.target as HTMLSelectElement).value as 'ALL' | VocabTrack;
    callbacks.onRestart(state.length, val, false);
  };
  document.getElementById('w-hint-ctx')!.onclick = () => {
    state.contextShown = true;
    sfx.playHintChime();
    callbacks.onRerender();
  };
  document.getElementById('w-hint-letter')!.onclick = () => {
    if (state.status !== 'playing' || state.revealedLetterIndex !== null) return;
    if (save.hints > 0) save.hints -= 1;
    else if (save.gears >= WORDLE_LETTER_HINT_COST) save.gears -= WORDLE_LETTER_HINT_COST;
    else {
      state.message = `Потрібно ${WORDLE_LETTER_HINT_COST} 💎 або 1 підказка.`;
      sfx.playBlocked();
      callbacks.onRerender();
      return;
    }
    const solved = new Set<number>();
    state.evals.forEach((row) => row.forEach((ev, idx) => { if (ev === 'correct') solved.add(idx); }));
    let pickIdx = 0;
    for (let i = 0; i < state.target.en.length; i++) {
      if (!solved.has(i)) {
        pickIdx = i;
        break;
      }
    }
    state.revealedLetterIndex = pickIdx;
    state.translationShown = true;
    persistSave(save);
    sfx.playHintChime();
    haptics.light();
    callbacks.onRerender();
  };
  document.getElementById('w-hint-ua')!.onclick = () => {
    if (state.translationShown) return;
    if (!canFreeTranslate) {
      if (save.gears < 10) {
        state.message = 'Потрібно 10 💎 для раннього перекладу (безкошт. з 3-ї спроби).';
        sfx.playBlocked();
        callbacks.onRerender();
        return;
      }
      save.gears -= 10;
      persistSave(save);
    }
    state.translationShown = true;
    sfx.playHintChime();
    callbacks.onRerender();
  };
  document.getElementById('w-share')?.addEventListener('click', async () => {
    const ok = await copyShareText(buildShareText(state));
    state.shareFeedback = ok ? '✓ Сітку скопійовано в буфер обміну!' : 'Не вдалося скопіювати автоматично.';
    callbacks.onRerender();
  });
  document.getElementById('w-next')?.addEventListener('click', () => callbacks.onRestart(state.length, state.track, false));
  document.getElementById('w-home')?.addEventListener('click', callbacks.onBack);

  container.querySelectorAll<HTMLButtonElement>('[data-wkey]').forEach((b) => {
    b.onclick = () => applyWordleInput(state, save, b.dataset.wkey!, callbacks.onRerender);
  });
}
