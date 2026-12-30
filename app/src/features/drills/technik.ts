/* Bewegungen für Schuss, Annahme, Überblick, Dribbling und Laufen */
import type { Foot, Touch, V3 } from '../../content/drills';
import { add, BALL, inside, outside, sole, type Cue, type Key, type Motion, type Prop } from './rig';
import { arms, b, both, CYCLE, dribble, I, k, kick, meet, mirror, S, st, stride, turned } from './moves';

const cones = (...p: [number, number][]): Prop[] => p.map(([x, y]) => ({ kind: 'cone', x, y }));
const cue = (keys: Key[], c: Cue, up = 1): Key[] => keys.map((x) => ({ ...x, up, cue: c }));
const step = (keys: Key[], s: 0 | 1 | 2): Key[] => keys.map((x) => ({ ...x, step: s }));
const go = (keys: Key[], ball: V3): Key[] => keys.map((x) => ({ ...x, ball }));

/* ---- Annahme: Ball kommt von vorne und geht zurück ---- */
const FAR = 165, STOP = 24;
/** Ball mit der Innenseite zurückspielen; Standbein neben dem Ball */
const back = (s: 0 | 1 | 2, x = -5): Key[] => [
  k(170, s, { hip: [3, 5, 53.5], turn: -10, R: [x - 5, -9, 17, 52, -20], L: st(10, 14, 6), ball: b(x, STOP) }),
  k(80, s, { hip: [4, 9, 53.5], turn: 2, R: inside('R', b(x, STOP), 78, 3), L: st(10, 14, 6), ball: b(x, STOP) }, I, 'weg'),
  k(150, s, { hip: [4, 12, 54], turn: 8, R: [x + 1, 32, 15, 60, 0], L: st(10, 14, 6), ball: b(x, STOP + 38) }),
  k(230, s, { hip: [2, 11, 54.5], turn: 3, R: [x - 3, 22, 12, 20, 0], L: st(10, 14, 6), ball: b(x, STOP + 84), up: 0.3 })];

/* ---- Dribbeln, stoppen, weiter ---- */
/** Nach zwei Umläufen Dribbling ab y: rechte Sohle stoppt den Ball, kurze Pause */
function stopKeys(y: number, s: 0 | 1 | 2, wait: number, o: { up?: number; cue?: Cue; head?: number } = {}): Key[] {
  const B = b(-5, y + 32), L = st(8, y, 6), p = { hip: [4, y + 3, 54] as V3, L, R: sole('R', B, 6, 4), ball: B };
  return [k(150, s, { hip: [2, y - 5, 53], lean: 2, L, R: [-6, y + 4, 27, 4, 8], ball: b(-5, y + 28) }), k(140, s, { ...p, lean: 3 }, S), k(wait, s, { ...p, ...o }, S), k(170, s, { ...p }, S), k(150, s, { hip: [4, y + 3, 54], L, R: [-7, y + 3, 24, 4, -4], ball: B })];
}
const away = (y: number, s: 0 | 1 | 2): Key[] => { const B = b(-5, y + 32); return [k(130, s, { hip: [3, y + 5, 54], L: st(8, y, 6), R: meet('R', [-1, 0, 7.6, 4, 3], B), ball: B }, 'spitze-R')]; };

/** Slalom: Ablauf entlang einer Welle biegen; Füße, Hüfte und Ball behalten ihre Reihenfolge */
function wave(keys: Key[], A: number, half: number): Key[] {
  const X = (y: number) => A * Math.cos((Math.PI * y) / half), H = (y: number) => (Math.atan((-A * Math.PI * Math.sin((Math.PI * y) / half)) / half) * 180) / Math.PI;
  const f = (v: Foot, sg: number, o?: V3): Foot => { if (o) { const h = H(o[1]), w = (h * Math.PI) / 180, x = v[0] - o[0], y = v[1] - o[1]; return [X(o[1]) + o[0] + x * Math.cos(w) + y * Math.sin(w), o[1] - x * Math.sin(w) + y * Math.cos(w), v[2], v[3] + h * sg, v[4]]; } const h = H(v[1]), w = (h * Math.PI) / 180, x = v[0]; return [X(v[1]) + x * Math.cos(w), v[1] - x * Math.sin(w), v[2], v[3] + h * sg, v[4]]; };
  return keys.map((a) => { const h = H(a.hip[1] + 8); return { ...a, hip: [X(a.hip[1]) + a.hip[0], a.hip[1], a.hip[2]], turn: h, R: f(a.R, -1, a.touch ? a.ball! : undefined), L: f(a.L, 1), ball: a.ball && [X(a.ball[1]) + a.ball[0], a.ball[1], a.ball[2]] }; });
}

