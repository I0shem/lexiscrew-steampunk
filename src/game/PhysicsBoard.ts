import type { AssignedScrew, PlankBlueprint, Point2D, PreparedLevel } from '../data/types';
import { pointInPolygon } from '../data/levels';

const GRAVITY = 950;
const PEG_RADIUS = 10;

export interface ActivePlank {
  id: string;
  pIdx: number;
  layer: number;
  ornament?: PlankBlueprint['ornament'];
  cx: number;
  cy: number;
  startX: number;
  startY: number;
  angle: number;
  omega: number;
  vx: number;
  vy: number;
  icm: number;
  localVerts: Point2D[];
  worldVerts: Point2D[];
  initialVertices: Point2D[];
  pinnedIndices: number[];
  holes: Array<{ screwIndex: number; lx: number; ly: number }>;
  removed: boolean;
  smashed: boolean;
  highlightTimer: number;
  lastPivotScrew: { screwIndex: number; lx: number; ly: number } | null;
}

export interface ActiveScrew {
  def: AssignedScrew;
  removed: boolean;
  covered: boolean;
  blockingPlankId: string | null;
  frosted: boolean;
  frostedWatchPlankIds: string[];
  locked: boolean;
  armoredTurns: number;
  chainPartnerIndex: number | null;
  steamMoves: number | null;
  shakeTimer: number;
  pulseTimer: number;
}

export interface KeySensorState {
  x: number;
  y: number;
  radius: number;
  triggerPlankIds: string[];
  triggered: boolean;
}

export interface BoardEventCallbacks {
  onGlassShatter: (x: number, y: number) => void;
  onKeyUnlock: (x: number, y: number) => void;
  onSteamCritical: (screw: ActiveScrew) => void;
}

function distPointToSegSq(p: Point2D, a: Point2D, b: Point2D): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  if (l2 === 0) return (p.x - a.x) ** 2 + (p.y - a.y) ** 2;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  const px = a.x + t * dx;
  const py = a.y + t * dy;
  return (p.x - px) ** 2 + (p.y - py) ** 2;
}

function polyCentroidAndInertia(verts: Point2D[]): { cx: number; cy: number; icm: number } {
  let area = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < verts.length; i++) {
    const a = verts[i];
    const b = verts[(i + 1) % verts.length];
    const c = a.x * b.y - b.x * a.y;
    area += c;
    cx += (a.x + b.x) * c;
    cy += (a.y + b.y) * c;
  }
  area *= 0.5;
  if (Math.abs(area) < 1e-3) {
    const mx = verts.reduce((s, v) => s + v.x, 0) / verts.length;
    const my = verts.reduce((s, v) => s + v.y, 0) / verts.length;
    return { cx: mx, cy: my, icm: 1800 };
  }
  cx /= 6 * area;
  cy /= 6 * area;
  let sumR2 = 0;
  for (const v of verts) sumR2 += (v.x - cx) ** 2 + (v.y - cy) ** 2;
  return { cx, cy, icm: Math.max(900, (sumR2 / verts.length) * 0.62) };
}

export class PhysicsBoard {
  public width: number;
  public height: number;
  public planks: ActivePlank[] = [];
  public screws: ActiveScrew[] = [];
  public keySensor: KeySensorState | null = null;
  public time = 0;
  private allRemovedAt: number | null = null;
  private callbacks: BoardEventCallbacks;

