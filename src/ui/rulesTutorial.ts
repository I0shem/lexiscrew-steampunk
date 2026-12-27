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
    title: '2. Бонус за порядок і швидкість',
    body: 'На стрічці підсвічується наступна очікувана літера. Якщо обирати літери СТРОГО ПО ЧЕРЗІ — отримуєш +15…+40 балів і +50 за слово (+5 💎), а швидкий збір дає множник ×1.5 або ×2.0! Не по порядку — штраф −15 оч. (в Експерті −25 оч.).',
    visual: 'По порядку: +15..+40  |  Швидкість: ×1.5 / ×2.0',
  },
  {
    emoji: '🔥',
    title: '3. Буфер, «Перегрів» і «Чистий друк»',
    body: 'Зайві літери летять у буфер (−10 → −15 → −25 оч.) і скидають комбо. 3+ помилки за короткий час викликають <strong>Перегрів механізму</strong> на 1.6 с — не спам! Слово без зайвих літер дає множник рубінів ×1.5 → ×2.0 → ×3.0.',
    visual: 'Анти-спам: 1.6 с пауза  |  Чистий друк ×3.0 💎',
  },
  {
    emoji: '🛠️',
    title: '4. Перешкоди, фізика й бустери',
    body: 'Зустрічай скло (?), замки (🔒), манометри (⏱), броню (×2) та ланцюги (⛓). Торкайся пластини, щоб злегка підштовхнути її (або увімкни нахил телефона в Налаштуваннях). Використовуй Розумну підказку (💡) і 4 бустери.',
    visual: 'Тап по пластині · Нахил · ? · 🔒🔑 · ⏱ · ×2 · ⛓',
  },
  {
    emoji: '👑',
    title: '5. Режими навчання та Експерт 50+',
    body: 'Окрім 5 глав кампанії, тренуй 8 мов (🇬🇧🇪🇸🇮🇹🇵🇱🇩🇪🇫🇷🇵🇹🇨🇿) у «СловоДрук» (Wordle), «Тренажері» (Cloze, тест, SRS, артиклі), «Зʼєднай пари», «Бліці» й «Адвенті». Після 50 рівнів відкриється режим Експерт із 4 ексклюзивними скінами!',
    visual: '8 мов · 16 300+ слів · Експерт (C2)',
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
      <p class="section-label"><span>Система балів і 3 зірки ★★★</span></p>
      <div class="rule-row"><span class="rule-tag good">+15…+40</span><span>Правильна <strong>наступна</strong> літера слова по порядку (кожна наступна в серії +5)</span></div>
      <div class="rule-row"><span class="rule-tag good">+50 оч.</span><span>Ідеальний порядок усього слова (+5 💎, в Експерті +10 💎)</span></div>
      <div class="rule-row"><span class="rule-tag good">⚡ ×1.5 / ×2.0</span><span>Множник швидкості збору слова (таймер можна вимкнути у «Спокійному» режимі)</span></div>
      <div class="rule-row"><span class="rule-tag bad">−15 оч.</span><span>Літера зі слова обрана <strong>не по порядку</strong> (в Експерті −25 оч.) і скидає серію</span></div>
      <div class="rule-row"><span class="rule-tag bad">−10…−25</span><span>Зайва літера полетіла у буфер (зростаючий штраф), 3+ помилки за 2.2 с запускають <strong>Перегрів</strong> на 1.6 с</span></div>
      <div class="rule-row"><span class="rule-tag good">★★★</span><span>3 зірки: 100% тест, без порятунку, штрафів порядку ≤ 30 (або швидке проходження).</span></div>
    </div>
    <div class="brass-panel rules-block">
      <p class="section-label"><span>Комбо «Чистий друк», фізика та діакритика</span></p>
      <p class="rules-text">За кожне слово без жодної літери в буфері множник рубінів зростає: <strong>×1.0 → ×1.5 → ×2.0 → ×3.0</strong>. Літери з діакритикою (<strong>Ñ, Ä..Ü, Ç, É..Ê, Ã..Õ, Ą..Ż, Č..Ž</strong>) мають <strong>золотий обід</strong> на дошці. Якщо пластина закриває потрібну літеру — натисни на саму пластину, щоб злегка підштовхнути її, або увімкни <strong>Нахил телефона</strong> у Налаштуваннях!</p>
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
      <div class="rule-row"><span class="rule-ico">💡</span><div><strong>Розумна підказка</strong><div class="rule-desc">Відкриває наступну літеру, показує переклад, артикль/рід і двомовне контекстне речення, а також підсвічує клавішу.</div></div></div>
      <div class="rule-row"><span class="rule-ico">🔩</span><div><strong>Дриль</strong><div class="rule-desc">Додає +1 запасний отвір у буфері (до 8).</div></div></div>
      <div class="rule-row"><span class="rule-ico">🧲</span><div><strong>Магніт</strong><div class="rule-desc">Витягує потрібну літеру навіть з-під пластин чи броні.</div></div></div>
      <div class="rule-row"><span class="rule-ico">🔨</span><div><strong>Молоток</strong><div class="rule-desc">Одразу розбиває будь-яку обрану пластину.</div></div></div>
      <div class="rule-row"><span class="rule-ico">🔍</span><div><strong>Лупа</strong><div class="rule-desc">На 6 секунд підсвічує всі потрібні клавіші поточного слова.</div></div></div>
    </div>
  `;

  const modesHtml = `
    <div class="brass-panel rules-block">
      <p class="section-label"><span>Режими гри та навчання</span></p>
      <div class="rule-row"><span class="rule-ico">🌍</span><div><strong>8 мов в одному застосунку</strong><div class="rule-desc">Вивчай 🇬🇧 EN, 🇪🇸 ES, 🇮🇹 IT, 🇵🇱 PL, 🇩🇪 DE, 🇫🇷 FR, 🇵🇹 PT та 🇨🇿 CZ (16 300+ записів, понад 1 100 унікальних слів у кожній новій мові).</div></div></div>
      <div class="rule-row"><span class="rule-ico">📜</span><div><strong>Щоденні та тижневі квести + Скрині</strong><div class="rule-desc">Щодня 3 квести й <strong>Латунна скриня дня</strong> (+70 💎, +1 💡), щотижня 2 квести й <strong>Королівська скриня тижня</strong> (+150 💎, +1 💡, +1 Молоток).</div></div></div>
      <div class="rule-row"><span class="rule-ico">🧭</span><div><strong>Адаптивний тест рівня CEFR</strong><div class="rule-desc">10 запитань (A1–C1) з визначенням рекомендованої складності та набору слів. Перше калібрування дарує <strong>+45 💎</strong>.</div></div></div>
      <div class="rule-row"><span class="rule-ico">📊</span><div><strong>Тижневий звіт & Нагадування</strong><div class="rule-desc">7-денний графік XP, етапи SRS, покриття CEFR, тренування найслабшої теми та не-спам локальні нагадування раз на день.</div></div></div>
      <div class="rule-row"><span class="rule-ico">🔁</span><div><strong>Автоматичне повторення (SRS)</strong><div class="rule-desc">Гра сама відстежує твої помилки та повертає слова в потрібний час через 4 стадії засвоєння (Знайоме → Майстер).</div></div></div>
      <div class="rule-row"><span class="rule-ico">🏷️</span><div><strong>Тренажер «Артиклі / Рід»</strong><div class="rule-desc">Окрема вкладка у Тренажері: обирай правильний артикль або рід (a/an, el/la, il/la/lo/lʼ, der/die/das, le/la/lʼ, o/a, m./ż./n., m./ž./s.) із граматичною підказкою.</div></div></div>
      <div class="rule-row"><span class="rule-ico">🗺️</span><div><strong>Мапа глав (1–50) і зірки</strong><div class="rule-desc">5 глав із різними темами та Босами кожні 5 рівнів. Максимум — 150 ★ зірок на кожну мову!</div></div></div>
      <div class="rule-row"><span class="rule-ico">👑</span><div><strong>Режим Експерт (після 50 рівнів)</strong><div class="rule-desc">Цитадель із рідкісними словами C2, штрафом −25 оч. і 4 ексклюзивними скінами.</div></div></div>
      <div class="rule-row"><span class="rule-ico">🔤</span><div><strong>СловоДрук (Wordle)</strong><div class="rule-desc">Вгадуй слово на 5, 6 або 7 літер із власною клавіатурою діакритики для кожної мови.</div></div></div>
      <div class="rule-row"><span class="rule-ico">🎓</span><div><strong>Тренажер і «Помилки & SRS»</strong><div class="rule-desc">Вправляйся вставляти слова у речення (Cloze), тест на 10 слів, цільове повторення помилок і тренування артиклів/роду.</div></div></div>
      <div class="rule-row"><span class="rule-ico">🧊</span><div><strong>Щоденна ціль XP, Заморозка й Відновлення</strong><div class="rule-desc">Натисни на значок 🔥 або 🧊 у меню, щоб побачити 7-денний календар, купити заморозку (до 2 шт.) або відновити втрачену серію протягом 48 год за 💎 Рубіни.</div></div></div>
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
