/* Zeichnet einen Ablauf als 3D-Spielfeld. Wird erst geladen, wenn eine Animation zu sehen ist. Ein Renderer für alle Ansichten. */
import * as T from 'three';
import type { Pt } from '../../content/sketch';
import { film, FPS, type Film, type Frame, type KidFrame, type Play, type Shirt, type Trail } from './play';

/** Höhe eines Kindes in Feld-Einheiten. Größer als in echt, damit man auf dem Handy etwas erkennt */
const TALL = 11.4, BALL_R = 1.25, MAT_H = 1.1, BENCH = 2.6;
export const SHIRT: Record<Shirt, string> = { red: '#e23b30', blue: '#2467e8', yellow: '#f5c518', green: '#1fa24c', orange: '#ff7a00', purple: '#8a4be0', white: '#f4f4f0', coach: '#20242a' };
const BIB = '#ff7a00';
const hex = (c: unknown, d: string) => (typeof c === 'string' && c in SHIRT ? SHIRT[c as Shirt] : d);
const num = (v: unknown, d: number) => (typeof v === 'number' && isFinite(v) ? v : d);
const std = (color: string, o: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const at = (x: number, y: number, h = 0) => new T.Vector3(x - 50, h, y - 32);

/* Gemeinsame Formen, Maße für ein Kind der Höhe 1 */
const G = {
  thigh: new T.CapsuleGeometry(0.052, 0.15, 4, 12), shin: new T.CapsuleGeometry(0.04, 0.15, 4, 12), foot: new T.CapsuleGeometry(0.04, 0.09, 4, 10),
  short: new T.CylinderGeometry(0.066, 0.08, 0.15, 14), hips: new T.SphereGeometry(0.112, 18, 12), body: new T.CapsuleGeometry(0.115, 0.17, 6, 18), tail: new T.BoxGeometry(0.13, 0.36, 0.03).translate(0, -0.15, 0), bib: new T.CylinderGeometry(0.128, 0.136, 0.22, 20, 1, true),
  sleeve: new T.CapsuleGeometry(0.045, 0.07, 4, 10), arm: new T.CapsuleGeometry(0.031, 0.1, 4, 10), hand: new T.SphereGeometry(0.036, 10, 8),
  head: new T.SphereGeometry(0.118, 24, 18), hair: new T.SphereGeometry(0.126, 24, 16, 0, Math.PI * 2, 0, 1.6), eye: new T.SphereGeometry(0.014, 8, 6), neck: new T.CylinderGeometry(0.04, 0.045, 0.06, 10),
};
const M = { short: std('#27303d'), sock: std('#f4f4f0'), shoe: std('#20242a', { roughness: 0.5 }), eye: std('#1c1f24'), bib: std(BIB, { side: T.DoubleSide }), white: std('#ffffff', { roughness: 0.5 }) };
const SKIN = ['#e0ab86', '#c98d63', '#8d5b3c', '#edc3a2'].map((c) => std(c)), HAIR = ['#5b3a22', '#241a14', '#1a1512', '#c99a4e', '#7a4a26'].map((c) => std(c));

class Figure {
  root = new T.Group(); private lift = new T.Group(); private trunk = new T.Group(); private bib: T.Mesh; private tail: T.Mesh; private legs: T.Group[] = []; private knees: T.Group[] = []; private arms: T.Group[] = []; private elbows: T.Group[] = []; private head = new T.Group();
  constructor(shirt: string, n: number, big = 1) {
    const sk = SKIN[n % SKIN.length], sh = std(shirt), put = (p: T.Object3D, g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
    this.root.add(this.lift); this.root.scale.setScalar(TALL * big * (0.95 + ((n * 7) % 5) * 0.025)); this.lift.add(this.trunk);
    put(this.lift, G.hips, M.short, 0, 0.46).scale.set(1.05, 0.72, 0.85);
    // Kind schaut nach +z; links ist +x
    [-1, 1].forEach((s) => {
      const leg = new T.Group(), knee = new T.Group(); leg.position.set(s * 0.066, 0.46, 0); knee.position.y = -0.2; leg.add(knee);
      put(leg, G.thigh, sk, 0, -0.1); put(leg, G.short, M.short, 0, -0.08); put(knee, G.shin, M.sock, 0, -0.09); put(knee, G.foot, M.shoe, 0, -0.215, 0.035).rotation.x = Math.PI / 2;
      this.lift.add(leg); this.legs.push(leg); this.knees.push(knee);
      const arm = new T.Group(), elb = new T.Group(); arm.position.set(s * 0.137, 0.32, 0); elb.position.y = -0.13; arm.add(elb);
      put(arm, G.sleeve, sh, 0, -0.045); put(arm, G.arm, sk, 0, -0.09); put(elb, G.arm, sk, 0, -0.05); put(elb, G.hand, sk, 0, -0.125);
      this.trunk.add(arm); this.arms.push(arm); this.elbows.push(elb);
    });
    this.trunk.position.y = 0.46;
    put(this.trunk, G.body, sh, 0, 0.18).scale.z = 0.8; this.bib = put(this.trunk, G.bib, M.bib, 0, 0.17); this.bib.scale.z = 0.82;
    this.tail = put(this.lift, G.tail, M.bib, 0, 0.4, -0.13); this.tail.rotation.x = 0.25;
    put(this.trunk, G.neck, sk, 0, 0.36); this.head.position.y = 0.47; this.trunk.add(this.head);
    put(this.head, G.head, sk); const h = put(this.head, G.hair, HAIR[n % HAIR.length], 0, 0.008, -0.008); h.rotation.x = -0.45;
    [-1, 1].forEach((s) => put(this.head, G.eye, M.eye, s * 0.042, 0.01, 0.11));
  }
  pose(k: KidFrame, h: number, tired: number) {
    const run = Math.min(1, k.v / 12), a = Math.sin(k.gait), c = Math.cos(k.gait);
    this.root.position.copy(at(k.x, k.y, h)); this.root.rotation.y = Math.PI / 2 - k.dir;
    this.trunk.rotation.set(run * 0.2, a * run * 0.12, 0); this.head.rotation.set(-run * 0.12, 0, 0);
    [0, 1].forEach((i) => {
      const s = i ? 1 : -1, sw = a * s, lift = Math.max(0, c * s);
      this.legs[i].rotation.set(-sw * 0.78 * run - lift * 0.25 * run, 0, 0); this.knees[i].rotation.x = run * (0.18 + lift * 1.25);
      this.arms[i].rotation.set(sw * 0.8 * run, 0, s * (0.16 + 0.05 * run)); this.elbows[i].rotation.x = -0.25 - run * 1.05;
    });
    // Schuss: rechtes Bein holt aus, trifft bei 40 %, schwingt durch
    if (k.kick > 0 && k.pose === 'throw') { const r = k.kick < 0.4 ? -2.6 * Math.min(1, k.kick * 5) : -1.2; [0, 1].forEach((i) => { this.arms[i].rotation.set(r, 0, 0); this.elbows[i].rotation.x = k.kick < 0.4 ? -0.6 : 0; }); }
    else if (k.kick > 0 && k.pose !== 'kneel') {
      const t = k.kick, e = (x: number) => x * x * (3 - 2 * x), g = t < 0.25 ? e(t / 0.25) * 0.85 : t < 0.55 ? 0.85 - e((t - 0.25) / 0.3) * 1.95 : -1.1 * (1 - e((t - 0.55) / 0.45));
      this.legs[0].rotation.x = g; this.knees[0].rotation.x = t < 0.25 ? e(t / 0.25) * 1.3 : Math.max(0.05, 1.3 * (1 - (t - 0.25) / 0.15)); this.legs[1].rotation.x = 0.05; this.knees[1].rotation.x = 0.15;
      this.arms[1].rotation.set(g * 0.8, 0, 0.9); this.arms[0].rotation.set(-g * 0.6, 0, -0.5); this.trunk.rotation.x = 0.08 - g * 0.12;
    }
    const up = Math.min(1, k.cheer * 6, (1 - k.cheer) * 6);
    if (k.cheer > 0) [0, 1].forEach((i) => { const s = i ? 1 : -1; this.arms[i].rotation.set(0, 0, s * (0.16 + up * 2.5)); this.elbows[i].rotation.x = -0.2; });
    if (k.reach > 0) { const r = Math.min(1, k.reach * 3, (1 - k.reach) * 6 + 0.3); this.arms[0].rotation.set(-1.5 * r, 0, 0); this.elbows[0].rotation.x = -0.1; }
    if (k.say && !k.cheer) { this.arms[1].rotation.set(0, 0, 0.16 + 2.5); this.elbows[1].rotation.x = -0.15; }
    this.lift.position.y = Math.abs(c) * 0.035 * run - run * 0.02 + (k.cheer > 0 ? Math.abs(Math.sin(k.cheer * Math.PI * 3)) * 0.16 : 0) + (run < 0.05 ? Math.sin(tired * 2.2 + k.gait) * 0.003 : 0);
    this.lift.rotation.set(0, 0, 0); this.lift.position.z = 0;
    const legs = (a: number, b: number, z = 0) => [0, 1].forEach((i) => { this.legs[i].rotation.set(a, 0, (i ? 1 : -1) * z); this.knees[i].rotation.x = b; });
    const arms = (a: number, b: number, z = 0.16) => [0, 1].forEach((i) => { this.arms[i].rotation.set(a, 0, (i ? 1 : -1) * z); this.elbows[i].rotation.x = b; });
    const still = k.v < 1.5, wave = Math.sin(k.gait);
    if (k.kick === 0 || k.pose === 'kneel') switch (k.pose) {
      case 'sole': if (still) { this.legs[0].rotation.x = -0.75; this.knees[0].rotation.x = 0.75; } break;
      case 'hold': case 'throw': arms(-0.75, -0.95, -0.12); break;
      case 'tunnel': legs(0, 0, 0.5); arms(0, -0.2, 0.7); this.lift.position.y = -0.055; break;
      case 'crouch': legs(-1.9, 2.4); arms(-1, -1.2); this.trunk.rotation.x = 0.5; this.lift.position.y = -0.24; break;
      case 'sit': legs(-1.5, 0.15, 0.12); arms(0.4, 0, 0.3); this.lift.position.y = -0.36; break;
      case 'kneel': legs(-0.1, 1.7); arms(-0.9, -0.3); this.trunk.rotation.x = 0.35; this.lift.position.y = -0.2; break;
      case 'crawl': this.trunk.rotation.x = 1.35; this.head.rotation.x = -0.9; legs(-0.1, 1.6); arms(-1.4, -0.1); this.legs[0].rotation.x += wave * 0.35 * run * 3; this.legs[1].rotation.x -= wave * 0.35 * run * 3; this.arms[0].rotation.x -= wave * run; this.arms[1].rotation.x += wave * run; this.lift.position.y = -0.21; break;
      case 'lie': this.lift.rotation.x = 1.5; this.lift.position.y = 0.09; this.lift.position.z = -0.4; legs(0, 0, 0.06); arms(-2.6, 0, 0.3); break;
      case 'roll': this.lift.rotation.set(1.5, 0, 0); this.lift.rotation.y = k.gait * 0.9; this.lift.position.y = 0.12; this.lift.position.z = -0.4; legs(0, 0, 0.03); arms(-3, 0, 0.1); break;
      case 'arms': arms(0, -0.1, 2.6); break;
      case 'fly': arms(0, 0, 1.45); break;
      case 'point': this.arms[0].rotation.set(-1.5, 0, 0); this.elbows[0].rotation.x = 0; break;
      case 'bounce': case 'hop': if (!still) { const j = Math.abs(Math.sin(k.gait * 0.8)); legs(-0.5 * (1 - j), 0.9 * (1 - j)); this.lift.position.y = j * 0.16 - (1 - j) * 0.04; arms(-0.6 - j * (k.pose === 'hop' ? 1 : 0), -0.6); } break;
    }
    this.bib.visible = k.bib; this.tail.visible = k.tail; this.tail.rotation.x = 0.25 + run * (0.55 + 0.15 * a);
  }
  dispose() { ((this.trunk.children.find((o) => (o as T.Mesh).geometry === G.body) as T.Mesh).material as T.Material).dispose(); }
}

function canvasTex(w: number, h: number, paint: (x: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d')!);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const grass = () => canvasTex(512, 512, (x) => {
  for (let i = 0; i < 2; i++) { x.fillStyle = i ? '#579c4d' : '#4f9246'; x.fillRect(i * 256, 0, 256, 512); }
  x.globalAlpha = 0.35; for (let i = 0; i < 9000; i++) { x.fillStyle = ['#66ad5a', '#437f3c'][i % 2]; x.fillRect(rnd() * 512, rnd() * 512, 1.5, 4); }
});
const wood = () => canvasTex(512, 512, (x) => {
  for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) { x.fillStyle = ['#d9ae78', '#d2a56e', '#deb582', '#cfa069'][Math.floor(rnd() * 4)]; x.fillRect(((j + (i % 2) / 2) % 3) * 171, i * 32, 171, 32); x.fillRect(((j + (i % 2) / 2) % 3) * 171 - 512, i * 32, 171, 32); }
  x.fillStyle = 'rgba(90,55,20,.16)'; for (let i = 0; i < 16; i++) x.fillRect(0, i * 32, 512, 1.5);
});
const football = () => canvasTex(256, 128, (x) => {
  x.fillStyle = '#fbfbf8'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#1c1f24';
  [[0, 64], [51, 34], [102, 94], [154, 34], [205, 94], [256, 64], [128, 2], [128, 126], [51, 100], [205, 30]].forEach(([a, b]) => { x.beginPath(); for (let i = 0; i < 5; i++) x.lineTo(a + Math.cos(i * 1.257) * 15, b + Math.sin(i * 1.257) * 13); x.fill(); });
});
const net = () => canvasTex(128, 128, (x) => { x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 5; for (let i = 0; i <= 128; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 128); x.moveTo(0, i); x.lineTo(128, i); x.stroke(); } });

