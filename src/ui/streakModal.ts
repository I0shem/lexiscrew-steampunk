import { canRepairStreak } from '../data/retention';
import { getLocalDateKey, getPastDateKeys } from '../data/progression';
import { STREAK_FREEZE_COST, STREAK_FREEZE_MAX, type SaveState } from '../data/types';
import { sfx } from '../audio/sfx';
import { haptics } from '../audio/haptics';

const UA_DAY_SHORT = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

function dayShortFromKey(key: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!m) return '·';
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return UA_DAY_SHORT[d.getDay()];
}

export function renderStreakModal(
  container: HTMLElement,
  save: SaveState,
  feedback: string | null,
  callbacks: {
    onClose: () => void;
    onBuyFreeze: () => void;
    onRepairStreak: () => void;
  },
): void {
  const todayKey = getLocalDateKey();
  const pastKeys = getPastDateKeys(7).reverse(); // oldest -> today
  const repairInfo = canRepairStreak(save);
  const canBuyFreeze = save.streakFreezes < STREAK_FREEZE_MAX && save.gears >= STREAK_FREEZE_COST;
  const maxFreezes = save.streakFreezes >= STREAK_FREEZE_MAX;
  const canAffordRepair = save.gears >= repairInfo.cost;

  container.innerHTML = `
    <div id="modal-streak" class="modal-backdrop">
      <div class="modal-card streak-modal-card" style="max-height:92dvh;overflow-y:auto;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <h2 class="modal-title" style="text-align:left;font-size:19px;">🔥 Серія та Заморозка</h2>
          <button id="btn-streak-close" class="icon-btn" title="Закрити">✕</button>
        </div>

        <div class="victory-stats" style="margin-top:4px;">
          <div class="victory-stat">
            <span>🔥 Серія</span>
            <strong>${save.dailyStreak} дн.</strong>
          </div>
          <div class="victory-stat">
            <span>🏆 Рекорд</span>
            <strong>${save.bestDailyStreak} дн.</strong>
          </div>
          <div class="victory-stat">
            <span>🧊 Заморозки</span>
            <strong>${save.streakFreezes}/${STREAK_FREEZE_MAX}</strong>
          </div>
        </div>

        ${feedback ? `<div class="freeze-notice-banner" style="margin:2px 0;">${feedback}</div>` : ''}

        <div class="brass-panel" style="padding:10px 12px;">
          <p class="section-label" style="margin:0 0 8px;">
            <span>Активність за 7 днів</span>
            <span>Ціль: ${save.dailyXpGoal} XP</span>
          </p>
          <div class="streak-cal-row">
            ${pastKeys.map((key) => {
              const xp = save.xpHistory?.[key] ?? 0;
              const isToday = key === todayKey;
              const froze = save.lastFreezeUsedDate === key && xp === 0;
              const active = xp > 0;
              const goalMet = xp >= save.dailyXpGoal;
              const cls = [
                'streak-cal-day',
                isToday ? 'today' : '',
                goalMet ? 'goal-met' : active ? 'active' : '',
                froze ? 'froze' : '',
              ].filter(Boolean).join(' ');
              const icon = froze ? '🧊' : goalMet ? '🔥' : active ? '✓' : '·';
              return `
                <div class="${cls}" title="${key}: ${xp} XP">
                  <span class="streak-cal-lbl">${dayShortFromKey(key)}</span>
                  <span class="streak-cal-dot">${icon}</span>
                  <span class="streak-cal-xp">${xp > 0 ? xp : ''}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        ${repairInfo.available ? `
          <div class="streak-repair-card">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <div style="min-width:0;">
                <strong style="color:var(--brass-bright);font-size:13.5px;">🛠 Відновити серію ${repairInfo.lostValue} дн.</strong>
                <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">
                  Вікно відновлення: ще ~${repairInfo.hoursLeft} год. У тебе: ${save.gears} 💎.
                </div>
              </div>
              <button
                id="btn-streak-repair"
                class="${canAffordRepair ? 'brass-btn' : 'secondary-btn'}"
                style="padding:8px 12px;font-size:12px;white-space:nowrap;"
                ${canAffordRepair ? '' : 'disabled'}
              >
                Відновити · ${repairInfo.cost} 💎
              </button>
            </div>
          </div>
        ` : ''}

        <div class="brass-panel" style="padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div style="min-width:0;">
            <strong style="font-size:13.5px;">🧊 Купити Заморозку (${save.streakFreezes}/${STREAK_FREEZE_MAX})</strong>
            <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">
              Автоматично рятує серію при пропущеному дні. Баланс: ${save.gears} 💎.
            </div>
          </div>
          <button
            id="btn-streak-buy-freeze"
            class="${canBuyFreeze ? 'brass-btn' : 'secondary-btn'}"
            style="padding:8px 12px;font-size:12px;white-space:nowrap;"
            ${maxFreezes || !canBuyFreeze ? 'disabled' : ''}
          >
            ${maxFreezes ? 'Макс. 2/2' : `Купити · ${STREAK_FREEZE_COST} 💎`}
          </button>
        </div>

        <div style="font-size:11.5px;color:var(--text-muted);line-height:1.45;padding:2px 2px 0;">
          <div>• Проходь рівень, «СловоДрук» або «Тренажер» щодня, щоб тримати 🔥 серію.</div>
          <div>• Якщо пропустиш день, 🧊 Заморозка спрацює автоматично.</div>
          <div>• Втрачену серію (від 2 дн.) можна відновити протягом 48 год за 💎 Рубіни.</div>
        </div>

        <button id="btn-streak-done" class="secondary-btn" style="width:100%;">Готово</button>
      </div>
    </div>
  `;

  const backdrop = document.getElementById('modal-streak');
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) callbacks.onClose();
  });
  document.getElementById('btn-streak-close')?.addEventListener('click', callbacks.onClose);
  document.getElementById('btn-streak-done')?.addEventListener('click', callbacks.onClose);

  document.getElementById('btn-streak-buy-freeze')?.addEventListener('click', () => {
    sfx.playWordleKey();
    haptics.light();
    callbacks.onBuyFreeze();
  });

  document.getElementById('btn-streak-repair')?.addEventListener('click', () => {
    sfx.playWordVictoryChord();
    haptics.medium();
    callbacks.onRepairStreak();
  });
}
