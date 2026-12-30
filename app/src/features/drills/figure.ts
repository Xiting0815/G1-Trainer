/* Zeichnet eine Pose als SVG-Elemente (Parallelprojektion von schräg oben). Ohne Oberfläche, damit testbar. */
import type { Drill, Frame, Pose, Touch, V3 } from '../../content/drills';

export type Cam = { s: number; c: number };
export const cam = (view: Drill['view']): Cam => { const e = ((view === 'koerper' ? 28 : 48) * Math.PI) / 180; return { s: Math.sin(e), c: Math.cos(e) }; };
export const proj = (k: Cam, [x, y, z]: V3): [number, number] => [x, -z * k.c + y * k.s];

const add = (a: V3, b: V3, m = 1): V3 => [a[0] + b[0] * m, a[1] + b[1] * m, a[2] + b[2] * m];
const sub = (a: V3, b: V3): V3 => add(a, b, -1);
const mul = (a: V3, m: number): V3 => [a[0] * m, a[1] * m, a[2] * m];
const len = (a: V3) => Math.hypot(...a);
/** Knie bzw. Ellbogen zwischen zwei Punkten, gebeugt in Richtung bend */
export function joint(a: V3, b: V3, l1: number, l2: number, bend: V3): V3 {
  const d = sub(b, a), D = Math.min(len(d), l1 + l2 - 0.1) || 1, u = mul(d, 1 / (len(d) || 1));
  const t = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - t * t));
  let n = sub(bend, mul(u, bend[0] * u[0] + bend[1] * u[1] + bend[2] * u[2]));
  n = mul(n, 1 / (len(n) || 1));
  return add(add(a, u, t), n, h);
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpA = <T extends number[]>(a: T, b: T, t: number): T => a.map((v, i) => lerp(v, b[i], t)) as T;
const ease = (t: number) => t * t * (3 - 2 * t);

/** Pose zum Zeitpunkt t (ms) in der Schleife */
export function poseAt(frames: Frame[], ms: number): { pose: Pose; frame: Frame; touch: Touch } {
  const total = frames.reduce((a, f) => a + f.ms, 0);
  let t = ((ms % total) + total) % total, i = 0;
  while (t >= frames[i].ms) { t -= frames[i].ms; i++; }
  const f = frames[i], n = frames[(i + 1) % frames.length], e = ease(t / f.ms), p = f.pose, q = n.pose;
  // Laufender Boden springt am Ende der Schleife auf 0 zurück: bis zum nächsten Vielfachen weiterlaufen
  const g2 = q.ground < p.ground ? p.ground + (10 - (p.ground % 10 || 0)) : q.ground;
  return {
    frame: f, touch: f.touch && (n.touch === f.touch || t / f.ms < 0.45) ? f.touch : null,
    pose: { hip: lerpA(p.hip, q.hip, e), chest: lerpA(p.chest, q.chest, e), R: lerpA(p.R, q.R, e), L: lerpA(p.L, q.L, e), hR: lerpA(p.hR, q.hR, e), hL: lerpA(p.hL, q.hL, e),
      ball: p.ball && q.ball ? lerpA(p.ball, q.ball, e) : p.ball, ground: lerp(p.ground, g2, e) },
  };
}

export type El =
  | { k: 'path'; d: string; w: number; c: string; fill?: string }
  | { k: 'ell'; x: number; y: number; rx: number; ry: number; c: string; o?: number; rot?: number; stroke?: string; sw?: number }
  | { k: 'txt'; x: number; y: number; t: string };

const SKIN = '#e0b08c', EDGE = '#0e1512', SOCK = '#f3f3f0', SHORTS = '#2b3138', SHIRT = '#6a35b5', DARK = '#20262b';
export const FOOT_COLOR = { R: '#e8453a', L: '#2f74ea' };
export const BALL_R = 9.5;
const n1 = (n: number) => n.toFixed(1);

