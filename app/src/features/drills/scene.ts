/* 3D-Bild einer Übung. Wird erst geladen, wenn eine Animation zu sehen ist. Ein Renderer für alle Ansichten. */
import * as T from 'three';
import type { Touch, V3 } from '../../content/drills';
import { add, ANKLE, ARM, BALL, bodyAt, cross, footAxes, FOREARM, joint, legPoints, motionMs, SHOE, sign, trunk, unit, type Body, type Cue, type Motion, type Prop, type Side } from './rig';

const v = (p: V3) => new T.Vector3(p[0], p[2], p[1]);
const mat = (color: string, o: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color, roughness: 0.75, ...o });
export const SHOE_COLOR = { R: '#e8392c', L: '#2467e8' };
const N = 22;
/** Eine Ballumdrehung: so lang ist das Muster im Rasen, damit Vorwärtsbewegungen nahtlos weiterlaufen */
const STRIDE = 2 * Math.PI * BALL, PLANE = STRIDE * 28;

/** Weicher Schlauch aus Ringen: [Mitte, Richtung, halbe Breite, vorne, hinten] */
type Ring = [V3, V3, number, number, number];
class Loft extends T.Mesh {
  constructor(rings: number, m: T.Material) {
    const g = new T.BufferGeometry(), idx: number[] = [];
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(rings * N * 3), 3));
    for (let i = 0; i < rings - 1; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + ((j + 1) % N), c = a + N, d = b + N; idx.push(a, b, c, b, d, c); }
    g.setIndex(idx);
    super(g, m); this.castShadow = true; this.receiveShadow = true; this.frustumCulled = false;
  }
  shape(rings: Ring[], side: V3) {
    const p = this.geometry.getAttribute('position') as T.BufferAttribute;
    rings.forEach(([c, t, w, f, b], i) => {
      const n = unit(cross(side, t));
      for (let j = 0; j < N; j++) {
        const a = (j / N) * Math.PI * 2, x = Math.cos(a) * w, s = Math.sin(a), y = s * (s > 0 ? f : b), q = add(add(c, side, x), n, y);
        p.setXYZ(i * N + j, q[0], q[2], q[1]);
      }
    });
    p.needsUpdate = true; this.geometry.computeVertexNormals();
  }
}

/* Bein als Kurve: Station 0 = Hüfte, 1 = Knie, 2 = Knöchel */
function along(h: V3, k: V3, a: V3, s: number): { p: V3; t: V3 } {
  const u = unit(add(k, h, -1)), w = unit(add(a, k, -1)), L1 = Math.hypot(...add(k, h, -1)), L2 = Math.hypot(...add(a, k, -1)), R = 6;
  const d = s <= 1 ? (s - 1) * L1 : (s - 1) * L2;
  if (d < -R) return { p: add(k, u, d), t: u };
  if (d > R) return { p: add(k, w, d), t: w };
  const q = (d + R) / (2 * R), A = add(k, u, -R), C = add(k, w, R);
  return { p: add(add([0, 0, 0], A, (1 - q) * (1 - q)), add([0, 0, 0], add([0, 0, 0], k, 2 * q * (1 - q)), 1), 1).map((x, i) => x + C[i] * q * q) as V3, t: unit(add(u, add(w, u, -1), q)) };
}
const LEG: [number, number, number, number][] = [[0.3, 6.3, 6.6, 6.6], [0.5, 6, 6.3, 6.2], [0.7, 5.4, 5.7, 5.4], [0.85, 4.9, 5.2, 4.8], [0.95, 4.8, 5.4, 4.4], [1, 4.8, 5.6, 4.2], [1.05, 4.7, 5.3, 4.3], [1.15, 4.3, 4.5, 4.7], [1.3, 4.4, 4.1, 5.3], [1.45, 4.2, 3.9, 5.2], [1.65, 3.4, 3.4, 4.1], [1.85, 2.8, 2.9, 3.1], [2, 2.7, 2.8, 2.9]];
const SOCK: [number, number, number, number][] = [[1.17, 4.4, 4.5, 4.8], [1.18, 4.9, 4.9, 5.2], [1.24, 4.9, 4.8, 5.5], [1.3, 4.8, 4.5, 5.7], [1.45, 4.6, 4.3, 5.6], [1.65, 3.8, 3.8, 4.5], [1.85, 3.2, 3.3, 3.5], [2.06, 3.1, 3.2, 3.3]];
const PANT: [number, number, number, number][] = [[-0.12, 6.5, 6.5, 7], [0.1, 7.6, 7.8, 8.4], [0.35, 8, 8.1, 8.2], [0.66, 8.4, 8.3, 8.1], [0.67, 8, 7.9, 7.7], [0.6, 7, 7, 7]];