const GOAL: Prop = { kind: 'goal', x: -4, y: 128 };
const shot = { cut: true, tall: 158, at: [0, 52] as [number, number], az: -56 };
const READY = (y: number, x = 0): Key => k(420, 0, { hip: [x, y, 55], R: st(x - 8, y), L: st(x + 8, y), up: 0.3 });

export const TECHNIK: Record<string, Motion> = {
  /* ---------- Schuss ---------- */
  'sh-tor': { ...shot, props: cones([-24, 100], [16, 100]), keys: (() => {
    const B = b(-4, 12);
    return [k(500, 0, { hip: [1, -4, 55], R: st(-8, -8), L: st(9, -6), ball: B, up: 0.3 }), k(190, 0, { hip: [1, -5, 55], R: st(-8, -8), L: [10, 2, 11, 5, 4], ball: B }), ...kick([-4, 12], 'innen', 125, [1, 2])];
  })() },
  'sh-standbein': { ...shot, az: 50, props: [{ kind: 'spot', x: 11, y: 12 }, GOAL], keys: (() => {
    const B = b(-4, 12), L = st(10.5, 7, 5);
    return [k(550, 0, { hip: [0, -24, 55], R: st(-8, -26), L: st(8, -26), ball: B }), k(220, 0, { hip: [2, -18, 54.5], R: st(-8, -26), L: [9.5, -6, 17, 5, 6], ball: B }), k(750, 1, { hip: [5, -4, 53.5], R: [-8, -25, 11.5, 8, -28], L, ball: B }), ...kick([-4, 12], 'innen', 125, [2, 2], { L })];
  })() },
  'sh-anlauf': { ...shot, props: [GOAL], keys: (() => {
    const B = b(-4, 22);
    return [{ ...READY(-62), ball: B }, k(150, 0, { hip: [0, -52, 53], lean: 12, R: [-8, -40, 14, 5, 4], L: [7, -62, 12, 5, -28], ball: B }), ...go(step(stride('R', -26, 40, 0, { ms: 330 }), 0), B), ...kick([-4, 22], 'innen', 115, [1, 2])];
  })() },
  'sh-schwach': { ...shot, az: 56, props: [{ ...GOAL, x: 4 }], keys: [k(500, 0, { hip: [0, -20, 55], R: st(-8, -22), L: st(8, -22), ball: b(-4, 12), up: 0.3 }), k(210, 0, { hip: [2, -14, 54], R: st(-8, -22), L: [9, -4, 15, 5, 5], ball: b(-4, 12) }), ...kick([-4, 12], 'innen', 125, [1, 2])].map(mirror) },
  'sh-dribbeln': { ...shot, tall: 180, at: [0, 40], props: [GOAL], keys: (() => {
    const a = [...dribble(-92, 0), ...dribble(-92 + CYCLE, 0)], y = a[a.length - 1].ball![1] + 10;
    return [...a, ...kick([-5, y], 'innen', 136 - y, [1, 2])];
  })() },
  'sh-spann': { ...shot, props: [GOAL], keys: (() => {
    const B = b(-4, 22);
    return [{ ...READY(-62), ball: B }, k(150, 0, { hip: [0, -52, 53], lean: 12, R: [-8, -40, 14, 5, 4], L: [7, -62, 12, 5, -28], ball: B }), ...go(stride('R', -26, 40, 0, { ms: 330 }), B), ...kick([-4, 22], 'spann', 115, [1, 2])];
  })() },

  /* ---------- Annahme ---------- */
  'an-sohle': { az: -46, tall: 140, at: [0, 36], keys: (() => {
    const L = st(10, 6, 8), B = b(-5, STOP), R = sole('R', B, 8, 14);
    return [k(230, 0, { hip: [2, 3, 55], R: st(-9, 2), L, ball: b(-5, FAR), up: 0.4 }), k(260, 0, { hip: [3, 2, 54.5], R: [-7, 6, 22, 5, 14], L, ball: b(-5, 98) }), k(170, 1, { hip: [4, 2, 54], R: [-6, 13, 32, 5, 15], L, ball: b(-5, 42) }), k(550, 1, { hip: [4, 4, 54], R, L, ball: B }, S), k(180, 1, { hip: [4, 4, 54], R, L, ball: B }, S), ...back(2).map((x) => ({ ...x, L: [10, 9, 6, 6, 0] as Foot }))];
  })() },
  'an-innen': { az: 30, tall: 140, at: [0, 36], keys: (() => {
    const L = st(10, 4, 8), c = (y: number) => inside('R', b(-5, y), 78, 3);
    return [k(240, 0, { hip: [2, 3, 55], R: st(-9, 0), L, ball: b(-5, FAR), up: 0.4 }), k(230, 0, { hip: [3, 3, 54.5], R: [-7, 10, 12, 60, 0], L, ball: b(-5, 100) }), k(190, 1, { hip: [4, 4, 54], turn: 4, R: c(36), L, ball: b(-5, 36) }, I, 'stopp'), k(420, 1, { hip: [4, 0, 54], R: c(STOP), L, ball: b(-5, STOP) }, I), ...back(2).map((x) => ({ ...x, L: [10, 9, 6, 6, 0] as Foot }))];
  })() },
  'an-wand': { az: -60, tall: 160, at: [0, 48], props: [{ kind: 'wall', x: -5, y: 118 }], keys: (() => {
    const L = [10, 9, 6, 6, 0] as Foot, W = 118 - BALL - 1, p = back(0).map((x) => ({ ...x, L })), R = sole('R', b(-5, STOP), 8, 14);
    return [...p.slice(0, 3), k(170, 0, { ...p[3], ball: b(-5, W) }), k(260, 1, { hip: [3, 6, 54.5], R: [-8, 8, 12, 8, 4], L, ball: b(-5, 82) }), k(190, 1, { hip: [4, 5, 54], R: [-6, 13, 32, 5, 15], L, ball: b(-5, 42) }), k(500, 2, { hip: [4, 6, 54], R, L, ball: b(-5, STOP) }, S), k(170, 2, { hip: [4, 6, 54], R, L, ball: b(-5, STOP) }, S)];
  })() },
  'an-wechsel': { az: 30, tall: 140, at: [0, 36], keys: (() => {
    const half = (s: [0 | 1 | 2, 0 | 1 | 2]): Key[] => {
      const L = [10, 9, 6, 6, 0] as Foot, c = (y: number) => inside('R', b(-5, y), 78, 3);
      return [k(210, s[0], { hip: [1, 5, 55], R: st(-10, 9, 6), L: st(10, 9, 6), ball: b(0, FAR - 20), up: 0.3 }), k(210, s[0], { hip: [3, 5, 54.5], R: [-8, 12, 12, 60, 0], L, ball: b(-3, 88) }), k(180, s[0], { hip: [4, 5, 54], R: c(36), L, ball: b(-5, 36) }, I, 'stopp'), k(200, s[1], { hip: [4, 2, 54], R: c(STOP), L, ball: b(-5, STOP) }, I), ...back(s[1]).map((x) => ({ ...x, L }))];
    };
    return [...half([0, 1]), ...half([2, 2]).map(mirror)];
  })() },
  'an-mitnehmen': { az: -24, tall: 178, at: [42, 48], cut: true, keys: (() => {
    const L = st(9, 2, 10), c = (x: number, y: number) => inside('R', b(x, y), 34, 4);
    const run = turned([...dribble(0, 2), ...dribble(CYCLE, 2)], 48, [0, 0], [0, 0]), o = run[0].ball!, e: [number, number] = [20, 36], fit = turned(run, 0, [o[0], o[1]], [e[0] + 6, e[1] + 6]);
    return [k(260, 0, { hip: [1, 0, 55], R: st(-9, -2), L, ball: b(-5, FAR), up: 0.4 }), k(250, 0, { hip: [2, 0, 54.5], R: [-10, 2, 10, 30, 0], L, ball: b(-5, 92) }), k(110, 1, { hip: [3, 1, 53.5], turn: 8, R: c(-5, 26), L, ball: b(-5, 26) }, I), k(150, 1, { hip: [6, 5, 53.5], turn: 26, R: c(3, 31), L, ball: b(3, 31) }, I), k(140, 1, { hip: [8, 8, 54], turn: 40, lean: 10, R: [4, 13, 12, -10, 0], L: [10, 2, 12, 36, -26], ball: b(13, 37) }), ...fit.slice(3)];
  })() },
  'an-springen': { az: -46, tall: 140, at: [0, 36], cut: true, keys: (() => {
    const L = st(10, 5, 8), B = b(-5, STOP), up = (r: number): Foot => [-6, 11 + r, 41, 5, 12], f = (y: number, z: number): V3 => [-5, y, z], R = sole('R', B, 8, 8);
    const p = (ms: number, s: 0 | 1 | 2, y: number, z: number, r: Foot, hip: V3 = [3, 2, 54.5]) => k(ms, s, { hip, R: r, L, ball: f(y, z) });
    return [p(150, 0, 150, 44, st(-9, 1), [1, 2, 55]), p(130, 0, 120, 26, st(-9, 1), [1, 2, 55]), p(110, 0, 100, BALL, st(-9, 1), [1, 2, 55]), p(120, 0, 84, 27, [-8, 4, 14, 5, 6]), p(130, 0, 68, 35, [-7, 8, 27, 5, 12]), p(110, 1, 53, 27, up(0)), p(100, 1, 40, BALL, up(0)), p(110, 1, 32, 15, up(1)), k(700, 1, { hip: [4, 4, 54], R, L, ball: B }, S), k(180, 2, { hip: [4, 4, 54], R, L, ball: B }, S), ...back(2).map((x) => ({ ...x, L: [10, 9, 6, 6, 0] as Foot }))];
  })() },

  /* ---------- Überblick: der Trainer zeigt etwas, das Kind ruft ---------- */
  'ue-tipper': { az: 26, tall: 136, keys: (() => {
    const B = b(0, 19), tap = [k(150, 0, { hip: [4, 1, 55], R: sole('R', B, 9), L: st(9, -3), ball: B }, S), k(130, 0, { hip: [3.5, 1, 56], R: [-4, 3, 31, 5, -4], L: [9, -5, 7, 10, -4], ball: B }), k(130, 0, { hip: [0, 0, 58], R: [-8, -5, 17, 8, -8], L: [7, -3, 23, 8, 2], ball: B })];
    const two = [...tap, ...tap.map(mirror)];
    return [...two, ...cue(step(two, 1), { show: '3 Finger' }), ...cue(step(two, 2), { show: '3 Finger', say: 'Drei!' }), ...step(two, 0), ...cue(step(two, 1), { show: '5 Finger' }), ...cue(step(two, 2), { show: '5 Finger', say: 'Fünf!' })];
  })() },
  'ue-stopp': { az: 52, tall: 140, follow: true, advance: 3 * CYCLE, keys: [...dribble(0, 0), ...dribble(CYCLE, 0), ...stopKeys(2 * CYCLE, 1, 350, { up: 1 }).flatMap((x, i) => (i === 2 ? [{ ...x, head: 0 }, { ...x, ms: 550, head: -55 }, { ...x, ms: 550, head: 55 }, { ...x, ms: 250 }] : [x])).map((x, i) => (i > 5 ? { ...x, step: 2 as const } : x)), ...away(2 * CYCLE, 2), ...dribble(2 * CYCLE, 2).slice(3)] },
  'ue-farbe': { az: 40, tall: 140, follow: true, advance: 4 * CYCLE, keys: [...dribble(0, 0), ...cue(dribble(CYCLE, 1), { show: 'Farbe', color: '#e8392c' }), ...cue(dribble(2 * CYCLE, 2), { show: 'Farbe', color: '#e8392c', say: 'Rot!' }), ...dribble(3 * CYCLE, 0)] },
  'ue-tore': { az: 168, tall: 190, at: [0, 62], cut: true, props: [{ kind: 'goal', x: -68, y: 150, turn: -28 }, { kind: 'goal', x: 68, y: 150, turn: 28 }], keys: (() => {
    const B = b(-5, 18), stand = { hip: [3, 0, 54.5] as V3, R: sole('R', B, 8, 0), L: st(10, -4), ball: B }, sig: Cue = { show: 'gelbes Tor' };
    const run = turned([...dribble(-14, 1), ...dribble(-14 + CYCLE, 2)], 27, [0, 0]), last = run[run.length - 1];
    return [k(600, 0, { ...stand, up: 1 }, S), k(650, 0, { ...stand, up: 1, cue: sig }, S), k(170, 1, { hip: [3, 0, 54.5], turn: 14, R: [-11, -4, 20, -14, 0], L: st(10, -4), ball: b(-3, 22), cue: sig }, null, 'weg'), ...run.slice(2).map((x) => ({ ...x, cue: sig })), k(250, 2, { cue: sig, ...last, ball: [last.ball![0] + 18, last.ball![1] + 36, BALL], hip: add(last.hip, [5, 9, 0]), L: [last.L[0] + 3, last.L[1] + 6, 6, last.L[3], 0], R: [last.R[0] + 1, last.R[1] + 2, 12, last.R[3], -28] }), k(700, 2, { ...last, cue: sig, ball: [last.ball![0] + 26, last.ball![1] + 52, BALL], hip: add(last.hip, [7, 14, 1]), L: [last.L[0] + 3, last.L[1] + 6, 6, last.L[3], 0], R: [last.L[0] - 11, last.L[1] + 12, 6, last.R[3], 0], up: 0.3 })];
  })() },
  'ue-schulter': { az: -34, tall: 140, at: [0, 36], keys: (() => {
    const L = [10, 9, 6, 6, 0] as Foot, c = (y: number) => inside('R', b(-5, y), 78, 3), F = b(-5, 215), r = { R: st(-10, 6), L: st(10, 9, 6) };
    return [k(280, 0, { hip: [0, 6, 55], ...r, ball: F, up: 1 }), k(520, 0, { hip: [0, 6, 55], turn: -10, ...r, ball: F, up: 1, head: -78 }), k(300, 0, { hip: [0, 6, 55], turn: -10, ...r, ball: F, up: 1, head: -78 }), k(300, 1, { hip: [1, 6, 55], ...r, ball: b(-5, 190), up: 0.6 }), k(260, 1, { hip: [3, 5, 54.5], R: [-7, 12, 12, 60, 0], L, ball: b(-5, 100) }), k(190, 2, { hip: [4, 5, 54], R: c(36), L, ball: b(-5, 36) }, I, 'stopp'), k(420, 2, { hip: [4, 2, 54], R: c(STOP), L, ball: b(-5, STOP) }, I), ...back(2).map((x) => ({ ...x, L })), k(200, 2, { hip: [1, 7, 55], ...r, ball: b(-5, 175), up: 0.8 })];
  })() },
  'ue-zwei': { az: 40, tall: 140, follow: true, advance: 4 * CYCLE, keys: [...dribble(0, 0), ...cue(dribble(CYCLE, 1), { show: '2 Finger', color: '#2467e8' }), ...cue(dribble(2 * CYCLE, 2), { show: '2 Finger', color: '#2467e8', say: 'Blau, zwei!' }), ...dribble(3 * CYCLE, 0)] },

  /* ---------- Dribbling ---------- */
  'dr-gerade': { az: 58, tall: 118, follow: true, advance: 2 * CYCLE, keys: [...dribble(0, 0), ...dribble(CYCLE, 1)].map((x, i) => ({ ...x, step: ([0, 0, 1, 1, 2, 2] as const)[i % 6] })) },
  'dr-stopp': { az: 58, tall: 118, follow: true, advance: 3 * CYCLE, keys: [...dribble(0, 0), ...dribble(CYCLE, 0), ...stopKeys(2 * CYCLE, 1, 420), ...away(2 * CYCLE, 2), ...dribble(2 * CYCLE, 2).slice(3)] },
  'dr-slalom': { az: 24, tall: 150, follow: true, advance: 2 * CYCLE, props: [{ kind: 'cone', x: 0, y: 0, every: CYCLE }], keys: wave([...dribble(0, 0, { w: 5, ms: 330, hz: 49.5 }), ...dribble(CYCLE, 1, { w: 5, ms: 330, hz: 49.5 })], 24, CYCLE).map((x, i) => ({ ...x, step: (i < 4 ? 0 : i < 8 ? 1 : 2) as 0 | 1 | 2 })) },
  'dr-kehrt': { az: 62, tall: 158, at: [0, 42], spin: -360, keys: (() => {
    const Y = CYCLE, B = Y + 31, L = st(8, Y + 2, 6);
    const half = [...dribble(0, 0).slice(1), k(150, 1, { hip: [2, Y - 4, 53], lean: 2, L, R: [-6, Y + 4, 27, 4, 8], ball: b(-5, B - 4) }), k(180, 1, { hip: [4, Y + 4, 54], L, R: sole('R', b(-5, B), 5, 4), ball: b(-5, B) }, S), k(230, 1, { hip: [4, Y + 4, 54], L, R: sole('R', b(-5, B), 5, 4), ball: b(-5, B) }, S),
      k(150, 1, { hip: [3, Y + 2, 53.5], turn: -15, L, R: sole('R', b(-6, Y + 6), 9, -6), ball: b(-6, Y + 6) }, S),
      // Kleiner Hüpfer: beide Füße drehen sich um die eigene Achse, der Ball rollt voraus
      k(150, 2, { hip: [1, Y + 1, 56], turn: -55, L: [5, Y + 7, 11, -50, -6], R: [-6, Y - 6, 27, 55, -4], ball: b(-4, Y - 12) }), k(150, 2, { hip: [0, Y, 56], turn: -115, L: [-3.4, Y + 7.3, 13, -115, -6], R: [3.4, Y - 7.3, 15, 115, -6], ball: b(0, Y - 28) })];
    return [...half, ...turned(half, -180, [0, Y / 2])];
  })() },
  'dr-finte': { az: 18, tall: 170, at: [-6, 44], cut: true, props: [{ kind: 'cone', x: 7, y: 100 }], keys: (() => {
    const Y = -42 + CYCLE, B: V3 = b(-4, Y + 34), a = dribble(-42, 0), run = turned([...dribble(0, 2), ...dribble(CYCLE, 2)], -40, [0, 0]), o = run[3].ball!, fit = turned(run, 0, [o[0], o[1]], [-33, Y + 56]);
    return [...a, k(170, 1, { hip: [6, Y + 2, 51], turn: 12, lean: 12, R: st(-9, Y - 2), L: [22, Y + 12, 10, 24, 4], ball: B }), k(260, 1, { hip: [14, Y + 5, 47], turn: 20, lean: 16, R: [-9, Y - 2, 11, 5, -26], L: st(27, Y + 14, 26), ball: B }), k(170, 1, { hip: [13, Y + 5, 47], turn: 14, lean: 14, R: [-4, Y + 2, 14, -20, 0], L: st(27, Y + 14, 26), ball: B }),
      k(90, 2, { hip: [8, Y + 8, 50], turn: -14, lean: 12, R: outside('R', B, -24, 7), L: st(27, Y + 14, 26), ball: B }, I), k(150, 2, { hip: [0, Y + 14, 52], turn: -34, lean: 12, R: outside('R', b(-14, Y + 42), -10, 7), L: [22, Y + 13, 13, 0, -28], ball: b(-14, Y + 42) }, I), ...fit.slice(3)];
  })() },
  'dr-tempo': { az: 58, tall: 138, follow: true, advance: 6 * CYCLE, keys: [...dribble(0, 0), ...dribble(CYCLE, 0), ...dribble(2 * CYCLE, 1, { D: CYCLE, ms: 250, lean: 16 }), ...dribble(4 * CYCLE, 2, { D: CYCLE, ms: 250, lean: 16 })] },

  /* ---------- Laufen ---------- */
  'la-start': { az: 60, tall: 146, follow: true, cut: true, props: [{ kind: 'line', x: 0, y: 24 }], keys: (() => {
    const p = { hip: [0, -4, 49] as V3, lean: 24, R: [-7, -26, 11.5, 5, -28] as Foot, L: st(7, 6, 5) };
    return [k(700, 0, { ...p, up: 0.7 }), k(380, 1, { ...p, up: 0.7, cue: { show: 'Los!' } }), k(130, 1, { hip: [0, 14, 51], lean: 30, L: [7, 6, 12.2, 5, -30], R: [-6.5, 24, 16, 5, 4], cue: { show: 'Los!' } }), ...stride('R', 40, 46, 2, { ms: 270, lean: 24 }), ...stride('L', 92, 54, 2, { ms: 260, lean: 19 }), ...stride('R', 150, 58, 2, { ms: 255, lean: 15 }), ...stride('L', 210, 60, 2, { ms: 255, lean: 13 }), ...stride('R', 270, 60, 2, { ms: 255, lean: 12 })];
  })() },
  'la-knie': { az: 48, thumb: 0, tall: 142, keys: (() => {
    const h: V3 = [1.5, 0, 55.5];
    const a = [k(150, 0, { hip: h, lean: 3, L: st(6.5, 0, 5), R: [-7, 13, 37, 4, -8] }), k(140, 1, { hip: h, lean: 3, L: st(6.5, 0, 5), R: [-7, 11, 34, 4, -10] }), k(130, 1, { hip: [0, 0, 58], lean: 3, L: [6.5, 0, 13, 5, -20], R: [-6.5, 2, 13, 5, -16] })];
    return [...a, ...a.map(mirror).map((x, i) => ({ ...x, step: (i ? 1 : 2) as 0 | 1 | 2 }))];
  })() },
  'la-vorrueck': { az: 64, tall: 172, at: [0, 36], props: [{ kind: 'line', x: 0, y: -14 }, { kind: 'line', x: 0, y: 92 }], keys: (() => {
    const f = [...stride('L', 24, 24, 0, { ms: 300 }), ...stride('R', 48, 24, 0, { ms: 300 })], A = k(200, 0, { hip: [0, 0, 55], R: st(-7, 0, 5), L: st(7, 0, 5), up: 0.6 }), Z = k(240, 1, { hip: [0, 70, 52], lean: 12, R: st(-7, 70, 5), L: st(7, 72, 5), up: 0.6 });
    const r = [...f].reverse();
    return [A, ...f, Z, ...r.map((x) => ({ ...x, step: 2 as const, lean: 14, hip: add(x.hip, [0, 0, -2]), up: 0.6 }))];
  })() },
  'la-seit': { az: 0, tall: 172, at: [0, 0], keys: (() => {
    const g = (x: number, s: 0 | 1 | 2): Key[] => { const a = (h: V3) => arms(h, 30, 6, 24), p = (ms: number, hx: number, z: number, R: Foot, L: Foot) => { const hip: V3 = [hx, 0, z]; return k(ms, s, { hip, lean: 10, R, L, up: 0.8, ...a(hip) }); };
      return [p(170, x, 49, st(x - 13, 0, 8), st(x + 13, 0, 8)), p(110, x + 9, 53, [x - 11, 0, 12, 8, -24], st(x + 13, 0, 8)), p(120, x + 17, 60, [x + 9, 0, 15, 8, -12], [x + 21, 0, 15, 8, -12])]; };
    return both([...g(-39, 0), ...g(-13, 1), ...g(13, 1)].map((x, i) => (i === 8 ? { ...x, step: 1 as const } : x))).map((x, i) => (i >= 9 ? { ...x, step: 2 as const } : x));
  })() },
  'la-stopp': { az: 62, tall: 146, follow: true, advance: 5 * CYCLE, props: [{ kind: 'line', x: 0, y: 212, every: 5 * CYCLE }], keys: (() => {
    const e = 190, B: Key[] = [k(150, 1, { hip: [0, e - 26, 48], lean: -4, L: [8, e, 8.5, 6, 14], R: [-7, e - 44, 17, 5, -36] }), k(160, 1, { hip: [0, e - 14, 45], lean: 6, L: st(8, e, 8), R: [-9, e - 8, 9, 6, 8] }), k(600, 1, { hip: [0, e - 5, 44], lean: 26, L: st(9, e, 8), R: st(-9, e + 6, 8) }), k(300, 2, { hip: [0, e - 5, 46], lean: 24, L: st(9, e, 8), R: st(-9, e + 6, 8), up: 0.6 }), k(140, 2, { hip: [0, e + 16, 51], lean: 24, R: [-8, e + 6, 12.2, 6, -30], L: [7, e + 26, 14, 5, 2] })];
    return [...stride('L', 0, 52, 0, { ms: 270, lean: 15 }), ...stride('R', 54, 56, 0, { ms: 260, lean: 13 }), ...stride('L', 110, 54, 0, { ms: 260, lean: 10 }).slice(0, 2), k(100, 0, { hip: [0, 126, 53.5], lean: 4, L: [6.5, 110, 12.2, 5, -30], R: [-6.5, 140, 11, 5, 6] }), k(150, 1, { hip: [0, 134, 50], lean: 0, R: [-7, 146, 6, 5, 0], L: [7, 126, 18, 5, -30] }), k(110, 1, { hip: [0, 154, 50], lean: -3, R: [-7, 146, 12, 5, -28], L: [8, e - 12, 13, 5, 10] }), ...B, ...stride('L', e + 44, 40, 2, { ms: 270, lean: 20 }).map((x) => x)];
  })() },
  'la-bauch': { az: 62, tall: 146, follow: true, cut: true, keys: (() => {
    const F = (x: number, y: number, z = 12.2): Foot => [x, y, z, 5, -84], H = (x: number, y: number, z = 3.5) => ({ hR: [-x, y, z] as V3, hL: [x, y, z] as V3 });
    const free = (h: V3, a: number) => ({ hR: add(h, [-17, 8 + a, 10]), hL: add(h, [17, 8 - a, 10]) });
    const run = (x: Key[]) => x.map((q) => ({ ...q, ...free(q.hip, Math.max(-14, Math.min(14, (q.L[1] - q.R[1]) / 3))) }));
    return [k(800, 0, { hip: [0, 0, 9.5], lean: 88, R: F(-8, -50), L: F(8, -50), ...H(19, 34), up: 0.8 }), k(320, 1, { hip: [0, 0, 9.5], lean: 88, R: F(-8, -50), L: F(8, -50), ...H(19, 34), up: 0.8, cue: { show: 'Los!' } }), k(230, 1, { hip: [0, -4, 24], lean: 73, R: [-8, -46, 14.5, 5, -58], L: [8, -46, 14.5, 5, -58], ...H(14, 30), up: 0.8, cue: { show: 'Los!' } }), k(200, 1, { hip: [0, 0, 27], lean: 74, R: [-8, -40, 14, 5, -52], L: [8, 4, 8.5, 5, -6], ...H(14, 33), up: 0.7 }), k(170, 1, { hip: [0, 18, 46], lean: 40, R: [-8, -14, 20, 5, -36], L: st(8, 10, 5), ...free([0, 18, 46], 6), up: 0.6 }), k(130, 2, { hip: [0, 30, 51], lean: 30, L: [8, 10, 12.2, 5, -30], R: [-7, 36, 17, 5, 2], ...free([0, 30, 51], -12) }),
      ...run([...stride('R', 54, 46, 2, { ms: 270, lean: 24 }), ...stride('L', 104, 52, 2, { ms: 260, lean: 19 }), ...stride('R', 158, 56, 2, { ms: 255, lean: 15 }), ...stride('L', 215, 58, 2, { ms: 255, lean: 13 })])];
  })() },
};
