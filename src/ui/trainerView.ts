import { getWordContextPair } from '../data/contextSentences';
import { isExpertUnlocked } from '../data/progression';
import { persistSave, upsertDictionaryWord } from '../data/storage';
import { ALL_TRACKS, TRACK_META, type SaveState, type VocabTrack, type VocabWord } from '../data/types';
import { ALL_WORDS, VOCABULARY, createRng, getQuizOptions, shuffleInPlace } from '../data/vocabulary';
import { sfx } from '../audio/sfx';
import { haptics } from '../audio/haptics';
import { ICONS } from './icons';

export interface TrainerState {
  tab: 'cloze' | 'sprint';
  track: 'ALL' | 'MINE' | VocabTrack;
  // Cloze
  clozeWord: VocabWord;
  clozeOptions: VocabWord[];
  clozeChosenId: string | null;
  clozeStreak: number;
  // Sprint (10-word quiz)
  sprintQueue: VocabWord[];
  sprintIndex: number;
  sprintOptions: string[];
  sprintChosen: string | null;
  sprintCorrect: number;
  sprintDone: boolean;
}

function getPool(save: SaveState, track: 'ALL' | 'MINE' | VocabTrack): VocabWord[] {
  if (track === 'MINE') {
    const entries = Object.values(save.dictionary)
      .sort((a, b) => a.mastery - b.mastery || a.lastSeenAt - b.lastSeenAt)
      .map((e) => ({ id: e.wordId, en: e.en, ua: e.ua, track: e.track }));
    if (entries.length >= 4) return entries;
  }
  if (track !== 'ALL' && track !== 'MINE') {
    return [...VOCABULARY[track]];
  }
  return [...ALL_WORDS];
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
    const extra = [...ALL_WORDS];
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
  const opts = getQuizOptions(queue[0], queue[0].track, Date.now() + 19);
  return { queue, opts };
}

export function createTrainerState(
  save: SaveState,
  tab: 'cloze' | 'sprint' = 'cloze',
  track: 'ALL' | 'MINE' | VocabTrack = 'ALL',
): TrainerState {
  const c = makeClozeQuestion(save, track);
  const sp = makeSprintSession(save, track);
  return {
    tab,
    track,
    clozeWord: c.word,
    clozeOptions: c.options,
    clozeChosenId: null,
    clozeStreak: 0,
    sprintQueue: sp.queue,
    sprintIndex: 0,
    sprintOptions: sp.opts,
    sprintChosen: null,
    sprintCorrect: 0,
    sprintDone: false,
  };
}

export function renderTrainerScreen(
  container: HTMLElement,
  save: SaveState,
  state: TrainerState,
  callbacks: { onBack: () => void; onRerender: () => void },
): void {
  const expertOpen = isExpertUnlocked(save);
  const dictCount = Object.keys(save.dictionary).length;
  const trackOpts: Array<'ALL' | 'MINE' | VocabTrack> = [
    'ALL',
    ...(dictCount >= 4 ? (['MINE'] as const) : []),
    ...ALL_TRACKS.filter((tk) => tk !== 'EXPERT' || expertOpen),
  ];

  let bodyHtml = '';
  if (state.tab === 'cloze') {
    const answered = state.clozeChosenId !== null;
    const ctxPair = getWordContextPair(state.clozeWord, !answered);
    bodyHtml = `
      <div class="brass-panel trainer-card">
        <div class="paper-top-meta" style="color:var(--text-muted);">
          <span>${TRACK_META[state.clozeWord.track].label}</span>
          <span>Серія: 🔥 ${state.clozeStreak} · Усього вірно: ${save.trainerCorrect}</span>
        </div>
        <div class="quiz-word-box">
          <div style="font-size:12px;color:var(--ink-muted);margin-bottom:5px;">Переклад: <strong>${state.clozeWord.ua}</strong></div>
          <div class="trainer-sentence">🇬🇧 ${ctxPair.en}</div>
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
              return `<button id="tr-cloze-${idx}" class="${cls.join(' ')}" data-cid="${opt.id}" ${answered ? 'disabled' : ''}><strong>${opt.en}</strong>${answered ? ` <span style="opacity:.75;font-size:12px;">— ${opt.ua}</span>` : ''}</button>`;
            })
            .join('')}
        </div>
        ${answered ? `<button id="tr-cloze-next" class="brass-btn">Наступне речення →</button>` : ''}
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
          <div class="victory-stat"><strong>+${bonus} ⚙</strong><span>Нагорода</span></div>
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
    const ctxPair = getWordContextPair(cur, !answered);
    const pct = Math.round(((state.sprintIndex + (answered ? 1 : 0)) / state.sprintQueue.length) * 100);
    bodyHtml = `
      <div class="brass-panel trainer-card">
        <div class="paper-top-meta" style="color:var(--text-muted);">
          <span>Питання ${state.sprintIndex + 1}/${state.sprintQueue.length}</span>
          <span>Вірно: ${state.sprintCorrect}</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="quiz-word-box">
          <strong>${cur.en}</strong>
          <div class="context-sentence">🇬🇧 ${ctxPair.en}</div>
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
      <h1 class="screen-title">Тренажер слів</h1>
      <span class="gear-badge">${ICONS.gear}<span>${save.gears}</span></span>
    </div>

    <div class="tab-toggle">
      <button id="tr-tab-cloze" class="tab-btn ${state.tab === 'cloze' ? 'active' : ''}">Встав у речення</button>
      <button id="tr-tab-sprint" class="tab-btn ${state.tab === 'sprint' ? 'active' : ''}">Експрес-тест (10)</button>
    </div>

    <div class="wordle-toolbar">
      <span style="font-size:12px;color:var(--text-muted);">Набір слів:</span>
      <select id="tr-track" class="wordle-select">
        ${trackOpts.map((tk) => `<option value="${tk}" ${state.track === tk ? 'selected' : ''}>${tk === 'ALL' ? `Усі (${ALL_WORDS.length})` : tk === 'MINE' ? `Мій словник (${dictCount})` : TRACK_META[tk].label}</option>`).join('')}
      </select>
    </div>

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
  (document.getElementById('tr-track') as HTMLSelectElement).onchange = (ev) => {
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
    callbacks.onRerender();
  };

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
        upsertDictionaryWord(save, state.clozeWord, 1, true);
        persistSave(save);
        sfx.playQuizFeedback(true);
        haptics.light();
      } else {
        state.clozeStreak = 0;
        upsertDictionaryWord(save, state.clozeWord, 0, false);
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
        upsertDictionaryWord(save, cur, 1, true);
        sfx.playQuizFeedback(true);
        haptics.light();
      } else {
        upsertDictionaryWord(save, cur, 0, false);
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
      state.sprintOptions = getQuizOptions(state.sprintQueue[state.sprintIndex], state.sprintQueue[state.sprintIndex].track, Date.now() + state.sprintIndex * 31);
    } else {
      state.sprintDone = true;
      const bonus = state.sprintCorrect * 6 + (state.sprintCorrect === state.sprintQueue.length ? 30 : 0);
      save.gears += bonus;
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
    callbacks.onRerender();
  });
  document.getElementById('tr-sprint-home')?.addEventListener('click', callbacks.onBack);
}
