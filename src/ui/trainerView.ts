import { fillContextPair, getWordContextPair, type ContextPair } from '../data/contextSentences';
import { isExpertUnlocked } from '../data/progression';
import { recordQuestEvent } from '../data/quests';
import { recordLearningActivity } from '../data/retention';
import { formatNextReviewShort, getDueReviewWords, getMistakeWords, recordWordReview } from '../data/srs';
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
  getVocabularyForLang,
  getQuizOptions,
  shuffleInPlace,
} from '../data/vocabulary';
import { sfx } from '../audio/sfx';
import { haptics } from '../audio/haptics';
import { ICONS } from './icons';

export type TrainerTab = 'cloze' | 'sprint' | 'mistakes' | 'articles';

export interface TrainerState {
  tab: TrainerTab;
  track: 'ALL' | 'MINE' | VocabTrack;
  recentTemplateIds: string[];
  // Cloze
  clozeWord: VocabWord;
  clozeOptions: VocabWord[];
  clozeChosenId: string | null;
  clozeStreak: number;
  clozeCtx: ContextPair;
  // Sprint (10-word quiz)
  sprintQueue: VocabWord[];
  sprintIndex: number;
  sprintOptions: string[];
  sprintChosen: string | null;
  sprintCorrect: number;
  sprintDone: boolean;
  sprintCtx: ContextPair;
  // Mistakes & SRS review
  mistakeQueue: VocabWord[];
  mistakeIndex: number;
  mistakeOptions: string[];
  mistakeChosen: string | null;
  mistakeCorrect: number;
  mistakeDone: boolean;
  mistakeIsFallback: boolean;
  mistakeCtx: ContextPair;
  // Articles / Gender mini-exercise
  articleWord: VocabWord;
  articleExpected: string;
  articleChosen: string | null;
  articleStreak: number;
  articleCtx: ContextPair;
}

const ARTICLE_CHOICES_BY_LANG: Record<TargetLang, readonly string[]> = {
  en: ['a', 'an'],
  es: ['el', 'la'],
  it: ['il', 'la', 'lo', 'lʼ'],
  pl: ['m.', 'ż.', 'n.'],
  de: ['der', 'die', 'das'],
  fr: ['le', 'la', 'lʼ'],
  pt: ['o', 'a'],
  cz: ['m.', 'ž.', 's.'],
};

const ARTICLE_TIP_BY_LANG: Record<TargetLang, string> = {
  en: 'Артикль «an» ставиться перед голосним звуком (a, e, i, o, u та німим h: hour, honest), а «a» — перед приголосним звуком (у т. ч. uni-, use-, eu-, one).',
  es: 'В іспанській: іменники на -o зазвичай чоловічого роду (el), на -a / -ción / -dad — жіночого (la). Є винятки (el agua, el mapa, la mano).',
  it: 'В італійській: «il» (чоловічий перед приголосною), «lo» (перед s+приголосна, z, gn, ps), «la» (жіночий), «lʼ» (перед голосною).',
  pl: 'У польській: «m.» — чоловічий рід (rodzaj męski), «ż.» — жіночий (часто -a), «n.» — середній (часто -o, -e, -ę).',
  de: 'У німецькій рід потрібно запамʼятовувати з артиклем: «der» (чол.), «die» (жін., завжди -ung/-heit/-keit), «das» (середн., часто -chen/-lein/-ment).',
  fr: 'У французькій: «le» (чол.), «la» (жін., часто -tion/-té/-ée), «lʼ» — перед голосною або німим h.',
  pt: 'У португальській: «o» (чоловічий, часто -o), «a» (жіночий, часто -a / -ção / -dade).',
  cz: 'У чеській: «m.» — чоловічий (mužský), «ž.» — жіночий (ženský, часто -a/-e/-ost), «s.» — середній (střední, часто -o/-í).',
};

