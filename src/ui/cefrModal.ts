import {
  CEFR_CALIBRATION_BONUS_GEARS,
  CEFR_COMPLETION_XP,
  CEFR_META,
  scoreToCefrResult,
  type CefrSession,
} from '../data/cefrTest';
import { recordQuestEvent } from '../data/quests';
import { recordLearningActivity } from '../data/retention';
import { recordWordReview } from '../data/srs';
import { persistSave } from '../data/storage';
import { DIFFICULTY_META, LANG_META, type SaveState } from '../data/types';
import { sfx } from '../audio/sfx';
import { haptics } from '../audio/haptics';

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderCefrModal(
  container: HTMLElement,
  save: SaveState,
  session: CefrSession,
  callbacks: {
    onClose: () => void;
    onApplyRecommended: (track: CefrSession['recommendedTrack'], difficulty: CefrSession['recommendedDifficulty']) => void;
    onRerender: () => void;
    onSaveChanged: () => void;
  },
): void {
  const langMeta = LANG_META[session.lang];

  if (session.finished) {
    const meta = CEFR_META[session.resultLevel];
    const diffMeta = DIFFICULTY_META[session.recommendedDifficulty];
    container.innerHTML = `
      <div id="modal-cefr" class="modal-backdrop">
        <div class="modal-card" style="max-width:440px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <h2 class="modal-title" style="text-align:left;font-size:19px;">🧭 Результат тесту CEFR</h2>
            <button id="cefr-close-x" class="icon-btn" title="Закрити">✕</button>
          </div>
          <div class="cefr-result-hero">
            <div class="cefr-stamp-badge">🎓 ${meta.badge}</div>
            <strong>${langMeta.flag} ${langMeta.label} · ${meta.title}</strong>
            <p>${meta.desc}</p>
            <div class="cefr-result-stats">
              <span>✅ ${session.correctCount}/${session.questions.length} відповідей</span>
              <span>📊 ${session.resultScorePct}% зважений бал</span>
              <span>⚡ +${CEFR_COMPLETION_XP} XP</span>
              ${session.bonusAwardedGears > 0 ? `<span>🎁 +${session.bonusAwardedGears} 💎 (калібрування)</span>` : ''}
            </div>
          </div>
          <div class="brass-panel" style="padding:10px 12px;margin-top:10px;border-color:var(--brass-bright);">
            <div style="font-size:12px;color:var(--text-muted);">Рекомендоване налаштування:</div>
            <div style="font-weight:800;font-size:14px;margin-top:2px;color:var(--brass-bright);">
              Набір слів ${session.recommendedTrack} · Складність ${diffMeta.label}
            </div>
          </div>
          <div class="modal-actions-row" style="margin-top:12px;">
            <button id="cefr-apply-rec" class="brass-btn" style="flex:1;">Застосувати</button>
            <button id="cefr-close" class="secondary-btn">Готово</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById('cefr-close-x')!.onclick = callbacks.onClose;
    document.getElementById('cefr-close')!.onclick = callbacks.onClose;
    document.getElementById('cefr-apply-rec')!.onclick = () => {
      sfx.playQuizFeedback(true);
      haptics.medium();
      callbacks.onApplyRecommended(session.recommendedTrack, session.recommendedDifficulty);
    };
    return;
  }

  const q = session.questions[session.currentIndex];
  const pct = Math.round((session.currentIndex / session.questions.length) * 100);
  const answered = session.selectedOptionIndex !== null;

  container.innerHTML = `
    <div id="modal-cefr" class="modal-backdrop">
      <div class="modal-card" style="max-width:460px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <h2 class="modal-title" style="text-align:left;font-size:18px;">🧭 Тест CEFR · ${langMeta.flag} ${langMeta.shortCode}</h2>
          <button id="cefr-close" class="icon-btn" title="Закрити">✕</button>
        </div>

        <div class="xp-goal-strip" style="margin:6px 0 10px;">
          <span class="xp-goal-label">${session.currentIndex + 1}/${session.questions.length}</span>
          <div class="xp-bar-track"><div class="xp-bar-fill" style="width:${pct}%"></div></div>
          <span class="xp-goal-pct">${q.level}</span>
        </div>

        <div class="brass-panel cefr-question-card">
          <div class="cefr-q-sub">${esc(q.subHint)}</div>
          <div class="cefr-q-prompt">${esc(q.prompt)}</div>
        </div>

        <div class="quiz-options" style="margin-top:10px;">
          ${q.options.map((opt, idx) => {
            let cls = 'quiz-option';
            if (answered) {
              if (opt.isCorrect) cls += ' correct';
              else if (idx === session.selectedOptionIndex) cls += ' wrong';
            }
            return `
              <button id="cefr-opt-${idx}" class="${cls}" data-cefr-opt="${idx}" ${answered ? 'disabled' : ''}>
                ${esc(opt.label)}
              </button>
            `;
          }).join('')}
        </div>

        ${answered ? `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:8px;">
            <span style="font-size:12px;font-weight:700;color:${q.options[session.selectedOptionIndex!].isCorrect ? 'var(--success)' : 'var(--danger)'};">
              ${q.options[session.selectedOptionIndex!].isCorrect
                ? `✓ Правильно! ${esc(q.word.en)} — ${esc(q.word.ua)}`
                : `✗ Правильно: ${esc(q.word.en)} — ${esc(q.word.ua)}`}
            </span>
            <button id="cefr-next" class="brass-btn" style="padding:8px 14px;font-size:13px;white-space:nowrap;">
              ${session.currentIndex + 1 >= session.questions.length ? 'Результат →' : 'Далі →'}
            </button>
          </div>
        ` : ''}
      </div>
    </div>
  `;

  document.getElementById('cefr-close')!.onclick = callbacks.onClose;

  container.querySelectorAll<HTMLButtonElement>('[data-cefr-opt]').forEach((btn) => {
    btn.onclick = () => {
      if (session.selectedOptionIndex !== null) return;
      const idx = Number(btn.dataset.cefrOpt);
      const opt = q.options[idx];
      if (!opt) return;
      session.selectedOptionIndex = idx;
      const correct = opt.isCorrect;
      if (correct) {
        session.correctCount += 1;
        session.weightedScore += q.weight;
        recordWordReview(save, q.word, 2);
        recordQuestEvent(save, { quizCorrect: 1, wordsCollected: 1 });
        sfx.playQuizFeedback(true);
        haptics.light();
      } else {
        recordWordReview(save, q.word, 0);
        sfx.playQuizFeedback(false);
        haptics.blocked();
      }
      session.answers.push({ word: q.word, correct, level: q.level });
      persistSave(save);
      callbacks.onRerender();
    };
  });

  const nextBtn = document.getElementById('cefr-next');
  if (nextBtn) {
    nextBtn.onclick = () => {
      if (session.currentIndex + 1 < session.questions.length) {
        session.currentIndex += 1;
        session.selectedOptionIndex = null;
        callbacks.onRerender();
        return;
      }

      const res = scoreToCefrResult(session.weightedScore);
      const pctScore = session.maxScore > 0 ? Math.round((session.weightedScore / session.maxScore) * 100) : 0;
      const firstCalibration = !save.cefrLevel;
      const bonus = firstCalibration ? CEFR_CALIBRATION_BONUS_GEARS : 0;

      session.resultLevel = res.level;
      session.recommendedDifficulty = res.difficulty;
      session.recommendedTrack = res.level;
      session.resultScorePct = pctScore;
      session.bonusAwardedGears = bonus;
      session.finished = true;

      save.cefrLevel = res.level;
      save.cefrScorePct = pctScore;
      if (bonus > 0) save.gears += bonus;
      recordLearningActivity(save, CEFR_COMPLETION_XP);
      persistSave(save);
      sfx.playWordVictoryChord();
      haptics.victory();
      callbacks.onSaveChanged();
      callbacks.onRerender();
    };
  }
}
