import { CHAPTERS, KEY_SKINS, PLATE_SKINS, getCampaignClearedCount, isExpertUnlocked } from '../data/progression';
import { getTotalCampaignStars } from '../data/retention';
import { getDueReviewWords } from '../data/srs';
import { getLevelMeta } from '../data/levels';
import { ALL_TRACKS, DIFFICULTY_META, EXPERT_UNLOCK_LEVELS, LANG_META, TRACK_META, type DifficultyId, type SaveState, type VocabTrack } from '../data/types';
import { ICONS } from './icons';

const DIFF_KEYS: DifficultyId[] = ['easy', 'normal', 'hard'];
const TRACK_KEYS: VocabTrack[] = ALL_TRACKS;

// Horizontal positions (%) for a scenic winding S-curve path down the chapter map
const NODE_X_PERCENT = [22, 54, 78, 56, 26, 20, 52, 78, 52, 28];

function buildWindingSvg(count: number, stepY: number, startY: number): string {
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < count; i++) {
    const xPct = NODE_X_PERCENT[i % NODE_X_PERCENT.length];
    pts.push({ x: xPct * 3.6, y: startY + i * stepY });
  }
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const midY = (prev.y + curr.y) / 2;
    d += ` C ${prev.x.toFixed(1)} ${midY.toFixed(1)}, ${curr.x.toFixed(1)} ${midY.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }
  const totalH = startY + (count - 1) * stepY + 42;
  return `
    <svg class="chapter-road-svg" viewBox="0 0 360 ${totalH}" preserveAspectRatio="none" aria-hidden="true">
      <path d="${d}" class="road-casing" fill="none" stroke-linecap="round"/>
      <path d="${d}" class="road-dashes" fill="none" stroke-linecap="round"/>
    </svg>
  `;
}

export function renderChapterMapScreen(
  container: HTMLElement,
  save: SaveState,
  activeChapterIdx: number,
  totalWordsCount: number,
  callbacks: {
    onBack: () => void;
    onSelectChapter: (idx: number) => void;
    onSelectDifficulty: (diff: DifficultyId) => void;
    onSelectTrack: (track: VocabTrack) => void;
    onLaunchLevel: (levelId: number) => void;
    onLaunchExpert: (expertId: number) => void;
    onLaunchReview?: () => void;
  },
): void {
  const langMeta = LANG_META[save.lang];
  const starsTotal = getTotalCampaignStars(save);
  const dueCount = getDueReviewWords(save).length;
  const safeIdx = Math.max(0, Math.min(CHAPTERS.length - 1, activeChapterIdx));
  const chapter = CHAPTERS[safeIdx];
  const clearedTotal = getCampaignClearedCount(save);
  const expertOpen = isExpertUnlocked(save);
  const expertCleared = Object.values(save.expertLevels).filter((l) => l?.completed).length;

  const chapterTabsHtml = CHAPTERS.map((ch, idx) => {
    let badge = '';
    if (ch.isExpert) {
      badge = expertOpen ? `${expertCleared}/20` : '🔒';
    } else {
      let c = 0;
      for (let id = ch.startLevel; id <= ch.endLevel; id++) if (save.levels[id]?.completed) c += 1;
      badge = `${c}/10`;
    }
    return `
      <button id="chap-tab-${ch.id}" class="chap-tab ${idx === safeIdx ? 'active' : ''} ${ch.isExpert ? 'expert-tab' : ''}" data-cidx="${idx}">
        <span>${ch.emoji} ${ch.shortTitle}</span>
        <small>${badge}</small>
      </button>
    `;
  }).join('');

  let stageBodyHtml = '';

  if (chapter.isExpert && !expertOpen) {
    const pct = Math.min(100, Math.round((clearedTotal / EXPERT_UNLOCK_LEVELS) * 100));
    const exclusivePlates = PLATE_SKINS.filter((s) => s.expertRequired);
    const exclusiveKeys = KEY_SKINS.filter((s) => s.expertRequired);
    stageBodyHtml = `
      <div class="expert-lock-box">
        <div class="expert-lock-crown">👑</div>
        <h3>Цитадель Експертів (режим 50+)</h3>
        <p>Пройди 50 рівнів основної кампанії, щоб відкрити надскладні рівні з 400+ рідкісними словами C2, штрафом −25 оч. та 4 ексклюзивними скінами!</p>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="progress-caption">Прогрес відкриття: <strong>${clearedTotal} / ${EXPERT_UNLOCK_LEVELS} рівнів</strong> (${pct}%)</div>
        <div class="expert-skin-preview-grid">
          ${exclusivePlates.map((s) => `
            <div class="exp-preview-item">
              <div class="exp-swatch" style="background:${s.preview};"></div>
              <strong>${s.name}</strong>
              <small>Награда за E${s.expertRequired}</small>
            </div>
          `).join('')}
          ${exclusiveKeys.map((s) => `
            <div class="exp-preview-item">
              <div class="exp-swatch" style="background:rgba(12,16,28,0.65);display:flex;align-items:center;justify-content:center;">
                <span class="key-swatch-circle" style="background:${s.bg};color:${s.fg};border-color:${s.ring};width:24px;height:24px;font-size:11px;">A</span>
              </div>
              <strong>${s.name}</strong>
              <small>Награда за E${s.expertRequired}</small>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  } else {
    const isExp = Boolean(chapter.isExpert);
    const ids = isExp
      ? Array.from({ length: 20 }, (_, i) => i + 1)
      : Array.from({ length: 10 }, (_, i) => chapter.startLevel + i);
    const stepY = 74;
    const startY = 38;
    const totalH = startY + (ids.length - 1) * stepY + 42;
    const milestoneMap: Record<number, string> = { 3: '🎨 Хронос', 5: '🎨 Астролябія', 10: '🎨 Сяйво', 15: '🎨 Алмаз' };

    const nodesHtml = ids
      .map((id, i) => {
        const xPct = NODE_X_PERCENT[i % NODE_X_PERCENT.length];
        const yPx = startY + i * stepY;
        const meta = getLevelMeta(id);
        const prog = isExp ? save.expertLevels[id] : save.levels[id];
        const cleared = Boolean(prog?.completed);
        const isCurrent = isExp ? id === save.highestExpertLevel : id === save.highestUnlockedLevel;
        const stars = prog?.bestStars ?? 0;
        const sideClass = xPct > 55 ? 'label-left' : 'label-right';
        const caption = isExp
          ? milestoneMap[id] ?? (meta.isBoss ? `👑 Бос E${id}` : `Експерт C2`)
          : meta.isBoss
            ? `👑 ${meta.silhouetteLabel}`
            : `${id >= 15 ? '5 ш.' : id >= 7 ? '4 ш.' : '3 ш.'}`;
        return `
          <div class="map-node-wrap ${sideClass}" style="left:${xPct}%;top:${yPx}px;">
            <button id="${isExp ? `btn-expert-${id}` : `btn-level-${id}`}"
              class="map-node ${meta.isBoss ? 'boss' : ''} ${cleared ? 'cleared' : ''} ${isCurrent ? 'current' : ''} ${isExp ? 'expert-node' : ''}"
              data-node-id="${id}" data-is-expert="${isExp ? '1' : '0'}">
              ${isExp ? `E${id}` : id}
              ${meta.isBoss ? `<span class="node-crown">${ICONS.crown}</span>` : ''}
              ${cleared ? `<span class="node-check">✓</span>` : ''}
            </button>
            <div class="map-node-label">
              <strong>${caption}</strong>
              ${cleared ? `<span class="node-stars">${'★'.repeat(Math.min(3, stars))}${'☆'.repeat(Math.max(0, 3 - stars))}</span>` : ''}
            </div>
          </div>
        `;
      })
      .join('');

    stageBodyHtml = `
      <div class="chapter-winding-wrap" style="height:${totalH}px;">
        ${buildWindingSvg(ids.length, stepY, startY)}
        ${nodesHtml}
      </div>
    `;
  }

  const chapterClearedCount = chapter.isExpert
    ? expertCleared
    : Array.from({ length: 10 }, (_, i) => chapter.startLevel + i).filter((id) => save.levels[id]?.completed).length;
  const chapterTotal = chapter.isExpert ? 20 : 10;

  container.innerHTML = `
    <div class="screen-header">
      <button id="btn-map-back" class="icon-btn" title="До меню">${ICONS.back}</button>
      <h1 class="screen-title">Мапа глав ${langMeta.flag}</h1>
      <span class="gear-badge" title="Зібрано зірок">★ ${starsTotal.earned}/${starsTotal.max}</span>
    </div>

    ${
      dueCount > 0 && callbacks.onLaunchReview
        ? `<button id="btn-map-review" class="secondary-btn" style="font-size:12px;padding:7px 12px;border-color:var(--brass-bright);">🔁 Черга повторення: ${dueCount} сл. чекають</button>`
        : ''
    }

    <div class="chap-tabs-row">${chapterTabsHtml}</div>

    <div class="chapter-stage chapter-${chapter.theme}">
      <div class="chapter-banner">
        <div class="chapter-banner-icon">${chapter.emoji}</div>
        <div style="flex:1;min-width:0;">
          <div class="chapter-banner-title">${chapter.title}</div>
          <div class="chapter-banner-lore">${chapter.lore}</div>
        </div>
        <span class="chapter-count-pill">${chapterClearedCount}/${chapterTotal}</span>
      </div>
      ${stageBodyHtml}
    </div>

    ${
      chapter.isExpert
        ? ''
        : `
      <div class="brass-panel">
        <p class="section-label"><span>Складність головоломки</span><span>${DIFFICULTY_META[save.difficulty].label}</span></p>
        <div class="pill-row-3">
          ${DIFF_KEYS.map((dk) => `<button id="map-diff-${dk}" class="diff-chip ${save.difficulty === dk ? 'active' : ''}" data-diff="${dk}"><strong>${DIFFICULTY_META[dk].label}</strong><span>${DIFFICULTY_META[dk].sub}</span></button>`).join('')}
        </div>
      </div>

      <div class="brass-panel">
        <p class="section-label"><span>Тематичний словник (${totalWordsCount} слів)</span><span>${TRACK_META[save.track].label}</span></p>
        <div class="track-grid">
          ${TRACK_KEYS.map((tk) => `<button id="map-track-${tk.toLowerCase()}" class="track-chip ${save.track === tk ? 'active' : ''}" data-track="${tk}"><strong>${TRACK_META[tk].label}</strong><span>${TRACK_META[tk].sub}</span></button>`).join('')}
        </div>
      </div>
    `
    }
  `;

  document.getElementById('btn-map-back')!.onclick = callbacks.onBack;
  document.getElementById('btn-map-review')?.addEventListener('click', () => callbacks.onLaunchReview?.());
  container.querySelectorAll<HTMLButtonElement>('[data-cidx]').forEach((b) => {
    b.onclick = () => callbacks.onSelectChapter(Number(b.dataset.cidx));
  });
  container.querySelectorAll<HTMLButtonElement>('[data-diff]').forEach((b) => {
    b.onclick = () => callbacks.onSelectDifficulty(b.dataset.diff as DifficultyId);
  });
  container.querySelectorAll<HTMLButtonElement>('[data-track]').forEach((b) => {
    b.onclick = () => callbacks.onSelectTrack(b.dataset.track as VocabTrack);
  });
  container.querySelectorAll<HTMLButtonElement>('[data-node-id]').forEach((b) => {
    b.onclick = () => {
      const id = Number(b.dataset.nodeId);
      if (b.dataset.isExpert === '1') callbacks.onLaunchExpert(id);
      else callbacks.onLaunchLevel(id);
    };
  });
}
