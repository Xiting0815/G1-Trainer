/* Bewegungsabläufe der 3D-Animationen. Die Ballgefühl-Übungen sind dem Video Bild für Bild nachgestellt.
 * Jedes Bild gilt ab seinem Beginn, ms = Dauer bis zum nächsten. Prüfregeln stehen in tests/unit/drills.test.ts. */
import type { Foot, Touch, V3 } from '../../content/drills';
import { add, BALL, inside, legPoints, outside, sole, trunk, unit, type Key, type Motion } from './rig';

const b = (x: number, y: number): V3 => [x, y, BALL];
/** Fuß steht flach am Boden */
const st = (x: number, y: number, yaw = 10): Foot => [x, y, 6, yaw, 0];
type K = { hip: V3; R: Foot; L: Foot; ball?: V3 | null; turn?: number; lean?: number; hR?: V3; hL?: V3 };
const k = (ms: number, step: 0 | 1 | 2, p: K, touch: Touch = null): Key => ({ turn: 0, lean: 6, ball: null, ...p, ms, step, touch });
const mx = <T extends number[]>(v: T): T => [-v[0], ...v.slice(1)] as T;
const swap = (t: Touch): Touch => (t ? ((t.endsWith('R') ? t.replace('R', 'L') : t.replace('L', 'R')) as Touch) : null);
const mirror = (a: Key): Key => ({ ...a, hip: mx(a.hip), turn: -a.turn, R: mx(a.L), L: mx(a.R), ball: a.ball && mx(a.ball), touch: swap(a.touch), ...(a.hR && a.hL ? { hR: mx(a.hL), hL: mx(a.hR) } : {}) });
const both = (a: Key[]) => [...a, ...a.map(mirror)];
/** Gleiche Bewegung mit der anderen Seite, dort gehören die Bilder zu anderen Schritten */
const other = (a: Key[], steps: (0 | 1 | 2)[]) => [...a, ...a.map((x, i) => ({ ...mirror(x), step: steps[i] }))];
const S = 'sohle-R' as const, I = 'seite-R' as const;

/* Arme: Hände relativ zur Hüfte */
const arms = (hip: V3, x: number, y: number, z: number) => ({ hR: add(hip, [-x, y, z]), hL: add(hip, [x, y, z]) });
/** Beide Hände seitlich am Ball */
const hold = (ball: V3, dy = -2) => ({ ball, hR: add(ball, [-10.5, dy, -3]), hL: add(ball, [10.5, dy, -3]) });
const down = (hip: V3) => arms(hip, 18, 7, 7);

