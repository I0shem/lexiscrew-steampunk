import type { ChapterThemeId, KeySkinId, PlateSkinId, ThemeId } from '../data/types';
import type { ActivePlank, ActiveScrew, PhysicsBoard } from './PhysicsBoard';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  vAngle: number;
  life: number;
  maxLife: number;
  color: string;
  shape: 'shard' | 'spark' | 'steam' | 'splinter' | 'confetti' | 'star';
}

export interface FlyingKeyEffect {
  token: string;
  isDigraph: boolean;
  isDiacritic?: boolean;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  progress: number;
  toBuffer: boolean;
}

interface Snowflake {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  phase: number;
}

interface LayerStyle {
  fillTop: string;
  fillBot: string;
  rim: string;
  inner: string;
  rivet: string;
}

const THEME_LAYERS: Record<ThemeId, LayerStyle[]> = {
  christmas: [
    { fillTop: 'hsla(152, 48%, 32%, 0.72)', fillBot: 'hsla(155, 52%, 17%, 0.78)', rim: 'hsla(142, 48%, 56%, 0.80)', inner: 'hsla(154, 42%, 12%, 0.65)', rivet: '#e8c26d' },
    { fillTop: 'hsla(356, 62%, 44%, 0.68)', fillBot: 'hsla(354, 62%, 24%, 0.75)', rim: 'hsla(6, 72%, 68%, 0.82)', inner: 'hsla(354, 52%, 14%, 0.66)', rivet: '#f3d485' },
    { fillTop: 'hsla(36, 76%, 50%, 0.68)', fillBot: 'hsla(28, 70%, 28%, 0.75)', rim: 'hsla(44, 86%, 72%, 0.84)', inner: 'hsla(24, 58%, 18%, 0.64)', rivet: '#fbe2a4' },
    { fillTop: 'hsla(198, 56%, 68%, 0.66)', fillBot: 'hsla(202, 48%, 42%, 0.73)', rim: 'hsla(196, 82%, 86%, 0.85)', inner: 'hsla(200, 44%, 24%, 0.60)', rivet: '#f6eed8' },
    { fillTop: 'hsla(45, 78%, 58%, 0.72)', fillBot: 'hsla(36, 72%, 34%, 0.78)', rim: 'hsla(48, 92%, 84%, 0.90)', inner: 'hsla(32, 60%, 20%, 0.65)', rivet: '#fff3cb' },
  ],
  dark: [
    { fillTop: 'hsla(174, 42%, 38%, 0.67)', fillBot: 'hsla(176, 46%, 22%, 0.72)', rim: 'hsla(169, 44%, 58%, 0.78)', inner: 'hsla(174, 30%, 16%, 0.62)', rivet: '#c29954' },
    { fillTop: 'hsla(36, 72%, 52%, 0.66)', fillBot: 'hsla(30, 68%, 31%, 0.72)', rim: 'hsla(42, 82%, 72%, 0.80)', inner: 'hsla(26, 56%, 20%, 0.62)', rivet: '#e0ba72' },
    { fillTop: 'hsla(9, 58%, 49%, 0.66)', fillBot: 'hsla(6, 54%, 28%, 0.72)', rim: 'hsla(16, 66%, 69%, 0.78)', inner: 'hsla(4, 48%, 16%, 0.64)', rivet: '#d89b6a' },
    { fillTop: 'hsla(42, 42%, 72%, 0.67)', fillBot: 'hsla(38, 36%, 48%, 0.73)', rim: 'hsla(44, 62%, 86%, 0.82)', inner: 'hsla(32, 34%, 26%, 0.60)', rivet: '#f0d8a0' },
    { fillTop: 'hsla(192, 36%, 44%, 0.68)', fillBot: 'hsla(196, 42%, 22%, 0.75)', rim: 'hsla(190, 52%, 64%, 0.82)', inner: 'hsla(196, 36%, 14%, 0.64)', rivet: '#d9b980' },
  ],
  light: [
    { fillTop: 'hsla(168, 42%, 44%, 0.62)', fillBot: 'hsla(172, 46%, 29%, 0.70)', rim: 'hsla(170, 46%, 24%, 0.80)', inner: 'hsla(170, 40%, 16%, 0.48)', rivet: '#7a5422' },
    { fillTop: 'hsla(38, 76%, 54%, 0.62)', fillBot: 'hsla(30, 68%, 38%, 0.70)', rim: 'hsla(28, 66%, 26%, 0.80)', inner: 'hsla(24, 58%, 16%, 0.48)', rivet: '#613f16' },
    { fillTop: 'hsla(8, 62%, 52%, 0.60)', fillBot: 'hsla(6, 56%, 36%, 0.69)', rim: 'hsla(6, 56%, 25%, 0.82)', inner: 'hsla(4, 50%, 15%, 0.50)', rivet: '#71381e' },
    { fillTop: 'hsla(202, 54%, 58%, 0.58)', fillBot: 'hsla(204, 48%, 38%, 0.68)', rim: 'hsla(204, 50%, 24%, 0.80)', inner: 'hsla(204, 44%, 18%, 0.48)', rivet: '#4c5c6b' },
    { fillTop: 'hsla(44, 62%, 60%, 0.62)', fillBot: 'hsla(34, 56%, 40%, 0.72)', rim: 'hsla(32, 58%, 26%, 0.82)', inner: 'hsla(28, 48%, 18%, 0.50)', rivet: '#6e4c1b' },
  ],
};