  constructor(prepared: PreparedLevel, callbacks: BoardEventCallbacks) {
    this.callbacks = callbacks;
    this.width = prepared.blueprint.width;
    this.height = prepared.blueprint.height;

    this.screws = prepared.screws.map((s) => ({
      def: s,
      removed: false,
      covered: false,
      blockingPlankId: null,
      frosted: s.special === 'frosted',
      frostedWatchPlankIds: [],
      locked: s.special === 'padlock',
      armoredTurns: s.special === 'armored' ? (s.armoredTurns ?? 2) : 0,
      chainPartnerIndex: s.chainPartnerIndex,
      steamMoves: s.special === 'steam' ? (s.steamMoves ?? 8) : null,
      shakeTimer: 0,
      pulseTimer: 0,
    }));

    this.planks = prepared.blueprint.planks.map((pb, pIdx) => {
      const { cx, cy, icm } = polyCentroidAndInertia(pb.vertices);
      const localVerts = pb.vertices.map((v) => ({ x: v.x - cx, y: v.y - cy }));
      const pinnedIndices = prepared.screws
        .filter((s) => s.pinnedPlanks.includes(pb.id))
        .map((s) => s.index);
      const holes = pinnedIndices.map((idx) => {
        const s = prepared.screws[idx];
        return { screwIndex: idx, lx: s.x - cx, ly: s.y - cy };
      });
      return {
        id: pb.id,
        pIdx,
        layer: pb.layer,
        ornament: pb.ornament,
        cx,
        cy,
        startX: cx,
        startY: cy,
        angle: 0,
        omega: 0,
        vx: 0,
        vy: 0,
        icm,
        localVerts,
        worldVerts: pb.vertices.map((v) => ({ x: v.x, y: v.y })),
        initialVertices: pb.vertices,
        pinnedIndices,
        holes,
        removed: false,
        smashed: false,
        highlightTimer: 0,
        lastPivotScrew: null,
      };
    });

    for (const s of this.screws) {
      if (!s.frosted) continue;
      for (const p of this.planks) {
        if (p.layer > s.def.headLayer) {
          const overlaps = pointInPolygon({ x: s.def.x, y: s.def.y }, p.initialVertices);
          const nearAbove = p.startY <= s.def.y + 40 && Math.abs(p.startX - s.def.x) <= 130;
          if (overlaps || nearAbove) s.frostedWatchPlankIds.push(p.id);
        }
      }
      if (s.frostedWatchPlankIds.length === 0) {
        s.frostedWatchPlankIds = this.planks.filter((p) => p.layer > s.def.headLayer).map((p) => p.id);
      }
    }

    if (prepared.blueprint.keySensor) {
      const ks = prepared.blueprint.keySensor;
      this.keySensor = {
        x: ks.x,
        y: ks.y,
        radius: ks.radius,
        triggerPlankIds: [...ks.triggerPlankIds],
        triggered: false,
      };
    }

    this.recomputeCoverage();
  }

  private updateWorldVerts(p: ActivePlank): void {
    const cos = Math.cos(p.angle);
    const sin = Math.sin(p.angle);
    for (let i = 0; i < p.localVerts.length; i++) {
      const lv = p.localVerts[i];
      p.worldVerts[i].x = p.cx + lv.x * cos - lv.y * sin;
      p.worldVerts[i].y = p.cy + lv.x * sin + lv.y * cos;
    }
  }

  private hitsAnyOtherPeg(p: ActivePlank): ActiveScrew | null {
    const pegR2 = PEG_RADIUS * PEG_RADIUS;
    const wv = p.worldVerts;
    for (const s of this.screws) {
      if (s.removed || p.pinnedIndices.includes(s.def.index)) continue;
      const pt = { x: s.def.x, y: s.def.y };
      if (pointInPolygon(pt, wv)) return s;
      for (let i = 0; i < wv.length; i++) {
        const a = wv[i];
        const b = wv[(i + 1) % wv.length];
        if (distPointToSegSq(pt, a, b) < pegR2) return s;
      }
    }
    return null;
  }

