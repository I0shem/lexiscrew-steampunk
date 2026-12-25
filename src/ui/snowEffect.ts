import type { SnowMode, ThemeId } from '../data/types';

interface Flake {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  phase: number;
  spin: number;
  layer: 0 | 1 | 2;
  crystal: boolean;
  gold: boolean;
}

/**
 * Full-screen parallax snowfall overlay (`<canvas id="snow-overlay">`).
 * Pure Canvas 2D with zero dependencies, auto-pauses when hidden or disabled.
 */
export class SnowOverlay {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private flakes: Flake[] = [];
  private w = 1280;
  private h = 720;
  private rafId: number | null = null;
  private lastTs = 0;
  private mode: SnowMode = 'on';
  private theme: ThemeId = 'christmas';
  private goldenSparkle = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('SnowOverlay canvas 2D unavailable');
    this.ctx = ctx;
    this.resize();
    this.seedFlakes();
    window.addEventListener('resize', this.handleResize);
    document.addEventListener('visibilitychange', this.handleVisibility);
    this.syncLoop();
  }

  public destroy(): void {
    this.stop();
    window.removeEventListener('resize', this.handleResize);
    document.removeEventListener('visibilitychange', this.handleVisibility);
  }

  public setConfig(mode: SnowMode, theme: ThemeId, goldenSparkle = false): void {
    this.mode = mode;
    this.theme = theme;
    this.goldenSparkle = goldenSparkle;
    this.syncLoop();
  }

  private shouldRun(): boolean {
    if (document.hidden) return false;
    if (this.mode === 'off') return false;
    if (this.mode === 'auto') return this.theme === 'christmas';
    return true;
  }

  private handleResize = (): void => {
    this.resize();
  };

  private handleVisibility = (): void => {
    this.syncLoop();
  };

  private resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.w = Math.max(320, window.innerWidth);
    this.h = Math.max(320, window.innerHeight);
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private seedFlakes(): void {
    const count = 58;
    this.flakes = [];
    for (let i = 0; i < count; i++) {
      const layer = (i % 3) as 0 | 1 | 2;
      const baseR = layer === 0 ? 1.5 : layer === 1 ? 2.5 : 4.2;
      this.flakes.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        r: baseR + Math.random() * 1.4,
        speed: layer === 0 ? 16 + Math.random() * 12 : layer === 1 ? 28 + Math.random() * 18 : 42 + Math.random() * 24,
        drift: 10 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 1.2,
        layer,
        crystal: layer === 2 && i % 2 === 0,
        gold: i % 11 === 0,
      });
    }
  }

  private syncLoop(): void {
    if (!this.shouldRun()) {
      this.stop();
      this.ctx.clearRect(0, 0, this.w, this.h);
      return;
    }
    if (this.rafId !== null) return;
    this.lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTs) / 1000));
      this.lastTs = now;
      this.drawFrame(dt, now * 0.001);
      if (this.shouldRun()) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private drawFrame(dt: number, t: number): void {
    const { ctx, w, h } = this;
    ctx.clearRect(0, 0, w, h);

    const isLight = this.theme === 'light';
    for (const f of this.flakes) {
      f.y += f.speed * dt;
      f.x += Math.sin(t * 0.65 + f.phase) * f.drift * dt;
      if (f.y > h + 14) {
        f.y = -12;
        f.x = Math.random() * w;
      }
      if (f.x < -14) f.x = w + 10;
      if (f.x > w + 14) f.x = -10;

      const alpha = f.layer === 0 ? 0.34 : f.layer === 1 ? 0.56 : 0.78;
      ctx.save();
      ctx.translate(f.x, f.y);

      if (f.crystal) {
        ctx.rotate(t * f.spin + f.phase);
        const col =
          f.gold && this.goldenSparkle
            ? `rgba(245, 210, 112, ${alpha})`
            : isLight
              ? `rgba(116, 152, 184, ${alpha * 0.7})`
              : `rgba(246, 250, 255, ${alpha})`;
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.15;
        for (let k = 0; k < 3; k++) {
          ctx.rotate(Math.PI / 3);
          ctx.beginPath();
          ctx.moveTo(-f.r * 1.45, 0);
          ctx.lineTo(f.r * 1.45, 0);
          ctx.stroke();
        }
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, f.r, 0, Math.PI * 2);
        if (f.gold && this.goldenSparkle) {
          ctx.fillStyle = `rgba(248, 214, 118, ${alpha * 0.9})`;
        } else if (isLight) {
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx.shadowColor = 'rgba(104, 142, 176, 0.55)';
          ctx.shadowBlur = 4;
        } else {
          ctx.fillStyle = `rgba(255, 252, 245, ${alpha})`;
        }
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