function shoe(side: Side): T.Group {
  const g = new T.Group(), M = 24;
  const loft = (grow: number, y0: number, top: (h: number) => number, m: T.Material) => {
    const pos: number[] = [], idx: number[] = [];
    // Station verfeinern, damit der Schuh rund wirkt
    const st: [number, number, number][] = [];
    const cr = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    for (let i = 0; i < SHOE.length - 1; i++) for (let q = 0; q < 4; q++) { const P = (n: number) => SHOE[Math.min(SHOE.length - 1, Math.max(0, n))], t = q / 4; st.push([0, 1, 2].map((c) => cr(P(i - 1)[c], P(i)[c], P(i + 1)[c], P(i + 2)[c], t)) as [number, number, number]); }
    st.push(SHOE[SHOE.length - 1]);
    st.forEach(([l, w, h]) => {
      const W = Math.max(0.05, w + grow), L = l + Math.sign(l) * grow * 0.7, c = Math.max(0, l - 3) * 0.06, H = top(h);
      for (let j = 0; j < M; j++) {
        const a = (j / M) * Math.PI * 2, s = Math.sin(a), x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.75 * W;
        pos.push(x + c, y0 + (s > 0 ? s ** 0.8 * (H - y0) : s * 0.4) - ANKLE, L);
      }
    });
    for (let i = 0; i < st.length - 1; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + ((j + 1) % M); idx.push(a, b, a + M, b, b + M, a + M); }
    const e = (st.length - 1) * M; for (let j = 1; j < M - 1; j++) idx.push(0, j + 1, j, e, e + j, e + j + 1);
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q.computeVertexNormals();
    const o = new T.Mesh(q, m); o.castShadow = o.receiveShadow = true; g.add(o);
  };
  loft(0, 1.4, (h) => Math.max(h, 1.8), mat(SHOE_COLOR[side], { roughness: 0.45, side: T.DoubleSide }));
  loft(0.35, 0.4, () => 1.9, mat('#f7f7f4', { roughness: 0.6, side: T.DoubleSide }));
  const white = mat('#ffffff');
  [[3.1, 7.25], [4.3, 6.6], [5.5, 5.95], [6.7, 5.4]].forEach(([l, h]) => { const m = new T.Mesh(new T.CapsuleGeometry(0.28, 2.6, 3, 8), white); m.rotation.z = Math.PI / 2; m.position.set(0.1, h - ANKLE + 0.02, l); g.add(m); });
  // Drei Streifen außen und innen: zeigen die Seite des Schuhs
  [-1, 1].forEach((s) => [2.2, 4, 5.8].forEach((l) => { const m = new T.Mesh(new T.CapsuleGeometry(0.33, 2.3, 3, 8), white); m.position.set(s * (3.25 + l * 0.05) + 0.05, 3.4 - ANKLE, l); m.rotation.x = 0.45; m.rotation.z = s * 0.2; g.add(m); }));
  g.matrixAutoUpdate = false;
  return g;
}