function getEnglishIndefiniteArticle(rawWord: string): 'a' | 'an' {
  const w = rawWord.toUpperCase();
  if (/^(HOUR|HONEST|HONOR|HONOUR|HEIR|HERB)/.test(w)) return 'an';
  if (/^(UNI(T|VERSE|VERSITY|CORN|FORM|ON|QUE)|USE|USER|USUAL|UTENSIL|EU|ONE|ONCE)/.test(w)) return 'a';
  return /^[AEIOU]/.test(w) ? 'an' : 'a';
}

function makeArticleQuestion(
  save: SaveState,
  track: 'ALL' | 'MINE' | VocabTrack,
): { word: VocabWord; expected: string } {
  const rng = createRng(Date.now() ^ Math.floor(Math.random() * 999999) ^ 0x5f37);
  const choices = new Set(ARTICLE_CHOICES_BY_LANG[save.lang]);
  let pool = getPool(save, track);
  if (save.lang === 'en') {
    const filtered = pool.filter((w) => w.en.length >= 3);
    const pickPool = filtered.length > 0 ? filtered : getAllWordsForLang('en');
    const word = pickPool[Math.floor(rng() * pickPool.length)];
    return { word, expected: getEnglishIndefiniteArticle(word.en) };
  }
  let valid = pool.filter((w) => w.article && choices.has(w.article));
  if (valid.length === 0) {
    valid = getAllWordsForLang(save.lang).filter((w) => w.article && choices.has(w.article));
  }
  const word = valid[Math.floor(rng() * valid.length)] ?? pool[0];
  return { word, expected: word.article ?? ARTICLE_CHOICES_BY_LANG[save.lang][0] };
}

function getPool(save: SaveState, track: 'ALL' | 'MINE' | VocabTrack): VocabWord[] {
  const langVocab = getVocabularyForLang(save.lang);
  const langAll = getAllWordsForLang(save.lang);
  if (track === 'MINE') {
    const entries = Object.values(save.dictionary)
      .sort((a, b) => a.mastery - b.mastery || a.lastSeenAt - b.lastSeenAt)
      .map((e) => ({ id: e.wordId, en: e.en, ua: e.ua, track: e.track, lang: e.lang ?? save.lang, article: e.article }));
    if (entries.length >= 4) return entries;
  }
  if (track !== 'ALL' && track !== 'MINE') {
    return [...langVocab[track]];
  }
  return [...langAll];
}

function makeClozeQuestion(save: SaveState, track: 'ALL' | 'MINE' | VocabTrack): { word: VocabWord; options: VocabWord[] } {
  const rng = createRng(Date.now() ^ Math.floor(Math.random() * 999999));
  const pool = getPool(save, track);
  shuffleInPlace(pool, rng);
  const word = pool[0];
  const distractors: VocabWord[] = [];
  const usedEn = new Set([word.en]);
  for (const w of pool) {
    if (distractors.length >= 3) break;
    if (!usedEn.has(w.en)) {
      usedEn.add(w.en);
      distractors.push(w);
    }
  }
  if (distractors.length < 3) {
    const extra = [...getAllWordsForLang(save.lang)];
    shuffleInPlace(extra, rng);
    for (const w of extra) {
      if (distractors.length >= 3) break;
      if (!usedEn.has(w.en)) {
        usedEn.add(w.en);
        distractors.push(w);
      }
    }
  }
  const options = [word, ...distractors];
  shuffleInPlace(options, rng);
  return { word, options };
}

function makeSprintSession(save: SaveState, track: 'ALL' | 'MINE' | VocabTrack): { queue: VocabWord[]; opts: string[] } {
  const rng = createRng(Date.now() + 73);
  const pool = getPool(save, track);
  shuffleInPlace(pool, rng);
  const queue = pool.slice(0, Math.min(10, pool.length));
  const opts = getQuizOptions(queue[0], queue[0].track, Date.now() + 19, save.lang);
  return { queue, opts };
}

