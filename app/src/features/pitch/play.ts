/* Ablauf einer Übung auf dem Feld, ohne Oberfläche und ohne three.js, damit testbar.
 * Jedes Kind hat eine Liste von Befehlen. simulate() spielt sie einmal durch und merkt sich jedes Bild.
 * Koordinaten wie in den Skizzen: x 0–100, y 0–64, 1 Einheit sind rund 25 bis 30 cm. */
import type { LegacyObject, Pt, Sketch, SketchColor } from '../../content/sketch';

export type Cmd =
  | ['run', Pt[], number?]            // Weg ablaufen, mit Ball am Fuß wird daraus Dribbeln
  | ['kick', Pt, 'pass' | 'shot', Pt?, number?] // Ball zu einem Punkt spielen; danach prallt er zum zweiten Punkt ab; eigenes Tempo
  | ['receive', string]               // auf den Ball warten und ihn stoppen
  | ['take', string]                  // zum Ball laufen und ihn mitnehmen
  | ['chase', string]                 // Kind fangen, endet mit dem Abschlagen
  | ['poke', string, Pt]              // Ball eines anderen Kindes wegspitzeln
  | ['steal', string]                 // Ball erobern und selbst behalten
  | ['drop'] | ['pose', Pose] | ['toss' | 'punt', number] // Haltung bis zur nächsten; Ball in den Händen hochwerfen und fangen
  | ['say', string, number?] | ['cheer'] | ['wait', number]
  | ['bib' | 'tail', boolean] | ['face', Pt]
  | ['step', number]                  // ab hier gilt dieser Schritt
  | ['signal', string] | ['until', string]
  | ['sync'];                         // warten, bis alle hier angekommen sind
/** sole = Sohle auf dem Ball, hold = Ball in den Händen, hop = beidbeinig hüpfen, fly = Arme ausgebreitet */
export type Pose = '' | 'sole' | 'hold' | 'throw' | 'tunnel' | 'crouch' | 'sit' | 'kneel' | 'crawl' | 'lie' | 'arms' | 'fly' | 'point' | 'hop' | 'bounce' | 'roll';
export type Shirt = SketchColor | 'purple' | 'white' | 'coach';
export interface Kid { id: string; name: string; color: Shirt; at: Pt; face?: Pt; bib?: boolean; tail?: boolean; ball?: string; tag?: string; adult?: boolean; cmds: Cmd[] }
export interface Play {
  id: string; field: Sketch['field']; objects: LegacyObject[]; captions: string[]; kids: Kid[]; /** r: eigener Radius (großer Ball); unter 1 ist es ein Leibchen */
  balls: { id: string; at: Pt; r?: number }[];
  /** diesem Kind folgt „Näher ran“, je Schritt */
  focus: string[];
  /** Schild über dem Kind mit Leibchen, etwa „Hai“ */
  bibLabel?: string;
  /** Hütchen fallen um, wenn ein Ball sie trifft */
  skittles?: boolean;
  /** Bänke liegen auf der Seite, als Bande */
  tipped?: boolean;
}
export interface KidFrame { x: number; y: number; dir: number; v: number; gait: number; kick: number; cheer: number; reach: number; bib: boolean; tail: boolean; say: string; pose: Pose }
export interface BallFrame { x: number; y: number; z: number; roll: number; dir: number }
export interface Frame { step: number; kids: KidFrame[]; balls: BallFrame[]; down: number[] }
export interface Trail { kid: number; kind: 'run' | 'dribble' | 'pass' | 'shot'; step: number; pts: Pt[]; from: number; to: number; bib: boolean }
export interface Film { frames: Frame[]; trails: Trail[]; starts: number[]; seconds: number }

export const FPS = 30;
const DT = 1 / FPS, RUN = 13, DRIBBLE = 10, ACC = 34, KICK_LEAD = 0.22, LEAD = 0.8;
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

interface Live extends KidFrame { cmds: Cmd[]; i: number; t: number; path: Pt[] | null; k: number; left: number; ball: number; trail: Trail | null; sayLeft: number; px: number; py: number; ox: number; oy: number; busy: boolean }
interface Rolling extends BallFrame { owner: number; to: Pt | null; speed: number; total: number; shot: boolean; then: Pt | null; hand: number }

