/* Ablauf einer Übung auf dem Feld, ohne Oberfläche und ohne three.js, damit testbar.
 * Jedes Kind hat eine Liste von Befehlen. simulate() spielt sie einmal durch und merkt sich jedes Bild.
 * Koordinaten wie in den Skizzen: x 0–100, y 0–64, 1 Einheit sind rund 25 bis 30 cm. */
import type { LegacyObject, Pt, Sketch, SketchColor } from '../../content/sketch';

export type Cmd =
  | ['run', Pt[], number?]            // Weg ablaufen, mit Ball am Fuß wird daraus Dribbeln
  | ['kick', Pt, 'pass' | 'shot']     // Ball am Fuß zu einem Punkt spielen
  | ['receive', string]               // auf den Ball warten und ihn stoppen
  | ['take', string]                  // zum Ball laufen und ihn mitnehmen
  | ['chase', string]                 // Kind fangen, endet mit dem Abschlagen
  | ['say', string, number?] | ['cheer'] | ['wait', number]
  | ['bib', boolean] | ['face', Pt]
  | ['step', number]                  // ab hier gilt dieser Schritt
  | ['signal', string] | ['until', string]
  | ['sync'];                         // warten, bis alle hier angekommen sind
export type Shirt = SketchColor | 'purple' | 'white';
export interface Kid { id: string; name: string; color: Shirt; at: Pt; face?: Pt; bib?: boolean; ball?: string; cmds: Cmd[] }
export interface Play {
  id: string; field: Sketch['field']; objects: LegacyObject[]; captions: string[]; kids: Kid[]; balls: { id: string; at: Pt }[];
  /** diesem Kind folgt „Näher ran“, je Schritt */
  focus: string[];
  /** Schild über dem Kind mit Leibchen, etwa „Hai“ */
  bibLabel?: string;
}
export interface KidFrame { x: number; y: number; dir: number; v: number; gait: number; kick: number; cheer: number; reach: number; bib: boolean; say: string }
export interface BallFrame { x: number; y: number; z: number; roll: number; dir: number }
export interface Frame { step: number; kids: KidFrame[]; balls: BallFrame[] }
export interface Trail { kid: number; kind: 'run' | 'dribble' | 'pass' | 'shot'; step: number; pts: Pt[]; from: number; to: number; bib: boolean }
export interface Film { frames: Frame[]; trails: Trail[]; starts: number[]; seconds: number }

export const FPS = 30;
const DT = 1 / FPS, RUN = 13, DRIBBLE = 10, ACC = 34, KICK_LEAD = 0.22;
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const turnTo = (a: number, b: number, max: number) => { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + Math.max(-max, Math.min(max, d)); };

/** Runde Kurve durch alle Punkte, in Stücken von etwa 0,5 Einheiten */
export function smooth(p: Pt[]): Pt[] {
  const out: Pt[] = [p[0]];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], n = Math.max(2, Math.ceil(dist(b, c) * 2));
    // Tangenten nach Abstand begrenzt, damit kurze Stücke nicht ausschlagen
    const L = dist(b, c), t = (u: Pt, w: Pt): Pt => { const q = dist(u, w) || 1; return [((w[0] - u[0]) / q) * L, ((w[1] - u[1]) / q) * L]; };
    const m0 = t(a, c), m1 = t(b, d);
    for (let k = 1; k <= n; k++) {
      const s = k / n, s2 = s * s, s3 = s2 * s, h = [2 * s3 - 3 * s2 + 1, s3 - 2 * s2 + s, 3 * s2 - 2 * s3, s3 - s2];
      out.push([0, 1].map((j) => h[0] * b[j] + h[1] * m0[j] + h[2] * c[j] + h[3] * m1[j]) as Pt);
    }
  }
  return out;
}

interface Live extends KidFrame { cmds: Cmd[]; i: number; t: number; path: Pt[] | null; k: number; left: number; ball: number; trail: Trail | null; sayLeft: number }
interface Rolling extends BallFrame { owner: number; to: Pt | null; speed: number; total: number; shot: boolean }