/** Flaches Band am Boden; gestrichelt für Laufwege */
function ribbon(pts: Pt[], w: number, h: number, dash = 0): T.BufferGeometry {
  const pos: number[] = [], idx: number[] = []; let run = 0;
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = (-(c[1] - a[1]) / L) * w, ny = ((c[0] - a[0]) / L) * w;
    if (i) run += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
    pos.push(p[0] + nx - 50, h, p[1] + ny - 32, p[0] - nx - 50, h, p[1] - ny - 32);
    if (i && (!dash || run % (dash * 2) < dash)) { const n = i * 2; idx.push(n - 2, n, n - 1, n - 1, n, n + 1); }
  });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
const fine = (p: Pt[]): Pt[] => p.flatMap((q, i) => { if (!i) return [q]; const a = p[i - 1], n = Math.max(1, Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / 0.5)); return Array.from({ length: n }, (_, k) => [a[0] + ((q[0] - a[0]) * (k + 1)) / n, a[1] + ((q[1] - a[1]) * (k + 1)) / n] as Pt); });
function head(p: Pt[], size: number, h: number): T.BufferGeometry {
  const e = p[p.length - 1], b = p[Math.max(0, p.length - 6)], a = Math.atan2(e[1] - b[1], e[0] - b[0]), g = new T.BufferGeometry(), c = Math.cos(a), s = Math.sin(a);
  const q = (f: number, r: number) => [e[0] + c * f - s * r - 50, h, e[1] + s * f + c * r - 32];
  g.setAttribute('position', new T.Float32BufferAttribute([...q(size, 0), ...q(-size * 0.7, size), ...q(-size * 0.7, -size)], 3)); return g;
}

