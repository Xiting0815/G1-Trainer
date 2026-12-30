/* Bewegungslehre der 3D-Figur, ohne Oberfläche und ohne three.js, damit testbar.
 * Maße in cm: x = rechts im Bild, y = nach vorne (zum Betrachter), z = Höhe. Das Kind schaut nach vorne,
 * sein rechter Fuß (R) ist also bei negativem x. Fuß = [x, y, z des Knöchels, Drehung nach außen, Neigung der Spitze nach oben]. */
import type { Foot, Touch, V3 } from '../../content/drills';

export interface Key { ms: number; step: 0 | 1 | 2; hip: V3; turn: number; lean: number; R: Foot; L: Foot; ball: V3 | null; touch: Touch;
  /** Hände, nur bei Übungen mit Armen; sonst schwingen sie von selbst mit */
  hR?: V3; hL?: V3 }
export type Body = Omit<Key, 'ms' | 'step' | 'touch'>;
/** az = Blickwinkel, tall = Bildhöhe in cm bei ganzer Figur, advance = Weg nach vorne je Durchlauf, line = Linie am Boden */
export interface Motion { keys: Key[]; az: number; tall?: number; advance?: number; line?: 'quer' | 'laengs' }

export const BALL = 9.5, ANKLE = 6, THIGH = 27, SHIN = 26, HIP_W = 6.2, ARM = 17.5, FOREARM = 16;
const rad = (d: number) => (d * Math.PI) / 180;
export const add = (a: V3, b: V3, m = 1): V3 => [a[0] + b[0] * m, a[1] + b[1] * m, a[2] + b[2] * m];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export type Side = 'R' | 'L';
export const sign = (s: Side) => (s === 'R' ? -1 : 1);
/** Achsen des Fußes: Spitze, oben, zur Körpermitte */
export function footAxes(side: Side, f: Foot): { fwd: V3; up: V3; inner: V3 } {
  const sg = sign(side), w = rad(f[3]) * sg, p = rad(f[4]);
  return { fwd: [Math.sin(w) * Math.cos(p), Math.cos(w) * Math.cos(p), Math.sin(p)], up: [-Math.sin(w) * Math.sin(p), -Math.cos(w) * Math.sin(p), Math.cos(p)], inner: [-sg * Math.cos(w), sg * Math.sin(w), 0] };
}
const place = (at: V3, side: Side, yaw: number, pitch: number, fwd: number, up: number, inner: number): Foot => {
  const a = footAxes(side, [0, 0, 0, yaw, pitch]);
  const p = add(add(add(at, a.fwd, -fwd), a.up, -up), a.inner, -inner);
  return [p[0], p[1], p[2], yaw, pitch];
};
/** Sohle liegt oben auf dem Ball. reach = Abstand Knöchel bis Kontakt: 4 Mittelfuß, 10 Zehenballen */
export function sole(side: Side, ball: V3, reach = 8, pitch = -6, yaw = 4): Foot {
  const { up } = footAxes(side, [0, 0, 0, yaw, pitch]);
  return place(add(ball, up, BALL), side, yaw, pitch, reach, -ANKLE, 0);
}
/** Innenseite liegt seitlich am Ball */
export const inside = (side: Side, ball: V3, yaw: number, reach = 7): Foot => place([ball[0], ball[1], ANKLE + 1], side, yaw, 0, reach, 0, 12.6);
/** Außenseite liegt seitlich am Ball */
export const outside = (side: Side, ball: V3, yaw: number, reach = 6): Foot => place([ball[0], ball[1], ANKLE + 1], side, yaw, 0, reach, 0, -12.2);

/** Zweigelenk: Knie bzw. Ellbogen, gebeugt in Richtung pole */
export function joint(a: V3, b: V3, l1: number, l2: number, pole: V3): V3 {
  const d = add(b, a, -1), D = Math.min(len(d), l1 + l2 - 0.05), u = unit(d);
  const t = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - t * t));
  return add(add(a, u, t), unit(add(pole, u, -dot(pole, u))), h);
}
/** Brustmitte, Achsen des Oberkörpers und Schulter */
export function trunk(b: Body) {
  const w = rad(b.turn), l = rad(b.lean), right: V3 = [Math.cos(w), -Math.sin(w), 0], front: V3 = [Math.sin(w), Math.cos(w), 0];
  const spine = unit(add([0, 0, Math.cos(l)], front, Math.sin(l))), at = (d: number) => add(b.hip, spine, d);
  return { right, front, spine, at, shoulder: (s: Side) => add(at(33), right, sign(s) * 11.5) };
}
export function legPoints(b: Body, side: Side): { hip: V3; knee: V3; ankle: V3 } {
  const sg = sign(side), w = rad(b.turn), f = b[side], ankle: V3 = [f[0], f[1], f[2]];
  const hip = add(b.hip, [sg * HIP_W * Math.cos(w), -sg * HIP_W * Math.sin(w), -1]);
  // Knie zeigt zwischen Becken und Fußspitze, nie nach hinten
  const fw = rad(f[3]) * sg * 0.6 + w * 0.4;
  return { hip, knee: joint(hip, ankle, THIGH, SHIN, [Math.sin(fw), Math.cos(fw), 0.15]), ankle };
}