function makeMistakeSession(save: SaveState): { queue: VocabWord[]; opts: string[]; isFallback: boolean } {
  const due = getDueReviewWords(save);
  const mistakes = getMistakeWords(save);
  const combined: VocabWord[] = [];
  const seen = new Set<string>();
  for (const w of [...due, ...mistakes]) {
    if (!seen.has(w.id)) {
      seen.add(w.id);
      combined.push(w);
    }
  }
  let isFallback = false;
  let queue = combined.slice(0, 8);
  if (queue.length < 4) {
    isFallback = queue.length === 0;
    const rng = createRng(Date.now() + 191);
    const pool = [...getAllWordsForLang(save.lang)];
    shuffleInPlace(pool, rng);
    for (const w of pool) {
      if (queue.length >= 6) break;
      if (!seen.has(w.id)) {
        seen.add(w.id);
        queue.push(w);
      }
    }
  }
  const opts = getQuizOptions(queue[0], queue[0].track, Date.now() + 41, save.lang);
  return { queue, opts, isFallback };
}

function pickUniqueCtx(recentIds: string[], word: VocabWord): ContextPair {
  const ctx = getWordContextPair(word, true, { excludeTemplateIds: new Set(recentIds) });
  if (ctx.templateId) {
    recentIds.push(ctx.templateId);
    if (recentIds.length > 8) recentIds.splice(0, recentIds.length - 8);
  }
  return ctx;
}

export function createTrainerState(
  save: SaveState,
  tab: TrainerTab = 'cloze',
  track: 'ALL' | 'MINE' | VocabTrack = 'ALL',
): TrainerState {
  const recentTemplateIds: string[] = [];
  const c = makeClozeQuestion(save, track);
  const sp = makeSprintSession(save, track);
  const ms = makeMistakeSession(save);
  const art = makeArticleQuestion(save, track);
  return {
    tab,
    track,
    recentTemplateIds,
    clozeWord: c.word,
    clozeOptions: c.options,
    clozeChosenId: null,
    clozeStreak: 0,
    clozeCtx: pickUniqueCtx(recentTemplateIds, c.word),
    sprintQueue: sp.queue,
    sprintIndex: 0,
    sprintOptions: sp.opts,
    sprintChosen: null,
    sprintCorrect: 0,
    sprintDone: false,
    sprintCtx: pickUniqueCtx(recentTemplateIds, sp.queue[0]),
    mistakeQueue: ms.queue,
    mistakeIndex: 0,
    mistakeOptions: ms.opts,
    mistakeChosen: null,
    mistakeCorrect: 0,
    mistakeDone: false,
    mistakeIsFallback: ms.isFallback,
    mistakeCtx: pickUniqueCtx(recentTemplateIds, ms.queue[0]),
    articleWord: art.word,
    articleExpected: art.expected,
    articleChosen: null,
    articleStreak: 0,
    articleCtx: pickUniqueCtx(recentTemplateIds, art.word),
  };
}

