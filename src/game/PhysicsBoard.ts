import type { AssignedScrew, PlankBlueprint, Point2D, PreparedLevel } from '../data/types';
import { pointInPolygon } from '../data/levels';

const GRAVITY = 950;
const PEG_RADIUS = 10.5;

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
  boundRadius: number;
  localVerts: Point2D[];
  worldVerts: Point2D[];
  initialVertices: Point2D[];
  pinnedIndices: number[];
  holes: Array<{ screwIndex: number; lx: number; ly: number }>;
  removed: boolean;
  smashed: boolean;
  highlightTimer: number;
  pendulumOscTime: number;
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
  onPlankImpact?: (intensity: number) => void;
}

interface PegContact {
  screw: ActiveScrew;
  qx: number;
  qy: number;
  nx: number;
  ny: number;
  pen: number;
}

interface SatContact {
  nx: number;
  ny: number;
  pen: number;
  qx: number;
  qy: number;
}

function closestPointOnSeg(p: Point2D, a: Point2D, b: Point2D): { x: number; y: number; distSq: number } {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  if (l2 === 0) {
    return { x: a.x, y: a.y, distSq: (p.x - a.x) ** 2 + (p.y - a.y) ** 2 };
  }
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  const px = a.x + t * dx;
  const py = a.y + t * dy;
  return { x: px, y: py, distSq: (p.x - px) ** 2 + (p.y - py) ** 2 };
}

function projectPoly(verts: Point2D[], ax: number, ay: number): { min: number; max: number } {
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < verts.length; i++) {
    const p = verts[i].x * ax + verts[i].y * ay;
    if (p < min) min = p;
    if (p > max) max = p;
  }
  return { min, max };
}