function ballTexture(): T.CanvasTexture {
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d')!, d = x.createImageData(W, H), g = (1 + Math.sqrt(5)) / 2;
  const P: V3[] = [], X: V3[] = [];
  [1, -1].forEach((a) => [g, -g].forEach((q) => { P.push([0, a, q], [a, q, 0], [q, 0, a]); }));
  [1, -1].forEach((a) => { [1, -1].forEach((e) => [1, -1].forEach((f) => X.push([a, e, f]))); [1, -1].forEach((e) => { X.push([0, a / g, e * g], [a / g, e * g, 0], [e * g, 0, a / g]); }); });
  const pn = P.map(unit), xn = X.map(unit);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const th = ((j + 0.5) / H) * Math.PI, ph = ((i + 0.5) / W) * Math.PI * 2, p: V3 = [-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)];
    let a = -9, b = -9, pent = false;
    const see = (n: V3, D: number, isP: boolean) => { const q = (n[0] * p[0] + n[1] * p[1] + n[2] * p[2]) / D; if (q > a) { b = a; a = q; pent = isP; } else if (q > b) b = q; };
    pn.forEach((n) => see(n, 2.327, true)); xn.forEach((n) => see(n, 2.267, false));
    const seam = a - b < 0.007, col = pent ? 28 : seam ? 120 : 250, o = (j * W + i) * 4;
    d.data[o] = col; d.data[o + 1] = col; d.data[o + 2] = col + (pent ? 6 : 0); d.data[o + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
function grass(): T.CanvasTexture {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d')!;
  x.fillStyle = '#4f9447'; x.fillRect(0, 0, 256, 256);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5200; i++) { x.strokeStyle = ['#5ba452', '#478a40', '#62ad58', '#3f7f3a'][i % 4]; x.globalAlpha = 0.5; const a = r() * 256, b = r() * 256; x.beginPath(); x.moveTo(a, b); x.lineTo(a + r() * 4 - 2, b - 3 - r() * 5); x.stroke(); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(PLANE / STRIDE, PLANE / STRIDE); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

function build() {
  const r = new T.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NoToneMapping;
  const s = new T.Scene(); s.background = new T.Color('#cfe3ee'); s.fog = new T.Fog('#cfe3ee', 420, 900);
  s.add(new T.HemisphereLight('#ffffff', '#7da06f', 1.9));
  const sun = new T.DirectionalLight('#fff4e0', 2.3); sun.position.set(-70, 190, 90); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -80, right: 80, top: 110, bottom: -80, near: 20, far: 420 }); sun.shadow.radius = 4; sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.4; s.add(sun);
  const floor = new T.Mesh(new T.PlaneGeometry(PLANE, PLANE), new T.MeshStandardMaterial({ map: grass(), roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);

  const skin = mat('#dda37d'), sock = mat('#f4f4f0', { side: T.DoubleSide }), pant = mat('#27303d', { side: T.DoubleSide }), shirt = mat('#6a35b5', { side: T.DoubleSide }), hair = mat('#5b3a22');
  const leg = (sd: Side) => { const o = { leg: new Loft(LEG.length, skin), sock: new Loft(SOCK.length, sock), pant: new Loft(PANT.length, pant), shoe: shoe(sd), arm: new Loft(7, skin), sleeve: new Loft(4, shirt), hand: new T.Mesh(new T.SphereGeometry(3, 16, 12), skin) }; o.hand.castShadow = true; s.add(...Object.values(o)); return o; };
  const parts = { R: leg('R'), L: leg('L') };
  const pelvis = new Loft(6, pant), torso = new Loft(9, shirt); s.add(pelvis, torso);
  const head = new T.Group(), sph = (rr: number, m: T.Material, p: [number, number, number], sc: [number, number, number] = [1, 1, 1]) => { const o = new T.Mesh(new T.SphereGeometry(rr, 28, 20), m); o.position.set(...p); o.scale.set(...sc); o.castShadow = true; head.add(o); return o; };
  sph(9.4, skin, [0, 0, 0], [0.92, 1.08, 1]); const cap = new T.Mesh(new T.SphereGeometry(10, 28, 20, 0, Math.PI * 2, 0, 1.55), hair); cap.scale.set(0.95, 1.08, 1.02); cap.rotation.x = -0.42; cap.position.y = 0.6; cap.castShadow = true; head.add(cap);
  const dark = mat('#1c1f24'); sph(1.1, dark, [-3.3, 0.4, 8.7]); sph(1.1, dark, [3.3, 0.4, 8.7]); sph(1.3, skin, [0, -2, 9.4]); sph(2, skin, [-8.7, -0.5, 0], [0.5, 1, 0.8]); sph(2, skin, [8.7, -0.5, 0], [0.5, 1, 0.8]); s.add(head);
  const neck = new T.Mesh(new T.CylinderGeometry(3.6, 4, 7, 18), skin); s.add(neck);
  const ball = new T.Mesh(new T.SphereGeometry(BALL, 48, 32), new T.MeshStandardMaterial({ map: ballTexture(), roughness: 0.4 })); ball.castShadow = ball.receiveShadow = true; s.add(ball);
  const path = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#ffe14d', transparent: true, opacity: 0.85, side: T.DoubleSide, depthWrite: false })); path.position.y = 0.25; path.renderOrder = 1; s.add(path);
  const lineM = new T.MeshBasicMaterial({ color: '#ffffff' }), line = new T.Mesh(new T.PlaneGeometry(130, 3), lineM); line.rotation.x = -Math.PI / 2; line.position.y = 0.2; s.add(line);
  const marks = new T.Group(); for (let i = -4; i <= 4; i++) { const o = new T.Mesh(new T.PlaneGeometry(16, 1.6), lineM); o.rotation.x = -Math.PI / 2; o.position.set(34, 0.2, (i * STRIDE) / 2); marks.add(o); } s.add(marks);
  const props = new T.Group(); s.add(props);
  const dotM = new T.Mesh(new T.SphereGeometry(2.3, 20, 14), new T.MeshBasicMaterial({ color: '#ffd400' })); dotM.renderOrder = 5; s.add(dotM);
  return { r, s, cam: new T.PerspectiveCamera(24, 1, 10, 2000), parts, pelvis, torso, head, neck, ball, path, dot: dotM, line, marks, props, sun, last: null as Motion | null };
}
let W: ReturnType<typeof build> | null = null;

function pathShape(m: Motion): T.BufferGeometry {
  const g = new T.BufferGeometry(), total = motionMs(m), pts: V3[] = [];
  for (let t = 0; t <= total; t += 12) { const b = bodyAt(m, t).body.ball; if (b && (!pts.length || Math.hypot(b[0] - pts[pts.length - 1][0], b[1] - pts[pts.length - 1][1]) > 0.8)) pts.push(b); }
  if (pts.length < 6) return g;
  const pos: number[] = [], idx: number[] = [];
  pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], d = unit([c[0] - a[0], c[1] - a[1], 0]), w = 0.7; pos.push(p[0] - d[1] * w, 0, p[1] + d[0] * w, p[0] + d[1] * w, 0, p[1] - d[0] * w); if (i && i % 4 < 3) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); });
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}

