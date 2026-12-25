import { ICONS } from './icons';

export const MECHANIC_TIPS: Record<string, { icon: string; title: string; desc: string }> = {
  frosted: {
    icon: '❄️',
    title: 'Крихке скло (?)',
    desc: 'Літера схована під склом. Скинь сусідню пластину або розбий її Молотком, щоб відкрити клавішу.',
  },
  padlock: {
    icon: '🔒',
    title: 'Замок і ключ',
    desc: 'Клавіша замкнена, доки падаюча пластина не зачепить підвісний золотий ключ.',
  },
  steam: {
    icon: '⏱',
    title: 'Паровий манометр',
    desc: 'Число на клапані зменшується щоходу. Встигни відкрутити цю клавішу до нуля!',
  },
  armored: {
    icon: '🛡️',
    title: 'Броньована гайка (×2)',
    desc: 'Міцне кріплення потребує два натискання: перше зриває броню, друге забирає літеру.',
  },
  chained: {
    icon: '⛓',
    title: 'Ланцюгова пара',
    desc: 'Дві клавіші скуті разом — звільни обидві від перекриття, щоб зняти ланцюг.',
  },
};

const TUTORIAL_SLIDES = [
  {
    emoji: '🔩',
    title: '1. Розкручуй клавіші',
    body: 'Натискай на відкриті латунні клавіші-літери, щоб відкрутити їх і звільнити скляні пластини під дією фізики. Повністю очисти дошку, щоб завершити рівень!',
    visual: 'A → B → C · Фізика 2D',
  },
  {
    emoji: '🎯',
    title: '2. Бонус за порядок і штраф',
    body: 'На стрічці підсвічується наступна очікувана літера. Якщо обирати літери СТРОГО ПО ЧЕРЗІ — отримуєш +15…+40 балів і +50 за слово (+5 ⚙). Не по порядку — штраф −15 оч. (в Експерті −25 оч.)!',
    visual: 'По порядку: +15..+40  |  Порушення: −15 оч.',
  },
  {
    emoji: '🔥',
    title: '3. Буфер і «Чистий друк»',
    body: 'Зайві літери, яких немає у поточному слові, летять у буфер (−10 оч.) і скидають комбо. Слово без жодної зайвої літери дає множник шестерень ×1.5 → ×2.0 → ×3.0!',
    visual: 'Буфер −10 оч.  |  Чистий друк ×3.0 ⚙',
  },
  {
    emoji: '🛠️',
    title: '4. Перешкоди й бустери',
    body: 'Зустрічай скло (?), замки (🔒), манометри (⏱), броню (×2) та ланцюги (⛓). Використовуй Розумну підказку (💡) і 4 інструменти: Дриль, Магніт, Молоток та Лупу.',
    visual: '?  ·  🔒🔑  ·  ⏱  ·  ×2  ·  ⛓',
  },
  {
    emoji: '👑',
    title: '5. Режими навчання та Експерт 50+',
    body: 'Окрім 5 глав кампанії, тренуй словник (6000+ слів у 18 темах!) у «СловоДрук» (Wordle), «Тренажері», «Зʼєднай пари», «Бліці» й «Адвенті» (пропущені дні можна пройти будь-коли). Після 50 рівнів відкриється режим Експерт із 4 унікальними скінами!',
    visual: '50 рівнів → Цитадель Експертів (C2)',
  },
];