  public step(dtSeconds: number): void {
    const dt = Math.min(dtSeconds, 0.033);
    this.time += dt;
    const substeps = 4;
    const subDt = dt / substeps;

    for (let k = 0; k < substeps; k++) {
      for (const p of this.planks) {
        if (p.removed) continue;
        const activeHoles = p.holes.filter((h) => !this.screws[h.screwIndex].removed);
        if (activeHoles.length >= 2) {
          p.omega = 0;
          p.vx = 0;
          p.vy = 0;
          continue;
        }
        if (activeHoles.length === 1) {
          const h = activeHoles[0];
          const s = this.screws[h.screwIndex];
          const sx = s.def.x;
          const sy = s.def.y;
          p.lastPivotScrew = h;

          const cos0 = Math.cos(p.angle);
          const sin0 = Math.sin(p.angle);
          const rx = -(h.lx * cos0 - h.ly * sin0);
          const ry = -(h.lx * sin0 + h.ly * cos0);
          const r2 = rx * rx + ry * ry;

          if (Math.abs(rx) < 1.2 && ry < 0 && Math.abs(p.omega) < 0.05) {
            p.omega += (p.pIdx % 2 === 0 ? 1 : -1) * 0.65;
          }

          const alpha = (rx * GRAVITY) / (p.icm + r2);
          const prevAngle = p.angle;
          p.omega += alpha * subDt;
          p.omega *= Math.exp(-1.1 * subDt);
          p.angle += p.omega * subDt;

          const cos1 = Math.cos(p.angle);
          const sin1 = Math.sin(p.angle);
          p.cx = sx - (h.lx * cos1 - h.ly * sin1);
          p.cy = sy - (h.lx * sin1 + h.ly * cos1);
          this.updateWorldVerts(p);

          if (this.hitsAnyOtherPeg(p)) {
            p.angle = prevAngle;
            p.omega = -p.omega * 0.22;
            if (Math.abs(p.omega) < 0.05) p.omega = 0;
            p.cx = sx - (h.lx * cos0 - h.ly * sin0);
            p.cy = sy - (h.lx * sin0 + h.ly * cos0);
            this.updateWorldVerts(p);
          }
        } else {
          if (p.lastPivotScrew) {
            const h = p.lastPivotScrew;
            const cos = Math.cos(p.angle);
            const sin = Math.sin(p.angle);
            const rx = -(h.lx * cos - h.ly * sin);
            const ry = -(h.lx * sin + h.ly * cos);
            p.vx = -p.omega * ry + (p.pIdx % 2 === 0 ? 16 : -16);
            p.vy = p.omega * rx + 24;
            p.lastPivotScrew = null;
          }
          p.vy += GRAVITY * subDt;
          p.vx *= Math.exp(-0.25 * subDt);
          p.omega *= Math.exp(-0.55 * subDt);
          p.cx += p.vx * subDt;
          p.cy += p.vy * subDt;
          p.angle += p.omega * subDt;
          this.updateWorldVerts(p);

          const hitPeg = this.hitsAnyOtherPeg(p);
          if (hitPeg) {
            const dx = p.cx - hitPeg.def.x;
            const dy = p.cy - hitPeg.def.y;
            const dist = Math.hypot(dx, dy) || 1;
            const nx = dx / dist;
            const ny = dy / dist;
            p.cx += nx * 1.4;
            p.cy += ny * 1.4;
            const vn = p.vx * nx + p.vy * ny;
            if (vn < 0) {
              p.vx -= 1.25 * vn * nx;
              p.vy -= 1.25 * vn * ny;
              const cross = (hitPeg.def.x - p.cx) * ny - (hitPeg.def.y - p.cy) * nx;
              p.omega += Math.max(-2.5, Math.min(2.5, cross * 0.008));
            }
            this.updateWorldVerts(p);
          }
        }
      }
    }

    for (const s of this.screws) {
      if (s.shakeTimer > 0) s.shakeTimer = Math.max(0, s.shakeTimer - dt);
      if (s.pulseTimer > 0) s.pulseTimer = Math.max(0, s.pulseTimer - dt);
    }
    for (const p of this.planks) {
      if (p.highlightTimer > 0) p.highlightTimer = Math.max(0, p.highlightTimer - dt);
      if (!p.removed && (p.cy > this.height + 170 || Math.abs(p.cx - this.width / 2) > this.width + 200)) {
        p.removed = true;
      }
    }

    if (this.screws.every((s) => s.removed)) {
      if (this.allRemovedAt === null) this.allRemovedAt = this.time;
      if (this.time - this.allRemovedAt > 2.2) {
        this.planks.forEach((p) => { p.removed = true; });
      }
    } else {
      this.allRemovedAt = null;
    }

    this.checkFrostedShatters();
    this.checkKeySensor();
    this.recomputeCoverage();
  }

  public isChainBlocked(s: ActiveScrew): boolean {
    if (s.chainPartnerIndex === null) return false;
    const partner = this.screws[s.chainPartnerIndex];
    if (!partner || partner.removed) return false;
    return partner.covered || partner.frosted || partner.locked;
  }

  public breakChainFor(s: ActiveScrew): ActiveScrew | null {
    if (s.chainPartnerIndex === null) return null;
    const partner = this.screws[s.chainPartnerIndex];
    s.chainPartnerIndex = null;
    if (partner && partner.chainPartnerIndex === s.def.index) {
      partner.chainPartnerIndex = null;
      return partner;
    }
    return null;
  }

  public smashPlank(plankId: string): ActivePlank | null {
    const p = this.planks.find((pl) => pl.id === plankId && !pl.removed);
    if (!p) return null;
    p.smashed = true;
    p.removed = true;
    this.checkFrostedShatters();
    this.checkKeySensor();
    this.recomputeCoverage();
    return p;
  }

  public removeScrew(screwIndex: number): ActiveScrew | null {
    const s = this.screws[screwIndex];
    if (!s || s.removed) return null;
    s.removed = true;
    s.frosted = false;
    s.locked = false;
    s.armoredTurns = 0;

    for (const p of this.planks) {
      if (p.removed || !p.pinnedIndices.includes(screwIndex)) continue;
      const dir = p.cx >= s.def.x ? 1 : -1;
      p.omega += dir * 0.35;
    }
    this.recomputeCoverage();
    return s;
  }

  public decrementSteamTimers(exceptScrewIndex: number): boolean {
    let exploded = false;
    for (const s of this.screws) {
      if (s.removed || s.def.index === exceptScrewIndex || s.steamMoves === null) continue;
      s.steamMoves = Math.max(0, s.steamMoves - 1);
      if (s.steamMoves <= 2 && s.steamMoves > 0) this.callbacks.onSteamCritical(s);
      if (s.steamMoves === 0) exploded = true;
    }
    return exploded;
  }