/** 12 Fünfecke des Balls als Punkte auf der Kugel */
const PENT: V3[] = (() => { const g = (1 + Math.sqrt(5)) / 2, l = Math.hypot(1, g); return ([[0, 1, g], [0, 1, -g], [0, -1, g], [0, -1, -g], [1, g, 0], [1, -g, 0], [-1, g, 0], [-1, -g, 0], [g, 0, 1], [g, 0, -1], [-g, 0, 1], [-g, 0, -1]] as V3[]).map((v) => mul(v, 1 / l)); })();

export function drawPose(p: Pose, view: Drill['view']): { ground: El[]; body: El[] } {
  const k = cam(view), P = (v: V3) => proj(k, v);
  const pd = (pts: V3[]) => 'M' + pts.map((v) => P(v).map(n1).join(' ')).join(' L');
  const line = (pts: V3[], w: number, c: string): El => ({ k: 'path', d: pd(pts), w, c });
  const out = (pts: V3[], w: number, c: string): El[] => [line(pts, w + 1.6, EDGE), line(pts, w, c)];
  const ground: El[] = [];
  const shadow = (x: number, y: number, r: number, o: number) => { const [X, Y] = P([x, y, 0]); ground.push({ k: 'ell', x: X, y: Y, rx: r, ry: r * k.s, c: '#000', o }); };
  const items: { y: number; els: El[] }[] = [];

  for (const side of ['R', 'L'] as const) {
    const sg = side === 'R' ? -1 : 1, [ax, ay, az, yawD, pitD] = p[side];
    const yaw = ((yawD * Math.PI) / 180) * sg, pit = (pitD * Math.PI) / 180;
    const dir: V3 = [Math.sin(yaw) * Math.cos(pit), Math.cos(yaw) * Math.cos(pit), Math.sin(pit)];
    const a: V3 = [ax, ay, az], H = add(p.hip, [sg * 6, 0, 0]), K = joint(H, a, 26, 25, [sg * 0.25, 1, 0.1]);
    shadow(ax + dir[0] * 4, ay + dir[1] * 4, 8, az > 9 ? 0.16 : 0.32);
    items.push({ y: ay, els: [...out([H, K], 10, SKIN), ...out([K, a], 8, SKIN), line([add(K, sub(a, K), 0.45), a], 8.4, SOCK), ...out([H, add(H, sub(K, H), 0.72)], 13, SHORTS)] });
    const heel = add(add(a, dir, -3), [0, 0, -2]), toe = add(add(a, dir, 13), [0, 0, -2.6]), dn: V3 = [0, 0, -2.6];
    const [lx, ly] = P(add(a, dir, 7));
    const onBall = !!p.ball && p.ball[2] < 12 && toe[2] > 14 && Math.hypot(toe[0] - p.ball[0], toe[1] - p.ball[1]) < 16;
    items.push({ y: toe[1] + (onBall ? 40 : az > 20 ? 20 : 0), els: [...out([add(heel, dn), add(toe, dn)], 8.4, SOCK), line([heel, toe], 9.4, FOOT_COLOR[side]), line([a, add(a, dir, 4)], 8.6, FOOT_COLOR[side]), { k: 'txt', x: lx, y: ly, t: side }] });
  }

  let held: El[] = [];
  if (p.ball) {
    const [bx, by, bz] = p.ball, [X, Y] = P(p.ball), els: El[] = [{ k: 'ell', x: X, y: Y, rx: BALL_R, ry: BALL_R, c: '#fff', stroke: EDGE, sw: 1 }];
    // Drehung folgt aus der Lage: der Ball rollt sichtbar mit
    const rx = -(by - p.ground) / BALL_R, ry = bx / BALL_R, view3: V3 = [0, k.c, k.s];
    for (const v0 of PENT) {
      const y1 = v0[1] * Math.cos(rx) - v0[2] * Math.sin(rx) * -1, z1 = v0[2] * Math.cos(rx) - v0[1] * Math.sin(rx);
      const x2 = v0[0] * Math.cos(ry) + z1 * Math.sin(ry), z2 = z1 * Math.cos(ry) - v0[0] * Math.sin(ry);
      const facing = y1 * view3[1] + z2 * view3[2];
      if (facing < 0.12) continue;
      const [dx, dy] = proj(k, [x2, y1, z2]), r = BALL_R * 0.3;
      els.push({ k: 'ell', x: X + dx * BALL_R * 0.93, y: Y + dy * BALL_R * 0.93, rx: r * facing, ry: r, rot: (Math.atan2(dy, dx) * 180) / Math.PI, c: DARK });
    }
    shadow(bx, by, bz > 40 ? 8 : 10, bz > 40 ? 0.14 : 0.32);
    if (bz > 45) held = els; else items.push({ y: by + 4, els });
  }

  const bodyEls: El[] = [];
  let front: El[] = [];
  if (view === 'koerper') {
    const c = add(p.hip, p.chest);
    const tr = `M${P(add(p.hip, [-10, 0, 0])).map(n1).join(' ')} L${P(add(c, [-11, 0, 0])).map(n1).join(' ')} L${P(add(c, [11, 0, 0])).map(n1).join(' ')} L${P(add(p.hip, [10, 0, 0])).map(n1).join(' ')}Z`;
    front.push({ k: 'path', d: tr, w: 5, c: EDGE, fill: SHIRT }, { k: 'path', d: tr, w: 3.4, c: SHIRT, fill: SHIRT });
    const [hx, hy] = P(add(c, [0, p.chest[1] * 0.35, 15]));
    front.push({ k: 'ell', x: hx, y: hy, rx: 11, ry: 11, c: SKIN, stroke: EDGE, sw: 1 },
      { k: 'path', d: `M${n1(hx - 11)} ${n1(hy - 1)}a11 11 0 0 1 22 0q-11 -8 -22 0`, w: 0, c: 'none', fill: '#5b3a22' },
      { k: 'ell', x: hx - 4, y: hy + 2, rx: 1.3, ry: 1.3, c: '#15171a' }, { k: 'ell', x: hx + 4, y: hy + 2, rx: 1.3, ry: 1.3, c: '#15171a' },
      { k: 'path', d: `M${n1(hx - 3.5)} ${n1(hy + 5.5)}q3.5 2.5 7 0`, w: 1, c: '#15171a' });
    for (const side of ['R', 'L'] as const) {
      const sg = side === 'R' ? -1 : 1, sh = add(c, [sg * 10, 0, -3]), hand = add(c, side === 'R' ? p.hR : p.hL), el = joint(sh, hand, 16, 15, [sg, -0.2, -0.5]);
      const els = [...out([sh, el, hand], 6, SKIN), ...out([sh, add(sh, sub(el, sh), 0.7)], 8, SHIRT)];
      if (hand[1] < -4 && hand[2] < 45) items.push({ y: hand[1] - 6, els }); else front.push(...els);
    }
  }
  items.sort((x, y) => x.y - y.y).forEach((i) => bodyEls.push(...i.els));
  // Ball vor dem Körper oder in der Luft liegt über allem
  if (view === 'koerper' && p.ball && p.ball[2] <= 45 && p.ball[1] > 6 && p.ball[2] > 12) { const b = items.find((i) => i.els[0].k === 'ell'); if (b) front = [...front, ...b.els]; }
  return { ground, body: [...bodyEls, ...front, ...held] };
}

/** Berührpunkt am Ball */
export function touchPoint(p: Pose, t: Touch): V3 | null {
  if (!t || !p.ball) return null;
  const [bx, by, bz] = p.ball;
  if (t.startsWith('sohle')) return [bx, by + 1, bz + BALL_R];
  const f = t.endsWith('R') ? p.R : p.L;
  return [bx + (f[0] < bx ? -8.5 : 8.5), by + 3, bz];
}
/** Sichtbarer Ausschnitt [x, y, Breite, Höhe] */
export const VIEWBOX: Record<Drill['view'], [number, number, number, number]> = { fuesse: [-42, -38, 84, 78], koerper: [-58, -130, 116, 150] };