function convexPolygonsSAT(a: ActivePlank, b: ActivePlank): SatContact | null {
  const va = a.worldVerts;
  const vb = b.worldVerts;
  if (va.length < 3 || vb.length < 3) return null;

  let minOverlap = Infinity;
  let bestNx = 0;
  let bestNy = 0;

  const checkAxes = (verts: Point2D[]): boolean => {
    for (let i = 0; i < verts.length; i++) {
      const p1 = verts[i];
      const p2 = verts[(i + 1) % verts.length];
      const ex = p2.x - p1.x;
      const ey = p2.y - p1.y;
      const len = Math.hypot(ex, ey);
      if (len < 1e-4) continue;
      const ax = -ey / len;
      const ay = ex / len;
      const pa = projectPoly(va, ax, ay);
      const pb = projectPoly(vb, ax, ay);
      const overlap = Math.min(pa.max, pb.max) - Math.max(pa.min, pb.min);
      if (overlap <= 0) return false;
      if (overlap < minOverlap) {
        minOverlap = overlap;
        bestNx = ax;
        bestNy = ay;
      }
    }
    return true;
  };

  if (!checkAxes(va) || !checkAxes(vb)) return null;

  // Point normal from B to A
  if ((a.cx - b.cx) * bestNx + (a.cy - b.cy) * bestNy < 0) {
    bestNx = -bestNx;
    bestNy = -bestNy;
  }

  // Approximate contact point as midpoint of deepest support vertices
  let minProjA = Infinity;
  let supAx = a.cx;
  let supAy = a.cy;
  for (const v of va) {
    const d = v.x * bestNx + v.y * bestNy;
    if (d < minProjA) {
      minProjA = d;
      supAx = v.x;
      supAy = v.y;
    }
  }
  let maxProjB = -Infinity;
  let supBx = b.cx;
  let supBy = b.cy;
  for (const v of vb) {
    const d = v.x * bestNx + v.y * bestNy;
    if (d > maxProjB) {
      maxProjB = d;
      supBx = v.x;
      supBy = v.y;
    }
  }

  return {
    nx: bestNx,
    ny: bestNy,
    pen: minOverlap,
    qx: (supAx + supBx) * 0.5,
    qy: (supAy + supBy) * 0.5,
  };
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
  private gx = 0;
  private gy = GRAVITY;
  private nonCollidingPairs: Set<string> = new Set();
  private callbacks: BoardEventCallbacks;

  public setGravityTilt(nx: number, ny: number): void {
    this.gx = Math.max(-520, Math.min(520, nx * 560));
    this.gy = Math.max(500, Math.min(1080, ny * GRAVITY));
  }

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
      const boundRadius = Math.max(8, ...localVerts.map((v) => Math.hypot(v.x, v.y)));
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
        boundRadius,
        localVerts,
        worldVerts: pb.vertices.map((v) => ({ x: v.x, y: v.y })),
        initialVertices: pb.vertices,
        pinnedIndices,
        holes,
        removed: false,
        smashed: false,
        highlightTimer: 0,
        pendulumOscTime: 0,
        lastPivotScrew: null,
      };
    });

    // Exclude same-layer pairs that start joined by a shared screw or overlapping at t=0
    for (let i = 0; i < this.planks.length; i++) {
      const pA = this.planks[i];
      for (let j = i + 1; j < this.planks.length; j++) {
        const pB = this.planks[j];
        if (pA.layer !== pB.layer) continue;
        const sharesScrew = pA.pinnedIndices.some((id) => pB.pinnedIndices.includes(id));
        if (sharesScrew || convexPolygonsSAT(pA, pB) !== null) {
          this.nonCollidingPairs.add(`${i}:${j}`);
        }
      }
    }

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

  private findPegContact(p: ActivePlank): PegContact | null {
    const pegR2 = PEG_RADIUS * PEG_RADIUS;
    const wv = p.worldVerts;
    let deepest: PegContact | null = null;

    for (const s of this.screws) {
      // Layer-accurate shaft collision: screw shafts on lower layers don't block upper planks
      if (s.removed || p.pinnedIndices.includes(s.def.index) || s.def.headLayer < p.layer) continue;
      const pt = { x: s.def.x, y: s.def.y };
      const inside = pointInPolygon(pt, wv);

      let minDistSq = Infinity;
      let qx = pt.x;
      let qy = pt.y;
      for (let i = 0; i < wv.length; i++) {
        const c = closestPointOnSeg(pt, wv[i], wv[(i + 1) % wv.length]);
        if (c.distSq < minDistSq) {
          minDistSq = c.distSq;
          qx = c.x;
          qy = c.y;
        }
      }

      if (!inside && minDistSq >= pegR2) continue;

      const d = Math.sqrt(minDistSq);
      let dx = inside ? pt.x - qx : qx - pt.x;
      let dy = inside ? pt.y - qy : qy - pt.y;
      let len = Math.hypot(dx, dy);
      if (len < 1e-4) {
        dx = p.cx - pt.x;
        dy = p.cy - pt.y;
        len = Math.hypot(dx, dy) || 1;
      }
      const nx = dx / len;
      const ny = dy / len;
      const pen = inside ? PEG_RADIUS + d : PEG_RADIUS - d;

      if (!deepest || pen > deepest.pen) {
        deepest = { screw: s, qx, qy, nx, ny, pen };
      }
    }
    return deepest;
  }

  private resolveSameLayerPlankCollisions(activeCounts: number[], subDt: number): void {
    const n = this.planks.length;
    for (let i = 0; i < n; i++) {
      const pA = this.planks[i];
      if (pA.removed) continue;
      for (let j = i + 1; j < n; j++) {
        const pB = this.planks[j];
        if (pB.removed || pA.layer !== pB.layer) continue;

        const key = `${i}:${j}`;
        const dx = pA.cx - pB.cx;
        const dy = pA.cy - pB.cy;
        const sumR = pA.boundRadius + pB.boundRadius;
        if (dx * dx + dy * dy > sumR * sumR) {
          this.nonCollidingPairs.delete(key);
          continue;
        }

        const sat = convexPolygonsSAT(pA, pB);
        if (!sat) {
          this.nonCollidingPairs.delete(key);
          continue;
        }
        if (this.nonCollidingPairs.has(key)) continue;

        const cntA = activeCounts[i];
        const cntB = activeCounts[j];
        if (cntA >= 2 && cntB >= 2) continue;

        const freeA = cntA === 0;
        const freeB = cntB === 0;

        // Positional separation (only free-falling planks translate)
        if (freeA && freeB) {
          const half = sat.pen * 0.5;
          pA.cx += sat.nx * half;
          pA.cy += sat.ny * half;
          pB.cx -= sat.nx * half;
          pB.cy -= sat.ny * half;
          this.updateWorldVerts(pA);
          this.updateWorldVerts(pB);
        } else if (freeA) {
          pA.cx += sat.nx * sat.pen;
          pA.cy += sat.ny * sat.pen;
          this.updateWorldVerts(pA);
          if (cntB >= 2 && Math.abs(sat.ny) > 0.88) {
            pA.omega += (pA.pIdx % 2 === 0 ? 1 : -1) * 0.35 * subDt * 18;
          }
        } else if (freeB) {
          pB.cx -= sat.nx * sat.pen;
          pB.cy -= sat.ny * sat.pen;
          this.updateWorldVerts(pB);
          if (cntA >= 2 && Math.abs(sat.ny) > 0.88) {
            pB.omega += (pB.pIdx % 2 === 0 ? 1 : -1) * 0.35 * subDt * 18;
          }
        }

        // Compute contact lever arms and velocities (pendulum pivots around its active screw)
        const rAx = sat.qx - pA.cx;
        const rAy = sat.qy - pA.cy;
        const rBx = sat.qx - pB.cx;
        const rBy = sat.qy - pB.cy;

        const pivA = cntA === 1 ? pA.holes.find((h) => !this.screws[h.screwIndex].removed) : undefined;
        const pivB = cntB === 1 ? pB.holes.find((h) => !this.screws[h.screwIndex].removed) : undefined;
        const sA = pivA ? this.screws[pivA.screwIndex] : null;
        const sB = pivB ? this.screws[pivB.screwIndex] : null;

        const pvAx = sA ? sat.qx - sA.def.x : rAx;
        const pvAy = sA ? sat.qy - sA.def.y : rAy;
        const pvBx = sB ? sat.qx - sB.def.x : rBx;
        const pvBy = sB ? sat.qy - sB.def.y : rBy;

        const vAx = freeA ? pA.vx - pA.omega * rAy : sA ? -pA.omega * pvAy : 0;
        const vAy = freeA ? pA.vy + pA.omega * rAx : sA ? pA.omega * pvAx : 0;
        const vBx = freeB ? pB.vx - pB.omega * rBy : sB ? -pB.omega * pvBy : 0;
        const vBy = freeB ? pB.vy + pB.omega * rBx : sB ? pB.omega * pvBx : 0;

        const rvx = vAx - vBx;
        const rvy = vAy - vBy;
        const vn = rvx * sat.nx + rvy * sat.ny;
        if (vn >= 0) continue;

        const crossA = pvAx * sat.ny - pvAy * sat.nx;
        const crossB = pvBx * sat.ny - pvBy * sat.nx;
        const invIA = cntA === 0 ? 1 / pA.icm : cntA === 1 ? 1 / (pA.icm + pvAx * pvAx + pvAy * pvAy) : 0;
        const invIB = cntB === 0 ? 1 / pB.icm : cntB === 1 ? 1 / (pB.icm + pvBx * pvBx + pvBy * pvBy) : 0;
        const invMassA = freeA ? 1 : 0;
        const invMassB = freeB ? 1 : 0;
        const denom = invMassA + invMassB + crossA * crossA * invIA + crossB * crossB * invIB;
        if (denom < 1e-6) continue;

        const e = Math.abs(vn) > 70 ? 0.20 : 0.04;
        const jn = (-(1 + e) * vn) / denom;
        const jx = jn * sat.nx;
        const jy = jn * sat.ny;

        if (freeA) {
          pA.vx += jx;
          pA.vy += jy;
        }
        if (cntA <= 1) pA.omega = Math.max(-6.5, Math.min(6.5, pA.omega + crossA * jn * invIA));

        if (freeB) {
          pB.vx -= jx;
          pB.vy -= jy;
        }
        if (cntB <= 1) pB.omega = Math.max(-6.5, Math.min(6.5, pB.omega - crossB * jn * invIB));

        if (Math.abs(vn) > 75) {
          this.callbacks.onPlankImpact?.(Math.min(1, Math.abs(vn) / 360));
        }
      }
    }
  }

  public step(dtSeconds: number): void {
    const dt = Math.min(dtSeconds, 0.033);
    this.time += dt;
    const substeps = 6;
    const subDt = dt / substeps;
    const activeCounts = new Array<number>(this.planks.length);

    for (let k = 0; k < substeps; k++) {
      for (let i = 0; i < this.planks.length; i++) {
        const p = this.planks[i];
        if (p.removed) {
          activeCounts[i] = 2;
          continue;
        }
        const activeHoles = p.holes.filter((h) => !this.screws[h.screwIndex].removed);
        activeCounts[i] = activeHoles.length;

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

          const alpha = (rx * this.gy - ry * this.gx) / (p.icm + r2);
          const prevAngle = p.angle;
          const prevOmega = p.omega;
          p.omega += alpha * subDt;
          p.pendulumOscTime =
            Math.abs(p.omega) > 0.14
              ? p.pendulumOscTime + subDt
              : Math.max(0, p.pendulumOscTime - subDt * 2);
          const damping = p.pendulumOscTime > 3.0 ? 2.8 : 0.85;
          p.omega *= Math.exp(-damping * subDt);
          const nextAngle = prevAngle + p.omega * subDt;
          p.angle = nextAngle;

          const cos1 = Math.cos(p.angle);
          const sin1 = Math.sin(p.angle);
          p.cx = sx - (h.lx * cos1 - h.ly * sin1);
          p.cy = sy - (h.lx * sin1 + h.ly * cos1);
          this.updateWorldVerts(p);

          if (this.findPegContact(p)) {
            // Binary-search contact angle to rest cleanly without jitter
            let lo = prevAngle;
            let hi = nextAngle;
            let bestSafe = prevAngle;
            for (let it = 0; it < 4; it++) {
              const mid = (lo + hi) * 0.5;
              p.angle = mid;
              const cm = Math.cos(mid);
              const sm = Math.sin(mid);
              p.cx = sx - (h.lx * cm - h.ly * sm);
              p.cy = sy - (h.lx * sm + h.ly * cm);
              this.updateWorldVerts(p);
              if (this.findPegContact(p)) {
                hi = mid;
              } else {
                bestSafe = mid;
                lo = mid;
              }
            }
            p.angle = bestSafe;
            const cb = Math.cos(bestSafe);
            const sb = Math.sin(bestSafe);
            p.cx = sx - (h.lx * cb - h.ly * sb);
            p.cy = sy - (h.lx * sb + h.ly * cb);
            this.updateWorldVerts(p);

            if (Math.abs(prevOmega) > 0.7) {
              this.callbacks.onPlankImpact?.(Math.min(1, Math.abs(prevOmega) / 4.2));
            }
            p.omega = Math.abs(prevOmega) > 0.42 ? -prevOmega * 0.24 : 0;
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
          p.vx += this.gx * subDt;
          p.vy += this.gy * subDt;
          p.vx *= Math.exp(-0.22 * subDt);
          p.omega *= Math.exp(-0.48 * subDt);
          p.cx += p.vx * subDt;
          p.cy += p.vy * subDt;
          p.angle += p.omega * subDt;
          this.updateWorldVerts(p);

          const contact = this.findPegContact(p);
          if (contact) {
            p.cx += contact.nx * contact.pen;
            p.cy += contact.ny * contact.pen;
            this.updateWorldVerts(p);

            const rx = contact.qx - p.cx;
            const ry = contact.qy - p.cy;
            const vqx = p.vx - p.omega * ry;
            const vqy = p.vy + p.omega * rx;
            const vn = vqx * contact.nx + vqy * contact.ny;
            if (vn < 0) {
              const rCrossN = rx * contact.ny - ry * contact.nx;
              const denom = 1 + (rCrossN * rCrossN) / p.icm;
              const e = Math.abs(vn) > 65 ? 0.22 : 0.05;
              const jn = (-(1 + e) * vn) / denom;
              p.vx += jn * contact.nx;
              p.vy += jn * contact.ny;
              p.omega += (rCrossN * jn) / p.icm;

              // Light tangential friction against screw shaft
              const tx = -contact.ny;
              const ty = contact.nx;
              const vt = vqx * tx + vqy * ty;
              const rCrossT = rx * ty - ry * tx;
              const jtRaw = -vt / (1 + (rCrossT * rCrossT) / p.icm);
              const jt = Math.max(-0.14 * jn, Math.min(0.14 * jn, jtRaw));
              p.vx += jt * tx;
              p.vy += jt * ty;
              p.omega += (rCrossT * jt) / p.icm;

              p.omega = Math.max(-6.5, Math.min(6.5, p.omega));
              if (Math.abs(vn) > 75) {
                this.callbacks.onPlankImpact?.(Math.min(1, Math.abs(vn) / 360));
              }
            }
          }
        }
      }

      this.resolveSameLayerPlankCollisions(activeCounts, subDt);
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
      p.pendulumOscTime = 0;
    }
    this.recomputeCoverage();
    return s;
  }

  public nudgePlank(
    plankId: string,
    tapX: number,
    tapY: number,
  ): { nudged: boolean; lockedByScrews: boolean } {
    const p = this.planks.find((pl) => pl.id === plankId && !pl.removed);
    if (!p) return { nudged: false, lockedByScrews: false };
    const activeHoles = p.holes.filter((h) => !this.screws[h.screwIndex].removed);
    if (activeHoles.length >= 2) {
      p.highlightTimer = 0.45;
      return { nudged: false, lockedByScrews: true };
    }
    p.pendulumOscTime = 0;
    p.highlightTimer = 0.45;
    if (activeHoles.length === 1) {
      const s = this.screws[activeHoles[0].screwIndex];
      const rx = tapX - s.def.x;
      const ry = tapY - s.def.y;
      const cross = rx * (p.cy - s.def.y) - ry * (p.cx - s.def.x);
      const dir = Math.abs(cross) > 40 ? (cross > 0 ? 1 : -1) : rx >= 0 ? -1 : 1;
      p.omega = Math.max(-6.2, Math.min(6.2, p.omega + dir * 3.8));
    } else {
      const dir = p.cx >= tapX ? 1 : -1;
      p.vy = Math.min(p.vy, 0) - 235;
      p.vx += dir * 70;
      p.omega = Math.max(-6.2, Math.min(6.2, p.omega + dir * 2.5));
    }
    return { nudged: true, lockedByScrews: false };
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
      if (s.covered || s.frosted || s.locked || this.isChainBlocked(s)) continue;
      const rx = s.def.isDigraph ? 30 : 24;
      const ry = 24;
      const dx = (x - s.def.x) / rx;
      const dy = (y - s.def.y) / ry;
      if (dx * dx + dy * dy <= 1.08) return s;
    }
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