  public defuseAllSteam(extraMoves = 6): void {
    for (const s of this.screws) {
      if (!s.removed && s.steamMoves !== null) s.steamMoves += extraMoves;
    }
  }

  public recomputeCoverage(): void {
    for (const s of this.screws) {
      if (s.removed) {
        s.covered = false;
        s.blockingPlankId = null;
        continue;
      }
      const pts: Point2D[] = [{ x: s.def.x, y: s.def.y }];
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI * 2 * i) / 8;
        pts.push({ x: s.def.x + Math.cos(a) * 8, y: s.def.y + Math.sin(a) * 8 });
      }
      let blocker: string | null = null;
      for (const p of this.planks) {
        if (p.removed || p.layer <= s.def.headLayer || s.def.pinnedPlanks.includes(p.id)) continue;
        for (const pt of pts) {
          if (pointInPolygon(pt, p.worldVerts)) {
            blocker = p.id;
            break;
          }
        }
        if (blocker) break;
      }
      s.covered = blocker !== null;
      s.blockingPlankId = blocker;
    }
  }

  private checkFrostedShatters(): void {
    for (const s of this.screws) {
      if (s.removed || !s.frosted) continue;
      let shouldShatter = false;
      for (const p of this.planks) {
        if (p.removed || p.layer <= s.def.headLayer) continue;
        if (Math.hypot(p.cx - p.startX, p.cy - p.startY) < 14) continue;
        if (Math.hypot(p.cx - s.def.x, p.cy - s.def.y) <= 45) {
          shouldShatter = true;
          break;
        }
        for (const v of p.worldVerts) {
          if (Math.hypot(v.x - s.def.x, v.y - s.def.y) <= 45) {
            shouldShatter = true;
            break;
          }
        }
        if (shouldShatter) break;
      }
      if (!shouldShatter && s.frostedWatchPlankIds.length > 0) {
        const anyWatchLeft = s.frostedWatchPlankIds.some((pid) => {
          const p = this.planks.find((pl) => pl.id === pid);
          return p && !p.removed;
        });
        if (!anyWatchLeft) shouldShatter = true;
      }
      if (shouldShatter) {
        s.frosted = false;
        s.pulseTimer = 0.6;
        this.callbacks.onGlassShatter(s.def.x, s.def.y);
      }
    }
  }

  private checkKeySensor(): void {
    if (!this.keySensor || this.keySensor.triggered) return;
    const ks = this.keySensor;
    let unlock = false;
    for (const p of this.planks) {
      if (p.removed) continue;
      if (pointInPolygon({ x: ks.x, y: ks.y }, p.worldVerts)) {
        unlock = true;
        break;
      }
      for (const v of p.worldVerts) {
        if (Math.hypot(v.x - ks.x, v.y - ks.y) <= ks.radius + 14 && Math.hypot(p.cx - p.startX, p.cy - p.startY) > 10) {
          unlock = true;
          break;
        }
      }
      if (unlock) break;
    }
    if (!unlock && ks.triggerPlankIds.length > 0) {
      const anyLeft = ks.triggerPlankIds.some((pid) => {
        const p = this.planks.find((pl) => pl.id === pid);
        return p && !p.removed;
      });
      if (!anyLeft) unlock = true;
    }
    if (unlock) {
      ks.triggered = true;
      for (const s of this.screws) {
        if (s.locked) {
          s.locked = false;
          s.pulseTimer = 0.9;
        }
      }
      this.callbacks.onKeyUnlock(ks.x, ks.y);
    }
  }

  public isCleared(): boolean {
    return this.screws.every((s) => s.removed) && this.planks.every((p) => p.removed);
  }

  public hitTestScrew(x: number, y: number): ActiveScrew | null {
    const candidates = this.screws
      .filter((s) => !s.removed)
      .sort((a, b) => b.def.headLayer - a.def.headLayer);
    for (const s of candidates) {
      const rx = s.def.isDigraph ? 28 : 22;
      const ry = 22;
      const dx = (x - s.def.x) / rx;
      const dy = (y - s.def.y) / ry;
      if (dx * dx + dy * dy <= 1.08) return s;
    }
    return null;
  }

  public hitTestPlank(x: number, y: number): ActivePlank | null {
    const candidates = this.planks
      .filter((p) => !p.removed)
      .sort((a, b) => b.layer - a.layer);
    for (const p of candidates) {
      if (pointInPolygon({ x, y }, p.worldVerts)) return p;
    }
    return null;
  }

  public findPlankById(id: string): ActivePlank | undefined {
    return this.planks.find((p) => p.id === id);
  }
}