/* Weiche Bewegung durch alle Bilder: monotone kubische Kurve, stehende Füße bleiben fest */
const flat = (k: Body): number[] => [...k.hip, k.turn, k.lean, ...k.R, ...k.L, ...(k.ball || [0, 0, 0]), ...(k.hR && k.hL ? [...k.hR, ...k.hL] : [])];
const FORWARD = [1, 6, 11, 16, 19, 22];
const cache = new WeakMap<Key[], { t: number[]; v: number[][]; m: number[][]; total: number }>();
function curve({ keys, advance = 0 }: Motion) {
  let c = cache.get(keys);
  if (c) return c;
  const n = keys.length, v = keys.map(flat), t: number[] = [];
  let total = 0;
  keys.forEach((k) => { t.push(total); total += k.ms; });
  const d = v.map((a, i) => a.map((x, j) => (v[(i + 1) % n][j] + (i === n - 1 && FORWARD.includes(j) ? advance : 0) - x) / keys[i].ms));
  const m = v.map((a, i) => a.map((_, j) => {
    const p = d[(i + n - 1) % n][j], q = d[i][j];
    if (p * q <= 0) return 0;
    const h0 = keys[(i + n - 1) % n].ms, h1 = keys[i].ms, w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
    return (w1 + w2) / (w1 / p + w2 / q);
  }));
  cache.set(keys, (c = { t, v, m, total }));
  return c;
}
export const motionMs = (m: Motion) => curve(m).total;
/** Haltung zum Zeitpunkt ms. travel = wie weit das Kind in diesem Durchlauf gegangen ist */
export function bodyAt(m: Motion, ms: number): { body: Body; key: Key; touch: Touch; travel: number } {
  const { keys, advance = 0 } = m, c = curve(m), n = keys.length, T = ((ms % c.total) + c.total) % c.total;
  let i = n - 1;
  while (c.t[i] > T) i--;
  const h = keys[i].ms, s = (T - c.t[i]) / h, j = (i + 1) % n, s2 = s * s, s3 = s2 * s;
  const a = c.v[i].map((x, k) => (2 * s3 - 3 * s2 + 1) * x + (s3 - 2 * s2 + s) * h * c.m[i][k] + (3 * s2 - 2 * s3) * (c.v[j][k] + (j === 0 && FORWARD.includes(k) ? advance : 0)) + (s3 - s2) * h * c.m[j][k]);
  const touch = keys[i].touch && (keys[j].touch === keys[i].touch || s < 0.3) ? keys[i].touch : null;
  return { key: keys[i], touch, travel: (advance * T) / c.total, body: { hip: a.slice(0, 3) as V3, turn: a[3], lean: a[4], R: a.slice(5, 10) as Foot, L: a.slice(10, 15) as Foot, ball: keys[i].ball ? (a.slice(15, 18) as V3) : null, ...(a.length > 18 ? { hR: a.slice(18, 21) as V3, hL: a.slice(21, 24) as V3 } : {}) } };
}

/* Schuhform: Länge ab Knöchel, halbe Breite, Höhe über der Sohle */
export const SHOE: [number, number, number][] = [[-5.8, 0.4, 3.2], [-5.2, 2.3, 5.6], [-3, 3.1, 7.6], [0, 3.3, 8], [2.5, 3.4, 7.5], [5, 3.7, 6.2], [8, 4.1, 4.9], [10.5, 4, 4], [12.5, 3.1, 3.3], [13.6, 1.6, 2.6], [14, 0.3, 1.9]];
/** Kleinster Abstand zwischen Schuh und Balloberfläche (negativ = Schuh steckt im Ball) */
export function shoeGap(b: Body, side: Side): number {
  if (!b.ball) return 99;
  const f = b[side], { fwd, up, inner } = footAxes(side, f), a: V3 = [f[0], f[1], f[2]];
  let g = 99;
  for (const [l, w, h] of SHOE) for (const q of [-1, -0.5, 0, 0.5, 1]) for (const e of [0, 0.5, 1]) {
    const p = add(add(add(a, fwd, l), inner, w * q * (e === 1 ? 0.5 : 1)), up, h * e - ANKLE);
    g = Math.min(g, len(add(p, b.ball, -1)) - BALL);
  }
  return g;
}
/** Abstand Unterschenkel zu Balloberfläche */
export function shinGap(b: Body, side: Side): number {
  if (!b.ball) return 99;
  const { knee, ankle } = legPoints(b, side), d = add(knee, ankle, -1), t = Math.min(1, Math.max(0, dot(add(b.ball, ankle, -1), d) / dot(d, d)));
  return len(add(add(ankle, d, t), b.ball, -1)) - BALL - 3.4;
}
/** Tiefster Punkt der Sohle */
export function soleLow(b: Body, side: Side): number {
  const f = b[side], { fwd, up } = footAxes(side, f);
  return Math.min(...[-5.2, 12.5].map((l) => f[2] + fwd[2] * l - up[2] * ANKLE));
}
/** Abstand der beiden Schuhe (Mittellinien, abzüglich Breite), nur wenn auf ähnlicher Höhe */
export function feetGap(b: Body): number {
  const pts = (s: Side) => { const f = b[s], { fwd } = footAxes(s, f); return SHOE.map(([l, w]) => ({ p: add([f[0], f[1], f[2]], fwd, l), w })); };
  let g = 99;
  for (const a of pts('R')) for (const c of pts('L')) if (Math.abs(a.p[2] - c.p[2]) < 7) g = Math.min(g, Math.hypot(a.p[0] - c.p[0], a.p[1] - c.p[1]) - a.w - c.w);
  return g;
}
/** Zeitpunkt, an dem ein Schritt am besten zu sehen ist: die Mitte seiner Bilder, bei einem einzelnen Bild aus der Ruhe dessen Ende */
export function stepMs(m: Motion, step: number): number {
  const c = curve(m), a = Math.max(0, m.keys.findIndex((k) => k.step === step));
  let n = 1;
  while (m.keys[a + n]?.step === step) n++;
  const still = a > 0 && c.v[a].every((x, i) => x === c.v[a - 1][i]);
  return n === 1 && still ? c.t[a] + m.keys[a].ms - 1 : c.t[a + Math.floor(n / 2)];
}
