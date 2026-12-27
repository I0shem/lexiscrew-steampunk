import { getWordContextPair, hasCuratedContext } from './contextSentences';
import { getVocabularyForLang, getQuizOptions, shuffleInPlace } from './vocabulary';
import {
  ALL_CEFR_LEVELS,
  type CefrLevel,
  type DifficultyId,
  type TargetLang,
  type VocabWord,
} from './types';

export type CefrQuestionKind = 'target_to_ua' | 'cloze_to_target';

export interface CefrQuestion {
  index: number;
  level: CefrLevel;
  kind: CefrQuestionKind;
  word: VocabWord;
  prompt: string;
  subHint: string;
  options: Array<{ label: string; isCorrect: boolean }>;
  weight: number;
}

export interface CefrSession {
  lang: TargetLang;
  questions: CefrQuestion[];
  currentIndex: number;
  selectedOptionIndex: number | null;
  correctCount: number;
  weightedScore: number;
  maxScore: number;
  answers: Array<{ word: VocabWord; correct: boolean; level: CefrLevel }>;
  finished: boolean;
  resultLevel: CefrLevel;
  resultScorePct: number;
  recommendedDifficulty: DifficultyId;
  recommendedTrack: CefrLevel;
  bonusAwardedGears: number;
}

const CEFR_WEIGHTS: Record<CefrLevel, number> = {
  A1: 1,
  A2: 1.5,
  B1: 2,
  B2: 2.5,
  C1: 3,
};

export const CEFR_META: Record<
  CefrLevel,
  { title: string; badge: string; desc: string }
> = {
  A1: { title: 'Початковий', badge: 'A1', desc: 'Базові побутові слова та перші фрази' },
  A2: { title: 'Елементарний', badge: 'A2', desc: 'Впевнена щоденна лексика для подорожей і дому' },
  B1: { title: 'Середній', badge: 'B1', desc: 'Робота, культура, абстрактні поняття й дієслова' },
  B2: { title: 'Вище середнього', badge: 'B2', desc: 'Аналітична лексика, аргументація й точні терміни' },
  C1: { title: 'Просунутий', badge: 'C1', desc: 'Академічні та рідкісні слова, тонкі нюанси значення' },
};

export const CEFR_CALIBRATION_BONUS_GEARS = 45;
export const CEFR_COMPLETION_XP = 20;

export function scoreToCefrResult(weightedScore: number): {
  level: CefrLevel;
  difficulty: DifficultyId;
} {
  if (weightedScore < 5) return { level: 'A1', difficulty: 'easy' };
  if (weightedScore < 9) return { level: 'A2', difficulty: 'normal' };
  if (weightedScore < 13.5) return { level: 'B1', difficulty: 'normal' };
  if (weightedScore < 17.5) return { level: 'B2', difficulty: 'normal' };
  return { level: 'C1', difficulty: 'hard' };
}

function makeTargetOptions(
  target: VocabWord,
  pool: VocabWord[],
  rng: () => number,
): Array<{ label: string; isCorrect: boolean }> {
  const distractors: VocabWord[] = [];
  const seen = new Set<string>([target.en.toUpperCase()]);
  const copy = [...pool];
  shuffleInPlace(copy, rng);
  for (const w of copy) {
    if (distractors.length >= 3) break;
    const key = w.en.toUpperCase();
    if (!seen.has(key)) {
      seen.add(key);
      distractors.push(w);
    }
  }
  const items = [
    { label: target.en, isCorrect: true },
    ...distractors.map((w) => ({ label: w.en, isCorrect: false })),
  ];
  shuffleInPlace(items, rng);
  return items;
}

export function createCefrSession(lang: TargetLang): CefrSession {
  const byTrack = getVocabularyForLang(lang);
  const allWords = Object.values(byTrack).flat();
  const rng = () => Math.random();
  const questions: CefrQuestion[] = [];
  let qIdx = 0;

  const usedTemplateIds = new Set<string>();

  for (const level of ALL_CEFR_LEVELS) {
    const pool = [...(byTrack[level] ?? [])];
    shuffleInPlace(pool, rng);
    const chosen: VocabWord[] = [];
    const first = pool[0];
    if (first) chosen.push(first);
    const secondCurated = pool.slice(1).find((w) => hasCuratedContext(w));
    const second = secondCurated ?? pool[1];
    if (second) chosen.push(second);
    const targetPool = pool.length >= 6 ? pool : allWords;

    for (let j = 0; j < chosen.length; j++) {
      const word = chosen[j];
      const kind: CefrQuestionKind = qIdx % 2 === 0 ? 'target_to_ua' : 'cloze_to_target';
      const weight = CEFR_WEIGHTS[level];

      if (kind === 'target_to_ua') {
        const uaLabels = getQuizOptions(word, level, Date.now() + qIdx * 97 + Math.floor(Math.random() * 999), lang);
        questions.push({
          index: qIdx,
          level,
          kind,
          word,
          prompt: word.article ? `${word.article} ${word.en}` : word.en,
          subHint: `Рівень ${level} · обери український переклад`,
          options: uaLabels.map((label) => ({ label, isCorrect: label === word.ua })),
          weight,
        });
      } else {
        const ctx = getWordContextPair(word, true, { excludeTemplateIds: usedTemplateIds });
        if (ctx.templateId) usedTemplateIds.add(ctx.templateId);
        const targetOpts = makeTargetOptions(word, targetPool, rng);
        questions.push({
          index: qIdx,
          level,
          kind,
          word,
          prompt: ctx.en,
          subHint: `Рівень ${level} · заповни пропуск (${word.ua})`,
          options: targetOpts,
          weight,
        });
      }
      qIdx += 1;
    }
  }

  const maxScore = questions.reduce((sum, q) => sum + q.weight, 0);
  return {
    lang,
    questions,
    currentIndex: 0,
    selectedOptionIndex: null,
    correctCount: 0,
    weightedScore: 0,
    maxScore,
    answers: [],
    finished: false,
    resultLevel: 'A1',
    resultScorePct: 0,
    recommendedDifficulty: 'easy',
    recommendedTrack: 'A1',
    bonusAwardedGears: 0,
  };
}