const NET = new T.LineBasicMaterial({ color: '#e9eef2', transparent: true, opacity: 0.75 });
/** Hütchen, Minitor, Wand, Markierung für das Standbein und Linien */
function prop(p: Prop): T.Object3D {
  const g = new T.Group(), M = (geo: T.BufferGeometry, m: T.Material, x: number, y: number, z: number) => { const o = new T.Mesh(geo, m); o.position.set(x, z, y); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  if (p.kind === 'cone') { const m = mat(p.color || '#ff7a1a'); M(new T.CylinderGeometry(1.4, 6.4, 17, 24), m, 0, 0, 9); M(new T.CylinderGeometry(8, 8.6, 1.4, 28), m, 0, 0, 0.7); M(new T.CylinderGeometry(3.1, 4.3, 4, 24), mat('#ffffff'), 0, 0, 10.4); }
  if (p.kind === 'goal') {
    const m = mat(p.color || '#ffffff'), w = 42, h = 50, d = 30, bar = (a: V3, b: V3, q = 1.7) => { const o = M(new T.CylinderGeometry(q, q, Math.hypot(...add(b, a, -1)), 12), m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v(unit(add(b, a, -1)))); };
    bar([-w, 0, 0], [-w, 0, h]); bar([w, 0, 0], [w, 0, h]); bar([-w, 0, h], [w, 0, h]); [-w, w].forEach((x) => { bar([x, 0, h], [x, d, 1], 0.9); bar([x, 0, 1], [x, d, 1], 0.9); }); bar([-w, d, 1], [w, d, 1], 0.9);
    const L: number[] = [], ln = (a: V3, b: V3) => L.push(a[0], a[2], a[1], b[0], b[2], b[1]);
    for (let i = 0; i <= 14; i++) { const x = -w + (i * 2 * w) / 14; ln([x, 0, h], [x, d, 1]); }
    for (let i = 1; i < 9; i++) { const q = i / 9; ln([-w, d * q, h * (1 - q) + q], [w, d * q, h * (1 - q) + q]); [-w, w].forEach((x) => { ln([x, 0, h * (1 - q)], [x, d * q, h * (1 - q) + q]); ln([x, d * q, h * (1 - q) + q], [x, d * q, 0.5]); }); }
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(L, 3)); g.add(new T.LineSegments(q, NET));
    g.userData.frame = m;
  }
  if (p.kind === 'wall') { M(new T.BoxGeometry(100, 34, 7), mat(p.color || '#b9774f'), 0, 3.5, 17); for (let i = 1; i < 4; i++) M(new T.BoxGeometry(100.4, 0.7, 7.4), mat('#d9b59b'), 0, 3.5, i * 8.5); }
  if (p.kind === 'spot') { const o = new T.Mesh(new T.RingGeometry(8.5, 10.5, 40), new T.MeshBasicMaterial({ color: p.color || '#ffd400', side: T.DoubleSide })); o.rotation.x = -Math.PI / 2; o.scale.set(0.75, 1.35, 1); o.position.y = 0.3; g.add(o); }
  if (p.kind === 'line') { const o = new T.Mesh(new T.PlaneGeometry(130, 3.5), new T.MeshBasicMaterial({ color: p.color || '#ffffff' })); o.rotation.x = -Math.PI / 2; o.position.y = 0.2; g.add(o); }
  g.position.set(p.x, 0, p.y); g.rotation.y = ((p.turn || 0) * Math.PI) / 180; g.userData.prop = p;
  return g;
}
function setProps(w: NonNullable<typeof W>, m: Motion) {
  w.props.traverse((o) => { const q = o as T.Mesh; q.geometry?.dispose(); if (q.material && q.material !== NET) (q.material as T.Material).dispose(); });
  w.props.clear();
  (m.props || []).forEach((p) => { for (let i = p.every ? -5 : 0; i <= (p.every ? 5 : 0); i++) { const o = prop(p); o.userData.i = i; w.props.add(o); } });
  const q = m.props || m.follow || m.at ? 130 : 80; Object.assign(w.sun.shadow.camera, { left: -q, right: q, top: q + 30, bottom: -q }); w.sun.shadow.camera.updateProjectionMatrix();
}

