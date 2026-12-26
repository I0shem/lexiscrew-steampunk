import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  DIFFICULTY_META,
  type AssignedScrew,
  type ChapterThemeId,
  type DifficultyId,
  type KeySensorBlueprint,
  type LevelBlueprint,
  type PlankBlueprint,
  type Point2D,
  type PreparedLevel,
  type RunType,
  type ScrewBlueprint,
  type TargetLang,
  type VocabTrack,
  type VocabWord,
} from './types';
import { createRng, hasDiacritic, isDigraphToken, pickWordsForLengths, shuffleInPlace } from './vocabulary';

const round2 = (v: number): number => Math.round(v * 100) / 100;

export function filletPolygonVertices(poly: Point2D[], radius = 10, arcSegments = 5): Point2D[] {
  const n = poly.length;
  if (n < 3) return poly;
  const out: Point2D[] = [];
  for (let i = 0; i < n; i++) {
    const prev = poly[(i - 1 + n) % n];
    const curr = poly[i];
    const next = poly[(i + 1) % n];
    const v1x = prev.x - curr.x;
    const v1y = prev.y - curr.y;
    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const l1 = Math.hypot(v1x, v1y);
    const l2 = Math.hypot(v2x, v2y);
    if (l1 < 1e-3 || l2 < 1e-3) {
      out.push(curr);
      continue;
    }
    const u1x = v1x / l1;
    const u1y = v1y / l1;
    const u2x = v2x / l2;
    const u2y = v2y / l2;
    const dot = Math.max(-0.9999, Math.min(0.9999, u1x * u2x + u1y * u2y));
    const theta = Math.acos(dot);
    if (theta > 2.95 || theta < 0.08) {
      out.push(curr);
      continue;
    }
    const half = theta * 0.5;
    const tanHalf = Math.tan(half);
    const d = Math.min(radius / tanHalf, l1 * 0.35, l2 * 0.35);
    const rEff = d * tanHalf;
    if (rEff < 0.5) {
      out.push(curr);
      continue;
    }
    const t1x = curr.x + u1x * d;
    const t1y = curr.y + u1y * d;
    const t2x = curr.x + u2x * d;
    const t2y = curr.y + u2y * d;
    const bisX = u1x + u2x;
    const bisY = u1y + u2y;
    const bisL = Math.hypot(bisX, bisY);
    if (bisL < 1e-4) {
      out.push(curr);
      continue;
    }
    const distC = rEff / Math.sin(half);
    const cx = curr.x + (bisX / bisL) * distC;
    const cy = curr.y + (bisY / bisL) * distC;
    const a1 = Math.atan2(t1y - cy, t1x - cx);
    const a2 = Math.atan2(t2y - cy, t2x - cx);
    let da = a2 - a1;
    while (da > Math.PI) da -= Math.PI * 2;
    while (da < -Math.PI) da += Math.PI * 2;
    for (let s = 0; s <= arcSegments; s++) {
      const a = a1 + (da * s) / arcSegments;
      out.push({ x: round2(cx + Math.cos(a) * rEff), y: round2(cy + Math.sin(a) * rEff) });
    }
  }
  return out;
}

export function capsuleVertices(x1: number, y1: number, x2: number, y2: number, halfW: number): Point2D[] {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const baseAngle = Math.atan2(dy, dx);
  const pts: Point2D[] = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const a = baseAngle - Math.PI / 2 + (Math.PI * i) / steps;
    pts.push({ x: round2(x2 + Math.cos(a) * halfW), y: round2(y2 + Math.sin(a) * halfW) });
  }
  for (let i = 0; i <= steps; i++) {
    const a = baseAngle + Math.PI / 2 + (Math.PI * i) / steps;
    pts.push({ x: round2(x1 + Math.cos(a) * halfW), y: round2(y1 + Math.sin(a) * halfW) });
  }
  return pts;
}

export function roundedRectVertices(cx: number, cy: number, w: number, h: number, r: number): Point2D[] {
  const cr = Math.min(r, w / 2 - 1, h / 2 - 1);
  const hw = w / 2;
  const hh = h / 2;
  const corners = [
    { x: cx + hw - cr, y: cy - hh + cr, start: -Math.PI / 2 },
    { x: cx + hw - cr, y: cy + hh - cr, start: 0 },
    { x: cx - hw + cr, y: cy + hh - cr, start: Math.PI / 2 },
    { x: cx - hw + cr, y: cy - hh + cr, start: Math.PI },
  ];
  const pts: Point2D[] = [];
  for (const c of corners) {
    for (let i = 0; i <= 8; i++) {
      const a = c.start + ((Math.PI / 2) * i) / 8;
      pts.push({ x: round2(c.x + Math.cos(a) * cr), y: round2(c.y + Math.sin(a) * cr) });
    }
  }
  return pts;
}

export function regularPolyVertices(cx: number, cy: number, rx: number, ry: number, sides: number, offsetAngle = 0): Point2D[] {
  const effectiveSides = sides >= 12 ? Math.max(sides, 28) : sides;
  const pts: Point2D[] = [];
  for (let i = 0; i < effectiveSides; i++) {
    const a = offsetAngle + (Math.PI * 2 * i) / effectiveSides;
    pts.push({ x: round2(cx + Math.cos(a) * rx), y: round2(cy + Math.sin(a) * ry) });
  }
  return sides === 8 ? filletPolygonVertices(pts, 5, 3) : pts;
}