export function simulate(p: Play, limit = 90): Film {
  const kidNo = (id: string) => { const n = p.kids.findIndex((k) => k.id === id); if (n < 0) throw new Error(`${p.id}: Kind ${id} fehlt`); return n; };
  const ballNo = (id: string) => { const n = p.balls.findIndex((b) => b.id === id); if (n < 0) throw new Error(`${p.id}: Ball ${id} fehlt`); return n; };
  const balls: Rolling[] = p.balls.map((b) => ({ x: b.at[0], y: b.at[1], z: 0, roll: 0, dir: 0, owner: -1, to: null, speed: 0, total: 0, shot: false, then: null, hand: 0 }));
  const kids: Live[] = p.kids.map((k, n) => {
    const ball = k.ball ? ballNo(k.ball) : -1, f = k.face || (ball >= 0 ? p.balls[ball].at : [50, 32]);
    if (ball >= 0) balls[ball].owner = n;
    return { x: k.at[0], y: k.at[1], dir: Math.atan2(f[1] - k.at[1], f[0] - k.at[0]), v: 0, gait: n * 1.7, kick: 0, cheer: 0, reach: 0, bib: !!k.bib, tail: !!k.tail, say: '', cmds: k.cmds, i: 0, t: 0, path: null, k: 0, left: 0, ball, trail: null, sayLeft: 0, pose: '' as Pose, px: k.at[0], py: k.at[1], ox: 0, oy: 0, busy: false };
  });
  const frames: Frame[] = [], trails: Trail[] = [], starts = [0], heard = new Set<string>();
  let step = 0, time = 0;
  const cones = p.objects.filter((o) => o.type === 'cone' || o.type === 'pole').map((o) => [o.x, o.y] as Pt), down = cones.map(() => -1);
  /** Ball wechselt den Besitzer oder rollt frei */
  const give = (no: number, to: number) => { const b = balls[no]; if (b.owner >= 0) kids[b.owner].ball = -1; b.owner = to; b.to = null; b.then = null; b.z = 0; if (to >= 0) kids[to].ball = no; };
  const begin = (n: number, pts: Pt[], kind: Trail['kind']) => { const t: Trail = { kid: n, kind, step, pts, from: time, to: time, bib: kids[n].bib }; trails.push(t); return t; };
  /** Schritt entlang des Wegs; true, wenn das Ziel erreicht ist */
  const move = (k: Live, top: number, stopAtEnd = true): boolean => {
    const path = k.path!;
    const lim = stopAtEnd ? Math.sqrt(2 * ACC * Math.max(0, k.left)) : top;
    k.v = Math.min(top, lim, k.v + ACC * DT);
    let go = Math.max(k.v, 1.5) * DT; k.left -= go;
    while (go > 0 && k.k < path.length - 1) {
      const q = path[k.k + 1], d = Math.hypot(q[0] - k.px, q[1] - k.py);
      if (d <= go) { k.px = q[0]; k.py = q[1]; k.k++; go -= d; } else { k.px += ((q[0] - k.px) / d) * go; k.py += ((q[1] - k.py) / d) * go; go = 0; }
    }
    const a = path[Math.min(path.length - 1, k.k + 3)];
    if (dist(a, [k.px, k.py]) > 0.3) k.dir = turnTo(k.dir, Math.atan2(a[1] - k.py, a[0] - k.px), 9 * DT);
    return k.k >= path.length - 1;
  };
  const look = (k: Live, x: number, y: number) => { if (Math.hypot(x - k.x, y - k.y) > 1) k.dir = turnTo(k.dir, Math.atan2(y - k.y, x - k.x), 7 * DT); };
  const setPath = (k: Live, pts: Pt[]) => { k.px = k.x; k.py = k.y; k.ox = k.oy = 0; k.path = smooth([[k.x, k.y], ...pts]); k.k = 0; k.left = k.path.reduce((s, q, i) => s + (i ? dist(q, k.path![i - 1]) : 0), 0); };

  const shoot = () => frames.push({ step, down: [...down], kids: kids.map((k) => ({ x: k.x, y: k.y, dir: k.dir, v: k.v, gait: k.gait, kick: k.kick, cheer: k.cheer, reach: k.reach, bib: k.bib, tail: k.tail, say: k.say, pose: k.pose })), balls: balls.map((b) => ({ x: b.x, y: b.y, z: b.z, roll: b.roll, dir: b.dir })) });
  /** Zu einem Ball oder Kind laufen, bis es in Reichweite ist */
  const hunt = (k: Live, n: number, x: number, y: number, near: number, fresh: boolean) => {
    if (fresh) { k.trail = begin(n, [[k.x, k.y]], 'run'); k.ox = k.oy = 0; }
    const d = Math.hypot(x - k.x, y - k.y); k.v = Math.min(17, k.v + ACC * DT); look(k, x, y);
    if (d > near) { k.x += ((x - k.x) / d) * k.v * DT; k.y += ((y - k.y) / d) * k.v * DT; k.px = k.x; k.py = k.y; k.trail!.pts.push([k.x, k.y]); }
    k.trail!.to = time; return d <= near + 0.2;
  };
  for (; time < limit; time += DT) {
    // Alle warten am selben Treffpunkt (oder sind fertig): weiter
    if (time < LEAD) { shoot(); continue; }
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
            if (k.t >= KICK_LEAD) { give(k.ball, -1); b.to = c[1]; b.then = c[3] || null; b.total = dist([b.x, b.y], c[1]); b.speed = c[4] ?? (c[2] === 'shot' ? 46 : 28); b.shot = c[2] === 'shot'; k.trail!.pts = [[b.x, b.y], c[1]]; k.trail!.to = time + b.total / b.speed; if (c[3]) { const e = begin(n, [c[1], c[3]], c[2]); e.from = k.trail!.to; e.to = e.from + dist(c[1], c[3]) / 18; } done = true; }
            break;
          }
          case 'receive': {
            const b = balls[ballNo(c[1])]; look(k, b.x, b.y);
            // Pass kam nicht ganz an: die letzten Schritte entgegengehen
            if (b.owner < 0 && !b.to && k.t > 0.3 && Math.hypot(b.x - k.x, b.y - k.y) < 14) { const d = Math.hypot(b.x - k.x, b.y - k.y); k.v = Math.min(8, k.v + ACC * DT); moving = true; k.path = null; k.x += ((b.x - k.x) / d) * k.v * DT; k.y += ((b.y - k.y) / d) * k.v * DT; }
            if (b.owner < 0 && Math.hypot(b.x - k.x, b.y - k.y) < 3.4) { give(ballNo(c[1]), n); done = true; }
            break;
          }
          case 'take': {
            const b = balls[ballNo(c[1])], d = Math.hypot(b.x - k.x, b.y - k.y) || 1;
            if (b.owner >= 0) { k.t = 0; look(k, b.x, b.y); break; }
            // Rollt der Ball noch, direkt hinterher
            if (fresh && b.to) k.path = null;
            if (!k.path) { moving = true; if (hunt(k, n, b.x, b.y, 2.8, fresh)) { give(ballNo(c[1]), n); done = true; } break; }
            if (fresh) { setPath(k, [[b.x - ((b.x - k.x) / d) * 2.6, b.y - ((b.y - k.y) / d) * 2.6]]); k.trail = begin(n, k.path!, 'run'); }
            moving = true;
            if (move(k, RUN)) { give(ballNo(c[1]), n); done = true; }
            k.trail!.to = time; break;
          }
          case 'chase': {
            const o = kids[kidNo(c[1])]; moving = true;
            if (hunt(k, n, o.x, o.y, 6, fresh)) { k.reach = 1; o.tail = false; heard.add('gefangen:' + c[1]); done = true; }
            break;
          }
          case 'poke': case 'steal': {
            const no = ballNo(c[1]), b = balls[no]; moving = true;
            if (hunt(k, n, b.x, b.y, 3, fresh)) {
              give(no, c[0] === 'steal' ? n : -1); done = true; heard.add('weg:' + c[1]);
              if (c[0] === 'poke') { k.kick = 0.25; b.to = c[2]; b.total = dist([b.x, b.y], c[2]); b.speed = 24; b.shot = false; begin(n, [[b.x, b.y], c[2]], 'pass').to = time + b.total / 18; }
            }
            break;
          }
          case 'drop': give(k.ball, -1); done = true; break;
          case 'pose': k.pose = c[1]; done = true; break;
          case 'toss': case 'punt': { if (fresh && c[0] === 'punt') k.kick = 0.2; const b = balls[k.ball], T = 2 * Math.sqrt(c[1] / 30); if (fresh) b.hand = 0.001; b.hand = Math.min(1, k.t / T); b.z = 4 * c[1] * b.hand * (1 - b.hand); if (b.hand >= 1) { b.hand = 0; b.z = 0; done = true; } break; }
          case 'say': k.say = c[1]; k.sayLeft = c[2] ?? 1.8; done = true; break;
          case 'cheer': k.cheer = Math.min(1, k.t / 1.3); if (k.t >= 1.3) { k.cheer = 0; done = true; } break;
          case 'wait': done = k.t >= c[1]; break;
          case 'bib': case 'tail': k[c[0]] = c[1]; done = true; break;
          case 'face': look(k, c[1][0], c[1][1]); done = k.t >= 0.4; break;
          case 'step': if (step !== c[1]) { step = c[1]; starts[step] = time; } done = true; break;
          case 'signal': heard.add(c[1]); done = true; break;
          case 'until': done = heard.has(c[1]); break;
          case 'sync': break;
        }
        if (!done) break;
        k.i++; k.t = 0;
        if (moving) break;
      }
      if (!moving) k.v = Math.max(0, k.v - ACC * 1.5 * DT);
      k.gait += k.v * DT * 0.62; k.busy = moving; if (k.path && moving) { k.x = k.px + k.ox; k.y = k.py + k.oy; }
    });
    // Ausweichen: laufende Kinder machen einen kleinen Bogen um andere Kinder und um Hütchen
    kids.forEach((k, n) => {
      if (!k.busy || !k.path || !['run', 'take'].includes(k.cmds[k.i]?.[0])) return;
      let ux = 0, uy = 0;
      const away = (x: number, y: number, R: number) => { const dx = k.x - x, dy = k.y - y, d = Math.hypot(dx, dy) || 0.01; if (d >= R) return; const s = Math.sign(Math.cos(k.dir) * dy - Math.sin(k.dir) * dx) || 1; ux += ((dx / d) * 0.5 - Math.sin(k.dir) * s) * (R - d); uy += ((dy / d) * 0.5 + Math.cos(k.dir) * s) * (R - d); };
      kids.forEach((o, i) => { if (i !== n && o.pose !== 'tunnel') away(o.x, o.y, 6); });
      cones.forEach((c, i) => { if (down[i] < 0) away(c[0], c[1], 3.6); });
      const free = ux === 0 && uy === 0, f = free ? 2.2 * DT : 0, L = Math.hypot(ux, uy), g = L ? Math.min(6 * DT, L) / L : 0;
      k.ox += -k.ox * f + ux * g; k.oy += -k.oy * f + uy * g; k.x = k.px + k.ox; k.y = k.py + k.oy;
    });
    balls.forEach((b) => {
      const x = b.x, y = b.y;
      if (b.owner >= 0) {
        // Ball am Fuß: kleine Kontakte, er rollt vor und wird eingeholt
        const k = kids[b.owner];
        if (k.pose === 'hold' || k.pose === 'throw' || k.pose === 'bounce') { if (k.pose === 'bounce') b.z = -3.6 * Math.abs(Math.sin(k.gait * 0.8 + 1.57)); b.x = k.x + Math.cos(k.dir) * 2; b.y = k.y + Math.sin(k.dir) * 2; return; }
        const f = Math.min(1, k.v / DRIBBLE), ahead = (k.pose === 'sole' ? 1.9 : 2.3) + f * (0.7 + 0.8 * Math.abs(Math.sin(k.gait)));
        const tx = k.x + Math.cos(k.dir) * ahead, ty = k.y + Math.sin(k.dir) * ahead, q = 1 - Math.exp(-14 * DT);
        b.x += (tx - b.x) * q; b.y += (ty - b.y) * q;
      } else if (b.to) {
        const d = dist([b.x, b.y], b.to), done = b.total ? 1 - d / b.total : 1, go = Math.max(b.speed * (1 - 0.45 * done), 8) * DT;
        if (d <= go) { b.x = b.to[0]; b.y = b.to[1]; b.z = 0; b.to = b.then; if (b.then) { b.total = dist([b.x, b.y], b.then); b.speed = Math.min(20, b.speed); b.shot = false; b.then = null; } } else { b.x += ((b.to[0] - b.x) / d) * go; b.y += ((b.to[1] - b.y) / d) * go; b.z = b.shot ? Math.sin(Math.PI * done) * 1.6 : 0; }
      }
      if (p.skittles && b.owner < 0 && b.to) cones.forEach((c, i) => { if (down[i] < 0 && Math.hypot(b.x - c[0], b.y - c[1]) < 2) down[i] = time; });
      const d = Math.hypot(b.x - x, b.y - y); b.roll += d; if (d > 0.02) b.dir = Math.atan2(b.y - y, b.x - x);
    });
    shoot();
    if (kids.every((k) => k.i >= k.cmds.length && k.kick === 0) && balls.every((b) => !b.to)) break;
  }
  if (time >= limit) throw new Error(`${p.id}: Ablauf bleibt hängen bei ${kids.map((k, n) => (k.i < k.cmds.length ? p.kids[n].id + '→' + k.cmds[k.i].slice(0, 2).join(':') : '')).filter(Boolean).join(', ')}`);
  // Schlussbild kurz stehen lassen
  const last = frames[frames.length - 1]; for (let i = 0; i < FPS * 1.4; i++) frames.push(last);
  return { frames, trails, starts, seconds: frames.length / FPS };
}
const films = new WeakMap<Play, Film>();
export const film = (p: Play): Film => { let f = films.get(p); if (!f) films.set(p, (f = simulate(p))); return f; };