export function renderTutorialModal(
  container: HTMLElement,
  step: number,
  callbacks: { onPrev: () => void; onNext: () => void; onFinish: () => void },
): void {
  const safeStep = Math.max(0, Math.min(TUTORIAL_SLIDES.length - 1, step));
  const slide = TUTORIAL_SLIDES[safeStep];
  const isLast = safeStep === TUTORIAL_SLIDES.length - 1;
  const dots = TUTORIAL_SLIDES.map((_, i) => `<span class="quiz-dot ${i === safeStep ? 'active' : i < safeStep ? 'ok' : ''}"></span>`).join('');

  container.innerHTML = `
    <div id="modal-tutorial" class="modal-backdrop">
      <div class="modal-card tutorial-card">
        <div class="tutorial-badge">Туторіал · ${safeStep + 1}/${TUTORIAL_SLIDES.length}</div>
        <div class="tutorial-emoji">${slide.emoji}</div>
        <h2 class="modal-title">${slide.title}</h2>
        <div class="tutorial-visual">${slide.visual}</div>
        <p class="modal-sub" style="text-align:left;">${slide.body}</p>
        <div class="quiz-dots">${dots}</div>
        <div class="modal-actions-row">
          <button id="tut-prev" class="secondary-btn" ${safeStep === 0 ? 'disabled style="opacity:0.4"' : ''}>← Назад</button>
          <button id="tut-next" class="brass-btn">${isLast ? 'Зрозуміло! ▶' : 'Далі →'}</button>
        </div>
        ${!isLast ? `<button id="tut-skip" class="tut-skip-btn">Пропустити навчання</button>` : ''}
      </div>
    </div>
  `;

  document.getElementById('tut-prev')?.addEventListener('click', callbacks.onPrev);
  document.getElementById('tut-next')?.addEventListener('click', () => {
    if (isLast) callbacks.onFinish();
    else callbacks.onNext();
  });
  document.getElementById('tut-skip')?.addEventListener('click', callbacks.onFinish);
}