export function convexHull(points: Point2D[]): Point2D[] {
  const pts = [...points].sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x));
  if (pts.length <= 3) return pts;
  const cross = (o: Point2D, a: Point2D, b: Point2D) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const lower: Point2D[] = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: Point2D[] = [];
  for (let i = pts.length - 1; i >= 0; i--) {
    const p = pts[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  upper.pop();
  lower.pop();
  const hull = lower.concat(upper);
  return hull.length >= 3 ? filletPolygonVertices(hull, 10, 5) : hull;
}

export function pointInPolygon(pt: Point2D, poly: Point2D[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x, yi = poly[i].y, xj = poly[j].x, yj = poly[j].y;
    const intersect = yi > pt.y !== yj > pt.y && pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function partitionLengths(total: number, seed: number): number[] {
  const rng = createRng(seed);
  if (total === 12) return [4, 4, 4];
  if (total === 13) return [4, 4, 5];
  if (total === 14) return rng() > 0.5 ? [4, 5, 5] : [4, 4, 6];
  if (total === 15) return [5, 5, 5];
  if (total === 16) return rng() > 0.5 ? [5, 5, 6] : [4, 4, 4, 4];
  if (total === 17) return [4, 4, 4, 5];
  if (total === 18) return [4, 4, 5, 5];
  if (total === 19) return [4, 5, 5, 5];
  if (total === 20) return [5, 5, 5, 5];
  const count = total >= 16 ? 4 : 3;
  const base = Math.floor(total / count);
  const rem = total % count;
  return Array.from({ length: count }, (_, i) => base + (i < rem ? 1 : 0));
}

function getBossLabel(levelId: number): string {
  const bossIdx = ((Math.floor(levelId / 5) - 1) % 5 + 5) % 5;
  return ['Біплан', 'Хронометр', 'Ялинка', 'Локомотив', 'Дирижабль'][bossIdx];
}

export function getLevelMeta(levelId: number): { id: number; isBoss: boolean; silhouetteLabel?: string } {
  const isBoss = levelId > 0 && levelId % 5 === 0;
  return {
    id: levelId,
    isBoss,
    silhouetteLabel: isBoss ? getBossLabel(levelId) : undefined,
  };
}

function buildBossLayout(bossIdx: number, prefix: string): {
  title: string;
  subtitle: string;
  silhouetteLabel: string;
  planks: PlankBlueprint[];
  screws: ScrewBlueprint[];
  keySensor?: KeySensorBlueprint;
} {
  if (bossIdx === 0) {
    // Біплан
    return {
      title: 'Повітряний Біплан',
      subtitle: 'БОС-силует • 4 шари • Паровий таймер',
      silhouetteLabel: 'Біплан',
      planks: [
        { id: `${prefix}_p0_fuse`, layer: 0, vertices: convexHull([{ x: 52, y: 196 }, { x: 288, y: 184 }, { x: 318, y: 214 }, { x: 318, y: 256 }, { x: 286, y: 274 }, { x: 56, y: 252 }]), ornament: 'rivets' },
        { id: `${prefix}_p0_tail`, layer: 0, vertices: convexHull([{ x: 48, y: 122 }, { x: 88, y: 122 }, { x: 112, y: 222 }, { x: 54, y: 222 }]), ornament: 'stripe' },
        { id: `${prefix}_p1_top`, layer: 1, vertices: capsuleVertices(114, 134, 286, 134, 24), ornament: 'stripe' },
        { id: `${prefix}_p1_bot`, layer: 1, vertices: capsuleVertices(114, 304, 274, 304, 24), ornament: 'stripe' },
        { id: `${prefix}_p2_sL`, layer: 2, vertices: capsuleVertices(168, 134, 168, 304, 17), ornament: 'rivets' },
        { id: `${prefix}_p2_sR`, layer: 2, vertices: capsuleVertices(246, 134, 246, 304, 17), ornament: 'rivets' },
        { id: `${prefix}_p3_prop`, layer: 3, vertices: capsuleVertices(302, 160, 302, 294, 18), ornament: 'gear' },
      ],
      screws: [
        { id: `${prefix}_s0`, x: 76, y: 152, pinnedPlanks: [`${prefix}_p0_tail`] },
        { id: `${prefix}_s1`, x: 84, y: 222, pinnedPlanks: [`${prefix}_p0_tail`, `${prefix}_p0_fuse`] },
        { id: `${prefix}_s2`, x: 129, y: 224, pinnedPlanks: [`${prefix}_p0_fuse`] },
        { id: `${prefix}_s3`, x: 207, y: 224, pinnedPlanks: [`${prefix}_p0_fuse`], special: 'frosted' },
        { id: `${prefix}_s4`, x: 274, y: 226, pinnedPlanks: [`${prefix}_p0_fuse`] },
        { id: `${prefix}_s5`, x: 120, y: 134, pinnedPlanks: [`${prefix}_p1_top`] },
        { id: `${prefix}_s6`, x: 168, y: 134, pinnedPlanks: [`${prefix}_p1_top`, `${prefix}_p2_sL`] },
        { id: `${prefix}_s7`, x: 246, y: 134, pinnedPlanks: [`${prefix}_p1_top`, `${prefix}_p2_sR`] },
        { id: `${prefix}_s8`, x: 120, y: 304, pinnedPlanks: [`${prefix}_p1_bot`] },
        { id: `${prefix}_s9`, x: 168, y: 304, pinnedPlanks: [`${prefix}_p1_bot`, `${prefix}_p2_sL`] },
        { id: `${prefix}_s10`, x: 246, y: 304, pinnedPlanks: [`${prefix}_p1_bot`, `${prefix}_p2_sR`] },
        { id: `${prefix}_s11`, x: 302, y: 186, pinnedPlanks: [`${prefix}_p3_prop`], special: 'steam', steamMoves: 9 },
        { id: `${prefix}_s12`, x: 302, y: 272, pinnedPlanks: [`${prefix}_p3_prop`] },
        { id: `${prefix}_s13`, x: 207, y: 134, pinnedPlanks: [`${prefix}_p1_top`] },
        { id: `${prefix}_s14`, x: 207, y: 304, pinnedPlanks: [`${prefix}_p1_bot`] },
        { id: `${prefix}_s15`, x: 168, y: 248, pinnedPlanks: [`${prefix}_p2_sL`] },
      ],
    };
  }

  if (bossIdx === 1) {
    // Королівський Хронометр
    return {
      title: 'Королівський Хронометр',
      subtitle: 'БОС-силует • 4 шари • Усі механіки',
      silhouetteLabel: 'Хронометр',
      keySensor: { x: 274, y: 356, radius: 24, triggerPlankIds: [`${prefix}_p1_r`, `${prefix}_p2_bez`] },
      planks: [
        { id: `${prefix}_p0_case`, layer: 0, vertices: regularPolyVertices(180, 238, 126, 126, 16, 0.2), ornament: 'dial' },
        { id: `${prefix}_p1_cr`, layer: 1, vertices: capsuleVertices(146, 84, 214, 84, 22), ornament: 'gear' },
        { id: `${prefix}_p1_l`, layer: 1, vertices: capsuleVertices(86, 166, 86, 306, 22), ornament: 'rivets' },
        { id: `${prefix}_p1_r`, layer: 1, vertices: capsuleVertices(274, 166, 274, 306, 22), ornament: 'rivets' },
        { id: `${prefix}_p2_bez`, layer: 2, vertices: regularPolyVertices(180, 238, 86, 86, 8, Math.PI / 8), ornament: 'stripe' },
        { id: `${prefix}_p3_h`, layer: 3, vertices: capsuleVertices(180, 216, 180, 134, 19), ornament: 'rivets' },
        { id: `${prefix}_p3_m`, layer: 3, vertices: capsuleVertices(180, 238, 250, 238, 19), ornament: 'gear' },
      ],
      screws: [
        { id: `${prefix}_s0`, x: 132, y: 158, pinnedPlanks: [`${prefix}_p0_case`], special: 'frosted' },
        { id: `${prefix}_s1`, x: 228, y: 158, pinnedPlanks: [`${prefix}_p0_case`], special: 'frosted' },
        { id: `${prefix}_s2`, x: 132, y: 318, pinnedPlanks: [`${prefix}_p0_case`] },
        { id: `${prefix}_s3`, x: 228, y: 318, pinnedPlanks: [`${prefix}_p0_case`], special: 'padlock' },
        { id: `${prefix}_s4`, x: 180, y: 332, pinnedPlanks: [`${prefix}_p0_case`] },
        { id: `${prefix}_s5`, x: 146, y: 84, pinnedPlanks: [`${prefix}_p1_cr`] },
        { id: `${prefix}_s6`, x: 214, y: 84, pinnedPlanks: [`${prefix}_p1_cr`] },
        { id: `${prefix}_s7`, x: 86, y: 172, pinnedPlanks: [`${prefix}_p1_l`] },
        { id: `${prefix}_s8`, x: 86, y: 238, pinnedPlanks: [`${prefix}_p1_l`] },
        { id: `${prefix}_s9`, x: 86, y: 300, pinnedPlanks: [`${prefix}_p1_l`] },
        { id: `${prefix}_s10`, x: 274, y: 172, pinnedPlanks: [`${prefix}_p1_r`] },
        { id: `${prefix}_s11`, x: 274, y: 238, pinnedPlanks: [`${prefix}_p1_r`] },
        { id: `${prefix}_s12`, x: 274, y: 300, pinnedPlanks: [`${prefix}_p1_r`] },
        { id: `${prefix}_s13`, x: 180, y: 188, pinnedPlanks: [`${prefix}_p2_bez`, `${prefix}_p3_h`] },
        { id: `${prefix}_s14`, x: 132, y: 238, pinnedPlanks: [`${prefix}_p2_bez`] },
        { id: `${prefix}_s15`, x: 180, y: 288, pinnedPlanks: [`${prefix}_p2_bez`] },
        { id: `${prefix}_s16`, x: 180, y: 134, pinnedPlanks: [`${prefix}_p3_h`], special: 'steam', steamMoves: 10 },
        { id: `${prefix}_s17`, x: 236, y: 238, pinnedPlanks: [`${prefix}_p3_m`] },
      ],
    };
  }

  if (bossIdx === 2) {
    // 🎄 Різдвяна Ялинка! (3 tiers + trunk + golden topper star + ornaments)
    return {
      title: 'Різдвяна Ялинка',
      subtitle: 'БОС-силует • 5 шарів • Святковий виклик',
      silhouetteLabel: 'Ялинка',
      keySensor: { x: 180, y: 392, radius: 24, triggerPlankIds: [`${prefix}_p2_mid`, `${prefix}_p3_top`] },
      planks: [
        { id: `${prefix}_p0_trunk`, layer: 0, vertices: roundedRectVertices(180, 356, 62, 64, 12), ornament: 'rivets' },
        { id: `${prefix}_p1_bot`, layer: 1, vertices: convexHull([{ x: 64, y: 326 }, { x: 296, y: 326 }, { x: 234, y: 238 }, { x: 126, y: 238 }]), ornament: 'holly' },
        { id: `${prefix}_p2_mid`, layer: 2, vertices: convexHull([{ x: 88, y: 256 }, { x: 272, y: 256 }, { x: 214, y: 162 }, { x: 146, y: 162 }]), ornament: 'stripe' },
        { id: `${prefix}_p3_top`, layer: 3, vertices: convexHull([{ x: 118, y: 184 }, { x: 242, y: 184 }, { x: 180, y: 90 }]), ornament: 'holly' },
        { id: `${prefix}_p4_star`, layer: 4, vertices: regularPolyVertices(180, 72, 28, 28, 8, Math.PI / 8), ornament: 'star' },
      ],
      screws: [
        { id: `${prefix}_s0`, x: 180, y: 358, pinnedPlanks: [`${prefix}_p0_trunk`], special: 'padlock' },
        { id: `${prefix}_s1`, x: 102, y: 302, pinnedPlanks: [`${prefix}_p1_bot`], special: 'frosted' },
        { id: `${prefix}_s2`, x: 154, y: 302, pinnedPlanks: [`${prefix}_p1_bot`] },
        { id: `${prefix}_s3`, x: 206, y: 302, pinnedPlanks: [`${prefix}_p1_bot`] },
        { id: `${prefix}_s4`, x: 258, y: 302, pinnedPlanks: [`${prefix}_p1_bot`], special: 'frosted' },
        { id: `${prefix}_s5`, x: 180, y: 266, pinnedPlanks: [`${prefix}_p1_bot`] },
        { id: `${prefix}_s6`, x: 120, y: 230, pinnedPlanks: [`${prefix}_p2_mid`] },
        { id: `${prefix}_s7`, x: 240, y: 230, pinnedPlanks: [`${prefix}_p2_mid`] },
        { id: `${prefix}_s8`, x: 160, y: 204, pinnedPlanks: [`${prefix}_p2_mid`], special: 'armored', armoredTurns: 2 },
        { id: `${prefix}_s9`, x: 204, y: 204, pinnedPlanks: [`${prefix}_p2_mid`], special: 'armored', armoredTurns: 2 },
        { id: `${prefix}_s10`, x: 146, y: 158, pinnedPlanks: [`${prefix}_p3_top`] },
        { id: `${prefix}_s11`, x: 214, y: 158, pinnedPlanks: [`${prefix}_p3_top`] },
        { id: `${prefix}_s12`, x: 180, y: 124, pinnedPlanks: [`${prefix}_p3_top`] },
        { id: `${prefix}_s13`, x: 180, y: 72, pinnedPlanks: [`${prefix}_p4_star`], special: 'steam', steamMoves: 10 },
        { id: `${prefix}_s14`, x: 180, y: 170, pinnedPlanks: [`${prefix}_p3_top`] },
        { id: `${prefix}_s15`, x: 180, y: 316, pinnedPlanks: [`${prefix}_p1_bot`, `${prefix}_p0_trunk`] },
      ],
    };
  }

  if (bossIdx === 3) {
    // Паровий Локомотив
    return {
      title: 'Паровий Локомотив',
      subtitle: 'БОС-силует • 4 шари • Важка броня',
      silhouetteLabel: 'Локомотив',
      planks: [
        { id: `${prefix}_p0_boil`, layer: 0, vertices: roundedRectVertices(194, 224, 210, 96, 20), ornament: 'rivets' },
        { id: `${prefix}_p1_cab`, layer: 1, vertices: roundedRectVertices(102, 168, 96, 134, 16), ornament: 'stripe' },
        { id: `${prefix}_p1_stack`, layer: 1, vertices: capsuleVertices(262, 92, 262, 178, 22), ornament: 'rivets' },
        { id: `${prefix}_p2_rod`, layer: 2, vertices: capsuleVertices(106, 304, 272, 304, 22), ornament: 'gear' },
        { id: `${prefix}_p3_w1`, layer: 3, vertices: regularPolyVertices(120, 304, 38, 38, 12), ornament: 'dial' },
        { id: `${prefix}_p3_w2`, layer: 3, vertices: regularPolyVertices(252, 304, 38, 38, 12), ornament: 'dial' },
      ],
      screws: [
        { id: `${prefix}_s0`, x: 162, y: 204, pinnedPlanks: [`${prefix}_p0_boil`], special: 'frosted' },
        { id: `${prefix}_s1`, x: 224, y: 204, pinnedPlanks: [`${prefix}_p0_boil`], special: 'frosted' },
        { id: `${prefix}_s2`, x: 274, y: 226, pinnedPlanks: [`${prefix}_p0_boil`] },
        { id: `${prefix}_s3`, x: 192, y: 248, pinnedPlanks: [`${prefix}_p0_boil`] },
        { id: `${prefix}_s4`, x: 84, y: 128, pinnedPlanks: [`${prefix}_p1_cab`] },
        { id: `${prefix}_s5`, x: 126, y: 128, pinnedPlanks: [`${prefix}_p1_cab`] },
        { id: `${prefix}_s6`, x: 84, y: 208, pinnedPlanks: [`${prefix}_p1_cab`] },
        { id: `${prefix}_s7`, x: 126, y: 208, pinnedPlanks: [`${prefix}_p1_cab`] },
        { id: `${prefix}_s8`, x: 262, y: 98, pinnedPlanks: [`${prefix}_p1_stack`], special: 'steam', steamMoves: 9 },
        { id: `${prefix}_s9`, x: 262, y: 164, pinnedPlanks: [`${prefix}_p1_stack`] },
        { id: `${prefix}_s10`, x: 186, y: 304, pinnedPlanks: [`${prefix}_p2_rod`], special: 'armored', armoredTurns: 2 },
        { id: `${prefix}_s11`, x: 120, y: 304, pinnedPlanks: [`${prefix}_p2_rod`, `${prefix}_p3_w1`] },
        { id: `${prefix}_s12`, x: 252, y: 304, pinnedPlanks: [`${prefix}_p2_rod`, `${prefix}_p3_w2`] },
        { id: `${prefix}_s13`, x: 120, y: 276, pinnedPlanks: [`${prefix}_p3_w1`] },
        { id: `${prefix}_s14`, x: 252, y: 276, pinnedPlanks: [`${prefix}_p3_w2`] },
        { id: `${prefix}_s15`, x: 120, y: 334, pinnedPlanks: [`${prefix}_p3_w1`] },
        { id: `${prefix}_s16`, x: 252, y: 334, pinnedPlanks: [`${prefix}_p3_w2`] },
        { id: `${prefix}_s17`, x: 162, y: 248, pinnedPlanks: [`${prefix}_p0_boil`] },
      ],
    };
  }

  // Небесний Дирижабль
  return {
    title: 'Небесний Дирижабль',
    subtitle: 'БОС-силует • 5 шарів • Ланцюги й пара',
    silhouetteLabel: 'Дирижабль',
    planks: [
      { id: `${prefix}_p0_hull`, layer: 0, vertices: regularPolyVertices(180, 178, 126, 78, 16), ornament: 'stripe' },
      { id: `${prefix}_p1_finT`, layer: 1, vertices: convexHull([{ x: 60, y: 102 }, { x: 126, y: 122 }, { x: 96, y: 166 }, { x: 52, y: 146 }]), ornament: 'rivets' },
      { id: `${prefix}_p1_finB`, layer: 1, vertices: convexHull([{ x: 60, y: 254 }, { x: 126, y: 234 }, { x: 96, y: 192 }, { x: 52, y: 210 }]), ornament: 'rivets' },
      { id: `${prefix}_p2_band1`, layer: 2, vertices: capsuleVertices(152, 118, 152, 238, 18), ornament: 'rivets' },
      { id: `${prefix}_p2_band2`, layer: 2, vertices: capsuleVertices(224, 118, 224, 238, 18), ornament: 'rivets' },
      { id: `${prefix}_p3_gon`, layer: 3, vertices: roundedRectVertices(188, 304, 148, 56, 18), ornament: 'gear' },
      { id: `${prefix}_p4_prop`, layer: 4, vertices: capsuleVertices(296, 134, 296, 222, 16), ornament: 'stripe' },
    ],
    screws: [
      { id: `${prefix}_s0`, x: 106, y: 178, pinnedPlanks: [`${prefix}_p0_hull`], special: 'frosted' },
      { id: `${prefix}_s1`, x: 188, y: 178, pinnedPlanks: [`${prefix}_p0_hull`], special: 'frosted' },
      { id: `${prefix}_s2`, x: 262, y: 178, pinnedPlanks: [`${prefix}_p0_hull`] },
      { id: `${prefix}_s3`, x: 84, y: 130, pinnedPlanks: [`${prefix}_p1_finT`] },
      { id: `${prefix}_s4`, x: 84, y: 226, pinnedPlanks: [`${prefix}_p1_finB`] },
      { id: `${prefix}_s5`, x: 152, y: 122, pinnedPlanks: [`${prefix}_p2_band1`], special: 'armored', armoredTurns: 2 },
      { id: `${prefix}_s6`, x: 152, y: 230, pinnedPlanks: [`${prefix}_p2_band1`] },
      { id: `${prefix}_s7`, x: 224, y: 122, pinnedPlanks: [`${prefix}_p2_band2`], special: 'armored', armoredTurns: 2 },
      { id: `${prefix}_s8`, x: 224, y: 230, pinnedPlanks: [`${prefix}_p2_band2`] },
      { id: `${prefix}_s9`, x: 138, y: 304, pinnedPlanks: [`${prefix}_p3_gon`] },
      { id: `${prefix}_s10`, x: 188, y: 304, pinnedPlanks: [`${prefix}_p3_gon`] },
      { id: `${prefix}_s11`, x: 238, y: 304, pinnedPlanks: [`${prefix}_p3_gon`] },
      { id: `${prefix}_s12`, x: 296, y: 146, pinnedPlanks: [`${prefix}_p4_prop`], special: 'steam', steamMoves: 9 },
      { id: `${prefix}_s13`, x: 296, y: 208, pinnedPlanks: [`${prefix}_p4_prop`] },
      { id: `${prefix}_s14`, x: 188, y: 124, pinnedPlanks: [`${prefix}_p0_hull`] },
      { id: `${prefix}_s15`, x: 188, y: 234, pinnedPlanks: [`${prefix}_p0_hull`] },
      { id: `${prefix}_s16`, x: 130, y: 150, pinnedPlanks: [`${prefix}_p0_hull`] },
      { id: `${prefix}_s17`, x: 248, y: 150, pinnedPlanks: [`${prefix}_p0_hull`] },
    ],
  };
}

function buildArchetypeLayout(levelId: number): {
  title: string;
  subtitle: string;
  planks: PlankBlueprint[];
  screws: ScrewBlueprint[];
  keySensor?: KeySensorBlueprint;
} {
  const p = `L${levelId}`;
  const arch = (levelId - 1) % 8;

  if (levelId === 1) {
    return {
      title: 'Перший Відбиток',
      subtitle: '2 шари • Знайомство з фізикою',
      planks: [
        { id: `${p}_p0a`, layer: 0, vertices: capsuleVertices(90, 170, 270, 170, 26), ornament: 'rivets' },
        { id: `${p}_p0b`, layer: 0, vertices: capsuleVertices(90, 290, 270, 290, 26), ornament: 'rivets' },
        { id: `${p}_p1a`, layer: 1, vertices: capsuleVertices(90, 102, 90, 358, 26), ornament: 'stripe' },
        { id: `${p}_p1b`, layer: 1, vertices: capsuleVertices(180, 102, 180, 232, 26), ornament: 'rivets' },
        { id: `${p}_p1c`, layer: 1, vertices: capsuleVertices(270, 102, 270, 358, 26), ornament: 'stripe' },
      ],
      screws: [
        { id: `${p}_s0`, x: 90, y: 170, pinnedPlanks: [`${p}_p0a`] },
        { id: `${p}_s1`, x: 180, y: 170, pinnedPlanks: [`${p}_p0a`] },
        { id: `${p}_s2`, x: 270, y: 170, pinnedPlanks: [`${p}_p0a`] },
        { id: `${p}_s3`, x: 90, y: 290, pinnedPlanks: [`${p}_p0b`] },
        { id: `${p}_s4`, x: 180, y: 290, pinnedPlanks: [`${p}_p0b`] },
        { id: `${p}_s5`, x: 270, y: 290, pinnedPlanks: [`${p}_p0b`] },
        { id: `${p}_s6`, x: 90, y: 102, pinnedPlanks: [`${p}_p1a`] },
        { id: `${p}_s7`, x: 90, y: 358, pinnedPlanks: [`${p}_p1a`] },
        { id: `${p}_s8`, x: 180, y: 102, pinnedPlanks: [`${p}_p1b`] },
        { id: `${p}_s9`, x: 180, y: 232, pinnedPlanks: [`${p}_p1b`] },
        { id: `${p}_s10`, x: 270, y: 102, pinnedPlanks: [`${p}_p1c`] },
        { id: `${p}_s11`, x: 270, y: 358, pinnedPlanks: [`${p}_p1c`] },
      ],
    };
  }

  if (arch === 1) {
    return {
      title: levelId <= 3 ? 'Подвійні Клавіші' : 'Друкарський Міст',
      subtitle: '3 шари • Диграфи (TH, CH, SH...)',
      planks: [
        { id: `${p}_p0a`, layer: 0, vertices: capsuleVertices(92, 208, 268, 208, 25), ornament: 'rivets' },
        { id: `${p}_p0b`, layer: 0, vertices: capsuleVertices(118, 336, 242, 336, 25), ornament: 'stripe' },
        { id: `${p}_p1a`, layer: 1, vertices: capsuleVertices(92, 146, 92, 272, 26), ornament: 'rivets' },
        { id: `${p}_p1b`, layer: 1, vertices: capsuleVertices(268, 146, 268, 272, 26), ornament: 'rivets' },
        { id: `${p}_p1c`, layer: 1, vertices: capsuleVertices(180, 146, 180, 382, 26), ornament: 'stripe' },
        { id: `${p}_p2a`, layer: 2, vertices: capsuleVertices(118, 86, 242, 86, 24), ornament: 'gear' },
      ],
      screws: [
        { id: `${p}_s0`, x: 92, y: 208, pinnedPlanks: [`${p}_p0a`] },
        { id: `${p}_s1`, x: 180, y: 208, pinnedPlanks: [`${p}_p0a`] },
        { id: `${p}_s2`, x: 268, y: 208, pinnedPlanks: [`${p}_p0a`] },
        { id: `${p}_s3`, x: 118, y: 336, pinnedPlanks: [`${p}_p0b`] },
        { id: `${p}_s4`, x: 242, y: 336, pinnedPlanks: [`${p}_p0b`] },
        { id: `${p}_s5`, x: 92, y: 146, pinnedPlanks: [`${p}_p1a`] },
        { id: `${p}_s6`, x: 92, y: 272, pinnedPlanks: [`${p}_p1a`] },
        { id: `${p}_s7`, x: 268, y: 146, pinnedPlanks: [`${p}_p1b`] },
        { id: `${p}_s8`, x: 268, y: 272, pinnedPlanks: [`${p}_p1b`] },
        { id: `${p}_s9`, x: 180, y: 146, pinnedPlanks: [`${p}_p1c`] },
        { id: `${p}_s10`, x: 180, y: 382, pinnedPlanks: [`${p}_p1c`] },
        { id: `${p}_s11`, x: 118, y: 86, pinnedPlanks: [`${p}_p2a`] },
        { id: `${p}_s12`, x: 242, y: 86, pinnedPlanks: [`${p}_p2a`] },
      ],
    };
  }

  if (arch === 2) {
    return {
      title: levelId <= 4 ? 'Крихке Скло' : 'Кришталева Вітрина',
      subtitle: '3 шари • Засклені клавіші (?)',
      planks: [
        { id: `${p}_p0a`, layer: 0, vertices: roundedRectVertices(180, 260, 226, 174, 28), ornament: 'gear' },
        { id: `${p}_p1a`, layer: 1, vertices: capsuleVertices(86, 152, 274, 152, 25), ornament: 'stripe' },
        { id: `${p}_p1b`, layer: 1, vertices: capsuleVertices(88, 284, 180, 378, 24), ornament: 'rivets' },
        { id: `${p}_p1c`, layer: 1, vertices: capsuleVertices(272, 284, 180, 378, 24), ornament: 'rivets' },
        { id: `${p}_p2a`, layer: 2, vertices: capsuleVertices(128, 92, 232, 92, 24), ornament: 'stripe' },
        { id: `${p}_p2b`, layer: 2, vertices: capsuleVertices(180, 152, 180, 254, 24), ornament: 'rivets' },
      ],
      screws: [
        { id: `${p}_s0`, x: 112, y: 222, pinnedPlanks: [`${p}_p0a`], special: 'frosted' },
        { id: `${p}_s1`, x: 248, y: 222, pinnedPlanks: [`${p}_p0a`], special: 'frosted' },
        { id: `${p}_s2`, x: 132, y: 318, pinnedPlanks: [`${p}_p0a`] },
        { id: `${p}_s3`, x: 228, y: 318, pinnedPlanks: [`${p}_p0a`] },
        { id: `${p}_s4`, x: 86, y: 152, pinnedPlanks: [`${p}_p1a`] },
        { id: `${p}_s5`, x: 274, y: 152, pinnedPlanks: [`${p}_p1a`] },
        { id: `${p}_s6`, x: 88, y: 284, pinnedPlanks: [`${p}_p1b`] },
        { id: `${p}_s7`, x: 180, y: 378, pinnedPlanks: [`${p}_p1b`, `${p}_p1c`] },
        { id: `${p}_s8`, x: 272, y: 284, pinnedPlanks: [`${p}_p1c`] },
        { id: `${p}_s9`, x: 128, y: 92, pinnedPlanks: [`${p}_p2a`] },
        { id: `${p}_s10`, x: 232, y: 92, pinnedPlanks: [`${p}_p2a`] },
        { id: `${p}_s11`, x: 180, y: 152, pinnedPlanks: [`${p}_p2b`, `${p}_p1a`] },
        { id: `${p}_s12`, x: 180, y: 254, pinnedPlanks: [`${p}_p2b`] },
        { id: `${p}_s13`, x: 180, y: 204, pinnedPlanks: [`${p}_p0a`] },
      ],
    };
  }

  if (arch === 3) {
    return {
      title: levelId <= 5 ? 'Латунний Замок' : 'Скриня Секретів',
      subtitle: '3 шари • Замок і підвісний ключ',
      keySensor: { x: 180, y: 356, radius: 24, triggerPlankIds: [`${p}_p1a`, `${p}_p2a`] },
      planks: [
        { id: `${p}_p0a`, layer: 0, vertices: capsuleVertices(84, 210, 276, 210, 25), ornament: 'rivets' },
        { id: `${p}_p0b`, layer: 0, vertices: capsuleVertices(84, 300, 276, 300, 24), ornament: 'stripe' },
        { id: `${p}_p1a`, layer: 1, vertices: capsuleVertices(180, 96, 180, 266, 27), ornament: 'gear' },
        { id: `${p}_p1b`, layer: 1, vertices: capsuleVertices(96, 134, 96, 262, 24), ornament: 'rivets' },
        { id: `${p}_p1c`, layer: 1, vertices: capsuleVertices(264, 134, 264, 262, 24), ornament: 'rivets' },
        { id: `${p}_p2a`, layer: 2, vertices: capsuleVertices(122, 160, 238, 160, 24), ornament: 'stripe' },
      ],
      screws: [
        { id: `${p}_s0`, x: 84, y: 210, pinnedPlanks: [`${p}_p0a`] },
        { id: `${p}_s1`, x: 276, y: 210, pinnedPlanks: [`${p}_p0a`] },
        { id: `${p}_s2`, x: 84, y: 300, pinnedPlanks: [`${p}_p0b`] },
        { id: `${p}_s3`, x: 180, y: 300, pinnedPlanks: [`${p}_p0b`], special: 'padlock' },
        { id: `${p}_s4`, x: 276, y: 300, pinnedPlanks: [`${p}_p0b`] },
        { id: `${p}_s5`, x: 180, y: 96, pinnedPlanks: [`${p}_p1a`] },
        { id: `${p}_s6`, x: 180, y: 266, pinnedPlanks: [`${p}_p1a`] },
        { id: `${p}_s7`, x: 96, y: 134, pinnedPlanks: [`${p}_p1b`] },
        { id: `${p}_s8`, x: 96, y: 262, pinnedPlanks: [`${p}_p1b`] },
        { id: `${p}_s9`, x: 264, y: 134, pinnedPlanks: [`${p}_p1c`] },
        { id: `${p}_s10`, x: 264, y: 262, pinnedPlanks: [`${p}_p1c`] },
        { id: `${p}_s11`, x: 122, y: 160, pinnedPlanks: [`${p}_p2a`] },
        { id: `${p}_s12`, x: 238, y: 160, pinnedPlanks: [`${p}_p2a`] },
        { id: `${p}_s13`, x: 180, y: 160, pinnedPlanks: [`${p}_p2a`] },
      ],
    };
  }

  if (arch === 5) {
    return {
      title: 'Годинникова Вежа',
      subtitle: '4 шари • Скло, замок і броня ×2',
      keySensor: { x: 102, y: 356, radius: 24, triggerPlankIds: [`${p}_p1a`, `${p}_p2a`] },
      planks: [
        { id: `${p}_p0_base`, layer: 0, vertices: roundedRectVertices(180, 250, 240, 198, 28), ornament: 'dial' },
        { id: `${p}_p1a`, layer: 1, vertices: capsuleVertices(102, 118, 102, 280, 24), ornament: 'stripe' },
        { id: `${p}_p1b`, layer: 1, vertices: capsuleVertices(258, 118, 258, 280, 24), ornament: 'stripe' },
        { id: `${p}_p2a`, layer: 2, vertices: capsuleVertices(102, 180, 258, 180, 24), ornament: 'rivets' },
        { id: `${p}_p2b`, layer: 2, vertices: capsuleVertices(118, 326, 242, 326, 24), ornament: 'rivets' },
        { id: `${p}_p3_hand`, layer: 3, vertices: capsuleVertices(180, 128, 180, 266, 21), ornament: 'gear' },
      ],
      screws: [
        { id: `${p}_s0`, x: 102, y: 224, pinnedPlanks: [`${p}_p0_base`], special: 'frosted' },
        { id: `${p}_s1`, x: 258, y: 224, pinnedPlanks: [`${p}_p0_base`], special: 'frosted' },
        { id: `${p}_s2`, x: 180, y: 224, pinnedPlanks: [`${p}_p0_base`] },
        { id: `${p}_s3`, x: 180, y: 326, pinnedPlanks: [`${p}_p0_base`, `${p}_p2b`], special: 'padlock' },
        { id: `${p}_s4`, x: 102, y: 118, pinnedPlanks: [`${p}_p1a`] },
        { id: `${p}_s5`, x: 102, y: 280, pinnedPlanks: [`${p}_p1a`] },
        { id: `${p}_s6`, x: 258, y: 118, pinnedPlanks: [`${p}_p1b`] },
        { id: `${p}_s7`, x: 258, y: 280, pinnedPlanks: [`${p}_p1b`] },
        { id: `${p}_s8`, x: 102, y: 180, pinnedPlanks: [`${p}_p2a`] },
        { id: `${p}_s9`, x: 258, y: 180, pinnedPlanks: [`${p}_p2a`] },
        { id: `${p}_s10`, x: 180, y: 180, pinnedPlanks: [`${p}_p2a`] },
        { id: `${p}_s11`, x: 118, y: 326, pinnedPlanks: [`${p}_p2b`] },
        { id: `${p}_s12`, x: 242, y: 326, pinnedPlanks: [`${p}_p2b`] },
        { id: `${p}_s13`, x: 180, y: 128, pinnedPlanks: [`${p}_p3_hand`] },
        { id: `${p}_s14`, x: 180, y: 266, pinnedPlanks: [`${p}_p3_hand`] },
      ],
    };
  }

  if (arch === 6) {
    return {
      title: 'Паровий Механізм',
      subtitle: '4 шари • Перехрещені важелі',
      planks: [
        { id: `${p}_p0_a`, layer: 0, vertices: capsuleVertices(84, 150, 276, 150, 24), ornament: 'rivets' },
        { id: `${p}_p0_b`, layer: 0, vertices: capsuleVertices(84, 306, 276, 306, 24), ornament: 'rivets' },
        { id: `${p}_p1_x1`, layer: 1, vertices: capsuleVertices(86, 114, 274, 344, 24), ornament: 'stripe' },
        { id: `${p}_p1_x2`, layer: 1, vertices: capsuleVertices(274, 114, 86, 344, 24), ornament: 'stripe' },
        { id: `${p}_p2_mid`, layer: 2, vertices: roundedRectVertices(180, 228, 128, 108, 22), ornament: 'gear' },
        { id: `${p}_p3_bar`, layer: 3, vertices: capsuleVertices(128, 228, 232, 228, 22), ornament: 'rivets' },
      ],
      screws: [
        { id: `${p}_s0`, x: 84, y: 150, pinnedPlanks: [`${p}_p0_a`] },
        { id: `${p}_s1`, x: 180, y: 150, pinnedPlanks: [`${p}_p0_a`], special: 'frosted' },
        { id: `${p}_s2`, x: 276, y: 150, pinnedPlanks: [`${p}_p0_a`] },
        { id: `${p}_s3`, x: 84, y: 306, pinnedPlanks: [`${p}_p0_b`] },
        { id: `${p}_s4`, x: 180, y: 306, pinnedPlanks: [`${p}_p0_b`], special: 'frosted' },
        { id: `${p}_s5`, x: 276, y: 306, pinnedPlanks: [`${p}_p0_b`] },
        { id: `${p}_s6`, x: 86, y: 114, pinnedPlanks: [`${p}_p1_x1`] },
        { id: `${p}_s7`, x: 274, y: 344, pinnedPlanks: [`${p}_p1_x1`], special: 'steam', steamMoves: 9 },
        { id: `${p}_s8`, x: 274, y: 114, pinnedPlanks: [`${p}_p1_x2`] },
        { id: `${p}_s9`, x: 86, y: 344, pinnedPlanks: [`${p}_p1_x2`] },
        { id: `${p}_s10`, x: 138, y: 190, pinnedPlanks: [`${p}_p2_mid`] },
        { id: `${p}_s11`, x: 222, y: 190, pinnedPlanks: [`${p}_p2_mid`] },
        { id: `${p}_s12`, x: 138, y: 266, pinnedPlanks: [`${p}_p2_mid`] },
        { id: `${p}_s13`, x: 222, y: 266, pinnedPlanks: [`${p}_p2_mid`] },
        { id: `${p}_s14`, x: 128, y: 228, pinnedPlanks: [`${p}_p3_bar`] },
        { id: `${p}_s15`, x: 232, y: 228, pinnedPlanks: [`${p}_p3_bar`] },
      ],
    };
  }

  // Deep 5-layer Escalated Citadel Vault (arch 7 or arch 0 beyond level 1 or arch 4 beyond boss)
  const use5Layers = levelId >= 15;
  return {
    title: levelId >= 15 ? 'Фортеця Шестерень' : 'Башта Манометрів',
    subtitle: use5Layers ? '5 шарів • Броня й ланцюги' : '4 шари • Складний вузол',
    planks: [
      { id: `${p}_p0_a`, layer: 0, vertices: roundedRectVertices(180, 232, 248, 224, 30), ornament: 'dial' },
      { id: `${p}_p1_a`, layer: 1, vertices: capsuleVertices(84, 146, 276, 146, 23), ornament: 'stripe' },
      { id: `${p}_p1_b`, layer: 1, vertices: capsuleVertices(84, 318, 276, 318, 23), ornament: 'stripe' },
      { id: `${p}_p2_a`, layer: 2, vertices: capsuleVertices(114, 102, 114, 360, 22), ornament: 'rivets' },
      { id: `${p}_p2_b`, layer: 2, vertices: capsuleVertices(246, 102, 246, 360, 22), ornament: 'rivets' },
      { id: `${p}_p3_a`, layer: 3, vertices: roundedRectVertices(180, 232, 114, 102, 20), ornament: 'gear' },
      ...(use5Layers
        ? [{ id: `${p}_p4_a`, layer: 4, vertices: capsuleVertices(140, 232, 220, 232, 20), ornament: 'star' as const }]
        : []),
    ],
    screws: [
      { id: `${p}_s0`, x: 180, y: 146, pinnedPlanks: [`${p}_p0_a`, `${p}_p1_a`], special: 'frosted' },
      { id: `${p}_s1`, x: 180, y: 318, pinnedPlanks: [`${p}_p0_a`, `${p}_p1_b`], special: 'frosted' },
      { id: `${p}_s2`, x: 84, y: 232, pinnedPlanks: [`${p}_p0_a`] },
      { id: `${p}_s3`, x: 276, y: 232, pinnedPlanks: [`${p}_p0_a`] },
      { id: `${p}_s4`, x: 84, y: 146, pinnedPlanks: [`${p}_p1_a`] },
      { id: `${p}_s5`, x: 276, y: 146, pinnedPlanks: [`${p}_p1_a`] },
      { id: `${p}_s6`, x: 84, y: 318, pinnedPlanks: [`${p}_p1_b`] },
      { id: `${p}_s7`, x: 276, y: 318, pinnedPlanks: [`${p}_p1_b`] },
      { id: `${p}_s8`, x: 114, y: 102, pinnedPlanks: [`${p}_p2_a`] },
      { id: `${p}_s9`, x: 114, y: 360, pinnedPlanks: [`${p}_p2_a`] },
      { id: `${p}_s10`, x: 246, y: 102, pinnedPlanks: [`${p}_p2_b`] },
      { id: `${p}_s11`, x: 246, y: 360, pinnedPlanks: [`${p}_p2_b`] },
      { id: `${p}_s12`, x: 140, y: 196, pinnedPlanks: [`${p}_p3_a`] },
      { id: `${p}_s13`, x: 220, y: 196, pinnedPlanks: [`${p}_p3_a`] },
      { id: `${p}_s14`, x: 140, y: 268, pinnedPlanks: [`${p}_p3_a`] },
      { id: `${p}_s15`, x: 220, y: 268, pinnedPlanks: [`${p}_p3_a`] },
      ...(use5Layers
        ? [
            { id: `${p}_s16`, x: 142, y: 232, pinnedPlanks: [`${p}_p4_a`], special: 'steam' as const, steamMoves: 9 },
            { id: `${p}_s17`, x: 218, y: 232, pinnedPlanks: [`${p}_p4_a`] },
          ]
        : [
            { id: `${p}_s16`, x: 180, y: 232, pinnedPlanks: [`${p}_p3_a`], special: 'steam' as const, steamMoves: 9 },
            { id: `${p}_s17`, x: 180, y: 100, pinnedPlanks: [`${p}_p0_a`] },
          ]),
    ],
  };
}

export function getLevelBlueprint(levelId: number, difficulty: DifficultyId): LevelBlueprint {
  const safeId = Math.max(1, Math.floor(levelId));
  const chapter = Math.floor((safeId - 1) / 10) + 1;
  const chapterThemes: ChapterThemeId[] = ['workshop', 'observatory', 'foundry', 'cathedral', 'express'];
  const chapterTheme: ChapterThemeId = safeId > 50 ? 'citadel' : chapterThemes[(chapter - 1) % chapterThemes.length];
  const isBoss = safeId % 5 === 0;
  const prefix = `L${safeId}`;

  const raw = isBoss
    ? buildBossLayout(((Math.floor(safeId / 5) - 1) % 5 + 5) % 5, prefix)
    : buildArchetypeLayout(safeId);

  const plankMap = new Map<string, PlankBlueprint>();
  for (const pl of raw.planks) plankMap.set(pl.id, pl);

  // Clone screws so we can safely escalate hazards by levelId & difficulty
  const screws: ScrewBlueprint[] = raw.screws.map((s) => ({ ...s, pinnedPlanks: [...s.pinnedPlanks] }));

  const rng = createRng(safeId * 7919 + (difficulty === 'hard' ? 313 : difficulty === 'easy' ? 11 : 97));
  const headLayerOf = (s: ScrewBlueprint) => {
    let hl = 0;
    for (const pid of s.pinnedPlanks) {
      const pl = plankMap.get(pid);
      if (pl && pl.layer > hl) hl = pl.layer;
    }
    return hl;
  };

  // Scale steam timers by difficulty & level depth
  const steamShift = difficulty === 'easy' ? 4 : difficulty === 'hard' ? -2 : 0;
  const levelSteamTighten = Math.min(3, Math.floor(safeId / 12));
  for (const s of screws) {
    if (s.special === 'steam') {
      s.steamMoves = Math.max(6, (s.steamMoves ?? 9) + steamShift - levelSteamTighten);
    }
  }

  // Easy mode relaxes frosted/padlock on early levels
  if (difficulty === 'easy' && safeId <= 4) {
    for (const s of screws) {
      if (s.special === 'armored') { s.special = 'none'; s.armoredTurns = undefined; }
    }
  }

  // Inject Armored (×2) double-turn nuts on Level 6+ or Hard mode Level 2+
  const desiredArmored =
    difficulty === 'hard'
      ? Math.min(4, 1 + Math.floor(safeId / 3))
      : difficulty === 'normal'
        ? (safeId >= 6 ? Math.min(3, 1 + Math.floor((safeId - 6) / 6)) : 0)
        : (safeId >= 10 ? 1 : 0);

  let currentArmored = screws.filter((s) => s.special === 'armored').length;
  const normalCandidates = screws.filter((s) => !s.special || s.special === 'none');
  shuffleInPlace(normalCandidates, rng);
  for (const s of normalCandidates) {
    if (currentArmored >= desiredArmored) break;
    s.special = 'armored';
    s.armoredTurns = 2;
    currentArmored += 1;
  }

  // Inject Chained same-layer pairs on Level 9+ or Hard mode Level 4+ (zero deadlock guarantee!)
  const desiredChainPairs =
    difficulty === 'hard'
      ? (safeId >= 4 ? (safeId >= 12 ? 2 : 1) : 0)
      : difficulty === 'normal'
        ? (safeId >= 9 ? (safeId >= 18 ? 2 : 1) : 0)
        : (safeId >= 16 ? 1 : 0);

  let chainGroupId = 1;
  const byLayer = new Map<number, ScrewBlueprint[]>();
  for (const s of screws) {
    if (s.special && s.special !== 'none') continue;
    const hl = headLayerOf(s);
    const list = byLayer.get(hl) ?? [];
    list.push(s);
    byLayer.set(hl, list);
  }
  const layerOrder = [...byLayer.keys()].sort((a, b) => b - a);
  for (const hl of layerOrder) {
    if (chainGroupId > desiredChainPairs) break;
    const list = byLayer.get(hl) ?? [];
    if (list.length >= 2) {
      shuffleInPlace(list, rng);
      list[0].special = 'chained';
      list[0].chainGroup = chainGroupId;
      list[1].special = 'chained';
      list[1].chainGroup = chainGroupId;
      chainGroupId += 1;
    }
  }

  // Buffer slots scale by difficulty and tough late bosses
  const diffMeta = DIFFICULTY_META[difficulty];
  const baseBufferSlots = Math.max(3, diffMeta.bufferBase - (isBoss && safeId >= 15 && difficulty !== 'easy' ? 1 : 0));

  const baseReward = (isBoss ? 90 : 45) + Math.min(80, safeId * 4);
  const rewardGears = Math.round(baseReward * diffMeta.gearMult);

  return {
    id: safeId,
    title: isBoss ? raw.title : `${raw.title}`,
    subtitle: `${raw.subtitle} · ${diffMeta.label}`,
    chapter,
    chapterTheme,
    isBoss,
    bossIndex: isBoss ? ((Math.floor(safeId / 5) - 1) % 5 + 5) % 5 : undefined,
    silhouetteLabel: isBoss ? (raw as { silhouetteLabel?: string }).silhouetteLabel : undefined,
    allowDigraphs: safeId >= 2 || difficulty === 'hard',
    wordLengths: partitionLengths(screws.length, safeId * 37),
    screws,
    planks: raw.planks,
    keySensor: raw.keySensor,
    width: BOARD_WIDTH,
    height: BOARD_HEIGHT,
    baseBufferSlots,
    rewardGears,
  };
}

export function getDailyChallengeBlueprint(dateKey: string, difficulty: DifficultyId): LevelBlueprint {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  const pickLevel = 5 + (hash % 20);
  const base = getLevelBlueprint(pickLevel, difficulty);
  return {
    ...base,
    id: 9000 + (hash % 900),
    title: `Щоденний · ${dateKey.slice(5)}`,
    subtitle: 'Особливий виклик дня',
    dailyDateKey: dateKey,
    rewardGears: 90,
  };
}

export function getAdventDoorBlueprint(day: number): LevelBlueprint {
  const safeDay = Math.max(1, Math.min(12, Math.floor(day)));
  const baseId = ((safeDay - 1) % 6) + 1;
  const base = getLevelBlueprint(baseId === 5 ? 4 : baseId, 'normal');
  return {
    ...base,
    id: 7000 + safeDay,
    title: `Адвент · День ${safeDay}`,
    subtitle: 'Святковий реванш віконця',
    chapterTheme: 'workshop',
    adventDay: safeDay,
    baseBufferSlots: 5,
    rewardGears: 35,
  };
}

export function getExpertLevelBlueprint(expertId: number): LevelBlueprint {
  const safeId = Math.max(1, Math.floor(expertId));
  const isBoss = safeId % 5 === 0;
  const base = getLevelBlueprint(isBoss ? 10 + safeId * 5 : 14 + safeId * 2, 'hard');
  return {
    ...base,
    id: 5000 + safeId,
    title: `E${safeId} · ${base.title}`,
    subtitle: 'Цитадель Експертів · C2 лексика',
    chapter: 6,
    chapterTheme: 'citadel',
    isExpert: true,
    isBoss,
    allowDigraphs: true,
    baseBufferSlots: isBoss ? 3 : 4,
    rewardGears: 150 + Math.min(150, safeId * 10),
  };
}

export function getBlitzWaveBlueprint(waveIndex: number): LevelBlueprint {
  const p = `BW${waveIndex}`;
  const isOdd = waveIndex % 2 === 1;
  const planks: PlankBlueprint[] = isOdd
    ? [
        { id: `${p}_p0a`, layer: 0, vertices: capsuleVertices(86, 198, 274, 198, 26), ornament: 'rivets' },
        { id: `${p}_p0b`, layer: 0, vertices: capsuleVertices(114, 306, 246, 306, 26), ornament: 'rivets' },
        { id: `${p}_p1a`, layer: 1, vertices: capsuleVertices(130, 128, 130, 262, 24), ornament: 'stripe' },
        { id: `${p}_p1b`, layer: 1, vertices: capsuleVertices(230, 128, 230, 262, 24), ornament: 'stripe' },
      ]
    : [
        { id: `${p}_p0a`, layer: 0, vertices: roundedRectVertices(180, 242, 224, 166, 26), ornament: 'dial' },
        { id: `${p}_p1a`, layer: 1, vertices: capsuleVertices(96, 160, 264, 160, 24), ornament: 'stripe' },
        { id: `${p}_p1b`, layer: 1, vertices: capsuleVertices(96, 314, 264, 314, 24), ornament: 'stripe' },
      ];

  const screws: ScrewBlueprint[] = isOdd
    ? [
        { id: `${p}_s0`, x: 86, y: 198, pinnedPlanks: [`${p}_p0a`] },
        { id: `${p}_s1`, x: 180, y: 198, pinnedPlanks: [`${p}_p0a`] },
        { id: `${p}_s2`, x: 274, y: 198, pinnedPlanks: [`${p}_p0a`] },
        { id: `${p}_s3`, x: 114, y: 306, pinnedPlanks: [`${p}_p0b`] },
        { id: `${p}_s4`, x: 246, y: 306, pinnedPlanks: [`${p}_p0b`] },
        { id: `${p}_s5`, x: 130, y: 128, pinnedPlanks: [`${p}_p1a`] },
        { id: `${p}_s6`, x: 130, y: 262, pinnedPlanks: [`${p}_p1a`] },
        { id: `${p}_s7`, x: 230, y: 128, pinnedPlanks: [`${p}_p1b`] },
        { id: `${p}_s8`, x: 230, y: 262, pinnedPlanks: [`${p}_p1b`] },
      ]
    : [
        { id: `${p}_s0`, x: 108, y: 238, pinnedPlanks: [`${p}_p0a`] },
        { id: `${p}_s1`, x: 180, y: 238, pinnedPlanks: [`${p}_p0a`] },
        { id: `${p}_s2`, x: 252, y: 238, pinnedPlanks: [`${p}_p0a`] },
        { id: `${p}_s3`, x: 96, y: 160, pinnedPlanks: [`${p}_p1a`] },
        { id: `${p}_s4`, x: 180, y: 160, pinnedPlanks: [`${p}_p1a`] },
        { id: `${p}_s5`, x: 264, y: 160, pinnedPlanks: [`${p}_p1a`] },
        { id: `${p}_s6`, x: 96, y: 314, pinnedPlanks: [`${p}_p1b`] },
        { id: `${p}_s7`, x: 180, y: 314, pinnedPlanks: [`${p}_p1b`] },
        { id: `${p}_s8`, x: 264, y: 314, pinnedPlanks: [`${p}_p1b`] },
      ];

  return {
    id: 8000 + waveIndex,
    title: `Бліц · Хвиля ${waveIndex + 1}`,
    subtitle: '90 секунд на швидкість',
    chapter: 1,
    allowDigraphs: waveIndex >= 2,
    wordLengths: [3, 3, 3],
    screws,
    planks,
    width: BOARD_WIDTH,
    height: BOARD_HEIGHT,
    baseBufferSlots: 5,
    rewardGears: 20,
  };
}

export function getReviewSessionBlueprint(
  wordCount: number,
  difficulty: DifficultyId,
  seed: number,
): LevelBlueprint {
  const candidates = wordCount >= 4 ? [12, 14, 16, 18, 22, 24, 28] : [4, 6, 8, 9, 11, 13];
  const baseId = candidates[Math.abs(seed) % candidates.length];
  const base = getLevelBlueprint(baseId, difficulty);
  return {
    ...base,
    id: 6000 + (Math.abs(seed) % 900),
    title: 'Черга повторення',
    subtitle: 'Інтервальне закріплення слів',
    isBoss: false,
    bossIndex: undefined,
    isExpert: false,
    rewardGears: 45,
  };
}

export function prepareLevel(
  blueprint: LevelBlueprint,
  track: VocabTrack,
  difficulty: DifficultyId,
  runSeed: number,
  runType: RunType = 'campaign',
  lang: TargetLang = 'en',
  preferredWords?: VocabWord[],
): PreparedLevel {
  const plankMap = new Map<string, PlankBlueprint>();
  for (const p of blueprint.planks) plankMap.set(p.id, p);

  const { words, wordTokens } = pickWordsForLengths(
    track,
    blueprint.wordLengths,
    blueprint.allowDigraphs,
    runSeed,
    lang,
    preferredWords,
  );
  const rng = createRng(runSeed + 31337);

  const groupIndices = new Map<number, number[]>();
  blueprint.screws.forEach((s, idx) => {
    if (s.chainGroup !== undefined) {
      const arr = groupIndices.get(s.chainGroup) ?? [];
      arr.push(idx);
      groupIndices.set(s.chainGroup, arr);
    }
  });

  const ranked = blueprint.screws.map((s, idx) => {
    let headLayer = 0;
    for (const pid of s.pinnedPlanks) {
      const p = plankMap.get(pid);
      if (p && p.layer > headLayer) headLayer = p.layer;
    }
    let coveringCount = 0;
    for (const p of blueprint.planks) {
      if (p.layer > headLayer && !s.pinnedPlanks.includes(p.id) && pointInPolygon({ x: s.x, y: s.y }, p.vertices)) {
        coveringCount += 1;
      }
    }
    let score = headLayer * 14 - coveringCount * 35;
    if (s.special === 'frosted') score -= 45;
    if (s.special === 'padlock') score -= 90;
    if (s.special === 'armored') score -= 12;
    if (s.special === 'chained') score -= 8;
    if (s.special === 'steam') score += 28;
    return { screw: s, index: idx, headLayer, score, jitter: rng() * 12 };
  });
  ranked.sort((a, b) => b.score + b.jitter - (a.score + a.jitter));

  const assignments: Array<{ token: string; wordIndex: number }> = [];
  for (let wIdx = 0; wIdx < wordTokens.length; wIdx++) {
    for (const tok of wordTokens[wIdx]) assignments.push({ token: tok, wordIndex: wIdx });
  }

  let cursor = 0;
  const assignedScrews: AssignedScrew[] = [];
  for (let wIdx = 0; wIdx < wordTokens.length; wIdx++) {
    const count = wordTokens[wIdx].length;
    const band = ranked.slice(cursor, cursor + count);
    const bandTokens = assignments.slice(cursor, cursor + count);
    shuffleInPlace(bandTokens, rng);
    for (let i = 0; i < band.length; i++) {
      const item = band[i];
      const tok = bandTokens[i];
      let partnerIdx: number | null = null;
      if (item.screw.chainGroup !== undefined) {
        const pair = groupIndices.get(item.screw.chainGroup) ?? [];
        const other = pair.find((x) => x !== item.index);
        partnerIdx = other !== undefined ? other : null;
      }
      assignedScrews.push({
        ...item.screw,
        token: tok.token,
        isDigraph: isDigraphToken(tok.token),
        isDiacritic: hasDiacritic(tok.token),
        targetWordIndex: tok.wordIndex,
        headLayer: item.headLayer,
        index: item.index,
        chainPartnerIndex: partnerIdx,
      });
    }
    cursor += count;
  }

  assignedScrews.sort((a, b) => a.index - b.index);
  return {
    blueprint,
    track,
    difficulty,
    runType,
    lang,
    dailyDateKey: blueprint.dailyDateKey,
    adventDay: blueprint.adventDay,
    words,
    wordTokens,
    screws: assignedScrews,
  };
}
