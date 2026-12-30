/* Bausteine für die Bewegungsabläufe: Stehen, Spiegeln, Laufen, Dribbeln, Schießen */
import type { Foot, Touch, V3 } from '../../content/drills';
import { add, BALL, inside, shoeGap, type Body, type Cue, type Key, type Side } from './rig';

export const b = (x: number, y: number): V3 => [x, y, BALL];
/** Fuß steht flach am Boden */
export const st = (x: number, y: number, yaw = 10): Foot => [x, y, 6, yaw, 0];
export type K = { hip: V3; R: Foot; L: Foot; ball?: V3 | null; turn?: number; lean?: number; hR?: V3; hL?: V3; up?: number; head?: number; cue?: Cue };
export const k = (ms: number, step: 0 | 1 | 2, p: K, touch: Touch = null, hit?: Key['hit']): Key => ({ turn: 0, lean: 6, ball: null, ...p, ms, step, touch, ...(hit ? { hit } : {}) });
export const mx = <T extends number[]>(v: T): T => [-v[0], ...v.slice(1)] as T;
export const swap = (t: Touch): Touch => (t ? ((t.endsWith('R') ? t.replace('R', 'L') : t.replace('L', 'R')) as Touch) : null);
export const mirror = (a: Key): Key => ({ ...a, hip: mx(a.hip), turn: -a.turn, ...(a.head ? { head: -a.head } : {}), R: mx(a.L), L: mx(a.R), ball: a.ball && mx(a.ball), touch: swap(a.touch), ...(a.hR && a.hL ? { hR: mx(a.hL), hL: mx(a.hR) } : {}) });
export const both = (a: Key[]) => [...a, ...a.map(mirror)];
/** Gleiche Bewegung mit der anderen Seite, dort gehören die Bilder zu anderen Schritten */
export const other = (a: Key[], steps: (0 | 1 | 2)[]) => [...a, ...a.map((x, i) => ({ ...mirror(x), step: steps[i] }))];
export const S = 'sohle-R' as const, I = 'seite-R' as const;

/* Arme: Hände relativ zur Hüfte */
export const arms = (hip: V3, x: number, y: number, z: number) => ({ hR: add(hip, [-x, y, z]), hL: add(hip, [x, y, z]) });
/** Beide Hände seitlich am Ball */
export const hold = (ball: V3, dy = -2) => ({ ball, hR: add(ball, [-10.5, dy, -3]), hL: add(ball, [10.5, dy, -3]) });
export const down = (hip: V3) => arms(hip, 18, 7, 7);


/** Ganzen Ablauf drehen (Grad, im Uhrzeigersinn von oben: positiv = nach rechts im Bild) und verschieben */
export function turned(keys: Key[], deg: number, at: [number, number] = [0, 0], to: [number, number] = at): Key[] {
  const w = (deg * Math.PI) / 180, c = Math.cos(w), s = Math.sin(w);
  const p = <T extends number[]>(v: T): T => { const x = v[0] - at[0], y = v[1] - at[1]; return [to[0] + x * c + y * s, to[1] - x * s + y * c, ...v.slice(2)] as T; };
  const f = (v: Foot, sg: number): Foot => { const q = p(v); return [q[0], q[1], q[2], q[3] + deg * sg, q[4]]; };
  return keys.map((a) => ({ ...a, hip: p(a.hip), turn: a.turn + deg, R: f(a.R, -1), L: f(a.L, 1), ball: a.ball && p(a.ball), ...(a.hR && a.hL ? { hR: p(a.hR), hL: p(a.hL) } : {}) }));
}
/** Schiebt den Fuß entlang seiner Bahn an den Ball heran, bis der Schuh ihn gerade berührt */
export function meet(side: Side, foot: Foot, ball: V3, dir: [number, number] = [0, 1]): Foot {
  let lo = -45, hi = 0; // hi = Fuß dicht am Ball, lo = weit davor
  const at = (d: number): Foot => [ball[0] + foot[0] + dir[0] * d, ball[1] + foot[1] + dir[1] * d, foot[2], foot[3], foot[4]];
  for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2, f = at(m), b = { hip: [0, 0, 55], turn: 0, lean: 0, R: f, L: f, ball } as Body; if (shoeGap(b, side) > 0) lo = m; else hi = m; }
  return at(lo);
}

