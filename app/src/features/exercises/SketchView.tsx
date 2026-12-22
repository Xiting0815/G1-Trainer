import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { LegacyObject, Pt, Sketch, SketchActor, SketchArrow } from '../../content/sketch';
import { Icon } from '../../ui/icons';

let uidN = 0;
const W = 100, H = 64;
const num = (v: unknown, d: number) => (typeof v === 'number' && isFinite(v) ? v : d);
const PC: Record<string, string> = { red: 'var(--p-red)', blue: 'var(--p-blue)', yellow: 'var(--p-yellow)', green: 'var(--p-green)', orange: 'var(--p-orange)', purple: 'var(--p-purple)', white: '#fff' };
const pc = (c: unknown, d = 'var(--p-orange)') => (typeof c === 'string' && PC[c]) || d;

function Field({ field }: { field: Sketch['field'] }) {
  return (
    <g class="sk-field">
      <rect x="0" y="0" width={W} height={H} class="sk-bg" />
      <rect x="2" y="2" width={W - 4} height={H - 4} class="sk-line" />
      <line x1="50" y1="2" x2="50" y2={H - 2} class="sk-line" />
      {field !== 'funino' && <circle cx="50" cy="32" r="8" class="sk-line" />}
      {field === 'funino' && <>
        <line x1="14" y1="2" x2="14" y2={H - 2} class="sk-line dash" /><line x1="86" y1="2" x2="86" y2={H - 2} class="sk-line dash" />
        {[[3, 14], [3, 50], [97, 14], [97, 50]].map(([x, y]) => <Goal x={x} y={y} rot={x < 50 ? 90 : -90} w={8} />)}
      </>}
    </g>
  );
}
function Goal({ x, y, rot, w = 10 }: { x: number; y: number; rot: number; w?: number }) {
  const hw = w / 2;
  return <g transform={`translate(${x} ${y}) rotate(${rot})`}><path d={`M${-hw} 1.6 L${-hw} -1.6 L${hw} -1.6 L${hw} 1.6`} class="sk-goal" /></g>;
}
function Obj({ o }: { o: LegacyObject }) {
  const x = num(o.x, 50), y = num(o.y, 32), rot = num(o.rot, 0);
  switch (o.type) {
    case 'cone': return <circle cx={x} cy={y} r="1.3" fill={pc(o.color)} class="sk-cone" />;
    case 'goal': return <Goal x={x} y={y} rot={rot} w={num(o.w, 10)} />;
    case 'hoop': return <circle cx={x} cy={y} r={num(o.r, 3)} fill="none" stroke={pc(o.color, 'var(--p-yellow)')} stroke-width="0.6" />;
    case 'pole': return <circle cx={x} cy={y} r="1" fill={pc(o.color, 'var(--p-yellow)')} class="sk-cone" />;
    case 'bench': { const w = num(o.w, 20); return <rect x={-w / 2} y="-1.5" width={w} height="3" rx="0.5" fill="#9a6534" transform={`translate(${x} ${y}) rotate(${rot})`} />; }
    case 'mat': { const w = num(o.w, 16), h = num(o.h, 10); return <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="1" fill="#2f6fd6" opacity="0.8" transform={`translate(${x} ${y}) rotate(${rot})`} />; }
    case 'box': { const w = num(o.w, 7), h = num(o.h, 5); return <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="0.4" fill="#c99a5e" transform={`translate(${x} ${y}) rotate(${rot})`} />; }
    case 'line': return <line x1={num(o.x1, 0)} y1={num(o.y1, 0)} x2={num(o.x2, 0)} y2={num(o.y2, 0)} class={'sk-mark' + (o.dash ? ' dash' : '')} stroke-width={num(o.width, 0.5)} />;
    case 'zone': return <rect x={x} y={y} width={Math.max(0, num(o.w, 10))} height={Math.max(0, num(o.h, 10))} rx="0.6" fill={pc(o.color, 'var(--p-blue)')} fill-opacity="0.18" stroke={pc(o.color, 'var(--p-blue)')} stroke-opacity="0.6" stroke-width="0.3" />;
    case 'label': return o.text ? <text x={x} y={y} class="sk-label" font-size={num(o.size, 2.6)}>{String(o.text)}</text> : null;
    default: return null;
  }
}