export function renderTrainerScreen(
  container: HTMLElement,
  save: SaveState,
  state: TrainerState,
  callbacks: { onBack: () => void; onRerender: () => void },
): void {
  const langMeta = LANG_META[save.lang];
  const langAllWords = getAllWordsForLang(save.lang);
  const expertOpen = isExpertUnlocked(save);
  const dictCount = Object.keys(save.dictionary).length;
  const dueCount = getDueReviewWords(save).length;
  const trackOpts: Array<'ALL' | 'MINE' | VocabTrack> = [
    'ALL',
    ...(dictCount >= 4 ? (['MINE'] as const) : []),
    ...ALL_TRACKS.filter((tk) => tk !== 'EXPERT' || expertOpen),
  ];

  let bodyHtml = '';
  if (state.tab === 'cloze') {
    const answered = state.clozeChosenId !== null;
    const ctxPair = answered ? fillContextPair(state.clozeCtx, state.clozeWord) : state.clozeCtx;
    bodyHtml = `
      <div class="brass-panel trainer-card">
        <div class="paper-top-meta" style="color:var(--text-muted);">
          <span>${TRACK_META[state.clozeWord.track].label}${state.clozeWord.article ? ` · ${state.clozeWord.article}` : ''}</span>
          <span>Серія: 🔥 ${state.clozeStreak} · Усього вірно: ${save.trainerCorrect}</span>
        </div>
        <div class="quiz-word-box">
          <div style="font-size:12px;color:var(--ink-muted);margin-bottom:5px;">Переклад: <strong>${state.clozeWord.ua}</strong></div>
          <div class="trainer-sentence">${langMeta.flag} ${ctxPair.en}</div>
          <div class="context-sentence-ua">🇺🇦 ${ctxPair.ua}</div>
        </div>
        <div class="quiz-options">
          ${state.clozeOptions
            .map((opt, idx) => {
              const cls = ['quiz-option'];
              if (answered) {
                if (opt.id === state.clozeWord.id) cls.push('correct');
                else if (opt.id === state.clozeChosenId) cls.push('wrong');
              }
              return `<button id="tr-cloze-${idx}" class="${cls.join(' ')}" data-cid="${opt.id}" ${answered ? 'disabled' : ''}><strong>${formatWordWithArticle(opt)}</strong>${answered ? ` <span style="opacity:.75;font-size:12px;">— ${opt.ua}</span>` : ''}</button>`;
            })
            .join('')}
        </div>
        ${answered ? `<button id="tr-cloze-next" class="brass-btn">Наступне речення →</button>` : ''}
      </div>
    `;
  } else if (state.tab === 'mistakes') {
    if (state.mistakeDone) {
      const bonus = state.mistakeCorrect * 8 + (state.mistakeCorrect === state.mistakeQueue.length ? 25 : 0);
      bodyHtml = `
        <div class="brass-panel trainer-card" style="text-align:center;">
          <h2 class="modal-title">Сесію повторення завершено!</h2>
          <div class="victory-stats">
            <div class="victory-stat"><strong>${state.mistakeCorrect}/${state.mistakeQueue.length}</strong><span>Вірно</span></div>
            <div class="victory-stat"><strong>+15 XP</strong><span>Щоденний прогрес</span></div>
            <div class="victory-stat"><strong>+${bonus} 💎</strong><span>Нагорода</span></div>
          </div>
          <div class="modal-actions-row">
            <button id="tr-ms-again" class="brass-btn">↻ Ще повторити</button>
            <button id="tr-ms-home" class="secondary-btn">До меню</button>
          </div>
        </div>
      `;
    } else {
      const cur = state.mistakeQueue[state.mistakeIndex];
      const answered = state.mistakeChosen !== null;
      const ctxPair = answered ? fillContextPair(state.mistakeCtx, cur) : state.mistakeCtx;
      const entry = save.dictionary[cur.id];
      const srsInfo = entry ? formatNextReviewShort(entry) : 'Нове слово';
      const pct = Math.round(((state.mistakeIndex + (answered ? 1 : 0)) / state.mistakeQueue.length) * 100);
      bodyHtml = `
        <div class="brass-panel trainer-card">
          ${state.mistakeIsFallback ? `<div style="font-size:11.5px;color:var(--text-muted);text-align:center;">Помилок поки немає — тренуємо добірку ${langMeta.flag} для закріплення!</div>` : ''}
          <div class="paper-top-meta" style="color:var(--text-muted);">
            <span>Повторення ${state.mistakeIndex + 1}/${state.mistakeQueue.length}</span>
            <span>🔁 ${srsInfo}</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          <div class="quiz-word-box">
            <strong>${formatWordWithArticle(cur)}</strong>
            <div class="context-sentence">${langMeta.flag} ${ctxPair.en}</div>
            <div class="context-sentence-ua">🇺🇦 ${ctxPair.ua}</div>
          </div>
          <div class="quiz-options">
            ${state.mistakeOptions
              .map((opt, idx) => {
                const cls = ['quiz-option'];
                if (answered) {
                  if (opt === cur.ua) cls.push('correct');
                  else if (opt === state.mistakeChosen) cls.push('wrong');
                }
                return `<button id="tr-ms-${idx}" class="${cls.join(' ')}" data-mi="${idx}" ${answered ? 'disabled' : ''}>${opt}</button>`;
              })
              .join('')}
          </div>
          ${answered ? `<button id="tr-ms-next" class="brass-btn">${state.mistakeIndex + 1 < state.mistakeQueue.length ? 'Далі →' : 'Завершити повторення'}</button>` : ''}
        </div>
      `;
    }
  } else if (state.tab === 'articles') {
    const choices = ARTICLE_CHOICES_BY_LANG[save.lang];
    const answered = state.articleChosen !== null;
    const isCorrect = answered && state.articleChosen === state.articleExpected;
    const ctxPair = fillContextPair(state.articleCtx, state.articleWord);
    const gridCls = choices.length === 3 ? 'article-choices-grid cols-3' : 'article-choices-grid';
    bodyHtml = `
      <div class="brass-panel trainer-card">
        <div class="paper-top-meta" style="color:var(--text-muted);">
          <span>${TRACK_META[state.articleWord.track].label} · ${langMeta.label}</span>
          <span>Серія: 🔥 ${state.articleStreak} · Вірно: ${save.articleCorrect}</span>
        </div>
        <div class="quiz-word-box" style="text-align:center;">
          <div style="font-size:12px;color:var(--ink-muted);margin-bottom:4px;">Обери правильний артикль / рід:</div>
          <div style="font-size:26px;font-weight:800;letter-spacing:0.04em;">
            <span style="color:var(--brass-bright);margin-right:6px;">${answered ? state.articleExpected : '___'}</span>${state.articleWord.en}
          </div>
          <div style="font-size:14px;margin-top:4px;color:var(--ink-muted);">🇺🇦 ${state.articleWord.ua}</div>
        </div>
        <div class="${gridCls}">
          ${choices
            .map((ch, idx) => {
              const cls = ['quiz-option', 'article-choice-btn'];
              if (answered) {
                if (ch === state.articleExpected) cls.push('correct');
                else if (ch === state.articleChosen) cls.push('wrong');
              }
              return `<button id="tr-art-${idx}" class="${cls.join(' ')}" data-art="${ch}" ${answered ? 'disabled' : ''}>${ch}</button>`;
            })
            .join('')}
        </div>
        ${answered ? `
          <div class="grammar-tip-box">
            <strong>${isCorrect ? '✓ Правильно! +6 💎 · +3 XP' : `✕ Правильна відповідь: «${state.articleExpected}»`}</strong>
            <div style="margin-top:4px;">💡 ${ARTICLE_TIP_BY_LANG[save.lang]}</div>
            <div class="context-sentence" style="margin-top:6px;">${langMeta.flag} ${ctxPair.en}</div>
            <div class="context-sentence-ua">🇺🇦 ${ctxPair.ua}</div>
          </div>
          <button id="tr-art-next" class="brass-btn">Наступне слово →</button>
        ` : ''}
      </div>
    `;
  } else if (state.sprintDone) {
    const bonus = state.sprintCorrect * 6 + (state.sprintCorrect === state.sprintQueue.length ? 30 : 0);
    bodyHtml = `
      <div class="brass-panel trainer-card" style="text-align:center;">
        <h2 class="modal-title">Експрес-тест завершено!</h2>
        <div class="victory-stats">
          <div class="victory-stat"><strong>${state.sprintCorrect}/${state.sprintQueue.length}</strong><span>Вірно</span></div>
          <div class="victory-stat"><strong>${Math.round((state.sprintCorrect / state.sprintQueue.length) * 100)}%</strong><span>Точність</span></div>
          <div class="victory-stat"><strong>+${bonus} 💎</strong><span>Нагорода</span></div>
        </div>
        <div class="modal-actions-row">
          <button id="tr-sprint-again" class="brass-btn">↻ Новий тест</button>
          <button id="tr-sprint-home" class="secondary-btn">До меню</button>
        </div>
      </div>
    `;
  } else {
    const cur = state.sprintQueue[state.sprintIndex];
    const answered = state.sprintChosen !== null;
    const ctxPair = answered ? fillContextPair(state.sprintCtx, cur) : state.sprintCtx;
    const pct = Math.round(((state.sprintIndex + (answered ? 1 : 0)) / state.sprintQueue.length) * 100);
    bodyHtml = `
      <div class="brass-panel trainer-card">
        <div class="paper-top-meta" style="color:var(--text-muted);">
          <span>Питання ${state.sprintIndex + 1}/${state.sprintQueue.length}</span>
          <span>Вірно: ${state.sprintCorrect}</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="quiz-word-box">
          <strong>${formatWordWithArticle(cur)}</strong>
          <div class="context-sentence">${langMeta.flag} ${ctxPair.en}</div>
          <div class="context-sentence-ua">🇺🇦 ${ctxPair.ua}</div>
        </div>
        <div class="quiz-options">
          ${state.sprintOptions
            .map((opt, idx) => {
              const cls = ['quiz-option'];
              if (answered) {
                if (opt === cur.ua) cls.push('correct');
                else if (opt === state.sprintChosen) cls.push('wrong');
              }
              return `<button id="tr-sp-${idx}" class="${cls.join(' ')}" data-si="${idx}" ${answered ? 'disabled' : ''}>${opt}</button>`;
            })
            .join('')}
        </div>
        ${answered ? `<button id="tr-sp-next" class="brass-btn">${state.sprintIndex + 1 < state.sprintQueue.length ? 'Далі →' : 'Завершити тест'}</button>` : ''}
      </div>
    `;
  }

  container.innerHTML = `
    <div class="screen-header">
      <button id="btn-trainer-back" class="icon-btn" title="До меню">${ICONS.back}</button>
      <h1 class="screen-title">Тренажер ${langMeta.flag}</h1>
      <span class="gear-badge ruby-badge">${ICONS.ruby}<span>${save.gears}</span></span>
    </div>

    <div class="tab-toggle trainer-tabs-4">
      <button id="tr-tab-cloze" class="tab-btn ${state.tab === 'cloze' ? 'active' : ''}">Речення</button>
      <button id="tr-tab-sprint" class="tab-btn ${state.tab === 'sprint' ? 'active' : ''}">Тест (10)</button>
      <button id="tr-tab-mistakes" class="tab-btn ${state.tab === 'mistakes' ? 'active' : ''}">🔁 SRS${dueCount > 0 ? ` (${dueCount})` : ''}</button>
      <button id="tr-tab-articles" class="tab-btn ${state.tab === 'articles' ? 'active' : ''}">🏷️ Артиклі</button>
    </div>

    ${
      state.tab === 'mistakes'
        ? ''
        : `
      <div class="wordle-toolbar">
        <span style="font-size:12px;color:var(--text-muted);">Набір слів:</span>
        <select id="tr-track" class="wordle-select">
          ${trackOpts.map((tk) => `<option value="${tk}" ${state.track === tk ? 'selected' : ''}>${tk === 'ALL' ? `Усі (${langAllWords.length})` : tk === 'MINE' ? `Мій словник (${dictCount})` : TRACK_META[tk].label}</option>`).join('')}
        </select>
      </div>
    `
    }

    ${bodyHtml}
  `;

  document.getElementById('btn-trainer-back')!.onclick = callbacks.onBack;
  document.getElementById('tr-tab-cloze')!.onclick = () => {
    state.tab = 'cloze';
    callbacks.onRerender();
  };
  document.getElementById('tr-tab-sprint')!.onclick = () => {
    state.tab = 'sprint';
    callbacks.onRerender();
  };
  document.getElementById('tr-tab-mistakes')!.onclick = () => {
    state.tab = 'mistakes';
    const ms = makeMistakeSession(save);
    state.mistakeQueue = ms.queue;
    state.mistakeIndex = 0;
    state.mistakeOptions = ms.opts;
    state.mistakeChosen = null;
    state.mistakeCorrect = 0;
    state.mistakeDone = false;
    state.mistakeIsFallback = ms.isFallback;
    callbacks.onRerender();
  };
  document.getElementById('tr-tab-articles')!.onclick = () => {
    state.tab = 'articles';
    const art = makeArticleQuestion(save, state.track);
    state.articleWord = art.word;
    state.articleExpected = art.expected;
    state.articleChosen = null;
    callbacks.onRerender();
  };

  document.getElementById('tr-track')?.addEventListener('change', (ev) => {
    const val = (ev.target as HTMLSelectElement).value as 'ALL' | 'MINE' | VocabTrack;
    state.track = val;
    const c = makeClozeQuestion(save, val);
    state.clozeWord = c.word;
    state.clozeOptions = c.options;
    state.clozeChosenId = null;
    const sp = makeSprintSession(save, val);
    state.sprintQueue = sp.queue;
    state.sprintIndex = 0;
    state.sprintOptions = sp.opts;
    state.sprintChosen = null;
    state.sprintCorrect = 0;
    state.sprintDone = false;
    const art = makeArticleQuestion(save, val);
    state.articleWord = art.word;
    state.articleExpected = art.expected;
    state.articleChosen = null;
    callbacks.onRerender();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-art]').forEach((b) => {
    b.onclick = () => {
      if (state.articleChosen !== null) return;
      state.articleChosen = b.dataset.art!;
      const ok = state.articleChosen === state.articleExpected;
      if (ok) {
        state.articleStreak += 1;
        save.articleCorrect += 1;
        save.gears += 6;
        recordWordReview(save, state.articleWord, 2);
        recordLearningActivity(save, 3);
        recordQuestEvent(save, { quizCorrect: 1, wordsCollected: 1 });
        persistSave(save);
        sfx.playQuizFeedback(true);
        haptics.light();
      } else {
        state.articleStreak = 0;
        recordWordReview(save, state.articleWord, 0);
        persistSave(save);
        sfx.playQuizFeedback(false);
        haptics.blocked();
      }
      callbacks.onRerender();
    };
  });

  document.getElementById('tr-art-next')?.addEventListener('click', () => {
    const art = makeArticleQuestion(save, state.track);
    state.articleWord = art.word;
    state.articleExpected = art.expected;
    state.articleChosen = null;
    state.articleCtx = pickUniqueCtx(state.recentTemplateIds, art.word);
    callbacks.onRerender();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-cid]').forEach((b) => {
    b.onclick = () => {
      if (state.clozeChosenId !== null) return;
      state.clozeChosenId = b.dataset.cid!;
      const ok = state.clozeChosenId === state.clozeWord.id;
      if (ok) {
        state.clozeStreak += 1;
        save.trainerCorrect += 1;
        save.trainerBestStreak = Math.max(save.trainerBestStreak, state.clozeStreak);
        save.gears += 8;
        recordWordReview(save, state.clozeWord, 2);
        recordLearningActivity(save, 3);
        recordQuestEvent(save, { quizCorrect: 1, wordsCollected: 1 });
        persistSave(save);
        sfx.playQuizFeedback(true);
        haptics.light();
      } else {
        state.clozeStreak = 0;
        recordWordReview(save, state.clozeWord, 0);
        persistSave(save);
        sfx.playQuizFeedback(false);
        haptics.blocked();
      }
      callbacks.onRerender();
    };
  });

  document.getElementById('tr-cloze-next')?.addEventListener('click', () => {
    const c = makeClozeQuestion(save, state.track);
    state.clozeWord = c.word;
    state.clozeOptions = c.options;
    state.clozeChosenId = null;
    state.clozeCtx = pickUniqueCtx(state.recentTemplateIds, c.word);
    callbacks.onRerender();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-si]').forEach((b) => {
    b.onclick = () => {
      if (state.sprintChosen !== null) return;
      const cur = state.sprintQueue[state.sprintIndex];
      state.sprintChosen = state.sprintOptions[Number(b.dataset.si)];
      const ok = state.sprintChosen === cur.ua;
      if (ok) {
        state.sprintCorrect += 1;
        save.trainerCorrect += 1;
        recordWordReview(save, cur, 2);
        recordQuestEvent(save, { quizCorrect: 1, wordsCollected: 1 });
        sfx.playQuizFeedback(true);
        haptics.light();
      } else {
        recordWordReview(save, cur, 0);
        sfx.playQuizFeedback(false);
        haptics.blocked();
      }
      persistSave(save);
      callbacks.onRerender();
    };
  });

  document.getElementById('tr-sp-next')?.addEventListener('click', () => {
    if (state.sprintIndex + 1 < state.sprintQueue.length) {
      state.sprintIndex += 1;
      state.sprintChosen = null;
      const nextWord = state.sprintQueue[state.sprintIndex];
      state.sprintOptions = getQuizOptions(
        nextWord,
        nextWord.track,
        Date.now() + state.sprintIndex * 31,
        save.lang,
      );
      state.sprintCtx = pickUniqueCtx(state.recentTemplateIds, nextWord);
    } else {
      state.sprintDone = true;
      const bonus = state.sprintCorrect * 6 + (state.sprintCorrect === state.sprintQueue.length ? 30 : 0);
      save.gears += bonus;
      recordLearningActivity(save, 15);
      persistSave(save);
      sfx.playWordVictoryChord();
      haptics.victory();
    }
    callbacks.onRerender();
  });

  document.getElementById('tr-sprint-again')?.addEventListener('click', () => {
    const sp = makeSprintSession(save, state.track);
    state.sprintQueue = sp.queue;
    state.sprintIndex = 0;
    state.sprintOptions = sp.opts;
    state.sprintChosen = null;
    state.sprintCorrect = 0;
    state.sprintDone = false;
    state.sprintCtx = pickUniqueCtx(state.recentTemplateIds, sp.queue[0]);
    callbacks.onRerender();
  });
  document.getElementById('tr-sprint-home')?.addEventListener('click', callbacks.onBack);

  container.querySelectorAll<HTMLButtonElement>('[data-mi]').forEach((b) => {
    b.onclick = () => {
      if (state.mistakeChosen !== null) return;
      const cur = state.mistakeQueue[state.mistakeIndex];
      state.mistakeChosen = state.mistakeOptions[Number(b.dataset.mi)];
      const ok = state.mistakeChosen === cur.ua;
      if (ok) {
        state.mistakeCorrect += 1;
        save.trainerCorrect += 1;
        recordWordReview(save, cur, 3);
        recordQuestEvent(save, { quizCorrect: 1, wordsCollected: 1 });
        sfx.playQuizFeedback(true);
        haptics.light();
      } else {
        recordWordReview(save, cur, 0);
        sfx.playQuizFeedback(false);
        haptics.blocked();
      }
      persistSave(save);
      callbacks.onRerender();
    };
  });

  document.getElementById('tr-ms-next')?.addEventListener('click', () => {
    if (state.mistakeIndex + 1 < state.mistakeQueue.length) {
      state.mistakeIndex += 1;
      state.mistakeChosen = null;
      const nextWord = state.mistakeQueue[state.mistakeIndex];
      state.mistakeOptions = getQuizOptions(
        nextWord,
        nextWord.track,
        Date.now() + state.mistakeIndex * 47,
        save.lang,
      );
      state.mistakeCtx = pickUniqueCtx(state.recentTemplateIds, nextWord);
    } else {
      state.mistakeDone = true;
      const bonus = state.mistakeCorrect * 8 + (state.mistakeCorrect === state.mistakeQueue.length ? 25 : 0);
      save.gears += bonus;
      save.reviewsCompleted += 1;
      recordLearningActivity(save, 15);
      persistSave(save);
      sfx.playWordVictoryChord();
      haptics.victory();
    }
    callbacks.onRerender();
  });

  document.getElementById('tr-ms-again')?.addEventListener('click', () => {
    const ms = makeMistakeSession(save);
    state.mistakeQueue = ms.queue;
    state.mistakeIndex = 0;
    state.mistakeOptions = ms.opts;
    state.mistakeChosen = null;
    state.mistakeCorrect = 0;
    state.mistakeDone = false;
    state.mistakeIsFallback = ms.isFallback;
    state.mistakeCtx = pickUniqueCtx(state.recentTemplateIds, ms.queue[0]);
    callbacks.onRerender();
  });
  document.getElementById('tr-ms-home')?.addEventListener('click', callbacks.onBack);
}