export type StepOpt = { ms?: number; lift?: number; hz?: number; lean?: number; w?: number; hx?: number };
/** Ein Laufschritt: Standfuß s setzt bei y auf, der andere schwingt durch. Drei Bilder: aufsetzen, durchschwingen, abdrücken */
export function stride(s: Side, y: number, D: number, step: 0 | 1 | 2, o: StepOpt = {}): Key[] {
  const { ms = 280, lift = 18 + D * 0.12, hz = 54 - D * 0.03, lean = 8, w = 6.5, hx = 0 } = o, sg = s === 'R' ? -1 : 1;
  const f = (stand: Foot, swing: Foot) => (s === 'R' ? { R: stand, L: swing } : { L: stand, R: swing });
  const S0 = (z = 6, p = 0): Foot => [sg * w, y, z, 5, p], W = (dy: number, z: number, p: number): Foot => [-sg * w, y + dy * D, z, 5, p];
  return [
    k(ms * 0.3, step, { hip: [hx + sg * 1.5, y - 0.2 * D, hz], ...f(S0(), W(-0.78, 14 + D * 0.07, -36)), lean, ball: null }),
    k(ms * 0.33, step, { hip: [hx + sg * 2, y + 0.06 * D, hz], ...f(S0(), W(-0.02, lift, -22)), lean, ball: null }),
    k(ms * 0.37, step, { hip: [hx + sg * 1.5, y + 0.36 * D, hz + 1.5], ...f(S0(12.2, -30), W(0.74, 9.5, 4)), lean, ball: null })];
}
/** Ein Umlauf Dribbling (zwei Schritte): der rechte Fuß schiebt den Ball leicht an. D = Schrittlänge */
export const CYCLE = 2 * Math.PI * BALL;
export function dribble(y: number, step: 0 | 1 | 2, o: StepOpt & { D?: number; bx?: number } = {}): Key[] {
  const D = o.D ?? CYCLE / 2, bx = o.bx ?? -5, C = 2 * D, a = [...stride('L', y, D, step, o), ...stride('R', y + D, D, step, o)];
  const push: Foot = [-6, y + 0.72 * D, 7.6, 4, 3], by = ((): number => { let v = push[1] + 14; while (shoeGap({ hip: [0, 0, 55], turn: 0, lean: 0, R: push, L: push, ball: b(bx, v) }, 'R') < 0.1) v += 0.1; return v; })();
  return a.map((x, i) => ({ ...x, ball: b(bx, by + [-0.13, -0.05, 0, 0.3, 0.55, 0.74][i] * C), ...(i === 2 ? { R: push, touch: 'spitze-R' as Touch } : {}) }));
}
/** Schuss mit rechts nach vorne: Standbein steht schon neben dem Ball. far = wie weit der Ball rollt */
export function kick(B: [number, number], type: 'innen' | 'spann', far: number, step: [0 | 1 | 2, 0 | 1 | 2], o: { L?: Foot; slow?: number } = {}): Key[] {
  const [x, y] = B, L = o.L || st(x + 14.5, y - 5, 5), ball = b(x, y), inn = type === 'innen', q = o.slow || 1;
  const hit: Foot = inn ? inside('R', ball, 78, 3) : meet('R', [-1, 0, 14.2, 4, -50], ball);
  // Der Ball ist immer schneller als der nachschwingende Fuß
  const g1 = Math.max(0.24, 38 / far), g2 = Math.max(0.52, 64 / far), g3 = Math.max(0.84, (1 + g2) / 2), go = (n: number): V3 => [x, y + far * n, BALL];
  return [
    k(170 * q, step[0], { hip: [x + 8, y - 11, 53], turn: -14, lean: 4, R: inn ? [x - 5, y - 38, 21, 52, -28] : [x - 5, y - 41, 26, 6, -58], L, ball }),
    k(80, step[1], { hip: [x + 8, y - 7, 53], turn: 2, lean: 7, R: hit, L, ball }, inn ? 'seite-R' : 'spitze-R', 'weg'),
    k(110, step[1], { hip: [x + 7, y - 3, 53.5], turn: 10, lean: 6, R: inn ? [hit[0] + 3, y + 12, 15, 66, 0] : [x + 1, y + 15, 21, 0, -24], L, ball: go(g1) }),
    k(190, step[1], { hip: [x + 6, y + 1, 54], turn: 10, lean: 4, R: inn ? [x + 2, y + 18, 20, 50, 4] : [x + 2, y + 26, 31, 0, -8], L, ball: go(g2) }),
    k(300, step[1], { hip: [x + 4, y + 3, 54.5], turn: 4, lean: 6, R: [x - 5, y + 10, 13, 14, 0], L, ball: go(g3), up: 0.3 }),
    k(700, step[1], { hip: [x + 3, y + 2, 55], lean: 6, R: st(x - 5, y + 3), L, ball: go(1), up: 0.3 })];
}