export function renderRulesScreen(
  container: HTMLElement,
  activeTab: 'basics' | 'mechanics' | 'modes',
  callbacks: { onBack: () => void; onTab: (tab: 'basics' | 'mechanics' | 'modes') => void; onStartTutorial: () => void },
): void {
  const basicsHtml = `
    <div class="brass-panel rules-block">
      <p class="section-label"><span>Система балів і послідовності</span></p>
      <div class="rule-row"><span class="rule-tag good">+15…+40</span><span>Правильна <strong>наступна</strong> літера слова по порядку (кожна наступна в серії +5)</span></div>
      <div class="rule-row"><span class="rule-tag good">+50 оч.</span><span>Ідеальний порядок усього слова (+5 ⚙, в Експерті +10 ⚙)</span></div>
      <div class="rule-row"><span class="rule-tag bad">−15 оч.</span><span>Літера зі слова обрана <strong>не по порядку</strong> (в Експерті −25 оч.) і скидає серію</span></div>
      <div class="rule-row"><span class="rule-tag bad">−10 оч.</span><span>Зайва літера полетіла у буфер та скинула комбо «Чистий друк»</span></div>
    </div>
    <div class="brass-panel rules-block">
      <p class="section-label"><span>Комбо «Чистий друк»</span></p>
      <p class="rules-text">За кожне слово, зібране без жодної літери в буфері, множник шестерень зростає: <strong>×1.0 → ×1.5 → ×2.0 → ×3.0</strong>. Після очищення дошки на тебе чекає короткий тест із контекстним реченням: <strong>100% вірних відповідей = +1 💡</strong>.</p>
    </div>
  `;

  const mechanicsHtml = `
    <div class="brass-panel rules-block">
      <p class="section-label"><span>Перешкоди на дошці</span></p>
      ${Object.values(MECHANIC_TIPS)
        .map((m) => `<div class="rule-row"><span class="rule-ico">${m.icon}</span><div><strong>${m.title}</strong><div class="rule-desc">${m.desc}</div></div></div>`)
        .join('')}
    </div>
    <div class="brass-panel rules-block">
      <p class="section-label"><span>Бустери та підказки</span></p>
      <div class="rule-row"><span class="rule-ico">💡</span><div><strong>Розумна підказка</strong><div class="rule-desc">Відкриває наступну літеру, показує переклад і двомовне контекстне речення (EN + UA), а також підсвічує клавішу.</div></div></div>
      <div class="rule-row"><span class="rule-ico">🔩</span><div><strong>Дриль</strong><div class="rule-desc">Додає +1 запасний отвір у буфері (до 8).</div></div></div>
      <div class="rule-row"><span class="rule-ico">🧲</span><div><strong>Магніт</strong><div class="rule-desc">Витягує потрібну літеру навіть з-під пластин чи броні.</div></div></div>
      <div class="rule-row"><span class="rule-ico">🔨</span><div><strong>Молоток</strong><div class="rule-desc">Одразу розбиває будь-яку обрану пластину.</div></div></div>
      <div class="rule-row"><span class="rule-ico">🔍</span><div><strong>Лупа</strong><div class="rule-desc">На 6 секунд підсвічує всі потрібні клавіші поточного слова.</div></div></div>
    </div>
  `;

  const modesHtml = `
    <div class="brass-panel rules-block">
      <p class="section-label"><span>Режими гри та навчання</span></p>
      <div class="rule-row"><span class="rule-ico">🗺️</span><div><strong>Мапа глав (1–50)</strong><div class="rule-desc">5 оформлених глав із різними фонами, водяними знаками та Босами кожні 5 рівнів.</div></div></div>
      <div class="rule-row"><span class="rule-ico">👑</span><div><strong>Режим Експерт (після 50 рівнів)</strong><div class="rule-desc">Цитадель із 600+ рідкісними словами C2, штрафом −25 оч. і 4 ексклюзивними скінами (на E3, E5, E10 та E15).</div></div></div>
      <div class="rule-row"><span class="rule-ico">🔤</span><div><strong>СловоДрук (Wordle)</strong><div class="rule-desc">Вгадуй англійське слово на 5, 6 або 7 літер за 6 спроб із підказкою літери, двомовним контекстом (EN + UA) та кнопкою «Поділитись».</div></div></div>
      <div class="rule-row"><span class="rule-ico">🎓</span><div><strong>Тренажер слів</strong><div class="rule-desc">Вправляйся вставляти слова у речення (Cloze) та проходь експрес-тест на 10 слів.</div></div></div>
      <div class="rule-row"><span class="rule-ico">⏱️</span><div><strong>Бліц-друкарня (90 с)</strong><div class="rule-desc">Безперервні хвилі на швидкість: +4 с за слово і +5 с за кожну хвилю.</div></div></div>
      <div class="rule-row"><span class="rule-ico">🎁</span><div><strong>Щоденний & Адвент (без втрати!)</strong><div class="rule-desc">Пропустив день або віконце? Відкривай будь-який пропущений виклик за 14 днів або зіграй святковий міні-рівень Адвенту!</div></div></div>
    </div>
  `;

  container.innerHTML = `
    <div class="screen-header">
      <button id="btn-rules-back" class="icon-btn" title="До меню">${ICONS.back}</button>
      <h1 class="screen-title">Правила й Туторіал</h1>
      <button id="btn-rules-tut-mini" class="icon-btn" title="Запустити туторіал">▶</button>
    </div>

    <button id="btn-start-tutorial" class="brass-btn">▶ Запустити інтерактивний туторіал</button>

    <div class="tab-toggle rules-tabs">
      <button class="tab-btn ${activeTab === 'basics' ? 'active' : ''}" data-rtab="basics">Основи й бали</button>
      <button class="tab-btn ${activeTab === 'mechanics' ? 'active' : ''}" data-rtab="mechanics">Механіки</button>
      <button class="tab-btn ${activeTab === 'modes' ? 'active' : ''}" data-rtab="modes">Режими</button>
    </div>

    ${activeTab === 'basics' ? basicsHtml : activeTab === 'mechanics' ? mechanicsHtml : modesHtml}
  `;

  document.getElementById('btn-rules-back')!.onclick = callbacks.onBack;
  document.getElementById('btn-start-tutorial')!.onclick = callbacks.onStartTutorial;
  document.getElementById('btn-rules-tut-mini')!.onclick = callbacks.onStartTutorial;
  container.querySelectorAll<HTMLButtonElement>('[data-rtab]').forEach((b) => {
    b.onclick = () => callbacks.onTab(b.dataset.rtab as 'basics' | 'mechanics' | 'modes');
  });
}