/** Was der Trainer zeigt (Karte oben links) und was das Kind ruft (Sprechblase am Kopf) */
function cueCard(x: CanvasRenderingContext2D, W: number, H: number, cue: Cue, head: T.Vector3) {
  const u = Math.min(W / 340, H / 260), font = (px: number, b = 700) => { x.font = `${b} ${px * u}px system-ui, sans-serif`; };
  const box = (l: number, t: number, w: number, h: number, r: number, c: string) => { x.fillStyle = c; x.beginPath(); x.roundRect(l, t, w, h, r); x.fill(); };
  x.save(); x.textBaseline = 'middle'; x.textAlign = 'center';
  if (cue.show) {
    const n = Number(cue.show.match(/^(\d) Finger/)?.[1] || 0), pic = n > 0 || !!cue.color, bw = 92 * u, l = 10 * u, t = 10 * u;
    box(l, t, bw, (pic ? 94 : 46) * u, 10 * u, 'rgba(255,255,255,.94)');
    x.fillStyle = '#4a5260'; font(11, 600); x.fillText(cue.show === 'Los!' ? 'Du rufst' : 'Du zeigst', l + bw / 2, t + 12 * u);
    if (cue.color) box(l + 14 * u, t + 23 * u, bw - 28 * u, 62 * u, 6 * u, cue.color);
    if (n) {
      const cx = l + bw / 2, by = t + 80 * u, col = cue.color ? '#ffffff' : '#dda37d', f = (dx: number, h: number, on: boolean) => box(cx + dx * u, by - (on ? 24 + h : 27) * u, 6.4 * u, (on ? h + 6 : 8) * u, 3.2 * u, col);
      box(cx - 15 * u, by - 24 * u, 30 * u, 24 * u, 7 * u, col);
      // Zeigefinger zuerst, dann Mittel-, Ring- und kleiner Finger, der Daumen zuletzt
      [[-15, 22], [-7.2, 26], [0.6, 24], [8.4, 18]].forEach(([dx, h], i) => f(dx, h, i < n));
      if (n > 4) { x.save(); x.translate(cx - 13 * u, by - 9 * u); x.rotate(-0.95); box(-3.4 * u, -21 * u, 6.8 * u, 22 * u, 3.4 * u, col); x.restore(); }
    }
    if (!pic) { x.fillStyle = '#14181f'; font(15); x.fillText(cue.show, l + bw / 2, t + 31 * u, bw - 8 * u); }
  }
  if (cue.say) {
    font(17); const tw = x.measureText(cue.say).width + 22 * u, hx = ((head.x + 1) / 2) * W, hy = ((1 - head.y) / 2) * H, bh = 32 * u;
    const l = Math.min(W - tw - 6 * u, hx + 26 * u), t = Math.max(6 * u, hy - 30 * u);
    x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(l + 4 * u, t + bh * 0.45); x.lineTo(hx + 15 * u, hy + 4 * u); x.lineTo(l + 14 * u, t + bh * 0.9); x.fill();
    box(l, t, tw, bh, 12 * u, '#ffffff'); x.fillStyle = '#14181f'; x.fillText(cue.say, l + tw / 2, t + bh / 2 + u);
  }
  x.restore();
}

