import {
  ALL_LANGS,
  LANG_META,
  type SaveState,
  type TargetLang,
} from '../data/types';
import { getAllWordsForLang } from '../data/vocabulary';
import { getTotalLearnedWordsAllLangs, persistSave } from '../data/storage';
import { getTodayXp } from '../data/retention';
import { sfx } from '../audio/sfx';
import { haptics } from '../audio/haptics';

const XP_GOALS: Array<{ value: 30 | 50 | 100; label: string; sub: string }> = [
  { value: 30, label: '30 XP', sub: 'Легка' },
  { value: 50, label: '50 XP', sub: 'Середня' },
  { value: 100, label: '100 XP', sub: 'Інтенсивна' },
];

export function renderLanguageModal(
  container: HTMLElement,
  save: SaveState,
  callbacks: {
    onClose: () => void;
    onSelectLang: (lang: TargetLang) => void;
    onRerenderModal: () => void;
    onAfterGoalChange: () => void;
    onStartCefrTest: () => void;
  },
): void {
  const learnedCounts = getTotalLearnedWordsAllLangs(save);
  const todayXp = getTodayXp(save);
  const goalPct = Math.min(100, Math.round((todayXp / save.dailyXpGoal) * 100));

  container.innerHTML = `
    <div id="modal-language" class="modal-backdrop">
      <div class="modal-card" style="max-height:92dvh;overflow-y:auto;">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <h2 class="modal-title" style="text-align:left;font-size:19px;">🌍 Паспорт мов</h2>
          <button id="lang-close" class="icon-btn" title="Закрити">✕</button>
        </div>
        <p class="modal-sub" style="text-align:left;margin-top:-4px;">
          Обери мову для вивчення. Прогрес, словник і «СловоДрук» зберігаються окремо для кожної мови. Інтерфейс завжди українською.
        </p>

        <div class="lang-grid">
          ${ALL_LANGS.map((code) => {
            const meta = LANG_META[code];
            const active = save.lang === code;
            const totalWords = getAllWordsForLang(code).length;
            const learned = learnedCounts[code];
            const prof = code === save.lang ? save : save.langProgress[code];
            const cleared = Object.values(prof.levels).filter((l) => l?.completed).length;
            const cefrBadge = prof.cefrLevel ? ` · 🎓 ${prof.cefrLevel}` : '';
            return `
              <button id="btn-lang-${code}" class="lang-grid-card ${active ? 'active' : ''}" data-lang="${code}">
                <div class="lang-card-top">
                  <span class="lang-flag">${meta.flag}</span>
                  <span class="lang-city">${meta.cityBadge}</span>
                </div>
                <strong>${meta.label}</strong>
                <small>${learned}/${totalWords} сл. · ${cleared}/50 рів.${cefrBadge}</small>
                <span class="lang-status-tag">${active ? '✓ Активна' : 'Обрати →'}</span>
              </button>
            `;
          }).join('')}
        </div>

        <button id="btn-lang-cefr-test" class="secondary-btn" style="width:100%;margin-top:8px;">
          🧭 ${save.cefrLevel ? `Перевірити рівень CEFR (зараз: ${save.cefrLevel})` : 'Пройти тест рівня CEFR (+45 ⚙)'}
        </button>

        <div class="lang-xp-box">
          <p class="section-label" style="margin:0 0 6px;">
            <span>Щоденна ціль XP</span>
            <span>⚡ ${todayXp}/${save.dailyXpGoal} XP (${goalPct}%)</span>
          </p>
          <div class="pill-row-3">
            ${XP_GOALS.map((g) => `
              <button id="btn-xp-goal-${g.value}" class="diff-chip ${save.dailyXpGoal === g.value ? 'active' : ''}" data-xp-goal="${g.value}">
                <strong>${g.label}</strong>
                <span>${g.sub}</span>
              </button>
            `).join('')}
          </div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:6px;">
            За виконання цілі дня: <strong>+25 ⚙</strong>. Усього XP: <strong>${save.totalXp}</strong>.
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('lang-close')!.onclick = callbacks.onClose;
  document.getElementById('btn-lang-cefr-test')!.onclick = callbacks.onStartCefrTest;

  container.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((btn) => {
    btn.onclick = () => {
      const code = btn.dataset.lang as TargetLang;
      sfx.playQuizFeedback(true);
      haptics.light();
      callbacks.onSelectLang(code);
    };
  });

  container.querySelectorAll<HTMLButtonElement>('[data-xp-goal]').forEach((btn) => {
    btn.onclick = () => {
      const val = Number(btn.dataset.xpGoal) as 30 | 50 | 100;
      save.dailyXpGoal = val;
      persistSave(save);
      sfx.playWordleKey();
      haptics.light();
      callbacks.onAfterGoalChange();
      callbacks.onRerenderModal();
    };
  });
}