/** Punkte entlang Gerade oder Bogen (via = Kontrollpunkt) */
function pathPoints(a: SketchArrow, n = 40): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    if (a.via) { const u = 1 - t; out.push([u * u * a.from[0] + 2 * u * t * a.via[0] + t * t * a.to[0], u * u * a.from[1] + 2 * u * t * a.via[1] + t * t * a.to[1]]); }
    else out.push([a.from[0] + (a.to[0] - a.from[0]) * t, a.from[1] + (a.to[1] - a.from[1]) * t]);
  }
  return out;
}
function arrowD(a: SketchArrow): string {
  const pts = pathPoints(a);
  if (a.kind === 'dribble') {
    // Wellenlinie: seitlicher Versatz nach der Normalen
    const w = pts.map((p, i) => {
      const q = pts[Math.min(i + 1, pts.length - 1)], r = pts[Math.max(i - 1, 0)];
      const dx = q[0] - r[0], dy = q[1] - r[1], L = Math.hypot(dx, dy) || 1;
      const off = i > 2 && i < pts.length - 3 ? Math.sin(i * 1.1) * 0.9 : 0;
      return [p[0] - (dy / L) * off, p[1] + (dx / L) * off];
    });
    return 'M' + w.map((p) => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join(' L');
  }
  return a.via ? `M${a.from[0]} ${a.from[1]} Q${a.via[0]} ${a.via[1]} ${a.to[0]} ${a.to[1]}` : `M${a.from[0]} ${a.from[1]} L${a.to[0]} ${a.to[1]}`;
}
function Arrow({ a, mid }: { a: SketchArrow; mid: string }) {
  const pts = pathPoints(a, 20);
  const m = pts[10];
  return (
    <g class={'sk-arrow ' + a.kind}>
      <path d={arrowD(a)} marker-end={`url(#${mid}-${a.kind === 'shot' ? 'big' : 'head'})`} />
      {a.n != null && <g transform={`translate(${m[0]} ${m[1]})`}><circle r="2.1" class="sk-num" /><text class="sk-numt" font-size="2.6">{a.n}</text></g>}
    </g>
  );
}
function Actor({ a }: { a: SketchActor }) {
  if (a.kind === 'ball') return <g transform={`translate(${a.x} ${a.y})`}><circle r="1.25" class="sk-ball" /></g>;
  const c = pc(a.color, a.kind === 'coach' ? '#fff' : 'var(--p-red)');
  return (
    <g transform={`translate(${a.x} ${a.y})`}>
      {a.kind === 'opponent' ? <rect x="-2.6" y="-2.6" width="5.2" height="5.2" rx="1.2" fill={c} class="sk-actor" /> : <circle r="2.8" fill={a.kind === 'coach' ? '#15171a' : c} class="sk-actor" />}
      {a.kind === 'coach' && <text class="sk-at light" font-size="3">T</text>}
      {a.label && <text class={'sk-at' + (a.color === 'yellow' ? '' : ' light')} font-size={a.label.length > 1 ? 2.4 : 3}>{a.label}</text>}
    </g>
  );
}

const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Schritt-Skizze mit Schritt-Auswahl und „Abspielen“ */
export function SketchView({ sketch, compact }: { sketch: Sketch; compact?: boolean }) {
  const mid = useMemo(() => 'sk' + ++uidN, []);
  const [step, setStep] = useState(0);
  const [t, setT] = useState(1); // 0..1 Tween vom vorigen Schritt
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const cur = sketch.steps[Math.min(step, sketch.steps.length - 1)];
  const prev = step > 0 ? sketch.steps[step - 1] : null;
  const play = () => {
    if (reduced()) { setT(1); return; }
    cancelAnimationFrame(raf.current);
    const t0 = performance.now();
    const f = (now: number) => { const v = Math.min(1, (now - t0) / 1500); setT(v); if (v < 1) raf.current = requestAnimationFrame(f); };
    setT(0); raf.current = requestAnimationFrame(f);
  };
  const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  const actors = cur.actors.map((a) => {
    const p = prev?.actors.find((b) => b.id === a.id);
    if (!p || t >= 1) return a;
    const e = ease(t);
    return { ...a, x: p.x + (a.x - p.x) * e, y: p.y + (a.y - p.y) * e };
  });
  return (
    <figure class={'sketch' + (compact ? ' compact' : '')} data-sketch>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Skizze Schritt ${step + 1}: ${cur.caption}`}>
        <defs>
          <marker id={mid + '-head'} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="currentColor" /></marker>
          <marker id={mid + '-big'} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="3" markerHeight="3" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="currentColor" /></marker>
        </defs>
        <Field field={sketch.field} />
        {sketch.objects.map((o) => <Obj o={o} />)}
        <g style={{ opacity: t < 1 ? 0.25 + t * 0.5 : 1 }}>{cur.arrows.map((a) => <Arrow a={a} mid={mid} />)}</g>
        {actors.map((a) => <Actor a={a} />)}
      </svg>
      {!compact && (
        <figcaption>
          <div class="sk-steps" role="tablist">
            {sketch.steps.map((_, i) => <button type="button" role="tab" data-step={i + 1} aria-selected={i === step ? 'true' : 'false'} onClick={() => { setStep(i); setT(1); }}>{i + 1}</button>)}
            <button type="button" class="sk-play" onClick={play} aria-label="Schritt abspielen"><Icon name="play" /></button>
          </div>
          <p data-caption><b>Schritt {step + 1}:</b> {cur.caption}</p>
        </figcaption>
      )}
    </figure>
  );
}