function pose(w: NonNullable<typeof W>, m: Motion, b: Body, touch: Touch) {
  const { right, front, spine, at, shoulder } = trunk(b);
  for (const sd of ['R', 'L'] as const) {
    const q = w.parts[sd], { hip, knee, ankle } = legPoints(b, sd), f = footAxes(sd, b[sd]);
    const nrm = cross(unit(add(ankle, hip, -1)), unit(add(knee, hip, -1))), side = Math.hypot(...nrm) > 0.02 ? unit(nrm) : right;
    const sv: V3 = side[0] * right[0] + side[1] * right[1] < 0 ? (side.map((x) => -x) as V3) : side;
    const rings = (tab: typeof LEG): Ring[] => tab.map(([s, a, fr, bk]) => { const { p, t } = along(hip, knee, ankle, s); return [p, t, a, fr, bk]; });
    q.leg.shape(rings(LEG), sv); q.sock.shape(rings(SOCK), sv); q.pant.shape(rings(PANT), sv);
    const ax = v(f.inner).multiplyScalar(sd === 'R' ? 1 : -1);
    q.shoe.matrix.makeBasis(ax, v(f.up), v(f.fwd)).setPosition(v([b[sd][0], b[sd][1], b[sd][2]])); q.shoe.matrixWorldNeedsUpdate = true;
    // Arme schwingen gegengleich zum Bein
    const sg = sign(sd), oth = b[sd === 'R' ? 'L' : 'R'], swing = Math.max(-1, Math.min(1, ((oth[0] - b[sd][0]) * front[0] + (oth[1] - b[sd][1]) * front[1]) / 34)), sh = shoulder(sd);
    const hand = (sd === 'R' ? b.hR : b.hL) || add(add(add(sh, right, sg * 8), front, 6 + swing * 9), [0, 0, 1], -26 + Math.abs(swing) * 3);
    const elb = joint(sh, hand, ARM, FOREARM, add(add([0, 0, -0.6], front, -0.7), right, sg * 0.8));
    const arm = (tab: [number, number][]): Ring[] => tab.map(([s, r]) => { const { p, t } = along(sh, elb, hand, s); return [p, t, r, r, r]; });
    q.arm.shape(arm([[0.3, 3.2], [0.7, 3], [0.9, 2.8], [1.1, 2.8], [1.4, 2.7], [1.8, 2.1], [2, 2]]), right);
    q.sleeve.shape(arm([[-0.1, 3.5], [0.1, 4.7], [0.62, 4.6], [0.56, 3.6]]), right);
    q.hand.position.copy(v(add(hand, unit(add(hand, elb, -1)), 2)));
  }
  w.pelvis.shape(([[-7.5, 2, 2], [-6, 8, 6.5], [-2, 12, 8.2], [3, 11.6, 8], [8, 11, 7.6], [9, 9, 6]] as const).map(([d, a, c]) => [at(d), spine, a, c, c * 1.05]), right);
  w.torso.shape(([[0, 11.2, 7.8], [0.3, 12.4, 8.8], [5, 12, 8.5], [13, 11.6, 8], [22, 12.2, 8.2], [29, 12.8, 7.8], [34, 11.6, 6.4], [37.5, 6.5, 4.8], [38.5, 3.8, 3.8]] as const).map(([d, a, c]) => [at(d + 3), spine, a, c, c]), right);
  const hd = add(at(54), front, 3); w.head.position.copy(v(hd)); w.neck.position.copy(v(at(43))); w.neck.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v(spine));
  // Blick zum Ball; liegt er unter oder hinter dem Kind, schaut es vor sich auf den Boden
  const see = b.ball ? Math.max(0, Math.min(1, (add(b.ball, hd, -1)[0] * front[0] + add(b.ball, hd, -1)[1] * front[1] + 2) / 14)) : 0, low = b.ball ? add(add(hd, front, 26), [0, 0, -34]) : add(hd, front, 100);
  const look = add(add([0, 0, 0], b.ball || low, see), low, 1 - see); const eye = add(add([0, 0, 0], look, 0.62), add(hd, front, 60), 0.38);
  // Kopf hoch: Blick nach vorne zum Trainer, mit head zur Seite gedreht
  const up = b.up || 0, hw = ((b.turn + (b.head || 0)) * Math.PI) / 180, far: V3 = [hd[0] + Math.sin(hw) * 60, hd[1] + Math.cos(hw) * 60, hd[2] - 3];
  w.head.lookAt(v(add(add([0, 0, 0], eye, 1 - up), far, up)));
  w.ball.visible = !!b.ball; w.dot.visible = false;
  if (b.ball) {
    w.ball.position.copy(v(b.ball));
    // Drehung folgt aus der Lage: der Ball rollt sichtbar mit; in der Hand und in der Luft dreht er sich nicht
    const x = m.advance ? 0 : b.ball[0], y = b.ball[1], d = Math.hypot(x, y); w.ball.quaternion.identity();
    if (d > 0.01 && (!m.tall || m.at || m.follow)) w.ball.quaternion.setFromAxisAngle(new T.Vector3(y / d, 0, -x / d), d / BALL);
    if (touch) {
      const f = b[touch.endsWith('R') ? 'R' : 'L'], a = footAxes(touch.endsWith('R') ? 'R' : 'L', f);
      const to = touch.startsWith('sohle') ? a.up : touch.startsWith('spitze') ? a.fwd.map((x) => -x) as V3 : a.inner.map((x) => x * Math.sign((f[0] - b.ball![0]) * a.inner[0] + (f[1] - b.ball![1]) * a.inner[1])) as V3;
      w.dot.visible = true; w.dot.material.depthTest = !touch.startsWith('sohle'); w.dot.position.copy(v(add(b.ball, to, BALL)));
    }
  }
}