const SKIN_LAYERS: Partial<Record<PlateSkinId, LayerStyle[]>> = {
  stained: [
    { fillTop: 'hsla(186, 68%, 36%, 0.74)', fillBot: 'hsla(192, 72%, 18%, 0.82)', rim: '#f0ca6a', inner: '#2a1c0a', rivet: '#f5d98a' },
    { fillTop: 'hsla(348, 68%, 42%, 0.74)', fillBot: 'hsla(346, 72%, 22%, 0.82)', rim: '#f0ca6a', inner: '#2a1c0a', rivet: '#f5d98a' },
    { fillTop: 'hsla(40, 82%, 52%, 0.74)', fillBot: 'hsla(32, 78%, 28%, 0.82)', rim: '#f0ca6a', inner: '#2a1c0a', rivet: '#f5d98a' },
    { fillTop: 'hsla(142, 56%, 36%, 0.74)', fillBot: 'hsla(146, 60%, 18%, 0.82)', rim: '#f0ca6a', inner: '#2a1c0a', rivet: '#f5d98a' },
    { fillTop: 'hsla(24, 72%, 46%, 0.74)', fillBot: 'hsla(20, 74%, 24%, 0.82)', rim: '#f0ca6a', inner: '#2a1c0a', rivet: '#f5d98a' },
  ],
  candy: [
    { fillTop: 'hsla(356, 68%, 46%, 0.78)', fillBot: 'hsla(354, 68%, 28%, 0.84)', rim: '#fff2dc', inner: '#5e1418', rivet: '#f8dc8c' },
    { fillTop: 'hsla(152, 52%, 38%, 0.76)', fillBot: 'hsla(154, 54%, 20%, 0.82)', rim: '#fff2dc', inner: '#123e28', rivet: '#f8dc8c' },
    { fillTop: 'hsla(356, 68%, 46%, 0.78)', fillBot: 'hsla(354, 68%, 28%, 0.84)', rim: '#fff2dc', inner: '#5e1418', rivet: '#f8dc8c' },
    { fillTop: 'hsla(152, 52%, 38%, 0.76)', fillBot: 'hsla(154, 54%, 20%, 0.82)', rim: '#fff2dc', inner: '#123e28', rivet: '#f8dc8c' },
    { fillTop: 'hsla(40, 78%, 54%, 0.78)', fillBot: 'hsla(32, 74%, 30%, 0.84)', rim: '#fff2dc', inner: '#4f2c0e', rivet: '#f8dc8c' },
  ],
  copper: [
    { fillTop: 'hsla(20, 62%, 46%, 0.74)', fillBot: 'hsla(18, 58%, 24%, 0.80)', rim: '#f0c48e', inner: '#33170b', rivet: '#f7d7ad' },
    { fillTop: 'hsla(30, 66%, 50%, 0.72)', fillBot: 'hsla(26, 64%, 28%, 0.78)', rim: '#f7d49a', inner: '#331d0b', rivet: '#fae0b8' },
    { fillTop: 'hsla(14, 56%, 40%, 0.74)', fillBot: 'hsla(12, 52%, 20%, 0.80)', rim: '#e8ae7d', inner: '#2e120a', rivet: '#f2cba2' },
    { fillTop: 'hsla(38, 60%, 54%, 0.72)', fillBot: 'hsla(34, 56%, 30%, 0.78)', rim: '#f7deaa', inner: '#36220c', rivet: '#ffebb8' },
    { fillTop: 'hsla(24, 62%, 42%, 0.74)', fillBot: 'hsla(20, 60%, 22%, 0.80)', rim: '#f0be88', inner: '#2c1408', rivet: '#f5d2a4' },
  ],
  crystal: [
    { fillTop: 'hsla(194, 72%, 72%, 0.68)', fillBot: 'hsla(200, 62%, 42%, 0.76)', rim: '#eefbff', inner: '#1f4f64', rivet: '#e8f7fc' },
    { fillTop: 'hsla(210, 62%, 76%, 0.66)', fillBot: 'hsla(214, 52%, 44%, 0.75)', rim: '#f4faff', inner: '#254363', rivet: '#eef4ff' },
    { fillTop: 'hsla(182, 58%, 68%, 0.66)', fillBot: 'hsla(188, 52%, 38%, 0.74)', rim: '#ebfcfa', inner: '#184e4b', rivet: '#e6fbf8' },
    { fillTop: 'hsla(200, 46%, 80%, 0.68)', fillBot: 'hsla(204, 42%, 48%, 0.76)', rim: '#ffffff', inner: '#2c4b5c', rivet: '#f2fbff' },
    { fillTop: 'hsla(190, 74%, 76%, 0.70)', fillBot: 'hsla(196, 62%, 42%, 0.78)', rim: '#ffffff', inner: '#164559', rivet: '#eefaff' },
  ],
  clockwork_gold: [
    { fillTop: 'hsla(44, 88%, 58%, 0.78)', fillBot: 'hsla(34, 82%, 30%, 0.85)', rim: '#fff2be', inner: '#3d2506', rivet: '#fff0b3' },
    { fillTop: 'hsla(32, 74%, 48%, 0.78)', fillBot: 'hsla(22, 70%, 24%, 0.84)', rim: '#ffe29c', inner: '#331a05', rivet: '#fde092' },
    { fillTop: 'hsla(48, 92%, 62%, 0.78)', fillBot: 'hsla(38, 84%, 34%, 0.84)', rim: '#fff8d4', inner: '#422c06', rivet: '#fff3ba' },
    { fillTop: 'hsla(28, 66%, 44%, 0.78)', fillBot: 'hsla(20, 62%, 22%, 0.84)', rim: '#f8d288', inner: '#2d1506', rivet: '#f5cd7c' },
    { fillTop: 'hsla(40, 84%, 56%, 0.80)', fillBot: 'hsla(30, 80%, 28%, 0.86)', rim: '#fff0b4', inner: '#362105', rivet: '#ffe899' },
  ],
  aurora: [
    { fillTop: 'hsla(170, 72%, 46%, 0.74)', fillBot: 'hsla(196, 76%, 24%, 0.82)', rim: '#d8fff4', inner: '#0a3338', rivet: '#f8e69a' },
    { fillTop: 'hsla(196, 76%, 54%, 0.74)', fillBot: 'hsla(222, 72%, 28%, 0.82)', rim: '#ddf0ff', inner: '#0f2240', rivet: '#f5dc82' },
    { fillTop: 'hsla(148, 64%, 46%, 0.74)', fillBot: 'hsla(178, 68%, 22%, 0.82)', rim: '#e4ffef', inner: '#0b3828', rivet: '#fae99e' },
    { fillTop: 'hsla(208, 70%, 60%, 0.72)', fillBot: 'hsla(190, 66%, 28%, 0.80)', rim: '#f0faff', inner: '#123244', rivet: '#ffecaa' },
    { fillTop: 'hsla(162, 74%, 50%, 0.74)', fillBot: 'hsla(210, 74%, 26%, 0.82)', rim: '#ecfff9', inner: '#0c2c38', rivet: '#fff0b2' },
  ],
};

