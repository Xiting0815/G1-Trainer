/* Bewegungsabläufe der 3D-Animationen, nach dem Video Bild für Bild nachgestellt. */
import type { Foot, Touch, V3 } from '../../content/drills';
import { BALL, inside, sole, type Key, type Motion } from './rig';

const b = (x: number, y: number): V3 => [x, y, BALL];
/** Fuß steht flach am Boden */
const st = (x: number, y: number, yaw = 10): Foot => [x, y, 6, yaw, 0];
type K = { hip: V3; R: Foot; L: Foot; ball: V3 | null; turn?: number; lean?: number };
const k = (ms: number, step: 0 | 1 | 2, p: K, touch: Touch = null): Key => ({ turn: 0, lean: 6, ...p, ms, step, touch });
const mx = <T extends number[]>(v: T): T => [-v[0], ...v.slice(1)] as T;
const swap = (t: Touch): Touch => (t ? ((t.endsWith('R') ? t.replace('R', 'L') : t.replace('L', 'R')) as Touch) : null);
const mirror = (a: Key): Key => ({ ...a, hip: mx(a.hip), turn: -a.turn, R: mx(a.L), L: mx(a.R), ball: a.ball && mx(a.ball), touch: swap(a.touch) });
const both = (a: Key[]) => [...a, ...a.map(mirror)];
const S = 'sohle-R' as const, I = 'seite-R' as const;

export const MOTIONS: Record<string, Motion> = {
  'bg-tipper': { az: 32, keys: (() => {
    const B = b(0, 19), up = (z: number): Foot => [-8, -5, z, 8, -8];
    const tap = [
      k(150, 0, { hip: [4, 1, 55], R: sole('R', B, 9), L: st(9, -3), ball: B }, S),
      k(130, 1, { hip: [3.5, 1, 56], R: [-4, 3, 31, 5, -4], L: [9, -5, 7, 10, -4], ball: B }),
      k(130, 1, { hip: [0, 0, 58], R: up(17), L: [7, -3, 23, 8, 2], ball: B }),
    ];
    const m = tap.map(mirror);
    m[0].step = 2;
    return [...tap, ...m];
  })() },
  'bg-v-innen': { az: 30, keys: both([
    k(180, 0, { hip: [4, -1, 54], turn: -4, R: sole('R', b(-15, 30), 6), L: st(10, -6), ball: b(-15, 30) }, S),
    k(330, 0, { hip: [4, -2, 54], turn: -4, R: sole('R', b(-15, 30), 6), L: st(10, -6), ball: b(-15, 30) }, S),
    k(170, 1, { hip: [5, -4, 54], R: sole('R', b(-4, 10), 10), L: st(10, -6), ball: b(-4, 10) }, S),
    k(170, 1, { hip: [5, -4, 54], R: [-17, -5, 20, 34, 0], L: st(10, -6), ball: b(-4, 9) }),
    k(200, 2, { hip: [4, -3, 54], turn: 4, R: inside('R', b(-4, 9), 45), L: st(10, -6), ball: b(-4, 9) }, I),
    k(200, 2, { hip: [2, -2, 54], turn: 8, R: inside('R', b(4, 17), 45), L: st(10, -6), ball: b(4, 17) }, I),
    k(190, 2, { hip: [-3, -1, 55], turn: 5, R: [-9, -3, 8, 14, 0], L: [10, 2, 22, 8, 4], ball: b(12, 26.5) }),
  ]) },
  'bg-l': { az: 48, keys: both([
    k(180, 0, { hip: [3, 3, 54], turn: -12, R: sole('R', b(-20, 22), 6), L: st(5, 5, 6), ball: b(-20, 22) }, S),
    k(360, 0, { hip: [3, 3, 54], turn: -12, R: sole('R', b(-20, 22), 6), L: st(5, 5, 6), ball: b(-20, 22) }, S),
    k(170, 1, { hip: [4, 3, 54], turn: -10, R: sole('R', b(-13, -10), 10), L: st(5, 5, 6), ball: b(-13, -10) }, S),
    k(180, 1, { hip: [1, 1, 52], turn: -6, R: [-27, -20, 18, 8, 0], L: st(5, 5, 6), ball: b(-13, -12) }),
    k(260, 1, { hip: [0, 0, 51], turn: 0, R: inside('R', b(-13, -12), 4, 9), L: st(5, 5, 6), ball: b(-13, -12) }, I),
    k(220, 2, { hip: [3, 1, 53], turn: 10, R: inside('R', b(5, -12), 0, 8), L: st(5, 5, 6), ball: b(5, -12) }, I),
    k(210, 2, { hip: [-1, 3, 55], turn: 13, R: [-6, -2, 9, 4, 0], L: [6, -1, 28, 6, 4], ball: b(16, 6) }),
  ]) },
};