export interface View { az: number; el: number; whole: boolean }
/** false = Grafikspeicher gerade weg, später noch einmal versuchen. Zeichnet die Übung in eine 2D-Leinwand (Größe in Pixeln steht schon fest) */
export function draw(c: HTMLCanvasElement, m: Motion, ms: number, view: View, quality = 1): boolean {
  W ||= build();
  if (W.r.getContext().isContextLost()) return false;
  const { body: b, touch, travel, key } = bodyAt(m, ms);
  const w = W, h = Math.round(c.height * quality), ww = Math.round(c.width * quality);
  if (w.r.domElement.width !== ww || w.r.domElement.height !== h) w.r.setSize(ww, h, false);
  if (w.last !== m) { w.path.geometry.dispose(); w.path.geometry = pathShape(m); w.last = m; setProps(w, m); w.line.visible = !!m.line; w.line.rotation.z = m.line === 'laengs' ? Math.PI / 2 : 0; w.marks.visible = !!m.advance || !!m.follow; w.path.visible = !m.advance && !m.tall; }
  pose(w, m, b, touch);
  w.marks.position.z = m.follow ? Math.round(travel / STRIDE) * STRIDE : 0;
  w.props.children.forEach((o) => { const p = o.userData.prop as Prop; if (p.every) o.position.z = p.y + (Math.round(travel / p.every) + o.userData.i) * p.every; if (o.userData.frame) (o.userData.frame as T.MeshStandardMaterial).color.set(key.cue?.show === 'gelbes Tor' && p.x > 0 ? '#ffd400' : '#ffffff'); });
  const A = (view.az * Math.PI) / 180, E = (view.el * Math.PI) / 180, top = m.tall || 132, tall = view.whole ? top + 22 : 84, tgt: V3 = view.whole ? [m.at?.[0] || 0, (m.at?.[1] || 0) + travel, top / 2 - 4 - (m.at ? (top - 132) * 0.3 : 0)] : [0, 8 + travel, 29.5], asp = c.width / c.height;
  w.sun.position.set(-70, 190, 90 + travel); w.sun.target.position.set(0, 0, travel); w.sun.target.updateMatrixWorld();
  w.cam.aspect = asp; const dist = Math.max(tall, (view.whole ? Math.max(96, (m.at || m.follow) ? top * 1.05 : 0) : 84) / asp) / 2 / Math.tan((w.cam.fov * Math.PI) / 360);
  Object.assign(w.s.fog as T.Fog, { near: Math.max(420, dist * 1.35), far: Math.max(900, dist * 2.6) });
  w.cam.position.copy(v(add(tgt, [Math.sin(A) * Math.cos(E) * dist, Math.cos(A) * Math.cos(E) * dist, Math.sin(E) * dist]))); w.cam.lookAt(v(tgt)); w.cam.updateProjectionMatrix();
  w.r.render(w.s, w.cam);
  c.getContext('2d')!.drawImage(w.r.domElement, 0, 0, c.width, c.height);
  // Im kleinen Standbild wäre die Karte unlesbar
  if (key.cue && c.width > 200) cueCard(c.getContext('2d')!, c.width, c.height, key.cue, w.head.position.clone().project(w.cam));
  return true;
}