export interface RenderContextState {
  board: PhysicsBoard;
  theme: ThemeId;
  chapterTheme?: ChapterThemeId;
  plateSkin: PlateSkinId;
  keySkin: KeySkinId;
  particles: Particle[];
  flyingKeys: FlyingKeyEffect[];
  activeWordTokensNeeded: Set<string>;
  magnifierActive: boolean;
  hintTargetScrewIndex: number | null;
  hammerArmed: boolean;
  hoveredPlankId: string | null;
  hoveredScrewIndex: number | null;
  silhouetteLabel?: string;
}

export class BoardRenderer {
  private ctx: CanvasRenderingContext2D;
  private width: number;
  private height: number;
  private snowflakes: Snowflake[];

  constructor(canvas: HTMLCanvasElement, width: number, height: number) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not initialize 2D context.');
    this.ctx = context;
    this.width = width;
    this.height = height;
    this.snowflakes = Array.from({ length: 28 }, (_, i) => ({
      x: (i * 47.3) % width,
      y: (i * 83.7) % height,
      r: 1.4 + (i % 4) * 0.8,
      speed: 14 + (i % 5) * 6,
      drift: 10 + (i % 3) * 8,
      phase: i * 1.13,
    }));
    this.resize(canvas);
  }

  public resize(canvas: HTMLCanvasElement): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(this.width * dpr);
    canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public render(state: RenderContextState): void {
    const { ctx } = this;
    const { board, theme } = state;

    ctx.clearRect(0, 0, this.width, this.height);
    this.drawBackdrop(board.time, theme, state.chapterTheme, state.silhouetteLabel);

    if (board.keySensor && !board.keySensor.triggered) {
      this.drawHangingKey(board.keySensor.x, board.keySensor.y, board.time, theme);
    }

    let maxLayer = 0;
    for (const p of board.planks) if (p.layer > maxLayer) maxLayer = p.layer;
    for (const s of board.screws) if (s.def.headLayer > maxLayer) maxLayer = s.def.headLayer;

    for (let layer = 0; layer <= maxLayer; layer++) {
      for (const p of board.planks) {
        if (p.removed || p.layer !== layer) continue;
        this.drawPlank(p, theme, state.plateSkin, state.hammerArmed && state.hoveredPlankId === p.id, state.hammerArmed);
      }
      // Draw taut chains connecting same-layer paired screws on this layer
      this.drawChainsOnLayer(board, layer);
      for (const s of board.screws) {
        if (s.removed || s.def.headLayer !== layer) continue;
        const highlightMatch = state.magnifierActive && state.activeWordTokensNeeded.has(s.def.token);
        const isHintTarget = state.hintTargetScrewIndex === s.def.index;
        const hovered = state.hoveredScrewIndex === s.def.index;
        this.drawScrewKey(s, board.time, state.keySkin, highlightMatch, isHintTarget, hovered);
      }
    }

    // Subtle overlay ring so covered target letters remain easy to locate
    for (const s of board.screws) {
      if (s.removed || !s.covered || !state.activeWordTokensNeeded.has(s.def.token)) continue;
      const r = (s.def.isDigraph ? 29 : 23) + Math.sin(board.time * 5.2) * 2.2;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 206, 86, ${0.42 + Math.sin(board.time * 5.2) * 0.22})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(s.def.x, s.def.y, r, board.time * 0.9, board.time * 0.9 + Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const fk of state.flyingKeys) {
      const t = 1 - Math.pow(1 - fk.progress, 3);
      const x = fk.startX + (fk.targetX - fk.startX) * t;
      const y = fk.startY + (fk.targetY - fk.startY) * t - Math.sin(t * Math.PI) * 38;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1 - 0.18 * t, 1 - 0.18 * t);
      this.drawKeycapGraphic(fk.token, fk.isDigraph, false, false, false, 0, false, null, fk.toBuffer, state.keySkin, fk.isDiacritic);
      ctx.restore();
    }

    for (const pt of state.particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.angle);
      ctx.fillStyle = pt.color;
      if (pt.shape === 'shard') {
        ctx.beginPath();
        ctx.moveTo(0, -pt.size);
        ctx.lineTo(pt.size * 0.65, pt.size * 0.35);
        ctx.lineTo(-pt.size * 0.55, pt.size * 0.6);
        ctx.closePath();
        ctx.fill();
      } else if (pt.shape === 'splinter') {
        ctx.fillRect(-pt.size, -pt.size * 0.35, pt.size * 2, pt.size * 0.7);
      } else if (pt.shape === 'confetti') {
        ctx.fillRect(-pt.size * 0.9, -pt.size * 0.4, pt.size * 1.8, pt.size * 0.8);
      } else if (pt.shape === 'star') {
        this.traceStar(pt.size, pt.size * 0.45, 5);
        ctx.fill();
      } else if (pt.shape === 'steam') {
        ctx.beginPath();
        ctx.arc(0, 0, pt.size * (1.2 - alpha * 0.4), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    this.drawFrameCorners(theme);
  }

  private traceStar(outerR: number, innerR: number, spikes: number): void {
    const { ctx } = this;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (Math.PI * i) / spikes - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  private drawChainsOnLayer(board: PhysicsBoard, layer: number): void {
    const { ctx } = this;
    const drawn = new Set<string>();
    for (const s of board.screws) {
      if (s.removed || s.def.headLayer !== layer || s.chainPartnerIndex === null) continue;
      const p = board.screws[s.chainPartnerIndex];
      if (!p || p.removed) continue;
      const key = `${Math.min(s.def.index, p.def.index)}-${Math.max(s.def.index, p.def.index)}`;
      if (drawn.has(key)) continue;
      drawn.add(key);

      ctx.save();
      ctx.strokeStyle = 'rgba(20, 14, 10, 0.55)';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(s.def.x, s.def.y);
      ctx.lineTo(p.def.x, p.def.y);
      ctx.stroke();

      ctx.strokeStyle = '#dfb868';
      ctx.lineWidth = 3.2;
      ctx.setLineDash([7, 4]);
      ctx.beginPath();
      ctx.moveTo(s.def.x, s.def.y);
      ctx.lineTo(p.def.x, p.def.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  private drawBackdrop(time: number, theme: ThemeId, chapterTheme?: ChapterThemeId, silhouetteLabel?: string): void {
    const { ctx } = this;
    const bg = ctx.createRadialGradient(this.width * 0.5, this.height * 0.34, 30, this.width * 0.5, this.height * 0.5, 340);

    if (theme === 'light') {
      if (chapterTheme === 'observatory') {
        bg.addColorStop(0, '#eef0f6'); bg.addColorStop(0.6, '#d9e0ec'); bg.addColorStop(1, '#bec8da');
      } else if (chapterTheme === 'cathedral') {
        bg.addColorStop(0, '#edf6fa'); bg.addColorStop(0.6, '#d6e7f0'); bg.addColorStop(1, '#b8d1df');
      } else if (chapterTheme === 'citadel') {
        bg.addColorStop(0, '#f8f0da'); bg.addColorStop(0.6, '#e6d4ab'); bg.addColorStop(1, '#cab07c');
      } else {
        bg.addColorStop(0, '#f5ecda'); bg.addColorStop(0.6, '#e8d8bc'); bg.addColorStop(1, '#d3bea0');
      }
    } else if (chapterTheme === 'observatory') {
      bg.addColorStop(0, '#1f2d52'); bg.addColorStop(0.58, '#131d38'); bg.addColorStop(1, '#090f20');
    } else if (chapterTheme === 'foundry') {
      bg.addColorStop(0, '#442819'); bg.addColorStop(0.58, '#2b1910'); bg.addColorStop(1, '#180d08');
    } else if (chapterTheme === 'cathedral') {
      bg.addColorStop(0, '#1a3f52'); bg.addColorStop(0.58, '#102836'); bg.addColorStop(1, '#08161f');
    } else if (chapterTheme === 'express') {
      bg.addColorStop(0, '#471f24'); bg.addColorStop(0.58, '#2b1216'); bg.addColorStop(1, '#18090c');
    } else if (chapterTheme === 'citadel') {
      bg.addColorStop(0, '#292238'); bg.addColorStop(0.58, '#161221'); bg.addColorStop(1, '#0b0912');
    } else if (theme === 'christmas') {
      bg.addColorStop(0, '#1d4432'); bg.addColorStop(0.58, '#10281d'); bg.addColorStop(1, '#081710');
    } else {
      bg.addColorStop(0, '#32251d'); bg.addColorStop(0.58, '#211813'); bg.addColorStop(1, '#140e0b');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle organic woodgrain / linen texture lines
    ctx.save();
    ctx.strokeStyle =
      theme === 'light'
        ? 'rgba(110, 78, 42, 0.065)'
        : theme === 'christmas'
          ? 'rgba(222, 200, 140, 0.04)'
          : 'rgba(205, 160, 100, 0.04)';
    ctx.lineWidth = 1;
    for (let y = 12; y < this.height; y += 14) {
      const wave = Math.sin(y * 0.09) * 3.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(this.width * 0.33, y + wave, this.width * 0.66, y - wave, this.width, y + wave * 0.4);
      ctx.stroke();
    }

    // Chapter-specific rotating watermark motif
    ctx.save();
    ctx.translate(this.width * 0.5, this.height * 0.52);
    ctx.rotate(time * 0.045);
    ctx.strokeStyle =
      theme === 'light'
        ? 'rgba(122, 86, 40, 0.13)'
        : chapterTheme === 'citadel'
          ? 'rgba(248, 222, 130, 0.16)'
          : theme === 'christmas'
            ? 'rgba(242, 212, 126, 0.12)'
            : 'rgba(189, 146, 74, 0.11)';
    ctx.lineWidth = 2.4;

    if (chapterTheme === 'observatory') {
      ctx.beginPath(); ctx.arc(0, 0, 118, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, 118, 52, 0.4, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, 118, 52, -0.4, 0, Math.PI * 2); ctx.stroke();
      this.traceStar(32, 12, 8); ctx.stroke();
    } else if (chapterTheme === 'foundry') {
      for (let g = 0; g < 2; g++) {
        ctx.save();
        ctx.translate(g === 0 ? -42 : 48, g === 0 ? -24 : 30);
        ctx.rotate(g === 0 ? 0 : -time * 0.09);
        ctx.beginPath(); ctx.arc(0, 0, 56, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 10; i++) {
          const a = (Math.PI * 2 * i) / 10;
          ctx.beginPath(); ctx.moveTo(Math.cos(a) * 56, Math.sin(a) * 56); ctx.lineTo(Math.cos(a) * 70, Math.sin(a) * 70); ctx.stroke();
        }
        ctx.restore();
      }
    } else if (chapterTheme === 'cathedral') {
      ctx.beginPath(); ctx.arc(0, 0, 116, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * i) / 4;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 62, Math.sin(a) * 62, 46, 18, a, 0, Math.PI * 2); ctx.stroke();
      }
    } else if (chapterTheme === 'express') {
      ctx.beginPath(); ctx.arc(0, 0, 114, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 16; i++) {
        const a = (Math.PI * i) / 8;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26); ctx.lineTo(Math.cos(a) * 114, Math.sin(a) * 114); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
    } else if (chapterTheme === 'citadel') {
      ctx.beginPath(); ctx.arc(0, 0, 122, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2); ctx.stroke();
      this.traceStar(112, 54, 12); ctx.stroke();
    } else if (theme === 'christmas') {
      // Decorative 6-point golden snowflake watermark
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * i) / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 116, Math.sin(a) * 116);
        ctx.stroke();
        const bx = Math.cos(a) * 76;
        const by = Math.sin(a) * 76;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a + 0.65) * 28, by + Math.sin(a + 0.65) * 28);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a - 0.65) * 28, by + Math.sin(a - 0.65) * 28);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, 118, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 88, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 88, Math.sin(a) * 88);
        ctx.lineTo(Math.cos(a) * 118, Math.sin(a) * 118);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Gently drifting snowflakes in Christmas theme or Cathedral chapter
    if (theme === 'christmas' || chapterTheme === 'cathedral') {
      ctx.fillStyle = theme === 'light' ? 'rgba(116, 152, 184, 0.35)' : 'rgba(255, 250, 238, 0.42)';
      for (const sf of this.snowflakes) {
        const x = (sf.x + Math.sin(time * 0.7 + sf.phase) * sf.drift + this.width) % this.width;
        const y = (sf.y + time * sf.speed) % this.height;
        ctx.beginPath();
        ctx.arc(x, y, sf.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (silhouetteLabel) {
      ctx.font = '600 11px ui-monospace, monospace';
      ctx.fillStyle = theme === 'light' ? 'rgba(92, 62, 26, 0.56)' : 'rgba(222, 184, 116, 0.42)';
      ctx.textAlign = 'center';
      ctx.fillText(`СИЛУЕТ: ${silhouetteLabel.toUpperCase()}`, this.width / 2, this.height - 16);
    }

    ctx.restore();
  }

  private drawFrameCorners(theme: ThemeId): void {
    const { ctx } = this;
    ctx.save();
    ctx.strokeStyle =
      theme === 'light'
        ? 'rgba(138, 98, 44, 0.45)'
        : theme === 'christmas'
          ? 'rgba(235, 196, 102, 0.48)'
          : 'rgba(198, 152, 78, 0.38)';
    ctx.lineWidth = 2;
    ctx.strokeRect(5, 5, this.width - 10, this.height - 10);
    ctx.strokeStyle = theme === 'light' ? 'rgba(120, 84, 38, 0.3)' : 'rgba(90, 62, 32, 0.65)';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, this.width - 20, this.height - 20);
    [
      [16, 16],
      [this.width - 16, 16],
      [16, this.height - 16],
      [this.width - 16, this.height - 16],
    ].forEach(([rx, ry]) => {
      const grad = ctx.createRadialGradient(rx - 1.5, ry - 1.5, 0.5, rx, ry, 5);
      grad.addColorStop(0, theme === 'christmas' ? '#fde69e' : '#f3d99d');
      grad.addColorStop(0.6, theme === 'christmas' ? '#c9933c' : '#b7853d');
      grad.addColorStop(1, '#583b17');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(rx, ry, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  private drawHangingKey(x: number, y: number, time: number, theme: ThemeId): void {
    const { ctx } = this;
    const sway = Math.sin(time * 2.4) * 0.14;
    const isLight = theme === 'light';
    ctx.save();
    ctx.strokeStyle = isLight ? 'rgba(116, 76, 28, 0.72)' : 'rgba(218, 178, 96, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(x, y - 40);
    ctx.lineTo(x, y - 10);
    ctx.stroke();
    ctx.setLineDash([]);
    const haloR = 24 + Math.sin(time * 3.5) * 4;
    const halo = ctx.createRadialGradient(x, y, 4, x, y, haloR);
    halo.addColorStop(0, isLight ? 'rgba(168, 112, 28, 0.34)' : 'rgba(240, 198, 92, 0.48)');
    halo.addColorStop(1, 'rgba(240, 198, 92, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, haloR, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(x, y);
    ctx.rotate(sway);
    const kg = ctx.createLinearGradient(-12, -12, 12, 18);
    if (isLight) {
      kg.addColorStop(0, '#a87024');
      kg.addColorStop(0.5, '#7c4d14');
      kg.addColorStop(1, '#4a2c0a');
    } else {
      kg.addColorStop(0, '#fbe5a8');
      kg.addColorStop(0.5, '#c9933c');
      kg.addColorStop(1, '#7a521b');
    }
    ctx.strokeStyle = kg;
    ctx.fillStyle = kg;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, -10, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillRect(-2.2, -2, 4.4, 22);
    ctx.fillRect(2, 11, 7, 3.2);
    ctx.fillRect(2, 16, 5, 3);
    ctx.restore();
  }

  private drawPlank(
    p: ActivePlank,
    theme: ThemeId,
    plateSkin: PlateSkinId,
    isHammerTarget: boolean,
    hammerArmed: boolean,
  ): void {
    const { ctx } = this;
    const palette = (plateSkin !== 'default' && SKIN_LAYERS[plateSkin]) || THEME_LAYERS[theme];
    const style = palette[p.layer % palette.length];
    const verts = p.localVerts;
    if (verts.length < 3) return;

    const holeR = 9.4;
    let lMinX = Infinity, lMinY = Infinity, lMaxX = -Infinity, lMaxY = -Infinity;
    const outerPath = new Path2D();
    outerPath.moveTo(verts[0].x, verts[0].y);
    for (const v of verts) {
      outerPath.lineTo(v.x, v.y);
      if (v.x < lMinX) lMinX = v.x;
      if (v.y < lMinY) lMinY = v.y;
      if (v.x > lMaxX) lMaxX = v.x;
      if (v.y > lMaxY) lMaxY = v.y;
    }
    outerPath.closePath();

    const platePath = new Path2D(outerPath);
    for (const h of p.holes) {
      platePath.moveTo(h.lx + holeR, h.ly);
      platePath.arc(h.lx, h.ly, holeR, 0, Math.PI * 2, true);
    }

    const lw = lMaxX - lMinX;
    const lh = lMaxY - lMinY;
    const cos = Math.cos(p.angle);
    const sin = Math.sin(p.angle);
    // Transform fixed world extrusion (1.2, 3.6) into plank-local space
    const ex = 1.2 * cos + 3.6 * sin;
    const ey = -1.2 * sin + 3.6 * cos;

    ctx.save();
    ctx.translate(p.cx, p.cy);
    ctx.rotate(p.angle);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // 3D extruded bottom thickness rim + ambient drop shadow
    ctx.save();
    ctx.translate(ex, ey);
    ctx.shadowColor = theme === 'light' ? 'rgba(40, 24, 10, 0.24)' : 'rgba(0, 0, 0, 0.46)';
    ctx.shadowBlur = 11;
    ctx.shadowOffsetY = 4 + p.layer * 1.2;
    ctx.fillStyle = style.inner;
    ctx.fill(platePath, 'evenodd');
    ctx.restore();

    // Base local-space gradient fill (rotates naturally with the plank)
    const grad = ctx.createLinearGradient(lMinX, lMinY, lMaxX, lMaxY);
    grad.addColorStop(0, style.fillTop);
    grad.addColorStop(1, style.fillBot);
    ctx.fillStyle = grad;
    ctx.fill(platePath, 'evenodd');

    // Interior surface details clipped cleanly with punched-out holes
    ctx.save();
    ctx.clip(platePath, 'evenodd');

    if (plateSkin === 'candy') {
      ctx.save();
      ctx.rotate(-Math.PI / 4);
      ctx.fillStyle = 'rgba(255, 246, 234, 0.24)';
      for (let x = -220; x < 220; x += 28) {
        ctx.fillRect(x, -220, 12, 440);
      }
      ctx.restore();
    } else if (plateSkin === 'stained') {
      ctx.strokeStyle = 'rgba(248, 214, 120, 0.35)';
      ctx.lineWidth = 1.6;
      for (let x = -140; x <= 140; x += 36) {
        ctx.beginPath();
        ctx.moveTo(x, -120);
        ctx.lineTo(x + 36, 120);
        ctx.moveTo(x + 36, -120);
        ctx.lineTo(x, 120);
        ctx.stroke();
      }
    } else if (plateSkin === 'crystal') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.beginPath();
      ctx.moveTo(-140, -24);
      ctx.lineTo(40, -110);
      ctx.lineTo(140, 10);
      ctx.lineTo(-40, 90);
      ctx.closePath();
      ctx.fill();
    } else if (plateSkin === 'clockwork_gold') {
      ctx.strokeStyle = 'rgba(255, 240, 180, 0.34)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(-28, 0, 32, 0, Math.PI * 2);
      ctx.arc(32, 0, 22, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * i) / 4;
        ctx.beginPath();
        ctx.moveTo(-28 + Math.cos(a) * 32, Math.sin(a) * 32);
        ctx.lineTo(-28 + Math.cos(a) * 39, Math.sin(a) * 39);
        ctx.stroke();
      }
    } else if (plateSkin === 'aurora') {
      ctx.save();
      ctx.rotate(-0.35);
      const aur = ctx.createLinearGradient(-150, 0, 150, 0);
      aur.addColorStop(0, 'rgba(72, 232, 184, 0)');
      aur.addColorStop(0.35, 'rgba(72, 232, 184, 0.25)');
      aur.addColorStop(0.65, 'rgba(130, 212, 255, 0.25)');
      aur.addColorStop(1, 'rgba(248, 224, 130, 0)');
      ctx.fillStyle = aur;
      ctx.fillRect(-180, -180, 360, 360);
      ctx.restore();
    }

    // Subtle longitudinal brushed metal/glass grain lines
    ctx.strokeStyle = 'rgba(255, 248, 232, 0.05)';
    ctx.lineWidth = 1;
    if (lw >= lh) {
      for (let y = lMinY + 6; y < lMaxY; y += 7) {
        ctx.beginPath();
        ctx.moveTo(lMinX - 4, y);
        ctx.lineTo(lMaxX + 4, y);
        ctx.stroke();
      }
    } else {
      for (let x = lMinX + 6; x < lMaxX; x += 7) {
        ctx.beginPath();
        ctx.moveTo(x, lMinY - 4);
        ctx.lineTo(x, lMaxY + 4);
        ctx.stroke();
      }
    }

    // Multi-stop specular glass/brass sheen
    const sheen = ctx.createLinearGradient(lMinX, lMinY, lMaxX, lMaxY);
    sheen.addColorStop(0, 'rgba(255, 248, 230, 0.24)');
    sheen.addColorStop(0.24, 'rgba(255, 248, 230, 0.05)');
    sheen.addColorStop(0.48, 'rgba(255, 248, 230, 0.16)');
    sheen.addColorStop(0.55, 'rgba(255, 248, 230, 0)');
    sheen.addColorStop(0.88, 'rgba(255, 248, 230, 0.09)');
    sheen.addColorStop(1, 'rgba(255, 248, 230, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(lMinX - 4, lMinY - 4, lw + 8, lh + 8);

    // Engraved ornaments in local plank coordinates
    if (p.ornament === 'dial') {
      const dialR = Math.min(lw, lh) * 0.34;
      ctx.strokeStyle = 'rgba(248, 229, 178, 0.36)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(20, dialR), 0, Math.PI * 2);
      ctx.stroke();
      const tickOuter = Math.max(20, dialR);
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (tickOuter - 7), Math.sin(a) * (tickOuter - 7));
        ctx.lineTo(Math.cos(a) * tickOuter, Math.sin(a) * tickOuter);
        ctx.stroke();
      }
    } else if (p.ornament === 'gear') {
      ctx.strokeStyle = 'rgba(250, 228, 174, 0.34)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 21, Math.sin(a) * 21);
        ctx.lineTo(Math.cos(a) * 26, Math.sin(a) * 26);
        ctx.stroke();
      }
    } else if (p.ornament === 'stripe') {
      ctx.strokeStyle = 'rgba(255, 236, 192, 0.28)';
      ctx.lineWidth = 1.4;
      if (lw >= lh) {
        ctx.beginPath();
        ctx.moveTo(lMinX + 8, -3.5);
        ctx.lineTo(lMaxX - 8, -3.5);
        ctx.moveTo(lMinX + 8, 3.5);
        ctx.lineTo(lMaxX - 8, 3.5);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(-3.5, lMinY + 8);
        ctx.lineTo(-3.5, lMaxY - 8);
        ctx.moveTo(3.5, lMinY + 8);
        ctx.lineTo(3.5, lMaxY - 8);
        ctx.stroke();
      }
    } else if (p.ornament === 'rivets') {
      const targetCount = Math.min(8, Math.max(4, Math.round((lw + lh) / 48)));
      const step = Math.max(1, Math.floor(verts.length / targetCount));
      for (let i = 0; i < verts.length; i += step) {
        const v = verts[i];
        const dist = Math.hypot(v.x, v.y) || 1;
        const rx = v.x - (v.x / dist) * 9;
        const ry = v.y - (v.y / dist) * 9;
        if (p.holes.some((h) => Math.hypot(h.lx - rx, h.ly - ry) < 18)) continue;
        ctx.beginPath();
        ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = style.rivet;
        ctx.fill();
        ctx.lineWidth = 0.7;
        ctx.strokeStyle = 'rgba(20, 12, 6, 0.55)';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(rx - 0.6, ry - 0.6, 0.75, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 250, 232, 0.65)';
        ctx.fill();
      }
    } else if (p.ornament === 'holly') {
      ctx.strokeStyle = 'rgba(248, 222, 146, 0.38)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(-90, 12);
      ctx.quadraticCurveTo(0, 26, 90, 12);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (p.ornament === 'star') {
      ctx.fillStyle = 'rgba(255, 238, 160, 0.38)';
      this.traceStar(22, 10, 5);
      ctx.fill();
    }

    // Crisp inner bevel highlight along top edge inside clip
    ctx.save();
    ctx.translate(1, 1.2);
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = 'rgba(255, 250, 232, 0.28)';
    ctx.stroke(outerPath);
    ctx.restore();

    ctx.restore();

    // Beveled outer rim
    ctx.lineWidth = isHammerTarget ? 3.5 : p.highlightTimer > 0 ? 3.2 : 2.2;
    ctx.strokeStyle = isHammerTarget
      ? '#f7cf73'
      : p.highlightTimer > 0
        ? '#f4a261'
        : hammerArmed
          ? 'rgba(247, 207, 115, 0.6)'
          : style.rim;
    ctx.stroke(outerPath);

    ctx.lineWidth = 0.85;
    ctx.strokeStyle = style.inner;
    ctx.stroke(outerPath);

    // Machined brass grommets around each real punched-out screw hole
    for (const h of p.holes) {
      const ringOuter = 12.5;
      const gGrad = ctx.createLinearGradient(h.lx - ringOuter, h.ly - ringOuter, h.lx + ringOuter, h.ly + ringOuter);
      gGrad.addColorStop(0, style.rivet);
      gGrad.addColorStop(0.55, style.rim);
      gGrad.addColorStop(1, style.inner);
      ctx.beginPath();
      ctx.arc(h.lx, h.ly, ringOuter, 0, Math.PI * 2);
      ctx.arc(h.lx, h.ly, holeR, 0, Math.PI * 2, true);
      ctx.fillStyle = gGrad;
      ctx.fill('evenodd');

      ctx.beginPath();
      ctx.arc(h.lx, h.ly, holeR, 0, Math.PI * 2);
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = 'rgba(18, 12, 6, 0.62)';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(h.lx, h.ly, ringOuter, 0, Math.PI * 2);
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = 'rgba(255, 248, 224, 0.42)';
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawScrewKey(
    s: ActiveScrew,
    time: number,
    keySkin: KeySkinId,
    highlightMatch: boolean,
    isHintTarget: boolean,
    hovered: boolean,
  ): void {
    const { ctx } = this;
    const shakeX = s.shakeTimer > 0 ? Math.sin(time * 55) * 4.5 : 0;
    const scale =
      s.pulseTimer > 0
        ? 1 + Math.sin(s.pulseTimer * 18) * 0.14
        : hovered && !s.covered && !s.frosted && !s.locked
          ? 1.08
          : 1;

    ctx.save();
    ctx.translate(s.def.x + shakeX, s.def.y);
    ctx.scale(scale, scale);

    if (highlightMatch) {
      const rad = s.def.isDigraph ? 36 : 30;
      const g = ctx.createRadialGradient(0, 0, 12, 0, 0, rad);
      g.addColorStop(0, `rgba(244, 194, 88, ${0.58 + Math.sin(time * 7.5) * 0.25})`);
      g.addColorStop(1, 'rgba(244, 194, 88, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    if (isHintTarget) {
      const rOuter = (s.def.isDigraph ? 33 : 27) + Math.sin(time * 8) * 3.5;
      ctx.strokeStyle = '#ffda6b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, rOuter, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#c83e32';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, rOuter + 5, time * 2, time * 2 + Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    this.drawKeycapGraphic(
      s.def.token,
      s.def.isDigraph,
      s.covered,
      s.frosted,
      s.locked,
      s.armoredTurns,
      s.chainPartnerIndex !== null,
      s.steamMoves,
      false,
      keySkin,
      s.def.isDiacritic,
    );

    ctx.restore();
  }

  private drawKeycapGraphic(
    token: string,
    isDigraph: boolean,
    covered: boolean,
    frosted: boolean,
    locked: boolean,
    armoredTurns: number,
    isChained: boolean,
    steamMoves: number | null,
    isBufferTint: boolean,
    keySkin: KeySkinId,
    isDiacritic = false,
  ): void {
    const { ctx } = this;
    const rx = isDigraph ? 26 : 19;
    const ry = 19;

    ctx.save();
    if (covered) ctx.globalAlpha = 0.86;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 3, rx + 1, ry + 1, 0, 0, Math.PI * 2);
    ctx.fill();

    if (armoredTurns > 1) {
      ctx.save();
      ctx.fillStyle = '#5c5955';
      ctx.strokeStyle = '#dfd0ab';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        const hx = Math.cos(a) * (rx + 4.5);
        const hy = Math.sin(a) * (ry + 4.5);
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    const bezel = ctx.createLinearGradient(-rx, -ry, rx, ry);
    if (isDiacritic && !frosted && !locked) {
      bezel.addColorStop(0, '#fff3b8');
      bezel.addColorStop(0.5, '#e0a526');
      bezel.addColorStop(1, '#7c4d08');
    } else if (keySkin === 'festive') {
      bezel.addColorStop(0, '#58c28a');
      bezel.addColorStop(0.5, '#2b7a52');
      bezel.addColorStop(1, '#184a31');
    } else if (keySkin === 'royal_gold') {
      bezel.addColorStop(0, '#fff0b2');
      bezel.addColorStop(0.5, '#c48f2d');
      bezel.addColorStop(1, '#5e3c0c');
    } else if (keySkin === 'celestial') {
      bezel.addColorStop(0, '#fae69e');
      bezel.addColorStop(0.5, '#c9a04c');
      bezel.addColorStop(1, '#4c3e20');
    } else if (keySkin === 'diamond') {
      bezel.addColorStop(0, '#ffffff');
      bezel.addColorStop(0.5, '#8ad4eb');
      bezel.addColorStop(1, '#4b7a94');
    } else if (isDigraph || keySkin === 'obsidian') {
      bezel.addColorStop(0, '#fae09b');
      bezel.addColorStop(0.5, '#cf9438');
      bezel.addColorStop(1, '#754815');
    } else if (isBufferTint) {
      bezel.addColorStop(0, '#d9b584');
      bezel.addColorStop(1, '#6f4c24');
    } else {
      bezel.addColorStop(0, '#f2d38d');
      bezel.addColorStop(0.5, '#b68135');
      bezel.addColorStop(1, '#5e3c16');
    }
    ctx.fillStyle = bezel;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = keySkin === 'diamond' ? '#2c4657' : '#2b1c12';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx - 3, ry - 3, 0, 0, Math.PI * 2);
    ctx.fill();

    const cap = ctx.createRadialGradient(-4, -5, 1, 0, 0, rx - 3);
    if (frosted) {
      cap.addColorStop(0, '#e3f1f5');
      cap.addColorStop(0.65, '#9abcc9');
      cap.addColorStop(1, '#587886');
    } else if (locked) {
      cap.addColorStop(0, '#c8a982');
      cap.addColorStop(1, '#6c4d2e');
    } else if (isDiacritic && keySkin !== 'obsidian' && keySkin !== 'celestial') {
      cap.addColorStop(0, '#fff9d6');
      cap.addColorStop(0.75, '#f4df9e');
      cap.addColorStop(1, '#d4a644');
    } else if (keySkin === 'obsidian') {
      cap.addColorStop(0, '#3e3834');
      cap.addColorStop(0.75, '#211d1b');
      cap.addColorStop(1, '#12100e');
    } else if (keySkin === 'royal_gold') {
      cap.addColorStop(0, '#ffefba');
      cap.addColorStop(0.65, '#e2b14b');
      cap.addColorStop(1, '#a1701e');
    } else if (keySkin === 'celestial') {
      cap.addColorStop(0, '#2a4178');
      cap.addColorStop(0.7, '#162447');
      cap.addColorStop(1, '#0b1228');
    } else if (keySkin === 'diamond') {
      cap.addColorStop(0, '#ffffff');
      cap.addColorStop(0.68, '#dff2fa');
      cap.addColorStop(1, '#a7cfe3');
    } else if (keySkin === 'festive') {
      cap.addColorStop(0, '#fff9f2');
      cap.addColorStop(0.78, '#f0e2d2');
      cap.addColorStop(1, '#cfb8a0');
    } else if (isDigraph) {
      cap.addColorStop(0, '#fff4da');
      cap.addColorStop(0.8, '#e8cfa0');
      cap.addColorStop(1, '#c39c62');
    } else {
      cap.addColorStop(0, '#fbf4e4');
      cap.addColorStop(0.75, '#e2d2b0');
      cap.addColorStop(1, '#bea475');
    }
    ctx.fillStyle = cap;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx - 4.4, ry - 4.4, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isDiacritic && !frosted && !locked) {
      ctx.fillStyle = '#fff8c9';
      ctx.beginPath();
      ctx.arc(0, -ry + 3.2, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (frosted) {
      ctx.font = '700 18px ui-monospace, monospace';
      ctx.fillStyle = '#1f3b47';
      ctx.fillText('?', 0, 1);
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-10, -8);
      ctx.lineTo(-2, -1);
      ctx.lineTo(7, -9);
      ctx.moveTo(-2, -1);
      ctx.lineTo(3, 9);
      ctx.stroke();
    } else {
      const fontSize = token.length >= 3 ? 12 : token.length === 2 ? 14 : 18;
      ctx.font = `700 ${fontSize}px ui-monospace, monospace`;
      ctx.fillStyle = locked
        ? '#3b2614'
        : keySkin === 'obsidian' || keySkin === 'celestial'
          ? '#f8e39e'
          : keySkin === 'diamond'
            ? '#15202b'
            : keySkin === 'festive'
              ? '#9e1f27'
              : '#241911';
      ctx.fillText(token, 0, 1);
    }

    if (locked) {
      ctx.save();
      ctx.translate(12, -11);
      ctx.fillStyle = '#c89236';
      ctx.strokeStyle = '#3c240c';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(0, -4, 4.5, Math.PI, 0);
      ctx.stroke();
      ctx.fillRect(-5.5, -4, 11, 8.5);
      ctx.strokeRect(-5.5, -4, 11, 8.5);
      ctx.fillStyle = '#2c1808';
      ctx.beginPath();
      ctx.arc(0, 0.2, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Armored ×2 badge
    if (armoredTurns > 1) {
      ctx.save();
      ctx.translate(rx - 3, -12);
      ctx.fillStyle = '#2b2926';
      ctx.strokeStyle = '#f3d284';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffdf8e';
      ctx.font = '700 9.5px ui-monospace, monospace';
      ctx.fillText('×2', 0, 0.5);
      ctx.restore();
    }

    // Chained pair icon badge
    if (isChained) {
      ctx.save();
      ctx.translate(0, 17);
      ctx.fillStyle = '#3a2b1c';
      ctx.strokeStyle = '#efd085';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-9, -6, 18, 12, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f7df9d';
      ctx.font = '700 9px ui-monospace, monospace';
      ctx.fillText('⛓', 0, 0.5);
      ctx.restore();
    }

    if (steamMoves !== null) {
      const urgent = steamMoves <= 3;
      ctx.save();
      ctx.translate(-13, -12);
      ctx.fillStyle = urgent ? '#b32d22' : '#43352b';
      ctx.strokeStyle = urgent ? '#f8cf7d' : '#d2a357';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fdf3dd';
      ctx.font = '700 10px ui-monospace, monospace';
      ctx.fillText(String(steamMoves), 0, 0.5);
      ctx.restore();
    }

    ctx.strokeStyle = 'rgba(255, 250, 232, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, -1, rx - 5.5, ry - 5.5, 0, Math.PI * 1.15, Math.PI * 1.82);
    ctx.stroke();

    ctx.restore();
  }
}