interface Stage { play: Play; F: Film; g: T.Group; figs: Figure[]; balls: T.Mesh[]; trails: { t: Trail; q: T.Group }[]; cones: (T.Mesh | null)[]; high(x: number, y: number, ball?: boolean): number; end(): void }
function build() {
  const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NoToneMapping;
  const s = new T.Scene(); s.add(new T.HemisphereLight('#ffffff', '#8aa27c', 2));
  const sun = new T.DirectionalLight('#fff4e0', 2.2); sun.position.set(-45, 95, 40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -68, right: 68, top: 50, bottom: -50, near: 10, far: 220 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.08; s.add(sun);
  return { r, s, cam: new T.PerspectiveCamera(26, 1, 5, 800), tex: { grass: null as T.Texture | null, wood: null as T.Texture | null, ball: football(), net: net() }, set: null as Stage | null };
}
type World = ReturnType<typeof build>;
let W: World | null = null, open = 0, idle: ReturnType<typeof setTimeout> | undefined;
/** Ansicht meldet sich an; 20 s nach der letzten Abmeldung wird der Grafikspeicher frei */
export function hold(): () => void {
  open++; clearTimeout(idle); let held = true;
  return () => { if (!held) return; held = false; if (--open === 0) idle = setTimeout(() => { const w = W; W = null; if (!w) return; w.set?.end(); Object.values(w.tex).forEach((t) => t?.dispose()); w.r.dispose(); w.r.forceContextLoss(); }, 20000); };
}

function stage(w: World, p: Play): Stage {
  const g = new T.Group(), junk: { dispose(): void }[] = [], hall = p.field === 'halle';
  const add = (geo: T.BufferGeometry, m: T.Material, pos?: T.Vector3, shadow = true) => { const o = new T.Mesh(geo, m); if (pos) o.position.copy(pos); o.castShadow = shadow; o.receiveShadow = true; g.add(o); junk.push(geo, m); return o; };
  const tex = hall ? (w.tex.wood ||= wood()) : (w.tex.grass ||= grass()); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(hall ? 9 : 14, hall ? 6 : 8);
  const floor = add(new T.PlaneGeometry(hall ? 220 : 280, 160), new T.MeshStandardMaterial({ map: tex, roughness: hall ? 0.6 : 1 }), undefined, false); floor.rotation.x = -Math.PI / 2;
  const flat = (pts: Pt[], width: number, color: string, dash = 0) => add(ribbon(fine(pts), width, 0.06, dash), new T.MeshBasicMaterial({ color, side: T.DoubleSide }), undefined, false);
  flat([[2, 2], [98, 2], [98, 62], [2, 62], [2, 2]], 0.28, '#ffffff');
  const cones: (T.Mesh | null)[] = [];
  p.objects.forEach((o) => {
    const x = num(o.x, 50), y = num(o.y, 32), deg = num(o.rot, 0), rot = (-(o.type === 'goal' && deg % 180 === 0 ? (y < 32 ? 180 : 0) : deg) * Math.PI) / 180;
    if (o.type === 'pole') { add(new T.CylinderGeometry(0.42, 0.42, 11, 12), std(hex(o.color, '#ffd21f'), { roughness: 0.5 }), at(x, y, 5.5)); add(new T.CylinderGeometry(1.2, 1.5, 0.7, 20), std('#30343a'), at(x, y, 0.35)); }
    else if (o.type === 'cone') { const c = add(new T.ConeGeometry(1.3, 2.8, 20).translate(0, 1.4, 0), std(hex(o.color, '#ff7a00')), at(x, y)); cones.push(c); return; }
    else if (o.type === 'hoop') add(new T.TorusGeometry(num(o.r, 3), 0.28, 10, 40), std(hex(o.color, '#ffd21f'), { roughness: 0.5 }), at(x, y, 0.28)).rotation.x = Math.PI / 2;
    else if (o.type === 'bench') { const bw = num(o.w, 20), q = new T.Group(), wood = std('#a56a33'), leg = std('#7d4c20'); q.position.copy(at(x, y)); q.rotation.y = rot; g.add(q); junk.push(wood, leg); (p.tipped ? [[0, BENCH / 2, 0, bw, BENCH, 0.7, 0]] : [[0, BENCH - 0.3, 0, bw, 0.6, 2.8, 0], [-bw / 2 + 2, BENCH / 2 - 0.3, 0, 0.8, BENCH - 0.6, 2.2, 1], [bw / 2 - 2, BENCH / 2 - 0.3, 0, 0.8, BENCH - 0.6, 2.2, 1]]).forEach(([a, b, c, d, e, f, l]) => { const geo = new T.BoxGeometry(d, e, f), m = new T.Mesh(geo, l ? leg : wood); m.position.set(a, b, c); m.castShadow = m.receiveShadow = true; q.add(m); junk.push(geo); }); }
    else if (o.type === 'box') add(new T.BoxGeometry(num(o.w, 8), 3.4, num(o.h, 6)), std('#d9ae72'), at(x, y, 1.7)).rotation.y = rot;
    else if (o.type === 'zone') { const zw = num(o.w, 10), zh = num(o.h, 10), col = hex(o.color, '#2467e8'); add(new T.PlaneGeometry(zw, zh), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.3, depthWrite: false }), at(x + zw / 2, y + zh / 2, 0.05), false).rotation.x = -Math.PI / 2; flat([[x, y], [x + zw, y], [x + zw, y + zh], [x, y + zh], [x, y]], 0.22, col); }
    if (o.type === 'pole') cones.push(null);
    else if (o.type === 'mat') { const mw = num(o.w, 16), mh = num(o.h, 10); add(new T.BoxGeometry(mw, MAT_H, mh), std('#2f6fd6'), at(x, y, MAT_H / 2)).rotation.y = rot; add(new T.BoxGeometry(mw - 1, 0.04, mh - 1), std('#4a86e8'), at(x, y, MAT_H + 0.02), false).rotation.y = rot; }
    else if (o.type === 'line') flat([[num(o.x1, 0), num(o.y1, 0)], [num(o.x2, 0), num(o.y2, 0)]], 0.25, '#ffffff', o.dash ? 1.6 : 0);
    else if (o.type === 'label') {
      const t = canvasTex(512, 96, (c) => { c.font = '800 64px Archivo, Inter, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,255,255,.92)'; c.fillText(String(o.text), 256, 50); }); junk.push(t);
      const m = add(new T.PlaneGeometry(26, 4.9), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), at(x, y > 57 ? 66 : y < 7 ? -2 : y, 0.08), false); m.rotation.set(-Math.PI / 2, 0, -rot === 0 ? 0 : Math.PI / 2);
    } else if (o.type === 'goal') {
      const q = new T.Group(), gw = num(o.w, 10), gh = 5.4, gd = 3.6; q.position.copy(at(x, y)); q.rotation.y = rot; g.add(q);
      const bar = (a: number[], b: number[]) => { const u = new T.Vector3(...a), v = new T.Vector3(...b), geo = new T.CylinderGeometry(0.3, 0.3, u.distanceTo(v) + 0.5, 10), m = new T.Mesh(geo, M.white); m.position.copy(u).lerp(v, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.sub(u).normalize()); m.castShadow = true; q.add(m); junk.push(geo); };
      const h = gw / 2, f = -1.6, b = f + gd;
      bar([-h, 0, f], [-h, gh, f]); bar([h, 0, f], [h, gh, f]); bar([-h, gh, f], [h, gh, f]); [-h, h].forEach((e) => { bar([e, gh, f], [e, 0, b]); bar([e, 0, f], [e, 0, b]); }); bar([-h, 0, b], [h, 0, b]);
      const mesh = (v: number[], uv: number[]) => { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(v, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); const m = new T.MeshBasicMaterial({ map: w.tex.net, transparent: true, side: T.DoubleSide, depthWrite: false, opacity: 0.8 }); q.add(new T.Mesh(geo, m)); junk.push(geo, m); };
      w.tex.net.wrapS = w.tex.net.wrapT = T.RepeatWrapping;
      const u = gw / 4, vv = 1.6; mesh([-h, gh, f, h, gh, f, h, 0, b, -h, gh, f, h, 0, b, -h, 0, b], [0, vv, u, vv, u, 0, 0, vv, u, 0, 0, 0]); [-h, h].forEach((e) => mesh([e, gh, f, e, 0, f, e, 0, b], [0, 1.4, 0, 0, 0.9, 0]));
    }
  });
  const F = film(p), figs = p.kids.map((k, n) => { const f = new Figure(SHIRT[k.color], n, k.adult ? 1.32 : 1); g.add(f.root); junk.push(f); return f; });
  const balls = p.balls.map((b) => add(b.r && b.r < 1 ? new T.BoxGeometry(3, 0.5, 2.3, 1, 1, 1) : new T.SphereGeometry(b.r || BALL_R, 28, 20), b.r ? std('#ff7a00', { roughness: 0.4 }) : new T.MeshStandardMaterial({ map: w.tex.ball, roughness: 0.45 })));
  const trails = F.trails.map((t) => {
    const line = fine(t.pts), kick = t.kind === 'pass' || t.kind === 'shot', color = kick ? '#ffffff' : t.bib ? BIB : SHIRT[p.kids[t.kid].color], q = new T.Group(), hgt = 0.12 + t.kid * 0.004;
    const L = line.reduce((a, b, i) => a + (i ? Math.hypot(b[0] - line[i - 1][0], b[1] - line[i - 1][1]) : 0), 0);
    if (L > 5) [[0.5, '#15171a', 0.45, 0], [0, color, 1, 0.01]].forEach(([grow, c, op, dz]) => { const m = new T.MeshBasicMaterial({ color: c as string, transparent: true, opacity: op as number, side: T.DoubleSide, depthWrite: false }); m.userData.o = op; [ribbon(line, (kick ? 0.6 : 0.42) + (grow as number) * 0.5, hgt + (dz as number), t.kind === 'run' ? 1.3 : 0), head(line, 2 + (grow as number), hgt + (dz as number))].forEach((geo) => { const o = new T.Mesh(geo, m); o.renderOrder = 1 + (dz as number); q.add(o); junk.push(geo); }); junk.push(m); });
    q.visible = false; g.add(q); return { t, q };
  });
  const mats = p.objects.filter((o) => o.type === 'mat' || o.type === 'box' || (o.type === 'bench' && !p.tipped)).map((o) => { const t = num(o.rot, 0) % 180 !== 0, a = num(o.w, o.type === 'mat' ? 16 : 8) / 2, b = o.type === 'bench' ? 1.4 : num(o.h, o.type === 'mat' ? 10 : 6) / 2; return { x: num(o.x, 0), y: num(o.y, 0), w: t ? b : a, h: t ? a : b, top: o.type === 'mat' ? MAT_H : o.type === 'box' ? 3.4 : BENCH }; });
  w.s.add(g); w.s.background = new T.Color(hall ? '#cdb48f' : '#6aa85f');
  return { play: p, F, g, figs, balls, trails, cones, high: (x: number, y: number, ball = false) => mats.reduce((a, m) => Math.max(a, (ball && m.top > MAT_H ? 0 : m.top) * Math.max(0, Math.min(1, 1 + Math.min(m.w - Math.abs(x - m.x), m.h - Math.abs(y - m.y))))), 0), end: () => { w.s.remove(g); junk.forEach((j) => j.dispose()); } };
}

