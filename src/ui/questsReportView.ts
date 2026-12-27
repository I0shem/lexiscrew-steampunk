import {
  DAILY_CHEST_GEARS,
  DAILY_CHEST_HINTS,
  WEEKLY_CHEST_BOOSTER,
  WEEKLY_CHEST_GEARS,
  WEEKLY_CHEST_HINTS,
  claimQuestChest,
  claimQuestReward,
  ensureQuestCycles,
  getActiveDailyQuests,
  getActiveWeeklyQuests,
  getQuestProgress,
  isQuestChestReady,
  type QuestDef,
} from '../data/quests';
import {
  REMINDER_SLOTS,
  buildWeeklyReport,
  getNotificationPermissionStatus,
  requestReminderPermission,
  sendLocalStudyNotification,
} from '../data/weeklyReport';
import { CEFR_META } from '../data/cefrTest';
import { persistSave } from '../data/storage';
import {
  BOOSTER_META,
  LANG_META,
  MASTERY_STAGE_LABELS,
  type ReminderTimeSlot,
  type SaveState,
  type VocabTrack,
} from '../data/types';
import { sfx } from '../audio/sfx';
import { haptics } from '../audio/haptics';
import { ICONS } from './icons';

export type QuestsTab = 'quests' | 'report';

function renderQuestCard(save: SaveState, q: QuestDef): string {
  const cycle = q.scope === 'daily' ? save.dailyQuests : save.weeklyQuests;
  const prog = getQuestProgress(save, q);
  const done = prog >= q.target;
  const claimed = cycle.claimedIds.includes(q.id);
  const pct = Math.min(100, Math.round((prog / q.target) * 100));
  const rewards = [`+${q.rewardGears} 💎`];
  if (q.rewardHints) rewards.push(`+${q.rewardHints} 💡`);
  if (q.rewardBooster) rewards.push(`+1 ${BOOSTER_META[q.rewardBooster].name}`);

  return `
    <div class="quest-card ${done && !claimed ? 'ready' : ''} ${claimed ? 'claimed' : ''}">
      <div class="quest-card-head">
        <span class="quest-emoji">${q.emoji}</span>
        <div style="flex:1;min-width:0;">
          <strong>${q.title}</strong>
          <small>${q.desc}</small>
        </div>
        <span class="quest-reward-pill">${rewards.join(' ')}</span>
      </div>
      <div class="quest-card-foot">
        <div class="quest-prog-track"><div class="quest-prog-fill" style="width:${pct}%"></div></div>
        <span class="quest-prog-num">${prog}/${q.target}</span>
        ${claimed
          ? `<span class="quest-done-tag">✓ Отримано</span>`
          : done
            ? `<button class="brass-btn quest-claim-btn" data-claim-scope="${q.scope}" data-claim-id="${q.id}">Забрати</button>`
            : `<span class="quest-wait-tag">В процесі</span>`}
      </div>
    </div>
  `;
}