export const MOTIONS: Record<string, Motion> = {
  'bg-streicheln': { az: 42, keys: (() => {
    const p = { hip: [4, -2, 54] as V3, L: st(11, -7) };
    const r = (ms: number, step: 0 | 1 | 2, y: number, reach: number) => k(ms, step, { ...p, R: sole('R', b(0, y), reach), ball: b(0, y) }, S);
    return both([r(350, 0, 20, 8), r(480, 1, 20, 8), r(620, 1, 31, 5), r(620, 1, 15, 10), r(480, 1, 31, 5), r(200, 2, 20, 8),
      k(240, 2, { hip: [3, -2, 54], L: p.L, R: [-6, 2, 31, 6, -4], ball: b(0, 20) }), k(220, 2, { hip: [-2, -2, 54], L: [10, -5, 8, 10, -4], R: st(-11, -7), ball: b(0, 20) }), k(200, 2, { hip: [-4, -2, 54], L: [6, 2, 31, 6, -4], R: st(-11, -7), ball: b(0, 20) })]);
  })() },
  'bg-hund': { az: 58, advance: 2 * Math.PI * BALL, keys: [0, 1].flatMap((i) => {
    const o = i * Math.PI * BALL, L = (y: number): Foot => st(11, y + o), R = (y: number, reach: number) => sole('R', b(-6, y + o), reach);
    return [
      k(320, 0, { hip: [4, -1 + o, 54], L: L(-4), R: R(20, 7), ball: b(-6, 20 + o) }, S), k(430, 1, { hip: [4, 0 + o, 54], L: L(-4), R: R(20, 7), ball: b(-6, 20 + o) }, S),
      k(170, 2, { hip: [3, 9 + o, 54], L: L(-4), R: R(37, 5), ball: b(-6, 37 + o) }, S), k(170, 2, { hip: [3, 19 + o, 56], L: [11, 11 + o, 15, 10, -10], R: R(43, 5), ball: b(-6, 43 + o) }, S),
      k(150, 2, { hip: [4, 26 + o, 54.5], L: L(-4 + Math.PI * BALL), R: R(47.5, 6), ball: b(-6, 47.5 + o) }, S)];
  }) },
  'bg-tipper': { az: 32, keys: (() => {
    const B = b(0, 19), tap = [
      k(150, 0, { hip: [4, 1, 55], R: sole('R', B, 9), L: st(9, -3), ball: B }, S),
      k(130, 1, { hip: [3.5, 1, 56], R: [-4, 3, 31, 5, -4], L: [9, -5, 7, 10, -4], ball: B }),
      k(130, 1, { hip: [0, 0, 58], R: [-8, -5, 17, 8, -8], L: [7, -3, 23, 8, 2], ball: B })];
    return other(tap, [2, 1, 1]);
  })() },
  'bg-pinguin': { az: 18, keys: other([
    k(150, 0, { hip: [-3, -1, 53], R: inside('R', b(-3, 12), 10), L: [16, 4, 12, 10, 0], ball: b(-3, 12) }, I),
    k(170, 1, { hip: [-1, -1, 54], R: inside('R', b(1, 12), 10), L: [18, 3, 9, 10, 0], ball: b(1, 12) })], [2, 1]) },
  'bg-rollen': { az: 20, keys: other([
    k(200, 0, { hip: [3, -2, 54], R: sole('R', b(-16, 20)), L: st(12, -8), ball: b(-16, 20) }, S), k(330, 1, { hip: [3, -2, 54], R: sole('R', b(-16, 20)), L: st(12, -8), ball: b(-16, 20) }, S),
    k(170, 1, { hip: [3, -2, 54], R: sole('R', b(-1, 20)), L: st(12, -8), ball: b(-1, 20) }, S), k(170, 1, { hip: [0, -2, 55], R: [-7, -2, 20, 6, 0], L: [13, -6, 17, 6, 0], ball: b(7, 20) }),
    k(160, 1, { hip: [-3, -2, 54], R: st(-12, -8), L: [14, 5, 31, 4, 0], ball: b(13, 20) })], [2, 2, 2, 2, 2]) },
  'bg-zurueck': { az: 52, keys: (() => {
    const p = { hip: [4, -1, 54] as V3, L: st(11, -4) }, q = { hip: [4, -3, 54] as V3, L: st(11, -4) };
    return [k(200, 0, { ...p, R: sole('R', b(-6, 34), 5), ball: b(-6, 34) }, S), k(400, 1, { ...p, R: sole('R', b(-6, 34), 5), ball: b(-6, 34) }, S), k(190, 1, { ...q, R: sole('R', b(-6, 11), 10), ball: b(-6, 11) }, S),
      k(180, 2, { ...q, R: [-7, -12, 23, 4, -8], ball: b(-6, 10) }), k(180, 2, { ...q, R: [-6, -13.5, 7.5, 4, 0], ball: b(-6, 10) }), k(180, 2, { ...p, R: [-6, -4, 7.5, 4, 4], ball: b(-6, 19.5) }), k(200, 2, { ...p, R: [-6, 6, 23, 4, 6], ball: b(-6, 30) })];
  })() },
  'bg-innenaussen': { az: 12, keys: (() => {
    const f = (ms: number, step: 0 | 1 | 2, hx: number, R: Foot, x: number, t: Touch = null) => k(ms, step, { hip: [hx, -2, 52], R, L: st(21, -12), ball: b(x, 20) }, t);
    return [f(190, 0, 5, inside('R', b(-10, 20), 4), -10, I), f(150, 0, 5, inside('R', b(-3, 20), 4), -3, I), f(170, 1, 6, [-6, -7, 13, 0, 0], 2, null),
      f(150, 1, 8, [15, 0, 13, 0, 0], 3), f(190, 2, 9, outside('R', b(3, 20), 0), 3, I), f(150, 2, 8, outside('R', b(-4, 20), 0), -4, I), f(170, 1, 6, [0, -7, 13, 0, 0], -9), f(150, 1, 5, [-22, 2, 13, 4, 0], -10)];
  })() },
  'bg-croqueta': { az: 18, keys: other([
    k(190, 0, { hip: [-6, -1, 53], turn: 4, R: inside('R', b(-10, 13), 8), L: [10, 0, 14, 10, 0], ball: b(-10, 13) }, I),
    k(230, 1, { hip: [0, -1, 54], R: inside('R', b(-1, 13), 8), L: [22, 2, 13, 10, 0], ball: b(0, 13) })], [2, 1]) },
  'bg-v-innen': { az: -20, keys: both([
    k(180, 0, { hip: [4, -1, 54], turn: -4, R: sole('R', b(-15, 30), 6), L: st(10, -6), ball: b(-15, 30) }, S),
    k(330, 0, { hip: [4, -2, 54], turn: -4, R: sole('R', b(-15, 30), 6), L: st(10, -6), ball: b(-15, 30) }, S),
    k(170, 1, { hip: [5, -4, 54], R: sole('R', b(-4, 10), 10), L: st(10, -6), ball: b(-4, 10) }, S),
    k(170, 1, { hip: [5, -4, 54], R: [-17, -5, 20, 34, 0], L: st(10, -6), ball: b(-4, 9) }),
    k(200, 2, { hip: [4, -3, 54], turn: 4, R: inside('R', b(-4, 9), 45), L: st(10, -6), ball: b(-4, 9) }, I),
    k(200, 2, { hip: [2, -2, 54], turn: 8, R: inside('R', b(4, 17), 45), L: st(10, -6), ball: b(4, 17) }, I),
    k(190, 2, { hip: [-3, -1, 55], turn: 5, R: [-9, -3, 8, 14, 0], L: [10, 2, 22, 8, 4], ball: b(12, 26.5) }),
  ]) },
  'bg-v-aussen': { az: -16, keys: both([
    k(170, 0, { hip: [3, -1, 54], R: sole('R', b(-18, 29), 5), L: st(12, -8), ball: b(-18, 29) }, S),
    k(340, 0, { hip: [3, -2, 54], R: sole('R', b(-18, 29), 5), L: st(12, -8), ball: b(-18, 29) }, S),
    k(180, 1, { hip: [3, -4, 54], R: sole('R', b(-2, 11), 10), L: st(12, -8), ball: b(-2, 11) }, S),
    k(190, 1, { hip: [-3, -4, 54], R: [-15, -8, 19, 8, 0], L: [11, -11, 10, 0, -4], ball: b(-2, 10) }),
    k(180, 1, { hip: [-8, -4, 53], R: st(-20, -9), L: [2, -15, 13, -24, 0], ball: b(-2, 10) }),
    k(190, 2, { hip: [-9, -3, 53], turn: 8, R: st(-20, -9), L: outside('L', b(-2, 10), -34, 8), ball: b(-2, 10) }, 'seite-L'),
    k(190, 2, { hip: [-7, -2, 53], turn: 8, R: st(-20, -9), L: outside('L', b(6, 17), -34, 8), ball: b(6, 17) }, 'seite-L'),
    k(190, 2, { hip: [-5, -1, 54], turn: 3, R: [-16, -9, 8, 10, 0], L: [9, 5, 27, -8, 6], ball: b(14.5, 25.5) }),
  ]) },
  'bg-l': { az: -50, keys: both([
    k(180, 0, { hip: [3, 3, 54], turn: -12, R: sole('R', b(-20, 22), 6), L: st(5, 5, 6), ball: b(-20, 22) }, S),
    k(360, 0, { hip: [3, 3, 54], turn: -12, R: sole('R', b(-20, 22), 6), L: st(5, 5, 6), ball: b(-20, 22) }, S),
    k(170, 1, { hip: [4, 3, 54], turn: -10, R: sole('R', b(-13, -10), 10), L: st(5, 5, 6), ball: b(-13, -10) }, S),
    k(180, 1, { hip: [1, 1, 52], turn: -6, R: [-27, -20, 18, 8, 0], L: st(5, 5, 6), ball: b(-13, -12) }),
    k(260, 1, { hip: [0, 0, 51], turn: 0, R: inside('R', b(-13, -12), 4, 9), L: st(5, 5, 6), ball: b(-13, -12) }, I),
    k(220, 2, { hip: [3, 1, 53], turn: 10, R: inside('R', b(5, -12), 0, 8), L: st(5, 5, 6), ball: b(5, -12) }, I),
    k(120, 2, { hip: [1, 2, 54], turn: 12, R: [-8, -9, 9, 2, 0], L: [3, 1, 24, 6, 0], ball: b(11, -9.5) }),
    k(180, 2, { hip: [-1, 3, 55], turn: 13, R: [-6, 0, 8, 4, 0], L: [4, -4, 31, 6, 4], ball: b(17, 7) }),
  ]) },
  'bg-u': { az: -20, keys: both([
    k(180, 0, { hip: [4, -2, 54], R: sole('R', b(-14, 32), 5), L: st(11, -9), ball: b(-14, 32) }, S), k(380, 0, { hip: [4, -2, 54], R: sole('R', b(-14, 32), 5), L: st(11, -9), ball: b(-14, 32) }, S),
    k(180, 1, { hip: [4, -4, 54], R: sole('R', b(-14, 11), 10), L: st(11, -9), ball: b(-14, 11) }, S), k(190, 1, { hip: [2, -4, 52], R: [-27, -5, 19, 6, 0], L: st(11, -9), ball: b(-14, 10) }),
    k(200, 1, { hip: [0, -4, 51], R: inside('R', b(-14, 10), 4, 8), L: st(11, -9), ball: b(-14, 10) }, I), k(190, 1, { hip: [1, -4, 53], R: inside('R', b(-6, 10), 4, 8), L: [12, -10, 9, 8, -4], ball: b(-6, 10) }, I),
    k(190, 1, { hip: [-3, -3, 54], R: st(-11, -9), L: [14, -7, 28, 6, 4], ball: b(8, 10) }), k(430, 2, { hip: [-4, -3, 54], R: st(-11, -9), L: sole('L', b(14, 11), 9), ball: b(14, 11) }, 'sohle-L'),
  ]) },

  'ko-storch': { az: 24, tall: 138, keys: both((() => {
    const p = { hip: [3.5, 0, 55.5] as V3, L: st(4.5, 0, 6), R: [-7, 11, 34, 4, -22] as Foot, lean: 3 }, low = hold([3, 21, 70]), high = hold([3, 19, 122], -5);
    return [k(650, 0, { ...p, ...low }), k(850, 1, { ...p, ...low }), k(500, 1, { ...p, ...high }), k(800, 2, { ...p, ...high }), k(330, 2, { ...p, ...low }), k(330, 2, { hip: [0, 0, 55], R: st(-9, 0), L: st(9, 0), lean: 3, ...hold([0, 21, 70]) })];
  })()) },
  'ko-hase': { az: 50, tall: 144, line: 'quer', keys: (() => {
    const f = (y: number, z: number, pitch: number) => ({ R: [-7, y, z, 6, pitch] as Foot, L: [7, y, z, 6, pitch] as Foot });
    const a = (ms: number, step: 0 | 1 | 2, y: number, z: number, feet: { R: Foot; L: Foot }, lean: number, hand: [number, number, number]) => { const hip: V3 = [0, y, z]; return k(ms, step, { hip, ...feet, lean, ...arms(hip, ...hand) }); };
    return [a(330, 0, -30, 52, f(-23, 6, 0), 12, [18, 6, 8]), a(150, 0, -34, 40, f(-23, 6, 0), 32, [17, -8, 10]), a(110, 1, -20, 57, f(-23, 12, -32), 14, [19, 12, 22]), a(150, 1, -4, 69, f(-7, 24, -8), 10, [21, 20, 32]), a(120, 2, 10, 58, f(14, 8, 8), 12, [22, 18, 20]),
      a(260, 2, 6, 41, f(14, 6, 0), 32, [20, 16, 14]), a(330, 2, 8, 53, f(14, 6, 0), 10, [18, 6, 8]), a(150, 2, 5, 42, f(14, 6, 0), 30, [17, 4, 10]), a(110, 2, 3, 57, f(14, 12, -32), 14, [19, 14, 20]), a(150, 2, -8, 68, f(-7, 24, -8), 12, [21, 18, 28]), a(120, 2, -22, 57, f(-22, 9, -12), 16, [21, 16, 18])];
  })() },
  'ko-fangen': { az: 28, tall: 166, keys: (() => {
    const F = { R: st(-10, 0), L: st(10, 0), lean: 5 }, z = (h: number): V3 => [0, -1, h], open = (y: number, h: number, w = 11) => ({ hR: [-w, y, h] as V3, hL: [w, y, h] as V3 });
    return [k(420, 0, { ...F, hip: z(55), ...hold([0, 22, 70]) }), k(200, 1, { ...F, hip: z(49), ...hold([0, 23, 58]) }), k(300, 1, { ...F, hip: z(56), ...hold([0, 23, 96]) }), k(300, 1, { ...F, hip: z(55), ball: [0, 23, 150], ...open(22, 90, 13) }),
      k(180, 2, { ...F, hip: z(55), ...hold([0, 23, 96]) }), k(260, 2, { ...F, hip: z(50), ...hold([0, 22, 62]) })];
  })() },
  'ko-hampelmann': { az: 14, tall: 146, keys: (() => {
    const a = (ms: number, step: 0 | 1 | 2, z: number, x: number, fz: number, pitch: number, h: [number, number, number]) => { const hip: V3 = [0, -1, z]; return k(ms, step, { hip, R: [-x, 0, fz, 12, pitch], L: [x, 0, fz, 12, pitch], lean: 3, ...arms(hip, ...h) }); };
    return [a(220, 0, 54.5, 7, 6, 0, [18, 4, 6]), a(100, 1, 57, 7.5, 11, -28, [24, 5, 10]), a(120, 1, 64, 14, 15, -14, [41, 3, 36]), a(280, 1, 51, 21, 6, 0, [16, 4, 64]), a(100, 2, 54, 20, 11, -28, [24, 4, 60]), a(120, 2, 63, 14, 15, -14, [41, 3, 36])];
  })() },
  'ko-einbein': { az: 14, tall: 142, line: 'laengs', keys: (() => {
    const A = 13, a = (ms: number, step: 0 | 1 | 2, x: number, z: number, fz: number, pitch: number, up: number) => { const hip: V3 = [x - 4, -1, z]; return k(ms, step, { hip, L: [x, 0, fz, 6, pitch], R: [x - 11, -15, fz + 20, 6, -35], lean: 8, ...arms(hip, 31, 4, 22 + up) }); };
    return [a(380, 0, -A, 54, 6, 0, 0), a(140, 0, -A, 48, 6, 0, -4), a(100, 1, -A, 57, 11.5, -30, 6), a(160, 1, 0, 67, 21, -10, 12), a(200, 2, A, 49, 6, 0, 4), a(420, 2, A, 54, 6, 0, 0), a(140, 2, A, 48, 6, 0, -4), a(100, 2, A, 57, 11.5, -30, 6), a(160, 2, 0, 67, 21, -10, 12), a(200, 2, -A, 49, 6, 0, 4)];
  })() },
  'ko-acht': { az: 18, tall: 100, keys: both((() => {
    const p = { R: st(-20, 0, 16), L: st(20, 0, 16) };
    const f = (ms: number, step: 0 | 1 | 2, hip: V3, turn: number, lean: number, ball: V3, r: boolean, l: boolean) => {
      const q = { ...p, hip, turn, lean, ball }, t = trunk({ ...q, ball }), g = (s: 'R' | 'L', on: boolean): V3 => { const sh = t.shoulder(s); return on ? add(ball, unit(add(sh, ball, -1)), 10.5) : add(add(sh, t.right, s === 'R' ? -8 : 8), [0, 6, -26]); };
      return k(ms, step, { ...q, hR: g('R', r), hL: g('L', l) });
    };
    return [f(300, 0, [0, -12, 38], 0, 62, [0, 27, 24], true, true), f(260, 1, [0, -11, 37], 6, 70, [0, 8, 22], false, true), f(260, 2, [0, -8, 36], -18, 76, [-4, -11, 22], true, true), f(280, 2, [2, -8, 37], -48, 66, [-24, -17, 23], true, false), f(260, 2, [2, -10, 38], -40, 60, [-39, 2, 24], true, false), f(240, 2, [0, -12, 38], -14, 62, [-23, 25, 24], true, false)];
  })()) },
  'ko-ueberkreuz': { az: 22, tall: 138, keys: other((() => {
    const p = { hip: [2.5, 0, 55] as V3, turn: -26, lean: 16, L: st(4.5, 0, 6), R: [-5, 10, 36, 4, -15] as Foot }, knee = legPoints({ ...p, ball: null }, 'R').knee, t = trunk({ ...p, ball: null });
    const up = k(170, 0, { ...p, hL: add(knee, [2, 2, 8]), hR: add(add(t.shoulder('R'), t.front, -12), [-6, 0, -26]) }), hip: V3 = [0, 0, 60];
    return [up, { ...up, ms: 170 }, k(180, 1, { hip, L: [8, 1, 14, 6, -18], R: [-8, 1, 14, 6, -8], lean: 8, ...arms(hip, 20, 12, 16) })];
  })(), [2, 2, 1]) },
  'ko-klatschen': { az: 28, tall: 186, keys: (() => {
    const F = { R: st(-10, 0), L: st(10, 0), lean: 5 }, z = (h: number): V3 => [0, -1, h], open = (w: number, h = 90) => ({ hR: [-w, 24, h] as V3, hL: [w, 24, h] as V3 });
    return [k(380, 0, { ...F, hip: z(55), ...hold([0, 22, 70]) }), k(200, 0, { ...F, hip: z(48), ...hold([0, 23, 57]) }), k(210, 0, { ...F, hip: z(56), ...hold([0, 23, 96]) }), k(170, 1, { ...F, hip: z(55), ball: [0, 23, 148], ...open(15) }),
      k(170, 1, { ...F, hip: z(55), ball: [0, 23, 168], ...open(2.6) }), k(210, 1, { ...F, hip: z(55), ball: [0, 23, 148], ...open(14) }), k(190, 2, { ...F, hip: z(55), ...hold([0, 23, 96]) }), k(260, 2, { ...F, hip: z(50), ...hold([0, 22, 62]) })];
  })() },
  'ko-storch-rollt': { az: 40, tall: 138, keys: both((() => {
    const hip: V3 = [5, -2, 54.5], L = st(12, -7), H = arms(hip, 32, 5, 24);
    const c = (a: number, ms: number, step: 0 | 1 | 2) => { const x = -8 * Math.sin(a), dy = -7 * Math.cos(a); return k(ms, step, { hip, L, R: sole('R', b(x, 23 + dy), 7.5 - dy * 0.3), ball: b(x, 23 + dy), ...H }, S); };
    const q = Math.PI / 4, m: V3 = [0, -2, 54.5], n: V3 = [-4, -2, 54.5];
    return [c(0, 380, 0), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => c(i * q, 190, 1)), c(8 * q, 220, 2), k(240, 2, { hip: m, L, R: [-6, 1, 31, 6, -4], ball: b(0, 16), ...arms(m, 28, 5, 18) }), k(240, 2, { hip: m, L: [11, -6, 8, 10, -4], R: st(-12, -7), ball: b(0, 16), ...arms(m, 28, 5, 18) }), k(220, 2, { hip: n, L: [6, 1, 31, 6, -4], R: st(-12, -7), ball: b(0, 16), ...arms(n, 31, 5, 23) })];
  })()) },
};