export function simulate(p: Play, limit = 90): Film {
  const kidNo = (id: string) => { const n = p.kids.findIndex((k) => k.id === id); if (n < 0) throw new Error(`${p.id}: Kind ${id} fehlt`); return n; };
  const ballNo = (id: string) => { const n = p.balls.findIndex((b) => b.id === id); if (n < 0) throw new Error(`${p.id}: Ball ${id} fehlt`); return n; };
  const balls: Rolling[] = p.balls.map((b) => ({ x: b.at[0], y: b.at[1], z: 0, roll: 0, dir: 0, owner: -1, to: null, speed: 0, total: 0, shot: false }));
  const kids: Live[] = p.kids.map((k, n) => {
    const ball = k.ball ? ballNo(k.ball) : -1, f = k.face || (ball >= 0 ? p.balls[ball].at : [50, 32]);
    if (ball >= 0) balls[ball].owner = n;
    return { x: k.at[0], y: k.at[1], dir: Math.atan2(f[1] - k.at[1], f[0] - k.at[0]), v: 0, gait: n * 1.7, kick: 0, cheer: 0, reach: 0, bib: !!k.bib, say: '', cmds: k.cmds, i: 0, t: 0, path: null, k: 0, left: 0, ball, trail: null, sayLeft: 0 };
  });
  const frames: Frame[] = [], trails: Trail[] = [], starts = [0], heard = new Set<string>();
  let step = 0, time = 0;
  const begin = (n: number, pts: Pt[], kind: Trail['kind']) => { const t: Trail = { kid: n, kind, step, pts, from: time, to: time, bib: kids[n].bib }; trails.push(t); return t; };
  /** Schritt entlang des Wegs; true, wenn das Ziel erreicht ist */
  const move = (k: Live, top: number, stopAtEnd = true): boolean => {
    const path = k.path!;
    const lim = stopAtEnd ? Math.sqrt(2 * ACC * Math.max(0, k.left)) : top;
    k.v = Math.min(top, lim, k.v + ACC * DT);
    let go = Math.max(k.v, 1.5) * DT; k.left -= go;
    while (go > 0 && k.k < path.length - 1) {
      const q = path[k.k + 1], d = Math.hypot(q[0] - k.x, q[1] - k.y);
      if (d <= go) { k.x = q[0]; k.y = q[1]; k.k++; go -= d; } else { k.x += ((q[0] - k.x) / d) * go; k.y += ((q[1] - k.y) / d) * go; go = 0; }
    }
    const a = path[Math.min(path.length - 1, k.k + 3)];
    if (dist(a, [k.x, k.y]) > 0.3) k.dir = turnTo(k.dir, Math.atan2(a[1] - k.y, a[0] - k.x), 9 * DT);
    return k.k >= path.length - 1;
  };
  const look = (k: Live, x: number, y: number) => { if (Math.hypot(x - k.x, y - k.y) > 1) k.dir = turnTo(k.dir, Math.atan2(y - k.y, x - k.x), 7 * DT); };
  const setPath = (k: Live, pts: Pt[]) => { k.path = smooth([[k.x, k.y], ...pts]); k.k = 0; k.left = k.path.reduce((s, q, i) => s + (i ? dist(q, k.path![i - 1]) : 0), 0); };

  for (; time < limit; time += DT) {
    // Alle warten am selben Treffpunkt (oder sind fertig): weiter
    if (kids.some((k) => k.i < k.cmds.length) && kids.every((k) => k.i >= k.cmds.length || k.cmds[k.i][0] === 'sync')) kids.forEach((k) => { if (k.i < k.cmds.length) { k.i++; k.t = 0; } });
    kids.forEach((k, n) => {
      let moving = false;
      if (k.sayLeft > 0 && (k.sayLeft -= DT) <= 0) k.say = '';
      if (k.kick > 0) k.kick = k.kick >= 1 ? 0 : Math.min(1, k.kick + DT / 0.55);
      if (k.reach > 0) k.reach = Math.max(0, k.reach - DT / 0.6);
      for (let guard = 0; guard < 20 && k.i < k.cmds.length; guard++) {
        const c = k.cmds[k.i], fresh = k.t === 0; let done = false; k.t += DT;
        switch (c[0]) {
          case 'run': {
            if (fresh) { setPath(k, c[1]); k.trail = begin(n, k.path!, k.ball >= 0 ? 'dribble' : 'run'); }
            moving = true; done = move(k, c[2] ?? (k.ball >= 0 ? DRIBBLE : RUN), k.cmds[k.i + 1]?.[0] !== 'run'); if (heard.has('gefangen:' + p.kids[n].id)) { done = true; k.v *= 0.5; }
            k.trail!.to = time; break;
          }
          case 'kick': {
            if (k.ball < 0) throw new Error(`${p.id}: ${k.cmds.indexOf(c)}. Befehl von ${p.kids[n].id} schießt ohne Ball`);
            const b = balls[k.ball];
            if (fresh) { k.kick = 0.01; k.trail = begin(n, [[b.x, b.y], c[1]], c[2]); }
            look(k, c[1][0], c[1][1]);
            if (k.t >= KICK_LEAD) { b.owner = -1; b.to = c[1]; b.total = dist([b.x, b.y], c[1]); b.speed = c[2] === 'shot' ? 46 : 28; b.shot = c[2] === 'shot'; k.trail!.pts = [[b.x, b.y], c[1]]; k.trail!.to = time + b.total / b.speed; k.ball = -1; done = true; }
            break;
          }
          case 'receive': {
            const b = balls[ballNo(c[1])]; look(k, b.x, b.y);
            if (b.owner < 0 && Math.hypot(b.x - k.x, b.y - k.y) < 3.4) { b.owner = n; b.to = null; b.z = 0; k.ball = ballNo(c[1]); done = true; }
            break;
          }
          case 'take': {
            const b = balls[ballNo(c[1])], d = Math.hypot(b.x - k.x, b.y - k.y);
            if (b.owner >= 0) break;
            if (fresh) { setPath(k, [[b.x - ((b.x - k.x) / d) * 2.6, b.y - ((b.y - k.y) / d) * 2.6]]); k.trail = begin(n, k.path!, 'run'); }
            moving = true;
            if (move(k, RUN)) { b.owner = n; b.to = null; b.z = 0; k.ball = ballNo(c[1]); done = true; }
            k.trail!.to = time; break;
          }
          case 'chase': {
            const o = kids[kidNo(c[1])], d = Math.hypot(o.x - k.x, o.y - k.y);
            if (fresh) k.trail = begin(n, [[k.x, k.y]], 'run');
            moving = true; k.v = Math.min(18, k.v + ACC * DT); look(k, o.x, o.y);
            if (d > 6) { k.x += ((o.x - k.x) / d) * k.v * DT; k.y += ((o.y - k.y) / d) * k.v * DT; k.trail!.pts.push([k.x, k.y]); k.trail!.to = time; }
            if (d <= 6.2) { k.reach = 1; heard.add('gefangen:' + c[1]); done = true; }
            break;
          }
          case 'say': k.say = c[1]; k.sayLeft = c[2] ?? 1.8; done = true; break;
          case 'cheer': k.cheer = Math.min(1, k.t / 1.3); if (k.t >= 1.3) { k.cheer = 0; done = true; } break;
          case 'wait': done = k.t >= c[1]; break;
          case 'bib': k.bib = c[1]; done = true; break;
          case 'face': look(k, c[1][0], c[1][1]); done = k.t >= 0.4; break;
          case 'step': step = c[1]; starts[step] = time; done = true; break;
          case 'signal': heard.add(c[1]); done = true; break;
          case 'until': done = heard.has(c[1]); break;
          case 'sync': break;
        }
        if (!done) break;
        k.i++; k.t = 0;
        if (moving) break;
      }
      if (!moving) k.v = Math.max(0, k.v - ACC * 1.5 * DT);
      k.gait += k.v * DT * 0.62;
    });
    balls.forEach((b) => {
      const x = b.x, y = b.y;
      if (b.owner >= 0) {
        // Ball am Fuß: kleine Kontakte, er rollt vor und wird eingeholt
        const k = kids[b.owner], f = Math.min(1, k.v / DRIBBLE), ahead = 2.3 + f * (0.7 + 0.8 * Math.abs(Math.sin(k.gait)));
        const tx = k.x + Math.cos(k.dir) * ahead, ty = k.y + Math.sin(k.dir) * ahead, q = 1 - Math.exp(-14 * DT);
        b.x += (tx - b.x) * q; b.y += (ty - b.y) * q;
      } else if (b.to) {
        const d = dist([b.x, b.y], b.to), done = b.total ? 1 - d / b.total : 1, go = Math.max(b.speed * (1 - 0.45 * done), 8) * DT;
        if (d <= go) { b.x = b.to[0]; b.y = b.to[1]; b.to = null; b.z = 0; } else { b.x += ((b.to[0] - b.x) / d) * go; b.y += ((b.to[1] - b.y) / d) * go; b.z = b.shot ? Math.sin(Math.PI * done) * 1.6 : 0; }
      }
      const d = Math.hypot(b.x - x, b.y - y); b.roll += d; if (d > 0.02) b.dir = Math.atan2(b.y - y, b.x - x);
    });
    frames.push({ step, kids: kids.map((k) => ({ x: k.x, y: k.y, dir: k.dir, v: k.v, gait: k.gait, kick: k.kick, cheer: k.cheer, reach: k.reach, bib: k.bib, say: k.say })), balls: balls.map((b) => ({ x: b.x, y: b.y, z: b.z, roll: b.roll, dir: b.dir })) });
    if (kids.every((k) => k.i >= k.cmds.length && k.kick === 0) && balls.every((b) => !b.to)) break;
  }
  if (time >= limit) throw new Error(`${p.id}: Ablauf bleibt hängen bei ${kids.filter((k) => k.i < k.cmds.length).map((k, n) => p.kids[n].id + '→' + k.cmds[k.i][0]).join(', ')}`);
  // Schlussbild kurz stehen lassen
  const last = frames[frames.length - 1]; for (let i = 0; i < FPS * 1.4; i++) frames.push(last);
  return { frames, trails, starts, seconds: frames.length / FPS };
}
const films = new WeakMap<Play, Film>();
export const film = (p: Play): Film => { let f = films.get(p); if (!f) films.set(p, (f = simulate(p))); return f; };