const mix = (a: number, b: number, s: number) => a + (b - a) * s, ang = (a: number, b: number, s: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * s;
export function frameAt(p: Play, sec: number): Frame {
  const { frames } = film(p), q = Math.max(0, Math.min(frames.length - 1.001, sec * FPS)), i = Math.floor(q), s = q - i, a = frames[i], b = frames[i + 1];
  return { step: a.step, kids: a.kids.map((k, n) => { const l = b.kids[n]; return { ...k, x: mix(k.x, l.x, s), y: mix(k.y, l.y, s), dir: ang(k.dir, l.dir, s), v: mix(k.v, l.v, s), gait: mix(k.gait, l.gait, s) }; }), down: a.down, balls: a.balls.map((k, n) => { const l = b.balls[n]; return { ...k, x: mix(k.x, l.x, s), y: mix(k.y, l.y, s), z: mix(k.z, l.z, s), roll: mix(k.roll, l.roll, s) }; }) };
}

/** near: 0 = ganzes Feld, 1 = nah am wichtigsten Kind; fx/fy = geglätteter Mittelpunkt dafür */
export interface View { near: number; fx: number; fy: number; font: string }
/** false = Grafikspeicher gerade weg, später noch einmal versuchen */
export function draw(c: HTMLCanvasElement, p: Play, sec: number, view: View): boolean {
  W ||= build();
  const w = W; if (w.r.getContext().isContextLost()) return false;
  if (w.r.domElement.width !== c.width || w.r.domElement.height !== c.height) w.r.setSize(c.width, c.height, false);
  if (w.set?.play !== p) { w.set?.end(); w.set = stage(w, p); }
  const S = w.set!, f = frameAt(p, sec), step = f.step, t0 = S.F.starts[step];
  f.kids.forEach((k, i) => S.figs[i].pose(k, S.high(k.x, k.y), sec));
  f.balls.forEach((b, i) => { const own = p.kids.findIndex((_, n) => ['hold', 'throw', 'bounce'].includes(f.kids[n].pose) && Math.hypot(f.kids[n].x - b.x, f.kids[n].y - b.y) < 2.6); S.balls[i].position.copy(at(b.x, b.y, (p.balls[i].r || BALL_R) + b.z + (own < 0 ? S.high(b.x, b.y, true) : S.high(f.kids[own].x, f.kids[own].y)) + (f.kids.some((k) => k.pose === 'lie' && Math.abs((b.x - k.x) * Math.cos(k.dir) + (b.y - k.y) * Math.sin(k.dir)) < 5 && Math.abs((b.y - k.y) * Math.cos(k.dir) - (b.x - k.x) * Math.sin(k.dir)) < 2) ? 2.4 : 0) + (own < 0 ? 0 : 4))); if ((p.balls[i].r || 1) < 1) S.balls[i].rotation.y = b.roll * 0.15; else S.balls[i].quaternion.setFromAxisAngle(new T.Vector3(Math.sin(b.dir), 0, -Math.cos(b.dir)), b.roll / (p.balls[i].r || BALL_R)); });
  f.down.forEach((t, i) => { const c = S.cones[i]; if (c) c.rotation.z = t < 0 || sec < t ? 0 : -Math.min(1, (sec - t) * 4) * 1.95; });
  // Wege des aktuellen Schritts: kurz vorher sichtbar, danach blasser
  S.trails.forEach(({ t, q }) => {
    const on = t.step === step && sec > t0 && sec > t.from - 1.6 && sec < t.to + 1.2; q.visible = on; if (!on) return;
    const o = Math.min(1, (sec - Math.max(t0, t.from - 1.6)) * 3) * Math.max(0, Math.min(1, (t.to + 1.2 - sec) / 1.2));
    q.children.forEach((m) => { const x = (m as T.Mesh).material as T.MeshBasicMaterial; x.opacity = o * 0.75 * x.userData.o; });
  });
  const asp = c.width / c.height, el = mix(0.98, 0.62, view.near), tgt = new T.Vector3(mix(0, view.fx - 50, view.near), mix(0, 3.5, view.near), mix(-0.5, view.fy - 32, view.near));
  w.cam.aspect = asp; const tan = Math.tan((w.cam.fov * Math.PI) / 360), d = mix(Math.max(110 / asp, 74) / 2 / tan, 21 / tan / Math.max(1, asp * 0.75), view.near);
  w.cam.position.set(tgt.x, tgt.y + Math.sin(el) * d, tgt.z + Math.cos(el) * d); w.cam.lookAt(tgt); w.cam.updateProjectionMatrix();
  w.r.render(w.s, w.cam);
  const x = c.getContext('2d')!; x.drawImage(w.r.domElement, 0, 0, c.width, c.height);
  // Sprechblasen direkt auf die Leinwand, damit sie immer lesbar bleiben
  const px = Math.max(13, c.clientWidth / 27) * (c.width / (c.clientWidth || c.width));
  x.font = `700 ${px}px ${view.font}`; x.textAlign = 'center'; x.textBaseline = 'middle';
  f.kids.forEach((k, n) => {
    const label = k.say || (k.bib && p.bibLabel) || p.kids[n].tag || ''; if (!label) return;
    const bib = !k.say;
    const q = at(k.x, k.y, S.high(k.x, k.y) + TALL * (p.kids[n].adult ? 1.5 : ['sit', 'crouch', 'kneel', 'crawl'].includes(k.pose) ? 0.95 : 1.22)).project(w.cam), bw = x.measureText(label).width + px * (bib ? 0.8 : 1.2), bh = px * (bib ? 1.4 : 1.9), X = ((q.x + 1) / 2) * c.width, Y = Math.max(bh + px, ((1 - q.y) / 2) * c.height), L = Math.max(4, Math.min(c.width - bw - 4, X - bw / 2));
    x.fillStyle = !bib ? '#ffffff' : p.kids[n].tag ? (p.kids[n].adult ? '#ffffff' : SHIRT[p.kids[n].color]) : BIB; x.beginPath(); x.roundRect(L, Y - bh - px * 0.5, bw, bh, bh / 2); x.fill(); x.beginPath(); x.moveTo(X - px * 0.5, Y - px * 0.6); x.lineTo(X + px * 0.5, Y - px * 0.6); x.lineTo(X, Y); x.fill();
    x.fillStyle = '#15171a'; x.fillText(label, L + bw / 2, Y - bh / 2 - px * 0.45);
  });
  return true;
}