export function renderQuestsReportView(
  container: HTMLElement,
  save: SaveState,
  activeTab: QuestsTab,
  feedback: string | null,
  callbacks: {
    onBack: () => void;
    onSwitchTab: (tab: QuestsTab) => void;
    onFeedback: (msg: string) => void;
    onOpenCefr: () => void;
    onTrainTrack: (track: VocabTrack) => void;
    onRerender: () => void;
  },
): void {
  ensureQuestCycles(save);
  const langMeta = LANG_META[save.lang];
  const dailyQuests = getActiveDailyQuests(save.dailyQuests.key);
  const weeklyQuests = getActiveWeeklyQuests();
  const dailyReady = isQuestChestReady(save, 'daily');
  const weeklyReady = isQuestChestReady(save, 'weekly');
  const report = buildWeeklyReport(save);
  const perm = getNotificationPermissionStatus();

  const permLabel =
    perm === 'granted'
      ? 'Дозволено'
      : perm === 'denied'
        ? 'Заблоковано (працюватиме банер)'
        : perm === 'unsupported'
          ? 'Локальний банер у грі'
          : 'Запитає дозвіл при увімкненні';

  container.innerHTML = `
    <div class="screen-header">
      <button id="qr-back" class="icon-btn" title="До меню">${ICONS.back}</button>
      <h1 class="screen-title">📜 Квести & Звіт</h1>
      <span class="gear-badge ruby-badge">${ICONS.ruby}<span>${save.gears}</span></span>
    </div>

    <div class="tab-toggle">
      <button id="qr-tab-quests" class="tab-btn ${activeTab === 'quests' ? 'active' : ''}">📜 Квести & Скрині</button>
      <button id="qr-tab-report" class="tab-btn ${activeTab === 'report' ? 'active' : ''}">📊 Звіт & Нагадування</button>
    </div>

    ${feedback ? `<div class="freeze-notice-banner">${feedback}</div>` : ''}

    ${activeTab === 'quests' ? `
      <div class="brass-panel" style="display:flex;flex-direction:column;gap:8px;">
        <p class="section-label"><span>Щоденні квести (${save.dailyQuests.key})</span><span>3 завдання</span></p>
        <div class="quests-stack">
          ${dailyQuests.map((q) => renderQuestCard(save, q)).join('')}
        </div>

        <div class="quest-chest-card ${dailyReady ? 'ready' : ''} ${save.dailyQuests.chestClaimed ? 'claimed' : ''}">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="font-size:28px;">🧰</span>
            <div style="flex:1;min-width:0;">
              <strong>Латунна скриня дня</strong>
              <div style="font-size:11.5px;color:var(--text-muted);">Нагорода: +${DAILY_CHEST_GEARS} 💎, +${DAILY_CHEST_HINTS} 💡</div>
            </div>
            ${save.dailyQuests.chestClaimed
              ? `<span class="quest-done-tag">✓ Відкрито</span>`
              : `<button id="btn-chest-daily" class="${dailyReady ? 'brass-btn' : 'secondary-btn'}" style="padding:7px 12px;font-size:12px;" ${dailyReady ? '' : 'disabled'}>${dailyReady ? 'Відкрити' : 'Закрито'}</button>`}
          </div>
        </div>
      </div>

      <div class="brass-panel" style="display:flex;flex-direction:column;gap:8px;">
        <p class="section-label"><span>Тижневі квести (${save.weeklyQuests.key})</span><span>2 завдання</span></p>
        <div class="quests-stack">
          ${weeklyQuests.map((q) => renderQuestCard(save, q)).join('')}
        </div>

        <div class="quest-chest-card royal ${weeklyReady ? 'ready' : ''} ${save.weeklyQuests.chestClaimed ? 'claimed' : ''}">
          <div style="display:flex;align-items:center;gap:10px;">
            <span style="font-size:28px;">👑</span>
            <div style="flex:1;min-width:0;">
              <strong>Королівська скриня тижня</strong>
              <div style="font-size:11.5px;color:var(--text-muted);">Нагорода: +${WEEKLY_CHEST_GEARS} 💎, +${WEEKLY_CHEST_HINTS} 💡, +1 ${BOOSTER_META[WEEKLY_CHEST_BOOSTER].name}</div>
            </div>
            ${save.weeklyQuests.chestClaimed
              ? `<span class="quest-done-tag">✓ Відкрито</span>`
              : `<button id="btn-chest-weekly" class="${weeklyReady ? 'brass-btn' : 'secondary-btn'}" style="padding:7px 12px;font-size:12px;" ${weeklyReady ? '' : 'disabled'}>${weeklyReady ? 'Відкрити' : 'Закрито'}</button>`}
          </div>
        </div>
      </div>
    ` : `
      <div class="brass-panel report-card">
        <p class="section-label" style="margin:0 0 8px;">
          <span>📊 Активність за 7 днів</span>
          <span>⚡ ${report.weekTotalXp} XP · ${report.activeDays}/7 дн.</span>
        </p>
        <div class="xp-week-chart">
          ${report.days.map((d) => {
            const hPct = report.maxDayXp > 0 ? Math.max(4, Math.round((d.xp / report.maxDayXp) * 100)) : 4;
            return `
              <div class="xp-day-col ${d.isToday ? 'today' : ''}">
                <span class="xp-day-val">${d.xp}</span>
                <div class="xp-day-bar-wrap">
                  <div class="xp-day-bar ${d.goalMet ? 'met' : ''}" style="height:${d.xp > 0 ? hPct : 3}%"></div>
                </div>
                <span class="xp-day-lbl">${d.label}</span>
              </div>
            `;
          }).join('')}
        </div>
        <div style="font-size:11px;color:var(--text-muted);margin-top:6px;">
          Ціль дня: <strong>${save.dailyXpGoal} XP</strong>. Зеленим позначено дні, коли ціль виконано.
        </div>
      </div>

      <div class="brass-panel report-card">
        <p class="section-label" style="margin:0 0 8px;">
          <span>🧠 Етапи памʼяті (SRS)</span>
          <span>${report.totalDictWords} сл.</span>
        </p>
        <div class="srs-stage-grid">
          ${MASTERY_STAGE_LABELS.map((lbl, idx) => `
            <div class="srs-stage-box">
              <strong>${report.srsStages[idx]}</strong>
              <small>${lbl}</small>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="brass-panel report-card">
        <p class="section-label" style="margin:0 0 8px;">
          <span>🎓 Покриття CEFR (${langMeta.shortCode})</span>
          <span>${save.cefrLevel ? `Рівень: ${save.cefrLevel} (${save.cefrScorePct}%)` : 'Не визначено'}</span>
        </p>
        <div class="cefr-tiers">
          ${report.cefrCoverage.map((row) => `
            <div class="cefr-tier-row">
              <span class="cefr-tier-lbl">${row.level}</span>
              <div class="quest-prog-track" style="flex:1;"><div class="quest-prog-fill" style="width:${row.pct}%"></div></div>
              <span class="cefr-tier-num">${row.seen}/${row.total} (${row.pct}%)</span>
            </div>
          `).join('')}
        </div>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
          <button id="btn-qr-cefr" class="secondary-btn" style="flex:1;padding:9px 10px;font-size:12px;">🧭 ${save.cefrLevel ? `Оновити тест (${CEFR_META[save.cefrLevel].badge})` : 'Пройти тест CEFR'}</button>
          ${report.weakestTrack
            ? `<button id="btn-qr-train-weak" class="brass-btn" style="flex:1;padding:9px 10px;font-size:12px;">🎯 Тренувати ${report.weakestTrack.label} (${report.weakestTrack.accuracyPct}%)</button>`
            : ''}
        </div>
        ${report.strongestTrack ? `
          <div style="font-size:11px;color:var(--text-muted);margin-top:6px;">
            Найсильніша тема: <strong>${report.strongestTrack.label}</strong> (${report.strongestTrack.accuracyPct}%) ·
            Найслабша: <strong>${report.weakestTrack!.label}</strong> (${report.weakestTrack!.accuracyPct}%)
          </div>
        ` : ''}
      </div>

      <div class="brass-panel report-card">
        <p class="section-label" style="margin:0 0 8px;">
          <span>⏰ Розумне нагадування</span>
          <span>${save.reminderEnabled ? `Активне (${save.reminderTime})` : 'Вимкнене'}</span>
        </p>
        <p style="margin:0 0 8px;font-size:12px;color:var(--text-muted);">
          Максимум 1 раз на день, лише якщо ціль XP ще не виконано. Статус: <strong>${permLabel}</strong>.
        </p>
        <div class="rem-slot-grid">
          ${REMINDER_SLOTS.map((s) => `
            <button class="diff-chip ${save.reminderTime === s.slot ? 'active' : ''}" data-rem-slot="${s.slot}">
              <strong>${s.slot}</strong>
              <span>${s.label.split('·')[1]?.trim() ?? ''}</span>
            </button>
          `).join('')}
        </div>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
          <button id="btn-qr-rem-toggle" class="${save.reminderEnabled ? 'secondary-btn' : 'brass-btn'}" style="flex:1;padding:9px 10px;font-size:12px;">
            ${save.reminderEnabled ? '🔕 Вимкнути нагадування' : '🔔 Увімкнути нагадування'}
          </button>
          <button id="btn-qr-rem-test" class="secondary-btn" style="padding:9px 14px;font-size:12px;">Тест</button>
        </div>
      </div>
    `}
  `;

  document.getElementById('qr-back')!.onclick = callbacks.onBack;
  document.getElementById('qr-tab-quests')!.onclick = () => callbacks.onSwitchTab('quests');
  document.getElementById('qr-tab-report')!.onclick = () => callbacks.onSwitchTab('report');

  container.querySelectorAll<HTMLButtonElement>('[data-claim-id]').forEach((btn) => {
    btn.onclick = () => {
      const scope = btn.dataset.claimScope as 'daily' | 'weekly';
      const id = btn.dataset.claimId!;
      const res = claimQuestReward(save, scope, id);
      if (res.ok) { sfx.playWordVictoryChord(); haptics.medium(); }
      else { sfx.playBlocked(); haptics.blocked(); }
      callbacks.onFeedback(res.message);
      callbacks.onRerender();
    };
  });

  const dailyChestBtn = document.getElementById('btn-chest-daily');
  if (dailyChestBtn) {
    dailyChestBtn.onclick = () => {
      const res = claimQuestChest(save, 'daily');
      if (res.ok) { sfx.playWordVictoryChord(); haptics.victory(); }
      callbacks.onFeedback(res.message);
      callbacks.onRerender();
    };
  }

  const weeklyChestBtn = document.getElementById('btn-chest-weekly');
  if (weeklyChestBtn) {
    weeklyChestBtn.onclick = () => {
      const res = claimQuestChest(save, 'weekly');
      if (res.ok) { sfx.playWordVictoryChord(); haptics.victory(); }
      callbacks.onFeedback(res.message);
      callbacks.onRerender();
    };
  }

  const cefrBtn = document.getElementById('btn-qr-cefr');
  if (cefrBtn) cefrBtn.onclick = callbacks.onOpenCefr;

  const trainWeakBtn = document.getElementById('btn-qr-train-weak');
  if (trainWeakBtn && report.weakestTrack) {
    trainWeakBtn.onclick = () => callbacks.onTrainTrack(report.weakestTrack!.track);
  }

  container.querySelectorAll<HTMLButtonElement>('[data-rem-slot]').forEach((btn) => {
    btn.onclick = () => {
      save.reminderTime = btn.dataset.remSlot as ReminderTimeSlot;
      persistSave(save);
      sfx.playWordleKey();
      haptics.light();
      callbacks.onFeedback(`Час нагадування змінено на ${save.reminderTime}.`);
      callbacks.onRerender();
    };
  });

  const remToggle = document.getElementById('btn-qr-rem-toggle');
  if (remToggle) {
    remToggle.onclick = async () => {
      if (save.reminderEnabled) {
        save.reminderEnabled = false;
        persistSave(save);
        callbacks.onFeedback('Щоденні нагадування вимкнено.');
        callbacks.onRerender();
        return;
      }
      save.reminderEnabled = true;
      const status = await requestReminderPermission();
      persistSave(save);
      sfx.playQuizFeedback(true);
      haptics.light();
      callbacks.onFeedback(
        status === 'granted'
          ? `Нагадування увімкнено на ${save.reminderTime}!`
          : `Нагадування увімкнено на ${save.reminderTime} (показуватиметься банер у грі).`,
      );
      callbacks.onRerender();
    };
  }

  const remTest = document.getElementById('btn-qr-rem-test');
  if (remTest) {
    remTest.onclick = async () => {
      const sent = await sendLocalStudyNotification(
        'LexiScrew · Друкарська Майстерня',
        `Тестове нагадування (${save.reminderTime}): час зібрати ще кілька слів!`,
      );
      callbacks.onFeedback(
        sent
          ? 'Локальне сповіщення надіслано!'
          : `Локальний банер працює (нагадування о ${save.reminderTime}).`,
      );
      callbacks.onRerender();
    };
  }
}
